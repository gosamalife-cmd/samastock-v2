-- Enable RLS
alter table products enable row level security;
alter table recipes enable row level security;
alter table recipe_items enable row level security;
alter table stock_levels enable row level security;
alter table receptions enable row level security;
alter table reception_items enable row level security;
alter table issues enable row level security;
alter table issue_items enable row level security;
alter table sales enable row level security;
alter table purchase_orders enable row level security;
alter table po_items enable row level security;
alter table alerts enable row level security;
alter table audit_logs enable row level security;

-- Authenticated users can read (ajustez par rôle plus tard)
create policy products_select on products for select using ( auth.uid() is not null );
create policy products_insert on products for insert with check ( auth.uid() is not null );
create policy products_update on products for update using ( auth.uid() is not null );

create policy recipes_select on recipes for select using ( auth.uid() is not null );
create policy recipes_ins on recipes for insert with check ( auth.uid() is not null );
create policy recipes_upd on recipes for update using ( auth.uid() is not null );

create policy stock_select on stock_levels for select using ( auth.uid() is not null );