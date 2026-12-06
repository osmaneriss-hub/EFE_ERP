import {statementPurchasePayments} from "./statement-payment-links.js";
import {invoiceBalance} from "./receivable-balance.js";
import {exposure} from "./sales.server.js";
import {agingBuckets,classifyDueDate} from "./receivable-aging.js";
// Cari ekstre (borç/alacak defteri) ve vade yaşlandırma hesapları.
import { scaled, fmt } from "./money.server.js";
import { istanbulToday } from "./stock.server.js";

import { chequeEndorsements } from "./cheque-history.server.js";

const items = (r) => r.items ?? r;

export async function statementImpl(sr, { party_id, from, to }) {
  const party = await sr.entities.Party.get(party_id);
  const [salesInv, salesRet, collections, purchInv, endorsements, purchaseReturns] = await Promise.all([
    sr.entities.SalesInvoice.filter({ party_id }),
    sr.entities.SalesReturn.filter({ party_id, status: {$in:["posted","reversed"]} }),
    sr.entities.Collection.filter({ party_id, status: "posted" }),
    sr.entities.PurchaseInvoice.filter({ party_id, status: "posted" }),
    sr.entities.Cheque.filter({direction:"received"}),
    sr.entities.PurchaseReturn.filter({party_id,status:"posted"}),
  ]);

  const {payments:cashOut,warnings:paymentWarnings}=await statementPurchasePayments(sr,party_id,items(purchInv));
  const rows = [];
  for (const i of items(salesInv)) {
    if (i.status !== "posted") continue;
    rows.push({ date: i.invoice_date, doc_no: i.doc_no, kind: "Satış faturası", due_date: i.due_date, debit: scaled(i.total_gross, 2), credit: 0n });
  }
  for (const r of items(salesRet)) {
    rows.push({ date: r.return_date, doc_no: r.doc_no, kind: "Satış iadesi", due_date: null, debit: 0n, credit: scaled(r.total_gross, 2) });
    if (r.reversal_date) rows.push({date:r.reversal_date,doc_no:r.doc_no,kind:"Satış iadesi ters kaydı",due_date:null,debit:scaled(r.total_gross,2),credit:0n});
  }
  for (const c of items(collections)) {
    rows.push({ date: c.collection_date, doc_no: c.doc_no, kind: "Tahsilat", due_date: null, debit: 0n, credit: scaled(c.applied_amount ?? c.amount, 2) });
  }
  for (const p of items(purchInv)) {
    rows.push({ date: p.invoice_date, doc_no: p.doc_no, kind: "Alış faturası", due_date: p.due_date, debit: 0n, credit: scaled(p.total_gross, 2) });
  }
  for (const r of items(purchaseReturns)) rows.push({date:r.return_date,doc_no:r.doc_no,kind:"Alış iadesi",debit:scaled(r.total_gross,2),credit:0n});
  for (const m of items(cashOut)) {
    rows.push({ date: m.movement_date, doc_no: m.doc_no, kind: "Tedarikçi ödemesi", due_date: null, debit: scaled(m.applied_amount ?? m.amount, 2), credit: 0n, link_status:m.link_status, ...(m.link_status==="exact"?{source_entity:"CashMovement",source_id:m.id}:{}) });
  }
  for(const c of items(endorsements)) {
    for (const endorsement of chequeEndorsements(c)) {
      if (endorsement.party_id !== party_id) continue;
      rows.push({date:endorsement.date,doc_no:c.doc_no,kind:"Çek cirosu",due_date:null,debit:scaled(c.amount,2),credit:0n});
      if (endorsement.reversal_date) rows.push({date:endorsement.reversal_date,doc_no:c.doc_no,kind:"Çek cirosu ters kaydı",due_date:null,debit:0n,credit:scaled(c.amount,2)});
    }
  }
  for(const refund of await sr.entities.CashMovement.filter({party_id,source:"sales_return_refund"})) {
    rows.push({date:refund.movement_date,doc_no:refund.doc_no,kind:"İade geri ödemesi",due_date:null,debit:scaled(refund.amount,2),credit:0n});
  }
  for (const refund of await sr.entities.CashMovement.filter({party_id,source:"purchase_return_refund"})) {
    rows.push({date:refund.movement_date,doc_no:refund.doc_no,kind:"Tedarikçi geri ödemesi",due_date:null,debit:0n,credit:scaled(refund.amount,2)});
  }
  for(const recovery of await sr.entities.CashMovement.filter({party_id,source:"sales_return_recovery"})) {
    rows.push({date:recovery.movement_date,doc_no:recovery.doc_no,kind:"İade geri ödeme tahsilatı",due_date:null,debit:0n,credit:scaled(recovery.amount,2)});
  }
  rows.sort((a, b) => (a.date || "").localeCompare(b.date || "") || (a.doc_no || "").localeCompare(b.doc_no || ""));

  let opening = 0n;
  let debit = 0n;
  let credit = 0n;
  let running = 0n;
  const lines = [];
  for (const r of rows) {
    if (r.date < from) { opening += r.debit - r.credit; continue; }
    if (r.date > to) continue;
    debit += r.debit;
    credit += r.credit;
    running += r.debit - r.credit;
    lines.push({
      date: r.date, doc_no: r.doc_no, kind: r.kind, due_date: r.due_date,
      debit: fmt(r.debit), credit: fmt(r.credit), balance: fmt(opening + running),
      ...(r.link_status?{link_status:r.link_status}:{}),...(r.source_id?{source_entity:r.source_entity,source_id:r.source_id}:{}),
    });
  }

  const today = istanbulToday();
  const buckets=Object.fromEntries(agingBuckets.map(key=>[key,0n]));
  for (const i of items(salesInv)) {
    if (i.status !== "posted") continue;
    const rem = invoiceBalance(i).open;
    if (rem <= 0n) continue;
    buckets[classifyDueDate(i.due_date,today).bucket]+=rem;
  }

  const risk=await exposure(sr,party.id,today);
  const limit=scaled(party.credit_limit,2);
  return {
    risk:{date:today,invoice_open:fmt(risk.invoiceOpen),order_open:fmt(risk.orderOpen),total:fmt(risk.open),limit:fmt(limit),available:limit>0n?fmt(limit-risk.open):null,overdue:risk.overdue},
    party: {
      id: party.id, code: party.code, legal_name: party.legal_name, party_type: party.party_type,
      phone: party.phone || "", email: party.email || "",
      credit_limit: party.credit_limit || 0, payment_term_days: party.payment_term_days || 0,
    },
    opening: fmt(opening),
    closing: fmt(opening + running),
    totals: { debit: fmt(debit), credit: fmt(credit) },
    lines,
    paymentWarnings,
    aging: {
      ...Object.fromEntries(agingBuckets.map(key=>[key,fmt(buckets[key])])),
      total:fmt(agingBuckets.reduce((sum,key)=>sum+buckets[key],0n)),
    },
  };
}