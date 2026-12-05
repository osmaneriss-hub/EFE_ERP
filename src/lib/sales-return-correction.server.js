import { recordCash } from "./cash.server.js";
import { postJournal } from "./accounting.server.js";
import { fmt,scaled } from "./money.server.js";
import { istanbulToday,stockLotsRaw } from "./stock.server.js";

const lotKey=lot=>JSON.stringify([lot.product_id,lot.warehouse_id,lot.lot_no,lot.expiry_date??null,lot.location_id??null]);
const total=(rows,field,precision=2)=>rows.reduce((sum,row)=>sum+scaled(row[field],precision),0n);

export async function reverseSalesReturn(sr,{id,reference,reason,recovery_account_id,recovery_reference}) {
  const original=await sr.entities.SalesReturn.get(id);
  if (original.status!=="posted") throw new Error("Yalnızca kesinleşmiş ve terslenmemiş iade düzeltilebilir.");
  const cash=await sr.entities.CashMovement.filter({source:"sales_return_refund",ref_no:original.doc_no});
  const refund=scaled(original.refunded_amount,2);
  if (total(cash,"amount")!==refund || cash.some(movement=>movement.direction!=="out")) {
    throw new Error("İlk geri ödeme tutarı banka ve kasa kayıtlarıyla uyuşmuyor.");
  }
  if (refund>0n && (!recovery_account_id || !recovery_reference)) throw new Error("Geri alınmış tutarın hesabı ve işlem referansı gerekli.");
  if (!refund && (recovery_account_id || recovery_reference)) throw new Error("Bu iadede geri alınacak tutar bulunmuyor.");
  const invoice=await sr.entities.SalesInvoice.get(original.invoice_id);
  if (invoice.pos_session_id) throw new Error("POS iadesi kasa mutabakatından bağımsız ters kaydedilemez.");
  const gross=scaled(original.total_gross,2);
  const returned=scaled(invoice.returned_amount,2);
  const refunded=scaled(invoice.refunded_amount,2);
  if (refunded<refund || invoice.status!=="posted" || original.party_id!==invoice.party_id || gross<0n || returned<gross) {
    throw new Error("Kaynak fatura ve iade bakiyesi mutabakat gerektiriyor.");
  }
  const history=await sr.entities.SalesReturn.filter({invoice_id:invoice.id,status:"posted"});
  if (total(history,"total_gross")!==returned) throw new Error("Fatura iade toplamı kayıtlarla uyuşmuyor.");
  const [journal]=await sr.entities.JournalEntry.filter({source:"sales_return",source_id:id,status:"posted"});
  const moves=await sr.entities.StockMovement.filter({doc_type:"sales_return",doc_no:original.doc_no,movement_type:"customer_return_in"});
  const expected=new Map();
  for (const line of original.lines??[]) expected.set(line.product_id,(expected.get(line.product_id)??0n)+scaled(line.qty,3));
  if (!expected.size || !moves.length) throw new Error("Kaynak iadenin stok hareketi doğrulanamadı.");
  const today=istanbulToday();
  const available=new Map((await stockLotsRaw(sr,{product_id:{$in:[...expected.keys()]}})).map(lot=>[lotKey(lot),lot.qtyM]));
  const reversed=[];
  for (const move of moves) {
    const quantity=scaled(move.qty,3);
    const key=lotKey(move);
    const balance=available.get(key)??0n;
    if (!expected.has(move.product_id) || quantity<=0n || balance<quantity) throw new Error("İade lotu eksik, taşınmış veya kullanılmış.");
    available.set(key,balance-quantity);
    expected.set(move.product_id,expected.get(move.product_id)-quantity);
    const {id: _movementId, created_date: _created, updated_date: _updated, ...position}=move;
    delete position.serial_no;
    delete position.serial_sequence;
    reversed.push({...position,movement_date:today,movement_type:"sales_return_reversal_out",
      qty:fmt(-quantity,3),total_cost:fmt(-scaled(move.total_cost,2)),doc_type:"sales_return_reversal",
      note:reference});
  }
  if ([...expected.values()].some(quantity=>quantity!==0n)) throw new Error("İade kalem miktarı stok hareketleriyle uyuşmuyor.");
  const inventory=total(moves,"total_cost");
  if ((gross || inventory) && (!journal || total(journal.lines.filter(line=>line.account_code==="120"),"credit")!==gross ||
    total(journal.lines.filter(line=>line.account_code==="153"),"debit")!==inventory)) throw new Error("Asıl iade fişi cari ve stok değerleriyle uyuşmuyor.");
  if (journal) {
    const reversal=await postJournal(sr,{entry_date:today,source:"sales_return_reversal",source_id:id+"-correction",
      description:`Satış iadesi ters kaydı ${original.doc_no} · ${reference} · ${reason}`,
      lines:journal.lines.map(line=>({account_code:line.account_code,debit:line.credit,credit:line.debit}))});
    if (!reversal) throw new Error("İade ters kaydı daha önce oluşmuş.");
  }
  await sr.entities.StockMovement.bulkCreate(reversed);
  if (refund) await recordCash(sr,{account_id:recovery_account_id,direction:"in",amount:fmt(refund),counter_code:"120",
    description:`Satış iadesi geri ödeme tahsilatı ${original.doc_no} · ${recovery_reference}`,date:today,
    source:"sales_return_recovery",source_id:id+"-recovery",party_id:original.party_id,party_name:original.party_name,
    ref_no:original.doc_no,external_reference:recovery_reference});
  await sr.entities.SalesInvoice.update(invoice.id,{returned_amount:fmt(returned-gross),refunded_amount:fmt(refunded-refund)});
  await sr.entities.SalesReturn.update(id,{status:"reversed",reversal_date:today,reversal_reference:reference,reversal_reason:reason});
  return {doc_no:original.doc_no};
}
