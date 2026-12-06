import {useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import EntityFormDialog from "@/components/EntityFormDialog";
import {useAuth} from "@/lib/AuthContext";
import {getProductLinks,putProductAlternative,getProductSuppliers,putProductSupplier} from "@/lib/product-trade-fns";
const tabs={alternatives:"Muadil ürünler",boms:"Reçeteler",suppliers:"Tedarikçiler",supplierContracts:"Tedarikçi sözleşmeleri",supplierMaster:"Tedarikçi ürün tanımları"};
const columns={
 supplierMaster:[["party_name","Tedarikçi"],["supplier_code","Tedarikçi ürün kodu"],["unit","Birim"],["lead_days","Termin gün"],["is_active","Etkin"],["usable","Uygun"]],
 alternatives:[["code","Ürün kodu"],["name","Ürün adı"],["unit","Birim"],["is_active","Etkin"],["usable","Uygun"],["note","Açıklama"]],
 boms:[["revision","Revizyon"],["output_qty","Reçete çıktı miktarı"],["code","Bileşen kodu"],["name","Bileşen"],["qty","Miktar"],["unit","Birim"],["component_bom_id","Alt reçete kimliği"]],
 suppliers:[["party_name","Tedarikçi"],["is_active","Etkin"],["count","Kesin alış faturası"],["last_date","Son tarih"],["last_doc_no","Son belge"]],
 supplierContracts:[["doc_no","Sözleşme"],["party_name","Tedarikçi"],["status","Durum"],["valid_from","Başlangıç"],["valid_to","Bitiş"],["revision","Revizyon"],["unit_cost","Birim TL"],["min_qty","Asgari"],["max_qty","Taahhüt"],["remaining_qty","Kalan"],["lead_days","Termin gün"],["payment_term_days","Vade gün"]],
};
const display=v=>v==null||v===""?"—":typeof v==="boolean"?(v?"Evet":"Hayır"):typeof v==="number"?v.toLocaleString("tr-TR",{maximumFractionDigits:6}):String(v);
export default function ProductLinksPanel({productId,sections}){
 const {user}=useAuth(),cache=useQueryClient();
 const scope=["product-links",user?.company_id,user?.id,user?.role,productId];
 const [tab,setTab]=useState(sections?.[0]??"alternatives"),[edit,setEdit]=useState(null),[page,setPage]=useState(0),[picked,setPicked]=useState(null);
 const query=useQuery({queryKey:scope,queryFn:()=>getProductLinks({data:{product_id:productId}}),enabled:Boolean(user)});
 const supplierScope=["product-suppliers",...scope.slice(1)];
 const supplierQuery=useQuery({queryKey:supplierScope,queryFn:()=>getProductSuppliers({data:{product_id:productId}}),enabled:Boolean(user&&tab==="supplierMaster")});
 const data=query.data;
 const rows=tab==="supplierMaster"?(supplierQuery.data??[]):tab==="boms"?(data?.boms??[]).flatMap(b=>b.lines.map((line,i)=>({...line,revision:b.revision,output_qty:b.output_qty,id:b.id+":"+i}))):data?.[tab]??[];
 const last=Math.max(0,Math.ceil(rows.length/50)-1),current=Math.min(page,last),cols=columns[tab];
 const rowKey=r=>r.id??r.party_id;
 const selected=rows.find(r=>rowKey(r)===picked);
 const activeField={name:"is_active",label:"Etkin",type:"boolean",defaultValue:true,options:[{value:"true",label:"Etkin"},{value:"false",label:"Pasif"}]};
 const fields=tab==="supplierMaster"?[...(edit?.id?[]:[{name:"party_id",label:"Tedarikçi",type:"select",entity:"Party",required:true,accept:r=>r.party_type!=="customer"}]),{name:"supplier_code",label:"Tedarikçi ürün kodu",type:"text",required:true},{name:"lead_days",label:"Termin günü",type:"number",required:true},activeField]:[...(edit?.id?[]:[{name:"alternative_id",label:"Muadil ürün",type:"select",entity:"Product",required:true,accept:r=>r.id!==productId}]),{name:"note",label:"Açıklama",type:"text",required:false,clearable:true},activeField];
 return <section className="border-t text-xs" aria-label="Ürün ilişkileri">
 <header className="flex flex-wrap items-center gap-1 border-b bg-secondary p-1" role="tablist">{Object.entries(tabs).filter(([key])=>!sections||sections.includes(key)).map(([key,label])=><Button key={key} role="tab" aria-selected={key===tab} size="sm" variant={key===tab?"default":"ghost"} onClick={()=>{setTab(key);setPage(0);setPicked(null);setEdit(null);}}>{label}</Button>)}<Button size="sm" variant="outline" className="ml-auto" onClick={()=>{setPicked(null);if(tab==="supplierMaster")supplierQuery.refetch();else query.refetch();}}>Yenile</Button>{["alternatives","supplierMaster"].includes(tab)&&<Button size="sm" variant="outline" onClick={()=>setEdit({is_active:true,note:"",lead_days:0})}>Yeni tanım</Button>}</header>
 {(tab==="supplierMaster"?supplierQuery.isFetching:query.isFetching)&&<p className="p-2">Yükleniyor…</p>}{(tab==="supplierMaster"?supplierQuery.error:query.error)&&<p className="p-2 text-destructive" role="alert">{(tab==="supplierMaster"?supplierQuery.error:query.error).message}</p>}
 {(tab==="supplierMaster"?supplierQuery.data:data)&&<><div className="overflow-auto max-h-96"><table className="w-full whitespace-nowrap text-left"><thead className="sticky top-0 bg-muted"><tr>{cols.map(([key,label])=><th key={key} className="px-2 py-1">{label}</th>)}<th>İşlem</th></tr></thead><tbody>{rows.slice(current*50,current*50+50).map(r=><tr key={rowKey(r)} className="border-b odd:bg-secondary/20">{cols.map(([key])=><td key={key} className="px-2 py-1 tabular-nums">{display(r[key])}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>setPicked(rowKey(r))}>İzle</Button>{["alternatives","supplierMaster"].includes(tab)&&<Button size="sm" variant="ghost" onClick={()=>setEdit(r)}>Düzenle</Button>}</td></tr>)}</tbody></table></div>
 {!rows.length&&<p className="p-2">İlişkili kayıt yok.</p>}<nav className="flex items-center gap-2 p-1"><Button size="sm" variant="outline" disabled={!current} onClick={()=>{setPage(current-1);setPicked(null);}}>Önceki</Button><span>{rows.length} kayıt · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current>=last} onClick={()=>{setPage(current+1);setPicked(null);}}>Sonraki</Button></nav>
 {selected&&<div className="border-t p-2"><div className="flex justify-between"><strong>Kayıt ayrıntısı</strong><Button size="sm" variant="ghost" onClick={()=>setPicked(null)}>Kapat</Button></div><dl className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{cols.map(([key,label])=><div key={key} className="flex justify-between gap-2 border-b"><dt>{label}</dt><dd>{display(selected[key])}</dd></div>)}</dl></div>}
 </>}
 <p className="px-2 py-1 text-muted-foreground">{tab==="supplierMaster"?"Tedarikçi kodu ve termin yeni alış siparişine kayıt anında aktarılır; termin tahmindir, teyit edilmiş teslim tarihi değildir.":tab==="alternatives"?"Muadil tanımı yönlüdür, otomatik ürün değişimi yapmaz. Uygunluk etkinlik ve temel birimle sınırlıdır.":tab==="boms"?"Kayıtlı üretim reçeteleri; burada değiştirilmez. Fire ve çok seviyeli açılım hesaplanmaz.":tab==="suppliers"?"Kesinleşmiş alış faturalarından türetilen geçmiş; onaylı tedarikçi listesi değildir.":"Mevcut sözleşme motorunun ürün satırları ve kalan taahhüdü; sözleşme ekranında yönetilir."}</p>
 {edit&&<EntityFormDialog open title={tab==="supplierMaster"?"Tedarikçi ürün tanımı":"Muadil ürün"} fields={fields} initial={edit} onOpenChange={v=>{if(!v)setEdit(null);}} onSubmit={async values=>{if(tab==="supplierMaster"){await putProductSupplier({data:{product_id:productId,party_id:edit.party_id??values.party_id,id:edit.id,supplier_code:values.supplier_code,lead_days:values.lead_days,is_active:values.is_active}});await cache.invalidateQueries({predicate:q=>["product-suppliers","purchase-supplier-snapshot"].includes(q.queryKey[0])});setPicked(null);return;}await putProductAlternative({data:{product_id:productId,alternative_id:edit.alternative_id??values.alternative_id,id:edit.id,is_active:values.is_active,note:values.note??""}});await cache.invalidateQueries({queryKey:scope});await cache.invalidateQueries({queryKey:["purchase-grid"]});setPicked(null);}}/>}
 </section>;
}
