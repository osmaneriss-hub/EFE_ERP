import { fmt, scaled } from "./money.server.js";
import { costTotal } from "./stock.server.js";
import { mizanImpl } from "./accounting.server.js";

export async function financialReports(sr, { from, to }) {
  const [ledger, invoices, returns] = await Promise.all([
    mizanImpl(sr, from, to),
    sr.entities.SalesInvoice.filter({ status:"posted" }),
    sr.entities.SalesReturn.filter({ status:{$in:["posted","reversed"]} }),
  ]);
  const byProduct = new Map();
  for (const [docs, dateField, sign] of [[invoices,"invoice_date",1n],[returns,"return_date",-1n],[returns,"reversal_date",1n]]) {
    for (const doc of docs) {
      if (!doc[dateField] || doc[dateField] < from || doc[dateField] > to) continue;
      for (const line of doc.lines ?? []) {
        const key=line.product_id??(doc.project_id?"project:"+doc.project_id:line.product_name);
        const row = byProduct.get(key) ?? { id:key, name:line.product_name, net:0n, cost:0n };
        row.net += sign * scaled(line.line_net,2);
        row.cost += sign * (line.line_cost_total==null ? costTotal(scaled(line.qty,3),scaled(line.unit_cost,6)) : scaled(line.line_cost_total,2));
        byProduct.set(row.id,row);
      }
    }
  }
  return { vat: ledger.vat, rows:[...byProduct.values()].map(row => ({
    id:row.id,name:row.name,net:fmt(row.net),cost:fmt(row.cost),margin:fmt(row.net-row.cost),
  })) };
}

export async function addStatementLine(sr, data) {
  const account = await sr.entities.CashAccount.get(data.account_id);
  if (account.kind !== "bank" || account.is_active === false) throw new Error("Etkin banka hesabı seçilmelidir.");
  const duplicate=await sr.entities.BankStatementLine.filter({account_id:data.account_id,external_key:data.external_key},{limit:1});
  if(duplicate.length)throw new Error("Ekstre referansı daha önce kaydedilmiş.");
  return sr.entities.BankStatementLine.create({ ...data, account_name:account.name });
}
export async function reconcileStatementLine(sr, { id, movement_id }) {
  const line = await sr.entities.BankStatementLine.get(id);
  if (line.movement_id) throw new Error("Ekstre satırı zaten eşleştirilmiş.");
  const movement = await sr.entities.CashMovement.get(movement_id);
  const consumed=await sr.entities.BankStatementLine.filter({movement_id},{limit:1});
  if(consumed.length)throw new Error("Kasa hareketi başka bir ekstre satırına bağlı.");
  const [foreign]=await sr.entities.ForeignMovement.filter({cash_movement_id:movement.id},{limit:1});
  const currency=foreign?.currency??"TRY";
  const amount=foreign?.foreign_amount??movement.amount;
  if (line.account_id !== movement.account_id || line.direction !== movement.direction || (line.currency??"TRY")!==currency || scaled(line.amount,2) !== scaled(amount,2)) {
    throw new Error("Hesap, yön, para birimi ve tutar birebir eşleşmelidir.");
  }
  return sr.entities.BankStatementLine.update(id, { movement_id, movement_no:movement.doc_no, matched_on:new Date().toISOString() });
}

const bankReferenceKey=(currency,day,direction,amount,reference)=>JSON.stringify([currency,day,direction,scaled(amount,2).toString(),reference]);
const statementReferenceKey=row=>bankReferenceKey(row.currency??"TRY",row.date,row.direction,row.amount,row.external_key);

async function bankReferenceIndex(sr,account_id) {
  const [cash,foreign]=await Promise.all([
    sr.entities.CashMovement.filter({account_id}),sr.entities.ForeignMovement.filter({account_id}),
  ]);
  const result=new Map();
  const foreignIds=new Set(foreign.map(row=>row.cash_movement_id));
  function add(key,movement_id) {
    if (!result.has(key)) result.set(key,[]);
    result.get(key).push(movement_id);
  }
  for (const row of foreign) {
    if (row.cash_movement_id) add(bankReferenceKey(row.currency,row.movement_date,row.direction,row.foreign_amount,row.reference),row.cash_movement_id);
  }
  for (const row of cash) {
    if (foreignIds.has(row.id)) continue;
    for (const ref of new Set([row.external_reference,row.ref_no].filter(Boolean))) {
      add(bankReferenceKey("TRY",row.movement_date,row.direction,row.amount,ref),row.id);
    }
  }
  return result;
}

export async function matchBankLineByReference(sr,id) {
  const line=await sr.entities.BankStatementLine.get(id);
  if (line.movement_id) throw new Error("Ekstre satırı zaten eşleştirilmiş.");
  const index=await bankReferenceIndex(sr,line.account_id);
  const candidates=index.get(statementReferenceKey(line))??[];
  if (candidates.length!==1) throw new Error("Aynı banka referansıyla tek bir uygun hareket bulunamadı.");
  return reconcileStatementLine(sr,{id,movement_id:candidates[0]});
}

export async function matchBankAccountByReference(sr,account_id) {
  const account=await sr.entities.CashAccount.get(account_id);
  if (account.kind!=="bank" || !account.is_active) throw new Error("Etkin banka hesabı gerekli.");
  const rows=await sr.entities.BankStatementLine.filter({account_id});
  const consumed=new Set(rows.map(row=>row.movement_id).filter(Boolean));
  const pending=rows.filter(row=>!row.movement_id);
  const index=await bankReferenceIndex(sr,account_id);
  const proposed=new Map();
  for (const row of pending) {
    const candidates=index.get(statementReferenceKey(row))??[];
    if (candidates.length!==1 || consumed.has(candidates[0])) continue;
    const movement_id=candidates[0];
    if (!proposed.has(movement_id)) proposed.set(movement_id,[]);
    proposed.get(movement_id).push(row.id);
  }
  let matched=0;
  for (const [movement_id,ids] of proposed) {
    if (ids.length!==1) continue;
    await reconcileStatementLine(sr,{id:ids[0],movement_id});
    matched++;
  }
  return {matched,review:pending.length-matched};
}
