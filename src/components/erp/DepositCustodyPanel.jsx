import {useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import {gridCsv} from "@/lib/grid-tools";
import RelatedRecords from "@/components/erp/RelatedRecords";
import DepositStockEvidence from "./DepositStockEvidence";
import {getDepositCustody,putDepositCustody,correctDepositCustody} from "@/lib/deposit-custody-fns";
const cols=[["movement_date","Tarih"],["invoice_no","Kaynak fatura"],["line_index","Satır indeksi"],["code","Kod"],["name","Ambalaj"],["unit","Birim"],["kind","Hareket"],["qty","Miktar"],["reason","Gerekçe"],["id","Hareket kimliği"],["reversal_of","Düzeltilen hareket"],["reversed_by","Ters kayıt kimliği"]];
const kindLabel={issue:"Teslim",return:"Geri alma",reverse_issue:"Teslim düzeltmesi",reverse_return:"Geri alma düzeltmesi"};
export default function DepositCustodyPanel({row}){
 const {user}=useAuth();
 if(!permits(user,"system:admin"))return null;
 return <Panel key={JSON.stringify([user.company_id,user.id,user.role,row.id])} user={user} row={row}/>;
}
function Panel({user,row}){
 const cache=useQueryClient(),key=["deposit-custody",user.company_id,user.id,user.role,row.id];
 const q=useQuery({queryKey:key,queryFn:()=>getDepositCustody({data:{party_id:row.id}})});
 const [form,setForm]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[search,setSearch]=useState(""),[page,setPage]=useState(0),[historyPage,setHistoryPage]=useState(0),[view,setView]=useState(null);
 const [stockView,setStockView]=useState(null);
 const data=q.data, matches=r=>[r.invoice_no,r.code,r.name].some(x=>String(x??"").toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr")));
 const sources=(data?.sources??[]).filter(matches),history=(data?.movements??[]).filter(matches);
 const begin=(r,kind)=>{setError("");setForm({invoice_id:r.invoice_id,line_index:r.line_index,component_id:r.component_id,kind,qty:"",reason:"",request_id:crypto.randomUUID(),label:r.invoice_no+" / "+r.name,limit:kind==="issue"?r.available:r.outstanding});};
 const correct=r=>{setError("");setForm({movement_id:r.id,kind:"correction",reason:"",request_id:crypto.randomUUID(),label:r.invoice_no+" / "+r.name+" / "+r.qty+" "+r.unit,limit:r.qty});};
 async function save(e){e.preventDefault();if(busy||!form)return;setBusy(true);setError("");try{const {label,limit,...input}=form;if(input.kind==="correction"){await correctDepositCustody({data:{party_id:row.id,movement_id:input.movement_id,reason:input.reason,request_id:input.request_id}});}else await putDepositCustody({data:{...input,qty:Number(input.qty),party_id:row.id}});await cache.invalidateQueries({queryKey:key});setForm(null);}catch(e){setError(e.message);}finally{setBusy(false);}}
 const csv=()=>{const url=URL.createObjectURL(new Blob(["\uFEFF"+gridCsv(cols.map(([key,label])=>({key,label})),history)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="efe-ambalaj-hareketleri.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const pager=(count,p,set)=> <div className="flex items-center gap-2"><Button size="sm" variant="outline" disabled={!p} onClick={()=>set(p-1)}>Önceki</Button><span>{count} kayıt · {p+1}/{Math.max(1,Math.ceil(count/50))}</span><Button size="sm" variant="outline" disabled={(p+1)*50>=count} onClick={()=>set(p+1)}>Sonraki</Button></div>;
 return <section className="rounded border text-xs"><header className="flex flex-wrap gap-2 items-center border-b bg-secondary p-2"><strong>{row.code} · Ambalaj emanet takibi</strong><Button size="sm" variant="outline" disabled={busy} onClick={()=>{setPage(0);setHistoryPage(0);q.refetch();}}>Yenile</Button></header>
 <p className="p-2 text-muted-foreground">Yalnız bu kayıt sisteminde açıkça teyit edilen fiziksel adetler. Fatura oranı teslimat kanıtı değildir. Depo stoğu, depozito tutarı, iade faturası veya muhasebe hareketi oluşturulmaz.</p>
 {q.isPending&&<p>Yükleniyor…</p>}{q.error&&<p role="alert">{q.error.message}</p>}
 {data&&<div className="grid gap-2 p-2">
 <div className="overflow-auto"><table className="w-full text-left"><thead className="bg-muted"><tr>{["Kod","Ambalaj","Birim","Teslim","Geri alınan","Açık emanet"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{data.balances.map(r=><tr className="border-b" key={JSON.stringify([r.component_id,r.unit])}>{["code","name","unit","issued","returned","outstanding"].map(k=><td key={k}>{r[k]}</td>)}</tr>)}</tbody></table></div>
 <p>Eski snapshot bilgisi olmayan kesin fatura satırı: {data.legacy}. Geçmiş hareketler tahmin edilmez.</p>
 <label>Fatura / ambalaj ara <input value={search} onChange={e=>{setSearch(e.target.value);setPage(0);setHistoryPage(0);setView(null);}} className="border rounded p-1 bg-card"/></label>
 <div className="overflow-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-muted"><tr>{["Fatura","Durum","Satır","Ambalaj","Kaynak üst sınır","Teslim","İade","Açık","Kalan teslim","İşlem"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{sources.slice(page*50,page*50+50).map(r=><tr className="border-b" key={JSON.stringify([r.invoice_id,r.line_index,r.component_id])}><td>{r.invoice_no}</td><td>{r.invoice_status}</td><td>{r.line_index+1}</td><td>{r.code} {r.name} ({r.unit})</td><td>{r.maximum}</td><td>{r.issued}</td><td>{r.returned}</td><td>{r.outstanding}</td><td>{r.available}</td><td><Button size="sm" variant="outline" disabled={busy||!!form||!r.available} onClick={()=>begin(r,"issue")}>Teslim teyidi</Button><Button size="sm" variant="outline" disabled={busy||!!form||!r.outstanding} onClick={()=>begin(r,"return")}>Geri alma</Button><Button size="sm" variant="ghost" onClick={()=>setView({id:r.invoice_id,doc_no:r.invoice_no})}>İzle</Button></td></tr>)}</tbody></table></div>
 {pager(sources.length,page,setPage)}
 {form&&<form className="border rounded p-2 flex flex-wrap items-end gap-2" onSubmit={save}><strong>{form.kind==="correction"?"Hatalı hareketi tamamen ters kaydet":form.kind==="issue"?"Teslim teyidi":"Fiziksel geri alma"} · {form.label}</strong>{form.kind!=="correction"&&<label>Miktar <input required type="number" step="1" min="1" max={form.limit} value={form.qty} disabled={busy} onChange={e=>setForm({...form,qty:e.target.value})} className="border bg-card p-1 w-24"/></label>}<label>Gerekçe <input required minLength={5} maxLength={240} disabled={busy} value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} className="border bg-card p-1"/></label><Button size="sm" type="submit" disabled={busy}>Teyit kaydet</Button><Button size="sm" type="button" variant="outline" disabled={busy} onClick={()=>setForm(null)}>Vazgeç</Button>{error&&<p role="alert">{error}</p>}</form>}
 {stockView&&<DepositStockEvidence key={stockView.id} partyId={row.id} movement={history.find(m=>m.id===stockView.id)??stockView} onClose={()=>setStockView(null)}/>}
 {view&&<RelatedRecords entity="SalesInvoice" row={view}/>}
 <div className="flex justify-between items-center"><strong>Hareket geçmişi</strong><Button size="sm" variant="outline" onClick={csv}>Filtreli CSV</Button></div><div className="overflow-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-muted"><tr>{cols.map(([k,l])=><th key={k}>{l}</th>)}<th>İşlem</th></tr></thead><tbody>{history.slice(historyPage*50,historyPage*50+50).map(r=><tr className="border-b" key={r.id}>{cols.map(([k])=><td key={k}>{k==="kind"?kindLabel[r.kind]:r[k]}</td>)}<td>{["issue","return"].includes(r.kind)&&<Button size="sm" variant="outline" disabled={busy||!!form||!!r.reversed_by} onClick={()=>correct(r)}>{r.reversed_by?"Düzeltildi":"Ters kayıt"}</Button>}{["issue","return"].includes(r.kind)&&<Button size="sm" variant="ghost" onClick={()=>setStockView(r)}>Stok kanıtı</Button>}</td></tr>)}</tbody></table></div>{pager(history.length,historyPage,setHistoryPage)}
 {data.issues.map((r,i)=><p role="status" key={i}>{r.invoice_no} · {r.reason}</p>)}</div>}</section>;
}
