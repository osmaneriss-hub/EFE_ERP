import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import {getSupplierPayables} from "@/lib/governance-fns";
import {formatTRY} from "@/lib/format";
import {gridCsv} from "@/lib/grid-tools";
import RelatedRecords from "@/components/erp/RelatedRecords";

const labels={not_due:"Vadesi gelmemiş",d30:"1–30 gün",d60:"31–60 gün",d90:"61–90 gün",d90p:"91+ gün",unknown:"Vade belirsiz"};
const columns=[["doc_no","Fatura"],["date","Tarih"],["due_date","Vade"],["currency","Döviz"],["gross","Brüt TL"],["paid","Ödenen TL"],["returned","İade TL"],["refundDue","İade alacağı TL"],["refunded","Geri alınan TL"],["open","Açık borç TL"],["refundOpen","Bekleyen geri ödeme TL"]];
const money=new Set(columns.slice(4).map(([key])=>key));
export default function SupplierPayables({row}){
 const {user}=useAuth();
 if(!permits(user,"purchase:read"))return null;
 return <Panel key={JSON.stringify([user.company_id,user.id,user.role,row.id])} row={row} user={user}/>;
}
function Panel({row,user}){
 const [bucket,setBucket]=useState("all"),[page,setPage]=useState(0),[selected,setSelected]=useState(null);
 const q=useQuery({queryKey:["supplier-payables",user.company_id,user.id,user.role,row.id],queryFn:()=>getSupplierPayables({data:{party_id:row.id}})});
 const data=q.data;
 const rows=(data?.details??[]).filter(r=>bucket==="all"||(bucket==="refund"?r.refundOpen>0:r.open>0&&r.bucket===bucket));
 const last=Math.max(0,Math.ceil(rows.length/50)-1),current=Math.min(page,last),picked=rows.find(r=>r.id===selected);
 const choose=value=>{setBucket(value);setPage(0);setSelected(null);};
 const download=()=>{const url=URL.createObjectURL(new Blob(["\uFEFF"+gridCsv(columns.map(([key,label])=>({key,label})),rows)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="efe-tedarikci-acik-borc.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 return <section className="rounded border bg-card text-xs">
 <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-secondary px-2 py-1.5"><strong>Tedarikçi borcu · {row.code} · {row.legal_name}</strong><Button size="sm" variant="outline" onClick={()=>{setSelected(null);q.refetch();}}>Yenile</Button></header>
 {q.isPending&&<p className="p-2">Yükleniyor…</p>}{q.error&&<p className="p-2 text-destructive" role="alert">{q.error.message}</p>}
 {data&&<div className="grid gap-2 p-2"><p className="text-muted-foreground">Güncel kayıtlı TL belge bakiyeleri · {data.date}. Bekleyen iade alacağı borçtan ayrı; geçmiş dönem, kur değerlemesi veya 320 hesap mutabakatı değildir.</p>
 <dl className="grid gap-2 sm:grid-cols-3">{[["open","Açık borç"],["overdue","Gecikmiş borç"],["refundOpen","Bekleyen iade alacağı"]].map(([key,label])=><div className="flex justify-between border-b" key={key}><dt>{label}</dt><dd className="font-semibold">{formatTRY(data.summary[key])}</dd></div>)}</dl>
 <div className="flex flex-wrap gap-1">{data.aging.map(r=><Button size="sm" key={r.bucket} variant={bucket===r.bucket?"default":"outline"} onClick={()=>choose(r.bucket)}>{labels[r.bucket]} · {r.count} · {formatTRY(r.open)}</Button>)}</div>
 <div className="flex gap-2 items-center"><label>Filtre <select value={bucket} onChange={e=>choose(e.target.value)} className="border rounded bg-card p-1"><option value="all">Tümü</option><option value="refund">Bekleyen iade alacağı</option>{Object.entries(labels).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label><Button size="sm" variant="outline" disabled={q.isFetching} onClick={download}>Filtreli CSV</Button></div>
 <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-muted"><tr>{columns.map(([key,label])=><th className="px-2 py-1" key={key}>{label}</th>)}<th>İşlem</th></tr></thead><tbody>{rows.slice(current*50,current*50+50).map(r=><tr key={r.id} className="border-b odd:bg-secondary/20">{columns.map(([key])=><td key={key} className="px-2 py-1 tabular-nums">{money.has(key)?formatTRY(r[key]):r[key]??"—"}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>setSelected(s=>s===r.id?null:r.id)}>İzle</Button></td></tr>)}</tbody></table></div>
 {!rows.length&&<p>Kayıt bulunamadı.</p>}<nav className="flex gap-2 items-center"><Button size="sm" variant="outline" disabled={!current} onClick={()=>{setPage(current-1);setSelected(null);}}>Önceki</Button><span>{rows.length} belge · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current>=last} onClick={()=>{setPage(current+1);setSelected(null);}}>Sonraki</Button></nav>
 {picked&&<RelatedRecords entity="PurchaseInvoice" row={picked}/>}
 {!!data.issues.length&&<div role="status" className="border rounded p-2"><strong>Mutabakat uyarıları</strong>{data.issues.map((r,i)=><p key={i}>{r.doc_no} · {r.reason}</p>)}</div>}</div>}
 </section>;
}
