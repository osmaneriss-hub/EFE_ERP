import { warehouseLocation } from "./location.server.js";
import { divRound, fmt, scaled } from "./money.server.js";
import { avgCost, costTotal, istanbulToday, nextNo, stockLotsRaw } from "./stock.server.js";

async function splitPosition(store,hold,input) {
  if (hold.status!=="active" || !(hold.kind==="quality_pending" || hold.kind==="quarantine" && hold.quality_split_id)) {
    throw new Error("Aktif kalite lotu veya kalite karantinası gerekli.");
  }
  const warehouse=await store.entities.Warehouse.get(input.warehouse_id);
  if (!warehouse.is_active) throw new Error("Etkin kaynak depo gerekli.");
  const location=await warehouseLocation(store,warehouse.id,input.location_id);
  const lots=await stockLotsRaw(store,{product_id:hold.product_id,lot_no:hold.lot_no,warehouse_id:warehouse.id});
  const position=lots.find(row=>(row.location_id??null)===(location?.id??null)&&
    (row.expiry_date??null)===(input.expiry_date??null));
  const quantities=[input.accepted,input.quarantined,input.rejected].map(qty=>scaled(qty,3));
  const total=quantities.reduce((sum,qty)=>sum+qty,0n);
  if (!position || position.serial_no || hold.lot_no.startsWith("SER-") || total<=0n ||
      quantities.some((qty,index)=>qty<0n||fmt(qty,3)!==[input.accepted,input.quarantined,input.rejected][index]) ||
      (hold.kind==="quality_pending" ? total!==position.qtyM : total>position.qtyM||quantities[1]>0n||quantities[2]>0n)) {
    throw new Error("Karar miktarları kaynak lot bakiyesi veya kalite durumuyla uyuşmuyor.");
  }
  if (hold.purchase_order_id) {
    const order=await store.entities.PurchaseOrder.get(hold.purchase_order_id);
    const receipts=await store.entities.StockMovement.filter({product_id:hold.product_id,lot_no:hold.lot_no});
    const [receipt]=receipts;
    if (receipts.length!==1 || receipt.doc_type!=="purchase_order" || receipt.doc_no!==order.doc_no ||
        receipt.movement_type!=="goods_receipt" || receipt.warehouse_id!==warehouse.id ||
        scaled(receipt.qty,3)!==position.qtyM) throw new Error("Mal kabul lotunun kaynak hareketi değişmiş.");
  }
  const picks=await store.entities.PickBatch.filter({status:{$in:["picking","packed"]}});
  if (picks.some(pick=>pick.lines?.some(row=>row.product_id===hold.product_id&&row.lot_no===hold.lot_no))) {
    throw new Error("Kaynak lot açık toplama görevine bağlı.");
  }
  return {warehouse,location,quantities,total};
}

export async function requestQualitySplit(store,user,input) {
  const hold=await store.entities.StockHold.get(input.hold_id);
  const {warehouse,location,total}=await splitPosition(store,hold,input);
  const requested_on=istanbulToday();
  const doc_no=await nextNo(store,"QualityLotSplit",`KLT-${requested_on.slice(0,4)}-`,6);
  return store.entities.QualityLotSplit.create({...input,doc_no,warehouse_name:warehouse.name,location_code:location?.code,
    product_id:hold.product_id,product_name:hold.product_name,lot_no:hold.lot_no,qty:fmt(total,3),
    requested_on,requested_by:user.id,status:"pending"});
}

export async function decideQualitySplit(store,user,{id,decision,reason}) {
  const draft=await store.entities.QualityLotSplit.get(id);
  if (draft.status!=="pending") throw new Error("Bekleyen kalite kararı gerekli.");
  if (decision==="cancel"?draft.requested_by!==user.id:draft.requested_by===user.id) {
    throw new Error("Kalite onayı ve ret için bağımsız kullanıcı gerekir.");
  }
  const date=istanbulToday();
  const review={reviewer_id:user.id,decision_date:date,decision_reason:reason};
  if (decision!=="approve") return store.entities.QualityLotSplit.update(id,{...review,status:decision==="cancel"?"cancelled":"rejected"});
  const hold=await store.entities.StockHold.get(draft.hold_id);
  const {warehouse,location,quantities,total}=await splitPosition(store,hold,draft);
  const product=await store.entities.Product.get(hold.product_id);
  const cost=await avgCost(store,product);
  const value=costTotal(total,cost);
  await store.entities.QualityLotSplit.update(id,{...review,status:"approved",total_cost:fmt(value)});
  const movement={doc_no:draft.doc_no,doc_type:"quality_lot_split",quality_split_id:id,movement_date:date,
    product_id:product.id,product_name:product.name,warehouse_id:warehouse.id,warehouse_name:warehouse.name,
    location_id:location?.id,location_code:location?.code,expiry_date:draft.expiry_date,unit_cost:fmt(cost,6)};
  const source=await store.entities.StockMovement.create({...movement,lot_no:hold.lot_no,
    movement_type:"quality_split_out",qty:-fmt(total,3),total_cost:-fmt(value)});
  let allocated=0n;
  const children=[];
  for (const [index,kind] of ["accepted","quarantine","quality_rejected"].entries()) {
    const quantity=quantities[index];
    if (!quantity) continue;
    const lot_no=`${draft.doc_no}-${["K","Q","R"][index]}`;
    if ((await store.entities.StockMovement.filter({product_id:product.id,lot_no},{limit:1})).length) {
      throw new Error("Kalite alt lotu zaten mevcut.");
    }
    const childValue=divRound(value*(allocated+quantity),total)-divRound(value*allocated,total);
    allocated+=quantity;
    if (kind!=="accepted") await store.entities.StockHold.create({product_id:product.id,product_name:product.name,lot_no,
      kind,reason,quality_split_id:id,status:"active",placed_on:date,placed_by:user.id});
    const child=await store.entities.StockMovement.create({...movement,lot_no,source_lot_no:hold.lot_no,source_movement_id:source.id,
      movement_type:"quality_split_in",qty:fmt(quantity,3),total_cost:fmt(childValue)});
    children.push({kind,lot_no,qty:child.qty,total_cost:child.total_cost,movement_id:child.id});
  }
  return store.entities.QualityLotSplit.update(id,{source_movement_id:source.id,children,
    accepted_lot:children.find(row=>row.kind==="accepted")?.lot_no,
    quarantine_lot:children.find(row=>row.kind==="quarantine")?.lot_no,
    rejected_lot:children.find(row=>row.kind==="quality_rejected")?.lot_no,
  });
}
