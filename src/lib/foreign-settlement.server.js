import {purchasePaymentContext} from "./purchase-payment-context.js";
import {requireUnvaluedToday} from "./foreign-valuation.server.js";
import {ensureCodes} from "./accounting.server.js";
import {divRound,fmt,scaled} from "./money.server.js";
import {postForeignCashImpl} from "./foreign-cash.server.js";
import {istanbulToday,nextNo} from "./stock.server.js";

export async function settleForeignInvoice(sr,{id,kind,account_id,foreign_amount,exchange_rate,reference,difference_reference,difference_net,difference_vat}) {
  const sale=kind==="sale";
  const invoices=sale?sr.entities.SalesInvoice:sr.entities.PurchaseInvoice;
  const invoice=await invoices.get(id);
  if (invoice.status!=="posted" || !invoice.currency || scaled(invoice.returned_amount,2)) {
    throw new Error("İadesiz, kesinleşmiş dövizli fatura gerekli.");
  }
  await requireUnvaluedToday(sr,id);
  const grossForeign=scaled(invoice.foreign_gross,2);
  const grossTRY=scaled(invoice.total_gross,2);
  const settledForeign=scaled(invoice.foreign_paid,2);
  const settledTRY=scaled(invoice.paid_amount,2);
  const amount=scaled(foreign_amount,2);
  const rate=scaled(exchange_rate,6);
  if (amount<=0n || rate<=0n || settledForeign+amount>grossForeign) throw new Error("Tutar açık döviz bakiyesini aşıyor veya kur geçersiz.");
  const previous=divRound(grossTRY*settledForeign,grossForeign);
  if (settledTRY!==previous) throw new Error("Mevcut TL/döviz kapamaları mutabakat gerektiriyor.");
  const booked=divRound(grossTRY*(settledForeign+amount),grossForeign)-previous;
  const actual=divRound(amount*rate,1000000n);
  const delta=sale?actual-booked:booked-actual;
  let difference, counter_lines;
  if (delta) {
    if (!difference_reference || difference_net==null || difference_vat==null) throw new Error("Kur farkı belgesinin referansı, matrahı ve KDV tutarı gerekli.");
    const vatRates=new Set((invoice.lines??[]).map(line=>scaled(line.vat_rate,4)));
    const [vatRate]=vatRates;
    if (vatRates.size!==1 || vatRate<=0n) throw new Error("Birden çok oran veya istisna içeren kur farkı için muhasebe incelemesi gerekli.");
    const net=scaled(difference_net,2);
    const vat=scaled(difference_vat,2);
    if (net<=0n || vat!==divRound(net*vatRate,1000000n) || net+vat!==(delta>0n?delta:-delta)) {
      throw new Error("Kur farkı belgesinin matrah, KDV ve brüt farkı kaynak faturayla uyuşmuyor.");
    }
    const gain=delta>0n;
    await ensureCodes(sr,[gain?{code:"646",name:"Kambiyo Kârları",type:"revenue"}:{code:"656",name:"Kambiyo Zararları",type:"expense"}]);
    const line=(account_code,value,credit)=>({account_code,credit:credit?fmt(value):0,debit:credit?0:fmt(value)});
    counter_lines=[line(sale?"120":"320",booked,sale),line(gain?"646":"656",net,gain),line(gain?"391":"191",vat,gain)];
    difference={difference_reference,difference_net:fmt(net),difference_vat:fmt(vat),difference_party_id:invoice.party_id,
      difference_issuer:gain?"company":"counterparty"};
  } else if (difference_reference || difference_net!=null || difference_vat!=null) {
    throw new Error("Bu kapamada kur farkı oluşmuyor.");
  }
  const today=istanbulToday();
  const movement=await postForeignCashImpl(sr,{
    account_id,currency:invoice.currency,direction:sale?"in":"out",foreign_amount,exchange_rate,reference,
    movement_date:today,counter_code:sale?"120":"320",...difference,
    description:`${invoice.doc_no} döviz ${sale?"tahsilatı":"ödemesi"}`,
  },{source:sale?"foreign_collection":"purchase_payment",...(sale?{party_id:invoice.party_id,party_name:invoice.party_name,ref_no:invoice.doc_no}:purchasePaymentContext(invoice)),applied_amount:fmt(booked),counter_lines});
  if (sale) {
    const doc_no=await nextNo(sr,"Collection","CL-"+today.slice(0,4)+"-",6);
    await sr.entities.Collection.create({ doc_no, collection_date:today, party_id:invoice.party_id, party_name:invoice.party_name,
      method:"bank_transfer",amount:fmt(actual),applied_amount:fmt(booked),status:"posted",unallocated:0,currency:invoice.currency,foreign_amount:fmt(amount),
      exchange_rate, cash_movement_no:movement.doc_no,
      allocations:[{invoice_id:id,invoice_no:invoice.doc_no,amount:fmt(booked),foreign_amount:fmt(amount)}] });
  }
  await invoices.update(id,{foreign_paid:fmt(settledForeign+amount),paid_amount:fmt(settledTRY+booked)});
  return movement;
}
