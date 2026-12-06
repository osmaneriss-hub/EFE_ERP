import {scaled,fmt} from "./money.server.js";
import {agingBuckets,classifyDueDate} from "./receivable-aging.js";

export function invoiceBalance(invoice){
  const gross=scaled(invoice.total_gross,2),paid=scaled(invoice.paid_amount,2),returned=scaled(invoice.returned_amount,2),refunded=scaled(invoice.refunded_amount,2);
  return {gross,paid,returned,refunded,open:gross-paid-returned+refunded};
}

export function openSalesInvoice(invoice,today){
  const amounts=invoiceBalance(invoice);
  const aging=classifyDueDate(invoice.due_date,today);
  return {...amounts,...aging};
}

export function summarizeOpenInvoices(details){
  const sums=Object.fromEntries(agingBuckets.map(bucket=>[bucket,{count:0,debit:0n,credit:0n}]));
  for(const doc of details){
    if(!Object.hasOwn(sums,doc.bucket))throw Error("Geçersiz vade dilimi.");
    const row=sums[doc.bucket];
    row.count++;
    row.debit+=scaled(doc.gross,2)+scaled(doc.refunded,2);
    row.credit+=scaled(doc.paid,2)+scaled(doc.returned,2);
  }
  return agingBuckets.map(bucket=>{
    const {count,debit,credit}=sums[bucket];
    return {bucket,count,debit:fmt(debit),credit:fmt(credit),open:fmt(debit-credit)};
  });
}

export function invoiceDetailTotals(details){
  const keys=["gross","paid","returned","refunded","open"];
  return Object.fromEntries(keys.map(key=>[key,fmt(details.reduce((sum,doc)=>sum+scaled(doc[key],2),0n))]));
}
