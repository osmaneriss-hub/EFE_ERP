import RelatedRecords from "@/components/erp/RelatedRecords";
import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import {formatTRY} from "@/lib/format";
import {gridCsv} from "@/lib/grid-tools";
import {getPartyStatement} from "@/lib/server-fns";
const columns=[["date","Tarih"],["doc_no","Belge"],["kind","Açıklama"],["link_status","Ödeme bağı"],["due_date","Vade"],["debit","Borç"],["credit","Alacak"],["balance","Bakiye"]];
const monetary=new Set(["debit","credit","balance"]);
const display=(row,key)=>row[key]==null?"—":key==="link_status"?(row[key]==="exact"?"Kimlik doğrulandı":"Eski referans · incele"):monetary.has(key)?formatTRY(row[key]):String(row[key]);
export default function CustomerStatement({row}){
  const {user}=useAuth();
  if(!permits(user,"ledger:read"))return null;
  return <StatementPanel key={JSON.stringify([user.company_id,user.id,user.role,row.id])} row={row} user={user}/>;
}
function StatementPanel({row,user}){
  const [open,setOpen]=useState(false);
  const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});
  const [period,setPeriod]=useState({from:today.slice(0,8)+"01",to:today});
  const [page,setPage]=useState(0),[selected,setSelected]=useState(null);
  const valid=Boolean(period.from&&period.to&&period.from<=period.to);
  const query=useQuery({queryKey:["customer-statement",user.company_id,user.id,user.role,row.id,period],queryFn:()=>getPartyStatement({data:{party_id:row.id,...period}}),enabled:open&&valid});
  const data=valid?query.data:null,lines=data?.lines??[],last=Math.max(0,Math.ceil(lines.length/50)-1),current=Math.min(page,last);
  const change=(key,value)=>{setPeriod(p=>({...p,[key]:value}));setPage(0);setSelected(null);};
  const picked=selected==null?null:lines[selected];
  function download(){
    if(!data)return;
    const url=URL.createObjectURL(new Blob(["\uFEFF"+gridCsv(columns.map(([key,label])=>({key,label})),lines)],{type:"text/csv;charset=utf-8"}));
    const anchor=document.createElement("a");anchor.href=url;anchor.download="efe-cari-ekstre.csv";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="rounded border bg-card text-xs" aria-label="Cari ekstre">
    <header className="flex flex-wrap items-center justify-between gap-1 border-b bg-secondary px-2 py-1.5"><strong>Cari ekstre · {row.code} · {row.legal_name}</strong><Button size="sm" variant="outline" aria-expanded={open} onClick={()=>{setOpen(v=>!v);setSelected(null);}}>{open?"Kapat":"Ekstreyi aç"}</Button></header>
    {open&&<div className="grid gap-2 p-2">
      <div className="flex flex-wrap items-end gap-2">
        { [["from","Başlangıç"],["to","Bitiş"]].map(([key,label])=><label key={key} className="grid gap-1">{label}<Input className="h-8" type="date" value={period[key]} onChange={e=>change(key,e.target.value)}/></label>)}
        <Button size="sm" variant="outline" disabled={!valid} onClick={()=>{setSelected(null);query.refetch();}}>Yenile</Button>
        <Button size="sm" variant="outline" disabled={!data||query.isFetching} onClick={download}>Dönem hareketlerini CSV aktar</Button>
      </div>
      {!valid&&<p role="alert">Geçerli bir tarih aralığı seçin.</p>}
      {valid&&query.isFetching&&<p>Yükleniyor…</p>}
      {valid&&query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
      {data&&<><dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2 xl:grid-cols-4">{[["Devir",data.opening],["Dönem borç",data.totals.debit],["Dönem alacak",data.totals.credit],["Kapanış",data.closing]].map(([label,amount])=><div key={label} className="flex justify-between gap-2 border-b py-1"><dt>{label}</dt><dd className="font-semibold tabular-nums">{formatTRY(amount)}</dd></div>)}</dl>
      <p className="text-muted-foreground">Seçili tarih aralığındaki mevcut ticari belge ekstresi; genel muhasebe hesap mutabakatı değildir.</p>
      {!!(data.paymentWarnings?.legacy||data.paymentWarnings?.unresolved)&&<p role="status" className="border rounded p-2">Tüm kayıt geçmişi: {data.paymentWarnings.legacy} eski tekil belge referanslı ödeme bakiyeye dahil (kimlik doğrulanmadı); {data.paymentWarnings.unresolved} çelişkili/belirsiz ödeme dışarıda. Mutabakat gerekli.</p>}
      <div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-muted"><tr>{columns.map(([key,label])=><th key={key} className="px-2 py-1">{label}</th>)}<th>İşlem</th></tr></thead><tbody>{lines.slice(current*50,current*50+50).map((item,index)=><tr key={current*50+index} className="border-b odd:bg-secondary/20">{columns.map(([key])=><td key={key} className="px-2 py-1 tabular-nums">{display(item,key)}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>setSelected(v=>v===current*50+index?null:current*50+index)}>İzle</Button></td></tr>)}</tbody></table></div>
      {!lines.length&&<p>Seçilen dönemde hareket yok.</p>}
      <nav className="flex items-center gap-2" aria-label="Ekstre sayfaları"><Button size="sm" variant="outline" disabled={!current} onClick={()=>{setPage(current-1);setSelected(null);}}>Önceki</Button><span>{lines.length} hareket · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current>=last} onClick={()=>{setPage(current+1);setSelected(null);}}>Sonraki</Button></nav>
      {picked&&<div className="rounded border p-2"><div className="flex justify-between"><strong>Ekstre hareketi · {picked.doc_no}</strong><Button size="sm" variant="ghost" onClick={()=>setSelected(null)}>Kapat</Button></div><dl className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{columns.map(([key,label])=><div key={key} className="flex justify-between gap-2 border-b"><dt>{label}</dt><dd>{display(picked,key)}</dd></div>)}</dl>{picked.source_id&&<RelatedRecords entity={picked.source_entity} row={{id:picked.source_id,doc_no:picked.doc_no,source:"purchase_payment"}}/>}</div>}</>}
    </div>}
  </section>;
}
