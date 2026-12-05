import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {ResultTable} from './FinanceReports';
import {getInventoryHealth} from '@/lib/catalog-fns';

export function InventoryHealth(){
  const [days,setDays]=useState(30), [warnings,setWarnings]=useState(true);
  const query=useQuery({queryKey:['inventory-health',days],queryFn:()=>getInventoryHealth({data:{days}})});
  const rows=(query.data?.rows??[]).filter(r=>!warnings||r.short>0||r.expired>0||r.soon>0);
  return <section className="grid gap-3 border rounded-md p-4">
    <h2 className="text-lg font-semibold">Kullanılabilir stok ve SKT uyarıları</h2>
    <p className="text-sm text-muted-foreground">Aktif ana depolar, açık satış rezervasyonları ve ürün asgari stok seviyesi. Gelecek girişler dahil değildir.</p>
    <div className="flex flex-wrap gap-4"><label>SKT ufku <select value={days} onChange={e=>setDays(Number(e.target.value))} className="border rounded p-1"><option value={7}>7 gün</option><option value={30}>30 gün</option><option value={90}>90 gün</option></select></label><label><input type="checkbox" checked={warnings} onChange={e=>setWarnings(e.target.checked)}/> Sadece uyarılar</label></div>
    {query.isPending&&<p>Yükleniyor…</p>}{query.error&&<p role="alert">{query.error.message}</p>}
    {query.data&&<><p>{query.data.warehouseCount} ana depo · {query.data.today} – {query.data.horizon}</p><div className="overflow-x-auto"><ResultTable columns={[["code","Kod"],["name","Ürün"],["unit","Birim"],["usable","Uygun stok"],["reserved","Rezerve"],["free","Serbest"],["minimum","Asgari"],["short","Tamamlama ihtiyacı"],["expired","SKT geçmiş"],["soon","SKT yakın"]]} rows={rows}/></div>{!rows.length&&<p>Gösterilecek kayıt yok.</p>}</>}
  </section>;
}
