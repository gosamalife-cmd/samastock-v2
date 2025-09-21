-- === Triggers pour maintenir stock_levels et CUMP ===

-- Upsert helper pour stock_levels
create or replace function ensure_stock_row(p_product uuid, p_location int)
returns void language plpgsql as $$
begin
  insert into stock_levels(product_id, location_id, qty, avg_cost)
  values (p_product, p_location, 0, 0)
  on conflict (product_id, location_id) do nothing;
end;
$$;

-- Réception: incrémente stock et recalcule CUMP
create or replace function on_reception_item_ins()
returns trigger language plpgsql as $$
declare
  cur_qty numeric; cur_cost numeric; new_qty numeric; new_cost numeric;
begin
  perform ensure_stock_row(NEW.product_id, (select location_id from receptions where id=NEW.reception_id));
  select qty, avg_cost into cur_qty, cur_cost from stock_levels
    where product_id = NEW.product_id and location_id = (select location_id from receptions where id=NEW.reception_id)
    for update;
  new_qty := cur_qty + NEW.qty;
  if new_qty > 0 then
    new_cost := ((cur_qty * cur_cost) + (NEW.qty * NEW.unit_price)) / new_qty;
  else
    new_cost := cur_cost;
  end if;
  update stock_levels set qty = new_qty, avg_cost = new_cost
    where product_id = NEW.product_id and location_id = (select location_id from receptions where id=NEW.reception_id);
  return NEW;
end;
$$;

drop trigger if exists trg_reception_items_ins on reception_items;
create trigger trg_reception_items_ins
after insert on reception_items
for each row execute function on_reception_item_ins();

-- Bon de sortie (issue): décrémente stock au départ
create or replace function on_issue_item_ins()
returns trigger language plpgsql as $$
declare
  cur_qty numeric; cur_cost numeric; new_qty numeric;
begin
  select qty, avg_cost into cur_qty, cur_cost from stock_levels
    where product_id = NEW.product_id and location_id = (select from_location_id from issues where id=NEW.issue_id)
    for update;
  if cur_qty is null then
    raise exception 'Stock absent pour le produit %', NEW.product_id;
  end if;
  new_qty := cur_qty - NEW.qty;
  if new_qty < 0 then
    raise exception 'Stock négatif (% < %)', cur_qty, NEW.qty;
  end if;
  update stock_levels set qty = new_qty where product_id = NEW.product_id and location_id = (select from_location_id from issues where id=NEW.issue_id);
  return NEW;
end;
$$;

drop trigger if exists trg_issue_items_ins on issue_items;
create trigger trg_issue_items_ins
after insert on issue_items
for each row execute function on_issue_item_ins();
