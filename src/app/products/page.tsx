'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { enqueue, drain, onReconnect } from '@/lib/offlineQueue';
import { useEffect, useState } from 'react';

export default function ProductsPage(){
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey:['products'],
    queryFn: async ()=> {
      const { data, error } = await supabase.from('products').select('*').order('name');
      if (error) throw error;
      return data;
    }
  });
  const [code,setCode]=useState(''); const [name,setName]=useState(''); const [type,setType]=useState('ingredient'); const [uom,setUom]=useState('kg');
  async function performInsert(p){ const { error } = await supabase.from('products').insert(p); if(error) throw error; }
  const add = async ()=>{
    const payload = { code, name, type, uom };
    setCode(''); setName('');
    if(navigator.onLine){ try{ await performInsert(payload); qc.invalidateQueries({queryKey:['products']}); }catch(e){ alert('Erreur: '+e.message);} }
    else{ await enqueue({id:crypto.randomUUID(), ts:Date.now(), op:'insert', table:'products', payload}); alert('Hors ligne: produit en file.'); }
  };
  useEffect(()=>{
    const run = async ()=>{ if(!navigator.onLine) return; await drain(async (m)=>{ if(m.table==='products' && m.op==='insert'){ await performInsert(m.payload);} }); qc.invalidateQueries({queryKey:['products']}); };
    run(); onReconnect(run);
  },[qc]);
  return (<div>
    <h1 style={{marginBottom:12}}>Produits</h1>
    <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>
      <input placeholder='Code' value={code} onChange={e=>setCode(e.target.value)} />
      <input placeholder='Nom' value={name} onChange={e=>setName(e.target.value)} />
      <select value={type} onChange={e=>setType(e.target.value)}>
        <option value='ingredient'>Ingrédient</option>
        <option value='finished'>Produit fini</option>
      </select>
      <select value={uom} onChange={e=>setUom(e.target.value)}>
        <option>kg</option><option>g</option><option>l</option><option>ml</option><option>unit</option>
      </select>
      <button className='primary' onClick={add}>Ajouter</button>
    </div>
    <table><thead><tr><th>Code</th><th>Nom</th><th>Type</th><th>UoM</th></tr></thead><tbody>
      {data?.map((p:any)=> (<tr key={p.id}><td>{p.code}</td><td>{p.name}</td><td>{p.type}</td><td>{p.uom}</td></tr>))}
    </tbody></table>
  </div>);
}