import { divRound,fmt,scaled } from "./money.server.js";
import { requireOpenForeignBatch } from "./foreign-valuation-batch.server.js";
import { istanbulToday } from "./stock.server.js";
import { recordCash } from "./cash.server.js";

export async function postForeignCashImpl(sr,input,cashDetails={}) {
  if (input.movement_date>istanbulToday()) throw new Error("İleri tarihli döviz hareketi kaydedilemez.");
  await requireOpenForeignBatch(sr,input.currency,input.movement_date);
  const account = await sr.entities.CashAccount.get(input.account_id);
  if (account.kind !== "bank" || !account.is_active) throw new Error("Etkin banka hesabı gerekli.");
  const original = scaled(input.foreign_amount,2);
  const rate = scaled(input.exchange_rate,6);
  const amount = divRound(original*rate,1000000n);
  if (original <= 0n || rate <= 0n || amount <= 0n) throw new Error("Döviz tutarı, kur ve TL karşılığı pozitif olmalı.");
  const movements = await sr.entities.ForeignMovement.filter({account_id:account.id,currency:input.currency});
  if (movements.some(row=>row.reference===input.reference)) throw new Error("Banka işlem referansı zaten kayıtlı.");
  const balance = movements.reduce((sum,row)=>sum+(row.direction==="in"?1n:-1n)*scaled(row.foreign_amount,2),0n);
  if (input.direction==="out" && balance<original) throw new Error("Kayıtlı döviz bakiyesi yetersiz.");
  const row = await sr.entities.ForeignMovement.create({...input,account_name:account.name,foreign_amount:fmt(original),exchange_rate:fmt(rate,6),amount:fmt(amount)});
  const cash = await recordCash(sr,{account_id:account.id,direction:row.direction,amount:row.amount,date:row.movement_date,
    description:row.description,counter_code:row.counter_code,source:"foreign_cash",source_id:row.id,ref_no:row.reference,...cashDetails});
  await sr.entities.ForeignMovement.update(row.id,{doc_no:cash.doc_no,cash_movement_id:cash.id});
  return {doc_no:cash.doc_no};
}
