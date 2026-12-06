import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/lib/AuthContext";
import {getCardAuditPage} from "@/lib/card-audit-fns";
const entities={Product:"Ürün",ProductUnit:"Birim",ProductBarcode:"Barkod",ProductPrice:"Fiyat",ProductAlternative:"Muadil",ProductSupplier:"Tedarikçi ürün tanımı",BillOfMaterials:"Reçete",Party:"Cari",PartyAddress:"Adres",PartyContact:"Yetkili kişi",RepresentativePlan:"Temsilci planı"};
const actions={create:"Oluşturma",update:"Güncelleme",delete:"Silme"};
const display=value=>value==null?"—":typeof value==="boolean"?(value?"Evet":"Hayır"):typeof value==="object"?JSON.stringify(value):String(value);
export default function CardAuditPanel({entity,recordId}){
 const {user}=useAuth();
 const [open,setOpen]=useState(false),[action,setAction]=useState("all"),[cursors,setCursors]=useState([null]),[selected,setSelected]=useState(null);
 const before=cursors.at(-1);
 const query=useQuery({queryKey:["card-audit",user?.company_id,user?.id,user?.role,entity,recordId,action,before],enabled:Boolean(user&&open),queryFn:()=>getCardAuditPage({data:{entity,record_id:recordId,action,before:before??undefined}})});
 const rows=query.data?.rows??[],picked=rows.find(r=>r.id===selected);
 function reset(){setCursors([null]);setSelected(null);}
 return <section className="rounded border bg-card text-xs" aria-label="Kart denetim geçmişi">
 <header className="flex justify-between gap-2 border-b bg-secondary px-2 py-1.5"><strong>Denetim geçmişi</strong><Button size="sm" variant="outline" aria-expanded={open} onClick={()=>{setOpen(v=>!v);reset();}}>{open?"Kapat":"Geçmişi aç"}</Button></header>
 {open&&<div className="grid gap-1 p-2">
 <div className="flex flex-wrap items-center gap-2"><label>İşlem <select className="h-8 rounded border bg-background" value={action} onChange={e=>{setAction(e.target.value);reset();}}><option value="all">Tümü</option>{Object.entries(actions).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><Button size="sm" variant="outline" onClick={()=>{if(before===null)query.refetch();reset();}}>Yenile</Button></div>
 {query.isFetching&&<p>Yükleniyor…</p>}{query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
 {query.data&&<><div className="overflow-auto max-h-96"><table className="w-full whitespace-nowrap text-left"><thead className="sticky top-0 bg-muted"><tr>{["Tarih / saat","Kullanıcı","Kayıt türü","İşlem","Değişiklik","Gerekçe","İşlem detayı"].map(label=><th key={label} className="px-2 py-1">{label}</th>)}</tr></thead><tbody>{rows.map(r=><tr className="border-b odd:bg-secondary/20" key={r.id}><td className="px-2 py-1">{r.created_date}</td><td className="px-2">{r.actor_name??r.actor_id??"—"}</td><td className="px-2">{entities[r.entity]??r.entity}</td><td className="px-2">{actions[r.action]??r.action}</td><td className="px-2">{r.changes.length} gösterilebilir alan</td><td className="px-2 max-w-64 truncate">{r.reason??"—"}</td><td><Button size="sm" variant="ghost" onClick={()=>setSelected(r.id)}>İzle</Button></td></tr>)}</tbody></table></div>
 {!rows.length&&<p>Kayıt bulunamadı.</p>}
 <nav className="flex items-center gap-2"><Button size="sm" variant="outline" disabled={cursors.length===1||query.isFetching} onClick={()=>{setCursors(c=>c.slice(0,-1));setSelected(null);}}>Önceki</Button><span>Sayfa {cursors.length} · {rows.length} kayıt</span><Button size="sm" variant="outline" disabled={!query.data.next||query.isFetching} onClick={()=>{setCursors(c=>[...c,query.data.next]);setSelected(null);}}>Sonraki</Button></nav>
 {picked&&<div className="border-t p-1"><div className="flex justify-between"><strong>Değişiklik #{picked.id} · {picked.record_id}</strong><Button size="sm" variant="ghost" onClick={()=>setSelected(null)}>Kapat</Button></div><div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-muted"><tr><th>Alan</th><th>Eski değer</th><th>Yeni değer</th></tr></thead><tbody>{picked.changes.map(c=><tr key={c.field} className="border-b align-top"><td>{c.field}</td><td className="break-all">{c.masked?"Gizli":display(c.before)}</td><td className="break-all">{c.masked?"Değişti (gizli)":display(c.after)}</td></tr>)}</tbody></table></div>{!picked.changes.length&&<p>Gösterilebilir alan değişikliği yok.</p>}</div>}</>}
 <p className="text-muted-foreground">Mevcut denetim kayıtları; yalnız kart ve seçili ilişkili ana veri türleri. Kişisel alanların değerleri maskelenir. Gerekçe kaydedilmemişse boş gösterilir. Belge hareket geçmişi ayrı ekranlardadır.</p></div>}
 </section>;
}
