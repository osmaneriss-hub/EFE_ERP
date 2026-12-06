import {useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/lib/AuthContext";
import EntityFormDialog from "@/components/EntityFormDialog";
import {getProductComposition,putProductComposition} from "@/lib/product-trade-fns";
const labels={deposit:"Depozito / iade edilebilir ambalaj",bundle:"Karma koli / paket bileşeni"};
export default function ProductCompositionPanel({productId,initialKind="deposit"}){
  const {user}=useAuth(),cache=useQueryClient();
  const [kind,setKind]=useState(initialKind),[edit,setEdit]=useState(null),[page,setPage]=useState(0);
  const key=["product-composition",user?.company_id,user?.id,user?.role,productId];
  const q=useQuery({queryKey:key,queryFn:()=>getProductComposition({data:{product_id:productId}}),enabled:Boolean(user)});
  const rows=(q.data??[]).filter(r=>r.kind===kind),last=Math.max(0,Math.ceil(rows.length/50)-1),current=Math.min(page,last);
  const fields=[...(edit?.id?[]:[{name:"component_id",label:"Bağlı ürün",type:"select",entity:"Product",required:true,accept:r=>r.id!==productId}]),{name:"qty",label:"Bir temel ürün için bağlı ürün miktarı",type:"number",required:true},{name:"is_active",label:"Etkin",type:"boolean"},{name:"reason",label:"İşlem gerekçesi",type:"textarea",required:true}];
  return <section className="border-t text-xs" aria-label="Depozito ve paket ilişkileri">
    <header className="flex flex-wrap gap-1 border-b bg-secondary p-1">{Object.entries(labels).map(([k,label])=><Button key={k} size="sm" variant={kind===k?"default":"ghost"} onClick={()=>{setKind(k);setPage(0);setEdit(null);}}>{label}</Button>)}<Button className="ml-auto" size="sm" variant="outline" onClick={()=>q.refetch()}>Yenile</Button><Button size="sm" onClick={()=>setEdit({qty:1,is_active:true,reason:""})}>Yeni ilişki</Button></header>
    {q.isPending&&<p className="p-2">Yükleniyor…</p>}{q.error&&<p role="alert" className="p-2 text-destructive">{q.error.message}</p>}
    {q.data&&<><div className="overflow-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-muted"><tr>{["Yön","Kod","Ürün","Miktar","Miktar birimi","Durum","Etkinlik kontrolü","Gerekçe","İşlem"].map(h=><th key={h} className="px-2 py-1">{h}</th>)}</tr></thead><tbody>{rows.slice(current*50,current*50+50).map(r=><tr key={r.id} className="border-b odd:bg-secondary/20"><td className="px-2">{r.direction==="out"?"İçerir":"Kullanıldığı ürün"}</td><td>{r.code}</td><td>{r.name}</td><td>{r.qty}</td><td>{r.unit}</td><td>{r.is_active?"Etkin":"Pasif"}</td><td>{r.usable?"Etkin ürünler":"Kontrol gerekli"}</td><td title={r.reason}>{r.reason}</td><td>{r.direction==="out"&&<Button size="sm" variant="ghost" onClick={()=>setEdit({...r,reason:""})}>Düzenle</Button>}</td></tr>)}</tbody></table></div>
    {!rows.length&&<p className="p-2">İlişki bulunamadı.</p>}<nav className="flex gap-2 items-center p-1"><Button size="sm" variant="outline" disabled={!current} onClick={()=>setPage(current-1)}>Önceki</Button><span>{rows.length} kayıt · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current>=last} onClick={()=>setPage(current+1)}>Sonraki</Button></nav></>}
    <p className="p-2 text-muted-foreground">Ana veri ilişkisi: otomatik stok sarfı, faturalama, depozito tahsilatı veya iade hareketi oluşturmaz. Ters yön yalnız izleme içindir.</p>
    {edit&&<EntityFormDialog open title={labels[kind]} fields={fields} initial={edit} onOpenChange={v=>{if(!v)setEdit(null);}} onSubmit={async data=>{await putProductComposition({data:{id:edit.id,product_id:productId,component_id:edit.component_id??data.component_id,kind,qty:data.qty,is_active:data.is_active,reason:data.reason}});await cache.invalidateQueries({queryKey:["product-composition"]});await cache.invalidateQueries({queryKey:["purchase-grid"]});setEdit(null);}}/>}
  </section>;
}
