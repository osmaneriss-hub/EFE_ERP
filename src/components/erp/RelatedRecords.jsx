import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/lib/AuthContext";
import { formatQty, formatTRY } from "@/lib/format";
import { relatedTargets, relationLabels } from "@/lib/related-records";
import { getRelatedRecords } from "@/lib/related-records-fns";
import DocumentDetails from "@/components/erp/DocumentDetails";

const common=[["doc_no","Belge"],["party_name","Cari"],["status","Durum"]];
const cols={
  SalesOrder:[...common,["order_date","Tarih"],["total_gross","Brüt TL"]],
  DeliveryNote:[...common,["delivery_date","Tarih"],["order_no","Sipariş"],["total_qty","Miktar"],["invoice_no","Fatura"]],
  SalesInvoice:[...common,["invoice_date","Tarih"],["due_date","Vade"],["total_gross","Brüt TL"],["paid_amount","Tahsil"]],
  Collection:[...common,["collection_date","Tarih"],["amount","Tutar"],["unallocated","Dağıtılmamış"]],
  SalesReturn:[...common,["return_date","Tarih"],["total_gross","Brüt TL"]],
  PurchaseOrder:[...common,["order_date","Tarih"],["total_gross","Brüt TL"]],
  PurchaseInvoice:[...common,["invoice_date","Tarih"],["total_gross","Brüt TL"]],
  PurchaseReturn:[...common,["return_date","Tarih"],["invoice_no","Kaynak fatura"],["qty","Miktar"],["total_gross","Brüt TL"],["refund_due_amount","İade alacağı"],["refunded_amount","Geri alınan"]],
  StockMovement:[["doc_no","Belge"],["movement_date","Tarih"],["warehouse_name","Depo"],["lot_no","Lot"],["serial_no","Seri"],["qty","Miktar"],["movement_type","Tür"]],
  CashMovement:[["doc_no","Belge"],["movement_date","Tarih"],["party_name","Cari"],["account_name","Hesap"],["direction","Yön"],["amount","Tutar"],["applied_amount","Mahsup"],["source","Kaynak türü"],["ref_no","Referans"]],
  Cheque:[...common,["kind","Tür"],["direction","Yön"],["bank_name","Banka"],["due_date","Vade"],["amount","Tutar TL"]],
  ForeignMovement:[["doc_no","Belge"],["movement_date","Tarih"],["account_name","Banka hesabı"],["direction","Yön"],["currency","Döviz"],["foreign_amount","Döviz tutarı"],["exchange_rate","Kur"],["amount","TL karşılığı"],["reference","Referans"]],
  JournalEntry:[["doc_no","Fiş"],["entry_date","Tarih"],["status","Durum"],["total_debit","Borç"],["total_credit","Alacak"],["description","Açıklama"]],
};
const money=new Set(["total_gross","paid_amount","amount","unallocated","total_debit","total_credit","refund_due_amount","refunded_amount","applied_amount"]);
function cell(row,key){
  const value=row[key];if(value==null||value==="")return "—";
  if(key==="status")return <StatusBadge status={value}/>;
  return money.has(key)?formatTRY(value):typeof value==="number"?formatQty(value):String(value);
}
export default function RelatedRecords({entity,row,fixedTarget,depth=0}){
  const {user}=useAuth();
  const allowed=relatedTargets(user,entity).filter(t=>!(entity==="CashMovement"&&t==="PurchaseInvoice"&&row.source!=="purchase_payment"));
  const targets=fixedTarget?allowed.filter(t=>t===fixedTarget):allowed;
  if(!targets.length)return null;
  return <RelatedPanel key={JSON.stringify([user.company_id,user.id,user.role,entity,row.id,fixedTarget])} entity={entity} row={row} user={user} targets={targets} depth={depth}/>;
}
function RelatedPanel({entity,row,user,targets,depth}){
  const [active,setTab]=useState(targets[0]);
  const tab=targets.includes(active)?active:targets[0];
  const [offset,setOffset]=useState(0);
  const [selected,setSelected]=useState(null);
  const [follow,setFollow]=useState(false);
  const clearSelection=()=>{setSelected(null);setFollow(false);};
  const query=useQuery({queryKey:["related-records",user.company_id,user.id,user.role,entity,row.id,tab,offset],queryFn:()=>getRelatedRecords({data:{entity,id:row.id,target:tab,offset,limit:50}})});
  const result=query.data;
  const record=result?.rows.find(r=>r.id===selected);
  return <section className="rounded border bg-card text-xs" aria-label="İlişkili belgeler">
    <header className="border-b bg-secondary px-2 py-1.5 font-semibold">{relationLabels[tab]} · {row.doc_no??row.code??row.id}</header>
    {targets.length>1&&<div className="flex flex-wrap gap-1 border-b p-1" role="tablist" aria-label="İlişkili kayıt türü">{targets.map(t=><Button role="tab" aria-selected={t===tab} key={t} size="sm" variant={t===tab?"default":"ghost"} onClick={()=>{setTab(t);setOffset(0);clearSelection();}}>{relationLabels[t]}</Button>)}</div>}
    {entity==="Product"&&tab==="PurchaseReturn"&&<p className="px-2 py-1 text-muted-foreground">Kaynak alış faturasındaki ürün satırına bağlı iadeler. Belge tutarı iade kaydının tamamıdır.</p>}
    {entity==="Product"&&!["StockMovement","PurchaseReturn"].includes(tab)&&<p className="px-2 py-1 text-muted-foreground">Liste tutarları belgenin tamamına aittir. İzle bölümünde yalnız bu ürüne ait izinli kalemler gösterilir.</p>}
    {entity==="PurchaseInvoice"&&tab==="CashMovement"&&<p className="px-2 py-1 text-muted-foreground">Yalnız kaynak fatura ve cari kimliği birlikte kayıtlı tedarikçi ödemeleri. Eski kimliksiz ödemeler bu listede gösterilmez.</p>}
    {entity==="Party"&&tab==="CashMovement"&&<p className="px-2 py-1 text-muted-foreground">Yalnız kayıtlı cari kimliğiyle bağlı kasa/banka hareketleri. Eski kimliksiz ödemeler burada tahminle eşleştirilmez; ticari ekstre ayrı kapsamdır.</p>}
    {tab==="Cheque"&&<p className="px-2 py-1 text-muted-foreground">Kayıtlı çek/senet ve geçmiş ciro bağları; ters kayıt dahil. Bu liste güncel risk veya açık borç toplamı değildir.</p>}
    {entity==="Party"&&tab==="ForeignMovement"&&<p className="px-2 py-1 text-muted-foreground">Cari kimliği kayıtlı kasa hareketiyle çift yönlü doğrulanmış döviz kayıtları.</p>}
    {query.isPending&&<p className="p-2">Yükleniyor…</p>}
    {query.error&&<p className="p-2 text-destructive" role="alert">{query.error.message}</p>}
    {result&&<><div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-muted"><tr>{cols[tab].map(([k,label])=><th key={k} className="whitespace-nowrap border-b px-2 py-1">{label}</th>)}<th>İşlem</th></tr></thead>
    <tbody>{result.rows.map(r=><tr key={r.id} className="border-b odd:bg-secondary/20">{cols[tab].map(([k])=><td key={k} className="whitespace-nowrap px-2 py-1">{cell(r,k)}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>{setFollow(false);setSelected(s=>s===r.id?null:r.id);}}>İzle</Button></td></tr>)}</tbody></table></div>
    {!result.rows.length&&<p className="p-2 text-muted-foreground">İzinli ilişkili kayıt bulunamadı.</p>}
    <nav className="flex flex-wrap items-center gap-2 p-1" aria-label="İlişkili kayıt sayfaları"><Button size="sm" variant="outline" disabled={!result.offset} onClick={()=>{setOffset(result.offset-50);clearSelection();}}>Önceki</Button><span>{result.total?result.offset+1:0}–{result.offset+result.rows.length} / {result.total}</span><Button size="sm" variant="outline" disabled={result.offset+50>=result.total} onClick={()=>{setOffset(result.offset+50);clearSelection();}}>Sonraki</Button></nav>
    {record&&<div className="border-t p-2"><div className="flex items-center justify-between"><strong>İzle · {record.doc_no??record.id}</strong><Button size="sm" variant="ghost" onClick={clearSelection}>Kapat</Button></div><dl className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{cols[tab].map(([k,label])=><div key={k} className="flex justify-between gap-2 border-b"><dt>{label}</dt><dd>{cell(record,k)}</dd></div>)}</dl><DocumentDetails entity={tab} row={record}/>{depth<2&&relatedTargets(user,tab).length>0&&<div className="mt-2 border-t pt-1"><Button size="sm" variant="outline" aria-expanded={follow} onClick={()=>setFollow(v=>!v)}>{follow?"Bağlı belgeleri kapat":"Bağlı belgeleri aç"}</Button>{follow&&<div className="mt-1"><p className="py-1 text-muted-foreground">Kaynak: {record.doc_no??record.id}. Belge bağlamında izinli kayıtlar gösterilir; üst ürün filtresi bu alt belgeye uygulanmaz.</p><RelatedRecords key={JSON.stringify([tab,record.id])} entity={tab} row={record} depth={depth+1}/></div>}</div>}</div>}
    </>}
  </section>;
}
