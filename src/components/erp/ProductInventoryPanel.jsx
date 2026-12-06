import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {useAuth} from "@/lib/AuthContext";
import {getProductInventoryView,getProductTracePage} from "@/lib/product-trade-fns";
const columns={
  stock:[["warehouse_name","Depo"],["location","Raf"],["physical","Fiziki"],["held","Bloke"],["expired","SKT geçmiş"],["eligible","Satışa uygun"],["negative","Negatif lot"]],
  trace:[["movement_date","Tarih"],["doc_no","Belge"],["movement_type","Tür"],["warehouse_name","Depo"],["location_code","Raf"],["serial_no","Seri"],["serial_sequence","Sıra"],["lot_no","Lot"],["expiry_date","SKT"],["qty","Miktar"]],
  cost:[["movement_date","Tarih"],["doc_no","Kaynak belge"],["doc_type","Kaynak türü"],["warehouse_name","Depo"],["qty","Miktar"],["unit_cost","Birim maliyet TL"],["total_cost","Hareket maliyeti TL"]],
};
const number=value=>Number(value).toLocaleString("tr-TR",{maximumFractionDigits:6});
const labels={stock:"Depo bazlı stoklar",trace:"Seri ve lot hareketleri",cost:"Maliyet geçmişi"};
export default function ProductInventoryPanel({productId,sections}){
  const {user}=useAuth();
  const [tab,setTab]=useState(sections?.[0]??"stock"),[search,setSearch]=useState(""),[term,setTerm]=useState(""),[offset,setOffset]=useState(0),[picked,setPicked]=useState(null);
  const identity=[user?.company_id,user?.id,user?.role,productId];
  const summary=useQuery({queryKey:["product-inventory",...identity],queryFn:()=>getProductInventoryView({data:{product_id:productId}}),enabled:Boolean(user)});
  const history=useQuery({queryKey:["product-trace",...identity,tab,term,offset],queryFn:()=>getProductTracePage({data:{product_id:productId,mode:tab,search:term,offset}}),enabled:Boolean(user&&tab!=="stock")});
  const query=tab==="stock"?summary:history,data=summary.data,rows=query.data?.rows??[];
  const cols=columns[tab],selected=tab!=="stock"?rows.find(r=>r.id===picked):null;
  return <section className="border-t text-xs" aria-label="Ürün stok ve maliyet ayrıntıları">
    <header className="flex flex-wrap items-center gap-1 border-b bg-secondary p-1">{Object.entries(labels).filter(([key])=>!sections||sections.includes(key)).map(([key,label])=><Button key={key} role="tab" aria-selected={key===tab} size="sm" variant={key===tab?"default":"ghost"} onClick={()=>{setTab(key);setOffset(0);setPicked(null);setSearch("");setTerm("");}}>{label}</Button>)}<Button className="ml-auto" size="sm" variant="outline" onClick={()=>{setPicked(null);summary.refetch();if(tab!=="stock")history.refetch();}}>Yenile</Button></header>
    {data&&<><div className="grid gap-x-3 gap-y-1 border-b p-2 sm:grid-cols-2 xl:grid-cols-4">{[["Fiziki stok",data.totals.physical],["Satışa uygun",data.totals.eligible],["Ürün rezervasyonu",data.totals.reserved],["Serbest stok",data.totals.free],["Bloke",data.totals.held],["SKT geçmiş (bloke hariç)",data.totals.expired],["Negatif lot",data.totals.negative],["Güncel ortalama maliyet TL",data.averageCost]].map(([label,value])=><div key={label} className="flex justify-between gap-2 border-b"><span>{label}</span><strong className="tabular-nums">{number(value)}</strong></div>)}</div><p className="px-2 py-1 text-muted-foreground">Birim: {data.unit} · {data.today}. Rezervasyon ürün toplamındadır, depo/raf bazında tahsis edilmiş değildir. Satışa uygun stok etkin ana depolarda blokeli ve SKT geçmiş lotları dışlar. Ortalama maliyet mevcut maliyet motorundan gelir; sıfır/negatif toplam stokta kart alış fiyatı kullanılabilir.</p></>}
    {tab!=="stock"&&<form className="flex gap-1 px-2 py-1" onSubmit={e=>{e.preventDefault();setTerm(search.trim());setOffset(0);setPicked(null);}}><Input className="h-8" aria-label="Belge, depo, lot veya seri ara" value={search} maxLength={150} onChange={e=>setSearch(e.target.value)}/><Button size="sm" type="submit">Ara</Button><Button size="sm" type="button" variant="outline" onClick={()=>{setSearch("");setTerm("");setOffset(0);setPicked(null);}}>Temizle</Button></form>}
    {query.isFetching&&<p className="p-2">Yükleniyor…</p>}{query.error&&<p className="p-2 text-destructive" role="alert">{query.error.message}</p>}
    {query.data&&<><div className="overflow-auto max-h-96"><table className="w-full text-left whitespace-nowrap"><thead className="sticky top-0 bg-muted"><tr>{cols.map(([key,label])=><th key={key} className="px-2 py-1">{label}</th>)}{tab!=="stock"&&<th>İşlem</th>}</tr></thead><tbody>{rows.map((row,i)=><tr key={row.id??JSON.stringify([row.warehouse_id,row.location,i])} className="border-b odd:bg-secondary/20">{cols.map(([key])=><td key={key} className="px-2 py-1 tabular-nums">{typeof row[key]==="number"?number(row[key]):row[key]??"—"}</td>)}{tab!=="stock"&&<td><Button size="sm" variant="ghost" onClick={()=>setPicked(v=>v===row.id?null:row.id)}>İzle</Button></td>}</tr>)}</tbody></table></div>{!rows.length&&<p className="p-2">Kayıt yok.</p>}
      {tab!=="stock"&&<nav className="flex items-center gap-2 p-1"><Button size="sm" variant="outline" disabled={!query.data.start||query.isFetching} onClick={()=>{setOffset(query.data.start-query.data.size);setPicked(null);}}>Önceki</Button><span>{query.data.total?query.data.start+1:0}–{query.data.start+rows.length} / {query.data.total}</span><Button size="sm" variant="outline" disabled={query.data.start+query.data.size>=query.data.total||query.isFetching} onClick={()=>{setOffset(query.data.start+query.data.size);setPicked(null);}}>Sonraki</Button></nav>}
      {selected&&<div className="border-t p-2"><div className="flex justify-between"><strong>Kayıtlı hareket · {selected.doc_no}</strong><Button size="sm" variant="ghost" onClick={()=>setPicked(null)}>Kapat</Button></div><dl className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{cols.map(([key,label])=><div key={key} className="flex justify-between gap-2 border-b"><dt>{label}</dt><dd>{typeof selected[key]==="number"?number(selected[key]):selected[key]??"—"}</dd></div>)}</dl></div>}</>}
    {tab==="cost"&&<p className="p-2 text-muted-foreground">Kayıtlı stok hareketi TL maliyetleri; kaynak belgenin döviz kuru veya tarihsel ağırlıklı ortalama maliyeti değildir.</p>}
  </section>;
}
