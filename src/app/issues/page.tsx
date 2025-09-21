'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function IssuesPage(){
  const [products, setProducts] = useState<any[]>([]);
  const [fromLoc, setFromLoc] = useState<number>(1);
  const [toLoc, setToLoc] = useState<number>(2);
  const [productId, setProductId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);

  useEffect(()=>{ supabase.from('products').select('id,code,name').then(({data})=> setProducts(data||[])); },[]);

  const save = async ()=>{
    const { data: issue, error } = await supabase.from('issues').insert({ from_location_id: fromLoc, to_location_id: toLoc }).select('*').single();
    if (error) { alert(error.message); return; }
    const { error: e2 } = await supabase.from('issue_items').insert({ issue_id: issue.id, product_id: productId, qty });
    if (e2) { alert(e2.message); return; }
    alert('Bon de sortie enregistré');
  };

  return (<div>
    <h1>Bons de sortie</h1>
    <div style={{display:'flex', gap:8, marginBottom:16}}>
      <label>De</label><select value={fromLoc} onChange={e=>setFromLoc(parseInt(e.target.value))}><option value={1}>ECONOMAT</option><option value={2}>CUISINE</option></select>
      <label>Vers</label><select value={toLoc} onChange={e=>setToLoc(parseInt(e.target.value))}><option value={2}>CUISINE</option><option value={1}>ECONOMAT</option></select>
      <label>Produit</label>
      <select value={productId} onChange={e=>setProductId(e.target.value)}>
        <option value=''>Choisir…</option>
        {products.map(p=> (<option key={p.id} value={p.id}>{p.code} — {p.name}</option>))}
      </select>
      <label>Qté</label><input type='number' step='0.001' value={qty} onChange={e=>setQty(parseFloat(e.target.value))} />
      <button className='primary' onClick={save} disabled={!productId}>Valider</button>
    </div>
    <p>Le trigger SQL `on_issue_item_ins` évite les stocks négatifs et décrémente automatiquement.</p>
  </div>);
}
