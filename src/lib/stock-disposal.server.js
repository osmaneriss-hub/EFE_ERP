import { postJournal } from "./accounting.server.js";
import { warehouseLocation } from "./location.server.js";
import { fmt, scaled } from "./money.server.js";
import { avgCost, costTotal, istanbulToday, nextNo, stockLotsRaw } from "./stock.server.js";

async function disposalPosition(store, hold, input) {
  if (hold.status!=="active") throw new Error("Aktif karantina veya blokaj gerekli.");
  if (hold.purchase_order_id && hold.kind==="quality_pending") throw new Error("Tasfiyeden önce mal kabul kalite kararını verin.");
  const warehouse=await store.entities.Warehouse.get(input.warehouse_id);
  if (!warehouse.is_active) throw new Error("Etkin kaynak depo gerekli.");
  const location=await warehouseLocation(store,warehouse.id,input.location_id);
  const lots=await stockLotsRaw(store,{product_id:hold.product_id,lot_no:hold.lot_no,warehouse_id:warehouse.id});
  const lot=lots.find(row=>(row.location_id??null)===(location?.id??null)&&
    (row.expiry_date??null)===(input.expiry_date??null));
  const quantity=scaled(input.qty,3);
  if (!lot || quantity<=0n || fmt(quantity,3)!==input.qty || lot.qtyM<quantity ||
      (lot.serial_no && quantity!==1000n)) throw new Error("Tasfiye miktarı kaynak lot veya seri bakiyesiyle uyuşmuyor.");
  return {warehouse,location,lot,quantity};
}

export async function requestStockDisposal(store,user,input) {
  const {hold_id,warehouse_id,location_id,expiry_date,qty,reason,movement_type,expense_code}=input;
  const hold=await store.entities.StockHold.get(hold_id);
  const {warehouse,location,lot}=await disposalPosition(store,hold,input);
  const [account]=await store.entities.Account.filter({code:expense_code,type:"expense",is_active:true});
  if (!account) throw new Error("Etkin gider hesabı gerekli.");
  const requested_on=istanbulToday();
  const doc_no=await nextNo(store,"StockDisposal",`QDS-${requested_on.slice(0,4)}-`,6);
  return store.entities.StockDisposal.create({doc_no,hold_id,warehouse_id,warehouse_name:warehouse.name,
    location_id,location_code:location?.code,expiry_date,qty,reason,movement_type,expense_code,
    product_id:hold.product_id,product_name:hold.product_name,lot_no:hold.lot_no,serial_no:lot.serial_no,
    requested_on,requested_by:user.id,status:"pending"});
}

export async function decideStockDisposal(store,user,{id,decision,reason}) {
  const request=await store.entities.StockDisposal.get(id);
  if (request.status!=="pending") throw new Error("Bekleyen tasfiye talebi gerekli.");
  if (decision==="cancel" ? request.requested_by!==user.id : request.requested_by===user.id) {
    throw new Error("Talep sahibi iptal edebilir. Onay ve ret için bağımsız kullanıcı gerekir.");
  }
  const decision_date=istanbulToday();
  const review={reviewer_id:user.id,decision_date,decision_reason:reason};
  if (decision!=="approve") {
    return store.entities.StockDisposal.update(id,{...review,status:decision==="cancel"?"cancelled":"rejected"});
  }
  const hold=await store.entities.StockHold.get(request.hold_id);
  const {warehouse,location,lot,quantity}=await disposalPosition(store,hold,request);
  const product=await store.entities.Product.get(hold.product_id);
  const [account]=await store.entities.Account.filter({code:request.expense_code,type:"expense",is_active:true});
  if (!account) throw new Error("Etkin gider hesabı gerekli.");
  const cost=await avgCost(store,product);
  const total=costTotal(quantity,cost);
  const pendingPick=(await store.entities.PickBatch.filter({status:{$in:["picking","packed"]}}))
    .some(batch=>batch.lines?.some(line=>line.product_id===product.id&&line.lot_no===lot.lot_no&&line.warehouse_id===warehouse.id));
  if (pendingPick) throw new Error("Önce açık toplama görevini kapatın.");
  await store.entities.StockDisposal.update(id,{...review,status:"approved",total_cost:fmt(total)});
  const movement=await store.entities.StockMovement.create({
    movement_date:decision_date,product_id:product.id,product_name:product.name,warehouse_id:warehouse.id,
    warehouse_name:warehouse.name,location_id:location?.id,location_code:location?.code,lot_no:lot.lot_no,
    expiry_date:request.expiry_date,movement_type:request.movement_type,qty:-fmt(quantity,3),
    unit_cost:fmt(cost,6),total_cost:-fmt(total),doc_type:"stock_disposal",doc_no:request.doc_no,
  });
  const journal=total>0n?await postJournal(store,{entry_date:decision_date,source:"stock_disposal",source_id:id,
    description:`Karantina tasfiyesi ${request.doc_no}`,lines:[
      {account_code:account.code,debit:fmt(total),credit:0},
      {account_code:"153",debit:0,credit:fmt(total)},
    ]}):null;
  if (total>0n&&!journal) throw new Error("Tasfiye fişi daha önce kaydedilmiş.");
  return store.entities.StockDisposal.update(id,{movement_id:movement.id,journal_id:journal?.id});
}

export async function correctStockDisposalExpense(store,user,{id,expense_code,reason}) {
  const disposal=await store.entities.StockDisposal.get(id);
  const amount=scaled(disposal.total_cost,2);
  if (disposal.status!=="approved" || !disposal.movement_id || !disposal.journal_id || amount<=0n) {
    throw new Error("Kesinleşmiş, fişli tasfiye gerekli.");
  }
  if (disposal.expense_correction) throw new Error("Tasfiye gideri daha önce düzeltilmiş.");
  if ([disposal.requested_by,disposal.reviewer_id].includes(user.id)) {
    throw new Error("Gider düzeltmesi için tasfiye talebinden ve onayından bağımsız kullanıcı gerekli.");
  }
  if (expense_code===disposal.expense_code) throw new Error("Farklı bir gider hesabı seçin.");
  const [account]=await store.entities.Account.filter({code:expense_code,type:"expense",is_active:true});
  if (!account) throw new Error("Etkin gider hesabı gerekli.");
  const movement=await store.entities.StockMovement.get(disposal.movement_id);
  const original=await store.entities.JournalEntry.get(disposal.journal_id);
  const hasLine=(code,debit,credit)=>original.lines?.some(line=>line.account_code===code &&
    scaled(line.debit,2)===debit && scaled(line.credit,2)===credit);
  if (movement.doc_type!=="stock_disposal" || movement.doc_no!==disposal.doc_no ||
      movement.product_id!==disposal.product_id || movement.lot_no!==disposal.lot_no ||
      movement.warehouse_id!==disposal.warehouse_id || movement.movement_type!==disposal.movement_type ||
      movement.movement_date!==disposal.decision_date || scaled(movement.qty,3)!==-scaled(disposal.qty,3) ||
      scaled(movement.total_cost,2)!==-amount || original.source!=="stock_disposal" ||
      original.source_id!==id || original.status!=="posted" || original.entry_date!==disposal.decision_date ||
      scaled(original.total_debit,2)!==amount || scaled(original.total_credit,2)!==amount ||
      original.lines?.length!==2 || !hasLine(disposal.expense_code,amount,0n) || !hasLine("153",0n,amount)) {
    throw new Error("Tasfiye stok hareketi ve ilk yevmiye fişi mutabakat gerektiriyor.");
  }
  const date=istanbulToday();
  const journal=await postJournal(store,{entry_date:date,source:"stock_disposal_expense_correction",
    source_id:id+"-expense-correction",description:`Tasfiye gider düzeltmesi ${disposal.doc_no} / ${original.doc_no}`,
    lines:[{account_code:expense_code,debit:fmt(amount),credit:0,note:reason},
      {account_code:disposal.expense_code,debit:0,credit:fmt(amount),note:reason}]});
  if (!journal) throw new Error("Tasfiye düzeltme fişi zaten kaydedilmiş.");
  return store.entities.StockDisposal.update(id,{expense_correction:{
    date,actor_id:user.id,reason,expense_code,original_journal_id:original.id,journal_id:journal.id,doc_no:journal.doc_no,
  }});
}
