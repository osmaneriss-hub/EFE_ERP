import {ensureCodes,postJournal} from "./accounting.server.js";
import {divRound,fmt,scaled} from "./money.server.js";
import {addDays,istanbulToday} from "./stock.server.js";

export const valuationKey=(id,date)=>"fx-valuation-"+id+"-"+date;

export async function requireUnvaluedToday(sr,id) {
  const [entry]=await sr.entities.JournalEntry.filter({source_id:valuationKey(id,istanbulToday())},{limit:1});
  if (entry) throw new Error("Bu faturanın bugünkü değerlemesi kaydedildi. Bugünkü hareketlerin muhasebe incelemesi gerekli.");
}

export async function postForeignValuation(sr,{id,kind,exchange_rate,reference}) {
  const sale=kind==="sale";
  const invoice=await (sale?sr.entities.SalesInvoice:sr.entities.PurchaseInvoice).get(id);
  if (invoice.status!=="posted" || !invoice.currency || scaled(invoice.returned_amount,2)) {
    throw new Error("İadesiz, kesinleşmiş dövizli fatura gerekli.");
  }
  const today=istanbulToday();
  const [batch]=await sr.entities.ForeignValuationBatch.filter({currency:invoice.currency,valuation_date:today},{limit:1});
  if (batch) throw new Error("Bu döviz için toplu değerleme kaydedildi.");
  await requireUnvaluedToday(sr,id);
  const rate=scaled(exchange_rate,6);
  const foreign=scaled(invoice.foreign_gross,2)-scaled(invoice.foreign_paid,2);
  const book=scaled(invoice.total_gross,2)-scaled(invoice.paid_amount,2);
  if (rate<=0n || foreign<=0n || book<=0n) throw new Error("Açık döviz bakiyesi ve değerleme kuru gerekli.");
  const converted=divRound(foreign*rate,1000000n);
  const change=converted-book;
  if (!change) throw new Error("Değerleme farkı oluşmuyor.");
  const gain=sale?change>0n:change<0n;
  const amount=fmt(change>0n?change:-change);
  const counter=gain?{code:"646",name:"Kambiyo Kârları",type:"revenue"}:{code:"656",name:"Kambiyo Zararları",type:"expense"};
  await ensureCodes(sr,[counter]);
  const lines=[{account_code:sale?"120":"320",debit:gain?amount:0,credit:gain?0:amount},
    {account_code:counter.code,debit:gain?0:amount,credit:gain?amount:0}];
  const source_id=valuationKey(id,today);
  const description=`Döviz değerlemesi ${invoice.doc_no} · ${fmt(foreign)} ${invoice.currency} × ${fmt(rate,6)} · ${reference}`;
  const entry=await postJournal(sr,{entry_date:today,source:"foreign_valuation",source_id,description,lines});
  if (!entry) throw new Error("Değerleme zaten kayıtlı.");
  const reverse=await postJournal(sr,{entry_date:addDays(today,1),source:"foreign_valuation_reversal",source_id:source_id+"-reverse",
    description:"Ters kayıt · "+description,lines:lines.map(({account_code,debit,credit})=>({account_code,debit:credit,credit:debit}))});
  if (!reverse) throw new Error("Değerleme ters kaydı zaten mevcut.");
  return {doc_no:entry.doc_no,reversal_doc_no:reverse.doc_no};
}
