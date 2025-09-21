'use client';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useState } from 'react';

export default function RecipesPage(){
  const productsQ = useQuery({ queryKey:['products-mini'], queryFn: async ()=> (await supabase.from('products').select('id,name,type').order('name')).data });
  const recipesQ = useQuery({ queryKey:['recipes'], queryFn: async ()=> (await supabase.from('recipes').select('*')).data });
  const [selectedProduct, setSelectedProduct] = useState('');
  const [yieldQty, setYieldQty] = useState(1);
  const createRecipe = async ()=>{ if(!selectedProduct) return; await supabase.from('recipes').insert({ product_id: selectedProduct, yield_qty: yieldQty }); recipesQ.refetch(); };
  return (<div>
    <h1>Recettes</h1>
    <div style={{display:'flex',gap:8,marginBottom:16}}>
      <select value={selectedProduct} onChange={e=>setSelectedProduct(e.target.value)}>
        <option value=''>Choisir produit fini…</option>
        {productsQ.data?.filter((p:any)=>p.type==='finished').map((p:any)=> (<option key={p.id} value={p.id}>{p.name}</option>))}
      </select>
      <input type='number' step='0.001' value={yieldQty} onChange={e=>setYieldQty(parseFloat(e.target.value))} />
      <button className='primary' onClick={createRecipe} disabled={!selectedProduct}>Créer</button>
    </div>
    <ul>{recipesQ.data?.map((r:any)=> (<li key={r.id}>{r.id.slice(0,8)} — {r.product_id} (rendement: {r.yield_qty})</li>))}</ul>
  </div>);
}