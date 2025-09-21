'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Product = { id:string, code:string, name:string };

export default function ReceptionsPage(){
  const [products, setProducts] = useState<Product[]>([]);
  const [locationId, setLocationId] = useState<number>(1);
  const [productId, setProductId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);

  useEffect(()=>{
    supabase.from('products').select('id,code,name').then(({data})=> setProducts(data||[]));
  },[]);

  const save = async ()=>{
    const { data: rec, error } = await supabase.from('receptions').insert({ location_id: locationId }).select('*').single();
    if (error) { alert(error.message); return; }
    const { error: e2 } = await supabase.from('reception_items').insert({ reception_id: rec.id, product_id: productId, qty, unit_price: unitPrice });
    if (e2) { alert(e2.message); return; }
    alert('Réception enregistrée');
  };

  return (<div>
    <h1>Réceptions</h1>
    <div style={{display:'flex', gap:8, marginBottom:16}}>
      <label>Emplacement</label>
      <select value={locationId} onChange={e=>setLocationId(parseInt(e.target.value))}><option value={1}>ECONOMAT</option><option value={2}>CUISINE</option></select>
      <label>Produit</label>
      <select value={productId} onChange={e=>setProductId(e.target.value)}>
        <option value=''>Choisir…</option>
        {products.map(p=> (<option key={p.id} value={p.id}>{p.code} — {p.name}</option>))}
      </select>
      <label>Qté</label><input type='number' step='0.001' value={qty} onChange={e=>setQty(parseFloat(e.target.value))} />
      <label>PU</label><input type='number' step='0.0001' value={unitPrice} onChange={e=>setUnitPrice(parseFloat(e.target.value))} />
      <button className='primary' onClick={save} disabled={!productId}>Valider</button>
    </div>
    <p>Cette page crée une réception + 1 ligne et s'appuie sur des **triggers SQL** pour mettre à jour les stocks (CUMP).</p>
  </div>);
}