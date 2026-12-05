import {ensureCodes,postJournal} from "./accounting.server.js";
import {divRound,fmt,scaled} from "./money.server.js";
import {addDays,istanbulToday} from "./stock.server.js";
import {valuationKey} from "./foreign-valuation.server.js";

export async function requireOpenForeignBatch(sr,currency,date) {
  if (!currency) return;
  const [batch]=await sr.entities.ForeignValuationBatch.filter({currency,valuation_date:{$gt:addDays(date,-1)}},{limit:1});
  if (batch) throw new Error("İşlem tarihi kaydedilmiş döviz değerlemesiyle çakışıyor.");
}

export async function postForeignValuationBatch(sr,{currency,exchange_rate,reference,valuation_date}) {
  const today=istanbulToday();
  const cutoff=valuation_date??today;
  if (cutoff>today) throw new Error("İleri tarihli değerleme yapılamaz.");
  await requireOpenForeignBatch(sr,currency,cutoff);
  const rate=scaled(exchange_rate,6);
  if (rate<=0n) throw new Error("Pozitif değerleme kuru gerekli.");

  const [sales,purchases,accounts,foreign,cash,existing]=await Promise.all([
    sr.entities.SalesInvoice.filter({currency,invoice_date:{$lte:cutoff}}),
    sr.entities.PurchaseInvoice.filter({currency,invoice_date:{$lte:cutoff}}),
    sr.entities.CashAccount.filter({kind:"bank"}),
    sr.entities.ForeignMovement.filter({currency}),
    sr.entities.CashMovement.filter({}),
    sr.entities.JournalEntry.filter({source:"foreign_valuation",entry_date:cutoff}),
  ]);
  const alreadyValued=new Set(existing.map(entry=>entry.source_id));
  const knownAccounts=new Map(accounts.map(account=>[account.id,account]));
  const linkedCash=new Map(cash.map(movement=>[movement.id,movement]));
  const invoiceKeys=new Set([...sales.map(row=>JSON.stringify(["sale",row.doc_no])),
    ...purchases.map(row=>JSON.stringify(["purchase",row.doc_no]))]);
  const positions=[];
  const banks=new Map();
  const used=new Set();
  const settlements=new Map();

  for (const movement of foreign) {
    if (movement.movement_date>today) throw new Error("İleri tarihli döviz banka hareketi inceleme gerektiriyor.");
    const account=knownAccounts.get(movement.account_id);
    const link=linkedCash.get(movement.cash_movement_id);
    if (!account || !link || used.has(link.id) || link.account_id!==account.id ||
      link.direction!==movement.direction || link.movement_date!==movement.movement_date ||
      scaled(link.amount,2)!==scaled(movement.amount,2)) throw new Error("Döviz banka hareketleri defter kayıtlarıyla uyuşmuyor.");
    used.add(link.id);
    if (["foreign_collection","purchase_payment"].includes(link.source)) {
      const kind=link.source==="foreign_collection"?"sale":"purchase";
      const key=JSON.stringify([kind,link.ref_no]);
      const settlement=settlements.get(key)??{foreign:0n,applied:0n,laterForeign:0n,laterApplied:0n};
      const foreignAmount=scaled(movement.foreign_amount,2);
      const appliedAmount=scaled(link.applied_amount,2);
      if (!link.ref_no || link.direction!==(kind==="sale"?"in":"out") || foreignAmount<=0n || appliedAmount<=0n) {
        throw new Error("Döviz faturası ödeme geçmişi doğrulanamadı.");
      }
      if (movement.movement_date>cutoff) {
        settlement.laterForeign+=foreignAmount;
        settlement.laterApplied+=appliedAmount;
      } else {
        if (!invoiceKeys.has(key)) throw new Error("Döviz kapamasının kaynak faturası değerleme tarihinde bulunamadı.");
        settlement.foreign+=foreignAmount;
        settlement.applied+=appliedAmount;
      }
      settlements.set(key,settlement);
    }
    if (movement.movement_date>cutoff) continue;
    const sign=movement.direction==="in"?1n:-1n;
    const position=banks.get(account.id)??{kind:"bank",id:account.id,label:account.name,code:account.gl_code,foreign:0n,book:0n};
    position.foreign+=sign*scaled(movement.foreign_amount,2);
    position.book+=sign*scaled(link.amount,2);
    banks.set(account.id,position);
  }
  positions.push(...banks.values());
  for (const [invoices,kind,code] of [[sales,"sale","120"],[purchases,"purchase","320"]]) {
    for (const invoice of invoices) {
      if (invoice.status==="cancelled") {
        if (cutoff===today || (invoice.cancel_date && invoice.cancel_date<=cutoff)) continue;
        if (!invoice.cancel_date) throw new Error("İptal tarihi eksik döviz faturası inceleme gerektiriyor.");
      } else if (invoice.status!=="posted") {
        throw new Error("Döviz faturası durumu inceleme gerektiriyor.");
      }
      if (alreadyValued.has(valuationKey(invoice.id,cutoff))) {
        throw new Error("Aynı gün tekil değerlemesi yapılmış döviz faturası bulunuyor. Toplu kayıt için muhasebe incelemesi gerekli.");
      }
      if (scaled(invoice.returned_amount,2)) throw new Error("İadeli döviz faturası bakiyesi inceleme gerektiriyor.");
      const settled=settlements.get(JSON.stringify([kind,invoice.doc_no]))??{foreign:0n,applied:0n,laterForeign:0n,laterApplied:0n};
      if (settled.foreign+settled.laterForeign!==scaled(invoice.foreign_paid,2) ||
        settled.applied+settled.laterApplied!==scaled(invoice.paid_amount,2)) {
        throw new Error("Fatura ödemeleri banka hareketleriyle uyuşmuyor.");
      }
      positions.push({kind,id:invoice.id,label:invoice.doc_no,code,
        foreign:scaled(invoice.foreign_gross,2)-settled.foreign,
        book:scaled(invoice.total_gross,2)-settled.applied});
    }
  }
  if (positions.some(row=>row.foreign<0n || row.book<0n || (!row.foreign)!==(!row.book))) {
    throw new Error("Döviz ve TL bakiye tutarsız. Değerleme öncesi ilgili hesaplar mutabakat gerektiriyor.");
  }
  const rows=positions.filter(row=>row.foreign>0n).map(({foreign,book,...row})=>{
    const converted=divRound(foreign*rate,1000000n);
    return {...row,foreign_amount:fmt(foreign),book_amount:fmt(book),valued_amount:fmt(converted),difference:fmt(converted-book)};
  });
  if (!rows.length) throw new Error("Bu para biriminde değerlenecek açık bakiye yok.");

  const batch=await sr.entities.ForeignValuationBatch.create({
    valuation_date:cutoff,reversal_date:addDays(cutoff,1),currency,reference,exchange_rate:fmt(rate,6),positions:rows,
  });
  const legs=new Map();
  function add(code,debit) {
    const sums=legs.get(code)??{debit:0n,credit:0n};
    if (debit>0n) sums.debit+=debit;
    else sums.credit-=debit;
    legs.set(code,sums);
  }
  let changed=0;
  for (const row of rows) {
    const delta=scaled(row.difference,2)*(row.kind==="purchase"?-1n:1n);
    if (!delta) continue;
    add(row.code,delta);
    add(delta>0n?"646":"656",-delta);
    changed++;
  }
  if (!changed) return {id:batch.id,positions:rows.length,changed};
  await ensureCodes(sr,[
    {code:"646",name:"Kambiyo Kârları",type:"revenue"},{code:"656",name:"Kambiyo Zararları",type:"expense"},
  ]);
  const lines=[...legs].flatMap(([account_code,{debit,credit}])=>[
    ...(debit?[{account_code,debit:fmt(debit),credit:0}]:[]),
    ...(credit?[{account_code,debit:0,credit:fmt(credit)}]:[]),
  ]);
  const description=`Toplu ${currency} değerlemesi · ${reference}`;
  const booked=await postJournal(sr,{entry_date:cutoff,source:"foreign_batch_valuation",source_id:batch.id,description,lines});
  const reversed=await postJournal(sr,{entry_date:batch.reversal_date,source:"foreign_batch_reversal",source_id:batch.id+"-reverse",
    description:"Ters kayıt · "+description,lines:lines.map(({account_code,debit,credit})=>({account_code,debit:credit,credit:debit}))});
  if (!booked || !reversed) throw new Error("Değerleme fişleri kaydedilemedi.");
  await sr.entities.ForeignValuationBatch.update(batch.id,{journal_no:booked.doc_no,reversal_journal_no:reversed.doc_no});
  return {id:batch.id,positions:rows.length,changed,journal_no:booked.doc_no,reversal_journal_no:reversed.doc_no};
}
