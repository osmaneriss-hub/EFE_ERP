import {scaled,fmt} from "./money.server.js";
import {agingBuckets,classifyDueDate} from "./receivable-aging.js";

export function supplierInvoiceBalance(i){
  const gross=scaled(i.total_gross,2),paid=scaled(i.paid_amount,2),returned=scaled(i.returned_amount,2);
  const refundDue=scaled(i.refund_due_amount??i.refunded_amount,2),refunded=scaled(i.refunded_amount,2);
  return {gross,paid,returned,refundDue,refunded,open:gross-paid-returned+refundDue,refundOpen:refundDue-refunded};
}

export async function supplierPayables(store,partyId,today){
  const party=await store.entities.Party.get(partyId);
  if(!["supplier","both"].includes(party.party_type))throw Error("Tedarikçi cari seçin.");
  const result=await store.entities.PurchaseInvoice.filter({party_id:partyId,status:"posted"});
  const details=[],issues=[];
  for(const i of result.items??result){
    if(i.party_id!==partyId||i.status!=="posted")continue;
    const amounts=supplierInvoiceBalance(i);
    const aging=classifyDueDate(i.due_date,today);
    if(amounts.open<0n||amounts.refundOpen<0n)issues.push({doc_no:i.doc_no,reason:"Negatif borç veya iade alacağı; mutabakat gerekli."});
    if(amounts.open<=0n&&amounts.refundOpen<=0n)continue;
    if(amounts.open>0n&&aging.bucket==="unknown")issues.push({doc_no:i.doc_no,reason:"Vade tarihi belirsiz."});
    if(i.refund_due_amount==null&&amounts.refunded>0n)issues.push({doc_no:i.doc_no,reason:"Eski iade alacağı alanı; kaynak mutabakatı gerekli."});
    details.push({id:i.id,doc_no:i.doc_no,date:i.invoice_date,currency:i.currency??"TRY",...aging,...Object.fromEntries(Object.entries(amounts).map(([key,value])=>[key,fmt(value)]))});
  }
  details.sort((a,b)=>(b.days??-Infinity)-(a.days??-Infinity)||String(a.doc_no).localeCompare(String(b.doc_no),"tr")||a.id.localeCompare(b.id));
  const sum=(rows,key)=>fmt(rows.reduce((total,row)=>total+scaled(row[key],2),0n));
  const debts=details.filter(row=>row.open>0),refunds=details.filter(row=>row.refundOpen>0);
  const aging=agingBuckets.map(bucket=>{const rows=debts.filter(r=>r.bucket===bucket);return {bucket,count:rows.length,open:sum(rows,"open")};});
  return {date:today,details,aging,issues,summary:{open:sum(debts,"open"),overdue:sum(debts.filter(r=>r.days>0),"open"),refundOpen:sum(refunds,"refundOpen")}};
}
