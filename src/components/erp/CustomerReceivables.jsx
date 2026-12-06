import {gridCsv} from "@/lib/grid-tools";
import RelatedRecords from "@/components/erp/RelatedRecords";
import {useState} from "react";
import {Link} from "@tanstack/react-router";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import {formatTRY} from "@/lib/format";
import {getCustomerReceivables} from "@/lib/governance-fns";

const labels={not_due:"Vadesi gelmemiş",d30:"1–30 gün",d60:"31–60 gün",d90:"61–90 gün",d90p:"91+ gün",unknown:"Vade belirsiz"};
const tabs=[["risk","Risk ve limit"],["open","Açık faturalar"],["aging","Borç yaşlandırma"]];
const money=value=>value==null?"—":formatTRY(value);
const metrics=[["open","Açık fatura bakiyesi"],["orders","Açık sipariş riski"],["overdue","Vadesi geçen borç"],["risk","Toplam risk"],["limit","Tanımlı kredi limiti"],["available","Kullanılabilir limit"]];
const detailColumns=[["doc_no","Fatura"],["date","Tarih"],["due_date","Vade"],["days","Gecikme gün"],["currency","Belge dövizi"],["gross","Brüt TL"],["paid","Tahsil TL"],["returned","İade TL"],["refunded","Geri ödeme TL"],["open","Kalan TL"]];
const monetary=new Set(["gross","paid","returned","refunded","open"]);
export default function CustomerReceivables({row}){
  const {user}=useAuth();
  if(!user||!permits(user,"reports:read"))return null;
  if(row.party_type==="supplier")return null;
  return <Panel key={JSON.stringify([user.company_id,user.id,user.role,row.id])} row={row} user={user}/>;
}
function Panel({row,user}){
  const [tab,setTab]=useState("risk"),[bucket,setBucket]=useState("all"),[page,setPage]=useState(0),[selected,setSelected]=useState(null);
  const query=useQuery({queryKey:["customer-receivables",user.company_id,user.id,user.role,row.id],queryFn:()=>getCustomerReceivables({data:{party_id:row.id}})});
  const data=query.data,summary=data?.summary;
  const details=(data?.details??[]).filter(d=>bucket==="all"||d.bucket===bucket);
  const maxPage=Math.max(0,Math.ceil(details.length/50)-1),current=Math.min(page,maxPage);
  const viewed=details.find(d=>d.id===selected);
  const totals=data?.detailTotals?.[bucket]??{};
  function download(){
    if(!data)return;
    const csv=gridCsv(detailColumns.map(([key,label])=>({key,label})),details);
    const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="efe-acik-faturalar.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="rounded border bg-card text-xs" aria-label="Cari mali bilgiler">
    <header className="flex flex-wrap items-center justify-between gap-1 border-b bg-secondary px-2 py-1.5"><strong>Cari mali bilgiler · {row.code} · {row.legal_name}</strong><div className="flex flex-wrap gap-1">
      {permits(user,"ledger:read")&&<Button asChild size="sm" variant="outline"><Link to="/cariler/$partyId" params={{partyId:row.id}}>Cari ekstre</Link></Button>}
      <Button size="sm" variant="outline" onClick={()=>query.refetch()}>Yenile</Button></div></header>
    <div className="flex flex-wrap gap-1 border-b p-1" role="tablist" aria-label="Mali sekmeler">{tabs.map(([key,label])=><Button key={key} role="tab" aria-selected={key===tab} size="sm" variant={key===tab?"default":"ghost"} onClick={()=>{setTab(key);setBucket("all");setPage(0);setSelected(null);}}>{label}</Button>)}</div>
    {query.isPending&&<p className="p-2">Yükleniyor…</p>}{query.error&&<p role="alert" className="p-2 text-destructive">{query.error.message}</p>}
    {data&&<div className="p-2 grid gap-2">
      <p className="text-muted-foreground">Güncel belge bakiyeleri · {data.date} · TL defter tutarları. Cari ekstre bakiyesi, teminat, kur değerlemesi ve muhasebe mutabakatı değildir.</p>
      {!summary?<p>Müşteri alacak kaydı bulunamadı.</p>:tab==="risk"?<><dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2 xl:grid-cols-3">{metrics.map(([key,label])=><div key={key} className="flex justify-between gap-2 border-b py-1"><dt>{label}</dt><dd className={"font-semibold tabular-nums "+(key==="available"&&summary[key]<0?"text-destructive":"")}>{money(summary[key])}</dd></div>)}</dl>
        <p>{summary.limit<=0?"Pozitif kredi limiti tanımlı değil.":summary.available<0?"Kredi limiti aşılmış.":"Kredi limiti aşılmamış."}</p><p className="text-muted-foreground">Yaşlandırma 1 gün gecikmeden başlar; mevcut sipariş onay kontrolü ayrı 30 gün eşiğini kullanır. Belirsiz vadeler yaşlandırmada ayrı gösterilir.</p></>:tab==="aging"?
      <div className="overflow-x-auto"><table className="w-full whitespace-nowrap"><thead className="bg-muted"><tr>{["Vade aralığı","Belge sayısı","Borç TL","Alacak TL","Kalan TL","İşlem"].map(label=><th key={label} className="px-2 py-1 text-left">{label}</th>)}</tr></thead><tbody>{data.aging.map(r=><tr key={r.bucket} className="border-b"><td className="px-2 py-1">{labels[r.bucket]}</td><td className="px-2">{r.count}</td>{["debit","credit","open"].map(key=><td key={key} className="px-2 tabular-nums">{money(r[key])}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>{setTab("open");setBucket(r.bucket);setPage(0);setSelected(null);}}>İzle</Button></td></tr>)}</tbody></table></div>:
      <><div className="flex flex-wrap items-center gap-2"><Button size="sm" variant="outline" disabled={!data||query.isFetching} onClick={download}>Filtreli açık faturaları CSV aktar</Button><label className="flex items-center gap-2">Vade aralığı<select value={bucket} onChange={e=>{setBucket(e.target.value);setPage(0);setSelected(null);}} className="rounded border bg-background px-2 py-1"><option value="all">Tümü</option>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label></div>
      <div className="overflow-x-auto"><table className="w-full whitespace-nowrap"><thead className="bg-muted"><tr>{detailColumns.map(([key,label])=><th key={key} className="px-2 py-1 text-left">{label}</th>)}<th>İşlem</th></tr></thead><tbody>{details.slice(current*50,current*50+50).map(d=><tr key={d.id} className="border-b odd:bg-secondary/20">{detailColumns.map(([key])=><td key={key} className="px-2 py-1 tabular-nums">{monetary.has(key)?money(d[key]):d[key]??"—"}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>setSelected(s=>s===d.id?null:d.id)}>İzle</Button></td></tr>)}</tbody><tfoot className="bg-muted font-medium"><tr>{detailColumns.map(([key],i)=><td key={key} className="px-2 py-1 tabular-nums">{i===0?"Filtreli toplam":monetary.has(key)?money(totals[key]):""}</td>)}<td>{details.length} belge</td></tr></tfoot></table></div>
      {!details.length&&<p>Açık fatura bulunamadı.</p>}<nav className="flex gap-2 items-center"><Button size="sm" variant="outline" disabled={!current} onClick={()=>{setPage(current-1);setSelected(null);}}>Önceki</Button><span>{details.length} belge · Sayfa {current+1}/{maxPage+1}</span><Button size="sm" variant="outline" disabled={current>=maxPage} onClick={()=>{setPage(current+1);setSelected(null);}}>Sonraki</Button></nav>
      {viewed&&<div className="border rounded p-2"><div className="flex justify-between"><strong>Fatura bakiye detayı · {viewed.doc_no}</strong><Button variant="ghost" size="sm" onClick={()=>setSelected(null)}>Kapat</Button></div><dl className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{detailColumns.map(([key,label])=><div className="flex justify-between border-b" key={key}><dt>{label}</dt><dd>{monetary.has(key)?money(viewed[key]):viewed[key]??"—"}</dd></div>)}</dl><RelatedRecords entity="SalesInvoice" row={viewed}/></div>}</>}
      {!!data.issues.length&&<div className="border rounded p-2"><strong>Mutabakat uyarıları ({data.issues.length})</strong>{data.issues.map((issue,index)=><p key={index}>{issue.doc_no} · {issue.reason}</p>)}</div>}
    </div>}
  </section>;
}
