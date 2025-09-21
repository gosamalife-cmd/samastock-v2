'use client';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';

export default function StockPage(){
  const { data } = useQuery({
    queryKey:['stock'],
    queryFn: async ()=> {
      const { data, error } = await supabase.from('stock_levels').select('product_id,location_id,qty,avg_cost,products(code,name)');
      if (error) throw error;
      return data;
    }
  });
  return (<div>
    <h1>Stock (tous emplacements)</h1>
    <table><thead><tr><th>Code</th><th>Nom</th><th>Emplacement</th><th>Qté</th><th>CUMP</th></tr></thead><tbody>
      {data?.map((s:any,i:number)=> (<tr key={i}><td>{s.products?.code}</td><td>{s.products?.name}</td><td>{s.location_id===1?'ECONOMAT':(s.location_id===2?'CUISINE':s.location_id)}</td><td>{s.qty}</td><td>{s.avg_cost}</td></tr>))}
    </tbody></table>
  </div>);
}