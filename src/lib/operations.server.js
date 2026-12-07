import { randomUUID } from "node:crypto";
import { postProductionAllocations, verifyProductionCarry } from "./production-allocation.server.js";
import { serialKey, splitSerialReceipt } from "./stock-serial.server.js";
import {ensureCodes,postJournal} from "./accounting.server.js";
import { warehouseLocation } from "./location.server.js";
import { scaled, fmt, divRound } from "./money.server.js";
import { addDays, costTotal, istanbulToday, nextNo, stockLotsRaw, avgCost, allocateFefo } from "./stock.server.js";

async function activeWarehouse(sr, id) {
  const warehouse = await sr.entities.Warehouse.get(id);
  if (!warehouse.is_active || warehouse.kind !== "main") throw new Error("Etkin ana depo seçilmelidir.");
  return warehouse;
}
async function activeProduct(sr,id) {
  const product = await sr.entities.Product.get(id);
  if (!product.is_active) throw new Error("Etkin ürün seçilmeli.");
  return product;
}
const baseMove = (product,warehouse,lot,expiry,doc,type) => ({
  movement_date:istanbulToday(), product_id:product.id, product_name:product.name, warehouse_id:warehouse.id,
  warehouse_name:warehouse.name, lot_no:lot, expiry_date:expiry || undefined, doc_no:doc, doc_type:type,
});

export async function transferHeldStock(sr,user,{id,reason,...input}) {
  const hold=await sr.entities.StockHold.get(id);
  if (hold.status!=="active") throw new Error("Aktif stok blokajı gerekli.");
  if (hold.purchase_order_id && hold.kind==="quality_pending") throw new Error("Aktarmadan önce mal kabul kalite kararını verin.");
  return warehouseTransfer(sr,{...input,product_id:hold.product_id,lot_no:hold.lot_no},
    {hold_id:id,hold_transfer_actor_id:user.id,hold_transfer_reason:reason});
}

export async function warehouseTransfer(sr, input, holdAuthorization) {
  const {product_id,from_id,to_id,lot_no,expiry_date,serial_no,qty,reference,from_location_id,to_location_id} = input;
  if (from_id===to_id && (from_location_id??null)===(to_location_id??null)) throw new Error("Çıkış ve giriş konumu farklı olmalı.");
  const [product,from,to] = await Promise.all([activeProduct(sr,product_id),sr.entities.Warehouse.get(from_id),activeWarehouse(sr,to_id)]);
  if(!from.is_active||!["main","returns"].includes(from.kind)) throw new Error("Etkin ana depo veya iade deposu gerekli.");
  if(from.kind==="returns"){
    if(!input.release_reason?.trim())throw new Error("İade lotunu satışa açmak için kontrol gerekçesi gerekli.");
    const receipts=await sr.entities.StockMovement.filter({product_id,warehouse_id:from_id,lot_no,movement_type:"customer_return_in"});
    if(!receipts.some(move=>(move.expiry_date??"")===(expiry_date??"")))
      throw new Error("İade deposunda bu lotun kayıtlı satış iadesi bulunamadı.");
    if((expiry_date&&expiry_date<istanbulToday())||(product.shelf_life_days&&!expiry_date))
      throw new Error("İade lotunun son kullanma tarihi satışa açmaya uygun değil.");
  }
  const [source,target]=await Promise.all([warehouseLocation(sr,from_id,from_location_id),warehouseLocation(sr,to_id,to_location_id)]);
  const prior = await sr.entities.WarehouseTransfer.filter({reference},{limit:1});
  if (prior.length) throw new Error("Transfer referansı zaten kullanılmış.");
  const quantity = scaled(qty,3);
  const lots = await stockLotsRaw(sr,{product_id,warehouse_id:from_id,lot_no});
  const lot = lots.find(l => (l.expiry_date || "") === (expiry_date || "") && (l.location_id??null) === (source?.id??null) && (!serial_no || l.serial_no===serial_no));
  if (lot?.serial_no && qty !== 1) throw new Error("Seri hareketi bir adet olmalıdır.");
  if (quantity<=0n || !lot || lot.qtyM<quantity) throw new Error("Kaynak lotta yeterli miktar yok.");
  const batches=await sr.entities.PickBatch.filter({status:{$in:["picking","packed"]}});
  if(batches.some(b=>(b.lines??[]).some(l=>l.product_id===product_id&&l.warehouse_id===from_id&&l.lot_no===lot_no&&(l.expiry_date??"")===(expiry_date??"")&&(l.location_id??null)===(source?.id??null)))) throw new Error("Kaynak lot açık toplama emrine bağlı; önce toplama emrini kapatın.");
  const cost=await avgCost(sr,product);
  const total=costTotal(quantity,cost);
  const date=istanbulToday();
  const doc_no=await nextNo(sr,"WarehouseTransfer",`TRF-${date.slice(0,4)}-`,6);
  const transfer=await sr.entities.WarehouseTransfer.create({
    ...holdAuthorization,doc_no,reference,return_release_reason:from.kind==="returns"?input.release_reason.trim():undefined,product_id,product_name:product.name,from_id,to_id,from_name:from.name,to_name:to.name,
    lot_no, expiry_date, serial_no:serial_no||undefined, from_location_id:source?.id,to_location_id:target?.id,from_location_code:source?.code,to_location_code:target?.code,qty:fmt(quantity,3),date,
  });
  await sr.entities.StockMovement.bulkCreate([
    // Existing serial identity is propagated by traceStockMovement from the latest ledger row.
    // Supplying serial_no here would be treated as a duplicate serial receipt.
    {...baseMove(product,from,lot_no,expiry_date,doc_no,"warehouse_transfer"),location_id:source?.id,location_code:source?.code,movement_type:"transfer_out",qty:-fmt(quantity,3),unit_cost:fmt(cost,6),total_cost:-fmt(total)},
    {...baseMove(product,to,lot_no,expiry_date,doc_no,"warehouse_transfer"),location_id:target?.id,location_code:target?.code,movement_type:"transfer_in",qty:fmt(quantity,3),unit_cost:fmt(cost,6),total_cost:fmt(total)},
  ]);
  return transfer;
}

export async function createBom(sr,{product_id,revision,output_qty,lines}) {
  const product=await activeProduct(sr,product_id);
  const ids=new Set();
  const normalized=[];
  for (const line of lines) {
    if (line.product_id===product_id || ids.has(line.product_id)) throw new Error("Reçetede mamul ve yinelenen bileşen kullanılamaz.");
    ids.add(line.product_id);
    const material=await activeProduct(sr,line.product_id);
    if(line.component_bom_id) {
      const child=await sr.entities.BillOfMaterials.get(line.component_bom_id);
      if(child.product_id!==material.id) throw new Error("Alt reçete seçilen bileşene ait olmalıdır.");
      await explodeBom(sr,child,1000n,new Set([product_id]));
    }
    normalized.push({product_id:material.id,name:material.name,qty:fmt(scaled(line.qty,3),3),component_bom_id:line.component_bom_id});
  }
  return sr.entities.BillOfMaterials.create({product_id,product_name:product.name,revision,output_qty:fmt(scaled(output_qty,3),3),lines:normalized});
}

export async function planWork(sr,{bom_id,warehouse_id,qty,operator_id,due_date,quality_required=false},actor) {
  const [bom,warehouse]=await Promise.all([sr.entities.BillOfMaterials.get(bom_id),activeWarehouse(sr,warehouse_id)]);
  const date=istanbulToday();
  const doc_no=await nextNo(sr,"WorkOrder",`URT-${date.slice(0,4)}-`,6);
  return sr.entities.WorkOrder.create({
    doc_no,bom_id,warehouse_id,warehouse_name:warehouse.name,product_id:bom.product_id,product_name:bom.product_name,
    qty:fmt(scaled(qty,3),3),operator_id,planned_by:actor.id,due_date,quality_required,status:"released",
  });
}

function materialRequirements(bom,quantity) {
  return bom.lines.map(line=>({...line,required:divRound(scaled(line.qty,3)*quantity,scaled(bom.output_qty,3))}));
}

function incrementalRequirements(bom,before,after) {
  const prior=materialRequirements(bom,before);
  return materialRequirements(bom,after).map((line,index)=>({...line,required:line.required-prior[index].required}));
}

const stagedUnits=order=>scaled(order.material_wip?.staged_qty,3);

export function materialCostThrough(order, units, date, stages) {
  let left=units,cost=0n;
  for (const tranche of order.material_wip.tranches) {
    if (tranche.date>date || left<=0n) break;
    if (stages ? !stages.includes(tranche.number) : tranche.reversal?.date<=date) continue;
    const qty=scaled(tranche.qty,3);
    const take=left<qty?left:qty;
    cost+=divRound(scaled(tranche.amount,2)*take,qty);
    left-=take;
  }
  if (left!==0n) throw new Error("Parti için yeterli 151 malzeme sarfı yok.");
  return cost;
}

async function explodeBom(sr,bom,quantity,parents=new Set(),budget={nodes:0}) {
  if(parents.has(bom.product_id) || parents.size>=12) throw new Error("Reçete döngüsü veya derinlik sınırı.");
  const path=new Set([...parents,bom.product_id]);
  const rows=[];
  for(const line of materialRequirements(bom,quantity)) {
    if(path.has(line.product_id)) throw new Error("Reçete ürün döngüsü."); 
    if(++budget.nodes>2000) throw new Error("Reçete açılımı 2000 satırı aşamaz.");
    if(line.required<=0n) throw new Error("Reçete miktarı lot hassasiyetinin altında.");
    rows.push({...line,level:path.size});
    if(line.component_bom_id) {
      const child=await sr.entities.BillOfMaterials.get(line.component_bom_id);
      if(child.product_id!==line.product_id) throw new Error("Alt reçete bileşeni farklı.");
      rows.push(...await explodeBom(sr,child,line.required,path,budget));
    }
  }
  return rows;
}
export async function previewBomNeeds(sr,{bom_id,warehouse_id,qty,mode="gross"}) {
  const [bom,warehouse]=await Promise.all([sr.entities.BillOfMaterials.get(bom_id),activeWarehouse(sr,warehouse_id)]);
  const quantity=scaled(qty,3);
  const groups=new Map();
  function append(line,level,used=0n) {
    const key=JSON.stringify([line.product_id,level]);
    const row=groups.get(key)??{id:key,name:line.name,level,required:0n,allocated:0n};
    row.required+=line.required;
    row.allocated+=used;
    groups.set(key,row);
  }

  if(mode==="gross") {
    for(const line of await explodeBom(sr,bom,quantity)) append(line,line.level);
  } else {
    const today=istanbulToday();
    const stock = new Map();
    for(const lot of await stockLotsRaw(sr,{warehouse_id:warehouse.id},{availability:true})) {
      if(!lot.held&&lot.qtyM>0n&&(!lot.expiry_date||lot.expiry_date>=today)) {
        stock.set(lot.product_id,(stock.get(lot.product_id)??0n)+lot.qtyM);
      }
    }
    const queue=[{bom,quantity,path:new Set()}];
    let nodes=0;
    for(let cursor=0;cursor<queue.length;cursor++){
      const current=queue[cursor];
      if(current.path.has(current.bom.product_id)||current.path.size>=12) throw new Error("Reçete döngüsü veya derinlik sınırı.");
      const path=new Set([...current.path,current.bom.product_id]);
      for(const line of materialRequirements(current.bom,current.quantity)) {
        if(++nodes>2000) throw new Error("Reçete açılımı 2000 satırı aşamaz.");
        if(path.has(line.product_id)) throw new Error("Reçete ürün döngüsü.");
        if(line.required<=0n) continue;
        const available=stock.get(line.product_id)??0n;
        const used=available<line.required?available:line.required;
        const shortage=line.required-used;
        stock.set(line.product_id,available-used);
        append(line,path.size,used);
        if(shortage>0n&&line.component_bom_id){
          const child=await sr.entities.BillOfMaterials.get(line.component_bom_id);
          if(child.product_id!==line.product_id) throw new Error("Alt reçete bileşeni farklı.");
          queue.push({bom:child,quantity:shortage,path});
        }
      }
    }
  }
  return [...groups.values()].map(row=>({...row,warehouse:warehouse.name,required:fmt(row.required,3),
    allocated:fmt(row.allocated,3),short:fmt(row.required-row.allocated,3)}));
}

export async function materialPlan(sr) {
  const orders=await sr.entities.WorkOrder.filter({status:{$in:["released","in_progress","paused","awaiting_quality"]}});
  const merged=new Map();
  for (const order of orders) {
    if (order.material_wip && !order.material_wip.tranches) continue;
    const bom=await sr.entities.BillOfMaterials.get(order.bom_id);
    for (const row of incrementalRequirements(bom,stagedUnits(order),scaled(order.qty,3))) {
      if (row.required<=0n) continue;
      const key=JSON.stringify([order.warehouse_id,row.product_id]);
      const item=merged.get(key) ?? {...row,warehouse_id:order.warehouse_id,warehouse_name:order.warehouse_name,required:0n};
      item.required+=row.required;
      merged.set(key,item);
    }
  }
  const date=istanbulToday();
  const lots=await stockLotsRaw(sr,{}, {availability:true});
  return [...merged.values()].map(row=>{
    const available=lots.filter(l=>!l.held&&l.warehouse_id===row.warehouse_id&&l.product_id===row.product_id&&(!l.expiry_date||l.expiry_date>=date))
      .reduce((sum,l)=>sum+l.qtyM,0n);
    return {name:row.name,warehouse:row.warehouse_name,required:fmt(row.required,3),available:fmt(available,3),short:fmt(available<row.required?row.required-available:0n,3)};
  });
}

export async function workAction(sr,{id,action,accepted_qty,rejected_qty,quality_note,serials},actor) {
  const order=await sr.entities.WorkOrder.get(id);
  if (order.operator_id!==actor.id) throw new Error("Atanmadığınız üretim emrini çalıştıramazsınız.");
  const allowed={start:["released","paused"],pause:["in_progress"],complete:["in_progress"]};
  if (!allowed[action]?.includes(order.status)) throw new Error("İş emri bu durumdan değiştirilemez.");
  if(action==="complete"&&(order.production_batches?.length||order.material_wip?.tranches)) throw new Error("Bu iş emrini parti girişiyle tamamlayın.");
  if(action!=="complete") return sr.entities.WorkOrder.update(id,{status:action==="start"?"in_progress":"paused"});
  if (!order.quality_required) return finishWork(sr,order,{serials});
  const accepted=scaled(accepted_qty,3);
  const rejected=scaled(rejected_qty,3);
  if (accepted<0n || rejected<0n || accepted+rejected!==scaled(order.qty,3) || (rejected>0n&&!quality_note?.trim())) {
    throw new Error("Kabul ve fire toplamı iş emri miktarına eşit olmalı. Fire varsa gerekçe gerekli.");
  }
  const keys=(serials??[]).map(serialKey);
  const product = await sr.entities.Product.get(order.product_id);
  if ((keys.length || product.serial_required) &&
      (BigInt(keys.length)*1000n!==accepted || new Set(keys).size!==keys.length)) {
    throw new Error("Her kabul edilen mamul için farklı bir seri numarası girin.");
  }
  return sr.entities.WorkOrder.update(id,{status:"awaiting_quality",quality_submission:{
    id:randomUUID(),accepted_qty:fmt(accepted,3),rejected_qty:fmt(rejected,3),serials:keys.length?keys:undefined,note:quality_note,submitted_date:istanbulToday(),
  }});
}

export async function reportBatchRework(sr,actor,{id,submission_id,recovered_qty,reason,serials=[]}) {
  const order=await sr.entities.WorkOrder.get(id);
  const q=order.quality_submission;
  if(order.operator_id!==actor.id || order.status!=="awaiting_quality" || !q ||
      q.id!==submission_id || !q.rework_request) throw new Error("Atanmış ve yeniden işleme bekleyen güncel parti gerekli.");
  const recovered=scaled(recovered_qty,3),rejected=scaled(q.rejected_qty,3);
  if(recovered<0n || recovered>rejected || fmt(recovered,3)!==recovered_qty || !reason?.trim())
    throw new Error("Kurtarılan miktar ve işlem açıklaması gerekli.");
  const product=await sr.entities.Product.get(order.product_id);
  const keys=serials.map(serialKey),all=[...(q.serials??[]),...keys];
  if((product.serial_required || all.length>0) && (BigInt(all.length)*1000n!==scaled(q.accepted_qty,3)+recovered ||
      new Set(all).size!==all.length)) throw new Error("Kurtarılan mamulün seri numaraları eksik veya tekrar ediyor.");
  const {rework_request, ...submission}=q;
  const accepted=fmt(scaled(q.accepted_qty,3)+recovered,3);
  const event={...rework_request,submission_id,accepted_before:q.accepted_qty,rejected_before:q.rejected_qty,
    recovered_qty,serials:keys,performed_by:actor.id,performed_on:istanbulToday(),result:reason.trim()};
  return sr.entities.WorkOrder.update(id,{quality_submission:{...submission,id:randomUUID(),qty:accepted,accepted_qty:accepted,
    rejected_qty:fmt(rejected-recovered,3),serials:all.length?all:undefined,rework_history:[...(q.rework_history??[]),event]}});
}

export async function reviewWorkQuality(sr,{id,decision,loss_type,expense_code,reason,expected_submission_id},actor) {
  const order=await sr.entities.WorkOrder.get(id);
  if (order.status!=="awaiting_quality" || !order.quality_submission || !order.quality_required) throw new Error("İnceleme bekleyen iş emri gerekli.");
  if ((order.quality_submission.batch || order.quality_submission.rework_history?.length || expected_submission_id) && order.quality_submission.id!==expected_submission_id) throw new Error("Kalite bildirimi değişti. İş emrini yenileyin.");
  if (actor.id===order.operator_id) throw new Error("Operatör kendi kalite kaydını onaylayamaz.");
  if (order.quality_submission.rework_request) throw new Error("Operatörün yeniden işleme sonucu bekleniyor.");
  if (decision==="rework") {
    const q=order.quality_submission;
    if ((q.id && q.id!==expected_submission_id) || scaled(q.rejected_qty,3)<=0n || !reason?.trim()) throw new Error("Yeniden işleme için ret miktarı ve talimat gerekli.");
    return sr.entities.WorkOrder.update(id,{quality_submission:{...q,id:randomUUID(),rework_request:{
      requested_by:actor.id,requested_on:istanbulToday(),instruction:reason.trim(),source_submission_id:q.id,
    }}});
  }
  if (decision==="return") {
    if (!reason?.trim()) throw new Error("İade gerekçesi gerekli.");
    const review={decision,reason,reviewer_id:actor.id,date:istanbulToday()};
    return sr.entities.WorkOrder.update(id,{status:"in_progress",quality_review:review,
      ...(order.quality_submission.batch||order.quality_submission.rework_history?.length?{quality_submission:null,batch_reviews:[...(order.batch_reviews??[]),{...review,submission:order.quality_submission}]}:{})});

  }
  const loss=scaled(order.quality_submission.rejected_qty,3);
  if (loss && !["normal","abnormal"].includes(loss_type)) throw new Error("Fire türü gerekli.");
  if (loss && loss_type==="normal" && scaled(order.quality_submission.accepted_qty,3)===0n) throw new Error("Mamul oluşmadığında tüm kayıp gider incelemesi gerektirir.");
  if (loss && loss_type==="abnormal") {
    const [expense]=await sr.entities.Account.filter({code:expense_code,is_active:true});
    if (expense?.type!=="expense") throw new Error("Anormal fire için etkin gider hesabı gerekli.");
  }
  if (order.quality_submission.batch) {
    const q=order.quality_submission;
    return postProductionBatchSlice(sr,order,{qty:q.qty,expected_completed:q.expected_completed,serials:q.serials,
      rejected_qty:q.rejected_qty,loss_type:loss?loss_type:undefined,expense_code:loss&&loss_type==="abnormal"?expense_code:undefined,
      quality_review:{decision,reviewer_id:actor.id,date:istanbulToday(),submission:q}});
  }
  return finishWork(sr,order,{loss_type,expense_code,serials:order.quality_submission.serials,quality_review:{decision,reviewer_id:actor.id,date:istanbulToday()}});
}

async function issueMaterials(sr, order, bom, warehouse, date, tranche, before=0n, after=scaled(order.qty,3)) {
  const lots=await stockLotsRaw(sr,{warehouse_id:warehouse.id},{availability:true});
  let total=0n;
  for (const line of incrementalRequirements(bom,before,after)) {
    if (tranche && line.required===0n) continue;
    const material=await activeProduct(sr,line.product_id);
    if (line.required<=0n) throw new Error("Reçete miktarı lot hassasiyetinin altında.");
    const cost=await avgCost(sr,material);
    const allocation=allocateFefo(lots.filter(lot=>!lot.held),material.id,line.required,date,material.name);
    let issued=0n;
    for (const {lot,qtyM} of allocation) {
      lot.qtyM-=qtyM;
      const amount=costTotal(issued+qtyM,cost)-costTotal(issued,cost);
      issued+=qtyM;
      total+=amount;
      await sr.entities.StockMovement.create({
        ...baseMove(material,warehouse,lot.lot_no,lot.expiry_date,order.doc_no,"work_order"),
        material_tranche:tranche,location_id:lot.location_id,location_code:lot.location_code,movement_type:"production_issue",qty:-fmt(qtyM,3),unit_cost:fmt(cost,6),total_cost:-fmt(amount),
      });
    }
  }
  return total;
}

export function verifyMaterialWipJournal(order, journal, value, release = false, tranche) {
  const source = release ? "work_order_material_release" : "work_order_material_wip";
  const debit = release ? "153" : "151";
  const credit = release ? "151" : "153";
  const lines = journal?.lines ?? [];
  const matches = (code, d, c) => lines.some(line => line.account_code === code &&
    scaled(line.debit,2) === d && scaled(line.credit,2) === c);
  if (value <= 0n || !journal || journal.source !== source || journal.source_id !== order.id + (release?"-material-release":tranche?`-material-wip-${tranche}`:"-material-wip") ||
      journal.status !== "posted" || lines.length !== 2 || !matches(debit,value,0n) || !matches(credit,0n,value) ||
      scaled(journal.total_debit,2) !== value || scaled(journal.total_credit,2) !== value) {
    throw new Error("Malzeme yarı mamul fişi iş emri maliyetiyle uyuşmuyor.");
  }
}

export async function issueWorkMaterialsToWip(sr,actor,{order_no,reason,qty,expected_staged}) {
  const [order]=await sr.entities.WorkOrder.filter({doc_no:order_no});
  if (!order || !["released","in_progress","paused"].includes(order.status) || (order.material_wip && (!order.material_wip.tranches || qty===undefined))) {
    throw new Error("Daha önce sarf edilmemiş, açık iş emri gerekli.");
  }
  const existing=await sr.entities.StockMovement.filter({doc_type:"work_order",doc_no:order.doc_no,movement_type:"production_issue"});
  if (existing.length && !order.material_wip?.tranches) throw new Error("Mevcut sarf hareketleri inceleme gerektiriyor.");
  const date=istanbulToday();
  const bom=await sr.entities.BillOfMaterials.get(order.bom_id);
  const warehouse=await activeWarehouse(sr,order.warehouse_id);
  const before=stagedUnits(order),planned=scaled(order.qty,3);
  const amount=qty===undefined?planned:scaled(qty,3);
  if (qty!==undefined && (fmt(amount,3)!==qty || amount<=0n || before+amount>planned ||
    fmt(before,3)!==expected_staged)) throw new Error("Sarf miktarı geçersiz veya birikimli sarf değişti.");
  const tranche=qty===undefined?undefined:(order.material_wip?.tranches.length??0)+1;
  if (order.material_wip?.tranches) await validateWorkMaterials(sr,order,bom,date);
  const total=await issueMaterials(sr,order,bom,warehouse,date,tranche,before,before+amount);
  if (total<=0n) throw new Error("151 aktarımı için pozitif malzeme maliyeti gerekli.");
  await ensureCodes(sr,[{code:"151",name:"Yarı Mamuller - Üretim",type:"asset"}]);
  const [account]=await sr.entities.Account.filter({code:"151",type:"asset",is_active:true});
  if (!account) throw new Error("Etkin 151 yarı mamul hesabı gerekli.");
  const journal=await postJournal(sr,{entry_date:date,source:"work_order_material_wip",source_id:order.id+(tranche?`-material-wip-${tranche}`:"-material-wip"),
    description:`151 malzeme sarfı ${order.doc_no}`,lines:[{account_code:"151",debit:fmt(total)},{account_code:"153",credit:fmt(total)}]});
  if (!journal) throw new Error("Malzeme sarf fişi zaten kaydedilmiş.");
  const entry={date,amount:fmt(total),journal_id:journal.id,doc_no:journal.doc_no,actor_id:actor.id,reason};
  if (!tranche) return sr.entities.WorkOrder.update(order.id,{material_wip:entry});
  const staged=order.material_wip;
  const cumulative=scaled(staged?.amount,2)+total;
  return sr.entities.WorkOrder.update(order.id,{
    material_wip:{...(staged??entry),amount:fmt(cumulative),staged_qty:fmt(before+amount,3),
      tranches:[...(staged?.tranches??[]),{...entry,number:tranche,qty:fmt(amount,3)}]},
    remaining_wip:fmt(scaled(order.remaining_wip,2)+total),
  });
}

export function verifyMaterialTranches(order,bom,moves,ledger,date,reversals=[]) {
  let units=0n,total=0n,matched=0,reversed=0,lastDate=order.material_wip.date;
  for (const [index,tranche] of order.material_wip.tranches.entries()) {
    const qty=scaled(tranche.qty,3),amount=scaled(tranche.amount,2);
    const journal=ledger.get(tranche.journal_id);
    verifyMaterialWipJournal(order,journal,amount,false,tranche.number);
    if (tranche.number!==index+1 || qty<=0n || tranche.date<lastDate || tranche.date>date ||
        journal.entry_date!==tranche.date) throw new Error("Kısmi sarf tarihi veya sırası uyuşmuyor.");
    const actual=new Map();
    let cost=0n;
    for (const move of moves.filter(row=>row.material_tranche===tranche.number)) {
      const quantity=scaled(move.qty,3),value=scaled(move.total_cost,2);
      if (move.movement_date!==tranche.date || move.warehouse_id!==order.warehouse_id || quantity>=0n || value>0n) {
        throw new Error("Kısmi sarf stok kaydı uyuşmuyor.");
      }
      actual.set(move.product_id,(actual.get(move.product_id)??0n)-quantity);
      cost-=value;matched++;
    }
    const expected=incrementalRequirements(bom,units,units+qty).filter(line=>line.required>0n);
    if (cost!==amount || actual.size!==expected.length || expected.some(line=>actual.get(line.product_id)!==line.required)) {
      throw new Error("Kısmi sarf reçete miktarı ve fişi uyuşmuyor.");
    }
    if (tranche.reversal) {
      const ref=tranche.reversal;
      const correction=ledger.get(ref.journal_id);
      const originals=moves.filter(row=>row.material_tranche===tranche.number);
      if (ref.date<tranche.date || ref.date>date || ref.movements.length!==originals.length ||
          correction?.source!=="work_order_material_reversal" ||
          correction.source_id!==`${order.id}-material-reversal-${tranche.number}` ||
          correction.entry_date!==ref.date || correction.lines.length!==2 ||
          !correction.lines.some(line=>line.account_code==="153"&&scaled(line.debit,2)===amount&&!line.credit) ||
          !correction.lines.some(line=>line.account_code==="151"&&scaled(line.credit,2)===amount&&!line.debit)) {
        throw new Error("Malzeme sarfı ters fişi uyuşmuyor.");
      }
      for (const source of originals) {
        const link=ref.movements.find(row=>row.source_id===source.id);
        const move=reversals.find(row=>row.id===link?.id);
        if (!move || move.source_movement_id!==source.id || move.product_id!==source.product_id ||
            move.warehouse_id!==source.warehouse_id || move.lot_no!==source.lot_no ||
            move.movement_date!==ref.date || move.movement_type!=="production_issue_reversal" ||
            move.qty!==-source.qty || move.total_cost!==-source.total_cost ||
            move.expiry_date!==source.expiry_date || move.location_id!==source.location_id) {
          throw new Error("Malzeme sarfı ters hareketi uyuşmuyor.");
        }
        reversed++;
      }
      lastDate=ref.date;
      continue;
    }
    units+=qty;total+=amount;lastDate=tranche.date;
  }
  if (matched!==moves.length || reversed!==reversals.length || units!==stagedUnits(order) || units>scaled(order.qty,3) ||
      total!==scaled(order.material_wip.amount,2)) throw new Error("Birikimli 151 sarfı uyuşmuyor.");
  return total;
}

async function validateWorkMaterials(sr,order,bom,date) {
  const wip=order.material_wip;
  if (wip.tranches) {
    const moves=await sr.entities.StockMovement.filter({doc_type:"work_order",doc_no:order.doc_no,movement_type:"production_issue"});
    const ledger=new Map();
    for (const tranche of wip.tranches) {
      ledger.set(tranche.journal_id,await sr.entities.JournalEntry.get(tranche.journal_id));
      if (tranche.reversal) ledger.set(tranche.reversal.journal_id,await sr.entities.JournalEntry.get(tranche.reversal.journal_id));
    }
    const reversals=await sr.entities.StockMovement.filter({doc_type:"work_order_material_reversal",doc_no:order.doc_no});
    return verifyMaterialTranches(order,bom,moves,ledger,date,reversals);
  }
  const total=scaled(wip.amount,2);
  const journal=await sr.entities.JournalEntry.get(wip.journal_id);
  verifyMaterialWipJournal(order,journal,total);
  const moves=await sr.entities.StockMovement.filter({doc_type:"work_order",doc_no:order.doc_no,movement_type:"production_issue"});
  const quantities=new Map();
  let cost=0n;
  for(const movement of moves) {
    const qty=scaled(movement.qty,3), value=scaled(movement.total_cost,2);
    if (movement.movement_date!==wip.date || movement.warehouse_id!==order.warehouse_id || qty>=0n || value>0n) {
      throw new Error("Önceki malzeme sarfı mutabakat gerektiriyor.");
    }
    quantities.set(movement.product_id,(quantities.get(movement.product_id)??0n)-qty);
    cost-=value;
  }
  const required=materialRequirements(bom,scaled(order.qty,3));
  if (journal.entry_date!==wip.date || wip.date>date || cost!==total || quantities.size!==required.length ||
      required.some(line=>quantities.get(line.product_id)!==line.required)) {
    throw new Error("Önceki malzeme sarfı mutabakat gerektiriyor.");
  }
  return total;
}

async function releaseWorkMaterials(sr,order,bom,date) {
  const total=await validateWorkMaterials(sr,order,bom,date);
  const wip=order.material_wip;
  const release=await postJournal(sr,{entry_date:date,source:"work_order_material_release",source_id:order.id+"-material-release",
    description:`151 malzeme kapanışı ${order.doc_no}`,lines:[{account_code:"153",debit:wip.amount},{account_code:"151",credit:wip.amount}]});
  if (!release) throw new Error("Malzeme kapanış fişi zaten kaydedilmiş.");
  return {total,wip:{...wip,release_journal_id:release.id,release_doc_no:release.doc_no,release_date:date}};
}

function batchQuantities(order,{qty,expected_completed,rejected_qty=0}) {
  const batches=order.production_batches??[];
  const before=batches.filter(row=>!row.reversal).reduce((sum,row)=>sum+scaled(row.qty,3)+scaled(row.rejected_qty,3),0n);
  const planned=scaled(order.qty,3);
  const quantity=scaled(qty,3);
  const rejected=scaled(rejected_qty,3);
  if (typeof expected_completed!=="number" || fmt(before,3)!==expected_completed) throw new Error("Üretim miktarı değişti. İş emrini yenileyin.");
  if (typeof qty!=="number" || fmt(quantity,3)!==qty || fmt(rejected,3)!==rejected_qty || quantity<0n || rejected<0n ||
    quantity+rejected<=0n || before+quantity+rejected>planned) throw new Error("Parti miktarı açık üretim miktarını aşıyor veya geçersiz.");
  return {batches,before,planned,quantity,rejected};
}

export async function completeProductionBatch(sr, actor, input) {
  const order=await sr.entities.WorkOrder.get(input.id);
  if (order.operator_id!==actor.id) throw new Error("Atanmadığınız üretim emrini çalıştıramazsınız.");
  if (order.status!=="in_progress" || !order.material_wip || order.material_wip.release_date) {
    throw new Error("Parti girişi, 151 malzeme sarfı tamamlanan çalışan iş emrinde yapılabilir.");
  }
  const {quantity,rejected,before}=batchQuantities(order,input);
  if (order.material_wip.tranches) materialCostThrough(order,before+quantity+rejected,istanbulToday());
  if (!order.quality_required) {
    if (rejected) throw new Error("Fireli parti kalite onayı gerektirir.");
    return postProductionBatchSlice(sr,order,input);
  }
  if (rejected&&!input.quality_note?.trim()) throw new Error("Fire gerekçesi zorunludur.");
  const product=await sr.entities.Product.get(order.product_id);
  const serials=(input.serials??[]).map(serialKey);
  if ((serials.length||product.serial_required)&&(BigInt(serials.length)*1000n!==quantity||new Set(serials).size!==serials.length)) {
    throw new Error("Her kabul edilen mamul için farklı bir seri numarası girin.");
  }
  return sr.entities.WorkOrder.update(order.id,{status:"awaiting_quality",quality_submission:{batch:true,id:randomUUID(),qty:input.qty,
    expected_completed:input.expected_completed,accepted_qty:input.qty,rejected_qty:fmt(rejected,3),
    serials:serials.length?serials:undefined,note:input.quality_note,submitted_date:istanbulToday()}});
}

async function postProductionBatchSlice(sr,order,input) {
  const {batches,before,planned,quantity,rejected}=batchQuantities(order,input);
  const {serials,quality_review,loss_type,expense_code}=input;
  const id=order.id;
  const date=istanbulToday();
  const bom=await sr.entities.BillOfMaterials.get(order.bom_id);
  const warehouse=await activeWarehouse(sr,order.warehouse_id);
  const product=await activeProduct(sr,order.product_id);
  const material=await validateWorkMaterials(sr,order,bom,date);
  const allocations=await sr.entities.ProductionCostAllocation.filter({order_id:id,status:"pending"});
  let extra=0n;
  for (const row of allocations) {
    if (!row.carry_journal_id || row.carry_date>date) throw new Error("Partiden önce fiili giderlerin 151 aktarımını tamamlayın.");
    verifyProductionCarry(row,await sr.entities.JournalEntry.get(row.carry_journal_id));
    extra+=scaled(row.amount,2);
  }
  const next=before+quantity+rejected;
  const slice = amount => divRound(amount*next,planned)-divRound(amount*before,planned);
  const releasedMaterial=order.material_wip.tranches?materialCostThrough(order,next,date):divRound(material*next,planned);
  const materialPart=order.material_wip.tranches?releasedMaterial-materialCostThrough(order,before,date):slice(material);
  const extraPart=slice(extra), value=materialPart+extraPart;
  const waste=loss_type==="abnormal"?divRound(value*rejected,quantity+rejected):0n;
  const inventory=value-waste;
  const number=batches.length+1;
  const lot=`${order.doc_no}-P${number}`;
  let journal=null;
  if (value>0n) {
    journal=await postJournal(sr,{entry_date:date,source:"work_order_batch_release",source_id:`${id}-batch-${number}`,
      description:`151 üretim parti girişi ${lot}`,lines:[{account_code:"153",debit:fmt(inventory)},...(waste?[{account_code:expense_code,debit:fmt(waste)}]:[]),{account_code:"151",credit:fmt(value)}]});
    if (!journal) throw new Error("Parti fişi zaten oluşmuş.");
  }
  if (quantity>0n) await sr.entities.StockMovement.bulkCreate(splitSerialReceipt({
    ...baseMove(product,warehouse,lot,serials?.length&&product.shelf_life_days?addDays(date,product.shelf_life_days):null,order.doc_no,"work_order"),
    movement_type:"production_receipt",qty:fmt(quantity,3),unit_cost:fmt(divRound(inventory*10000000n,quantity),6),total_cost:fmt(inventory),
  },serials));
  const totalWaste=batches.reduce((sum,row)=>sum+scaled(row.waste,2),waste);
  const accepted=scaled(order.accepted_qty,3)+quantity;
  const totalRejected=next-accepted;
  const finished=next===planned;
  const change={
    status:"in_progress",quality_submission:null,quality_review,
    ...(quality_review?{batch_reviews:[...(order.batch_reviews??[]),quality_review]}:{}),
    production_batches:[...batches,{number,lot,date,qty:fmt(quantity,3),rejected_qty:fmt(rejected,3),loss_type,expense_code,waste:fmt(waste),material:fmt(materialPart),extra:fmt(extraPart),
      journal_id:journal?.id,doc_no:journal?.doc_no,material_stages:order.material_wip.tranches?.filter(row=>!row.reversal).map(row=>row.number)}],
    accepted_qty:fmt(accepted,3),rejected_qty:fmt(totalRejected,3),remaining_qty:fmt(planned-next,3),
    remaining_wip:fmt(material+extra-releasedMaterial-divRound(extra*next,planned)),
  };
  if (finished) {
    for (const row of allocations) await sr.entities.ProductionCostAllocation.update(row.id,{
      status:"posted",posting_date:date,batch_released:true,
    });
    Object.assign(change,{status:"completed",completed_date:date,total_material_cost:fmt(material),additional_cost:fmt(extra),
      finished_cost:fmt(material+extra-totalWaste),scrap_cost:fmt(totalWaste),loss_type:totalWaste?"abnormal":totalRejected?"normal":undefined,material_wip:{...order.material_wip,release_date:date}});
  }
  return sr.entities.WorkOrder.update(id,change);
}

export async function reverseLatestMaterialTranche(sr,actor,{order_no,number,reason}) {
  const [order]=await sr.entities.WorkOrder.filter({doc_no:order_no});
  const staged=order?.material_wip;
  const tranche=staged?.tranches?.at(-1);
  if (!tranche || tranche.number!==number || tranche.reversal || !["released","in_progress","paused"].includes(order.status)) {
    throw new Error("Açık iş emrinde ters kaydedilmemiş son kısmi sarf gerekli.");
  }
  const processed=(order.production_batches??[]).filter(row=>!row.reversal)
    .reduce((sum,row)=>sum+scaled(row.qty,3)+scaled(row.rejected_qty,3),0n);
  const remaining=stagedUnits(order)-scaled(tranche.qty,3);
  if (processed>remaining) throw new Error("Sarf maliyeti mamul veya fireye aktarılmış.");
  const date=istanbulToday(),amount=scaled(tranche.amount,2);
  await validateWorkMaterials(sr,order,await sr.entities.BillOfMaterials.get(order.bom_id),date);
  const moves=await sr.entities.StockMovement.filter({doc_type:"work_order",doc_no:order.doc_no,
    movement_type:"production_issue",material_tranche:number});
  if (moves.some(move=>move.serial_no || move.lot_no.startsWith("SER-"))) throw new Error("Seri takipli sarf ayrı inceleme gerektiriyor.");
  const journal=await postJournal(sr,{entry_date:date,source:"work_order_material_reversal",source_id:`${order.id}-material-reversal-${number}`,
    description:`151 malzeme sarfı ters kaydı ${order.doc_no} / ${tranche.doc_no}`,
    lines:[{account_code:"153",debit:fmt(amount),credit:0,note:reason},{account_code:"151",debit:0,credit:fmt(amount),note:reason}]});
  if (!journal) throw new Error("Malzeme ters fişi daha önce kaydedilmiş.");
  const movements=[];
  for (const {id:source_id,created_date:_created,updated_date:_updated,...stock} of moves) {
    const move=await sr.entities.StockMovement.create({...stock,doc_type:"work_order_material_reversal",movement_date:date,
      movement_type:"production_issue_reversal",source_movement_id:source_id,qty:-stock.qty,total_cost:-stock.total_cost});
    movements.push({source_id,id:move.id});
  }
  return sr.entities.WorkOrder.update(order.id,{
    remaining_wip:fmt(scaled(order.remaining_wip,2)-amount),
    material_wip:{...staged,amount:fmt(scaled(staged.amount,2)-amount),staged_qty:fmt(remaining,3),
      tranches:[...staged.tranches.slice(0,-1),{...tranche,reversal:{date,journal_id:journal.id,movements,actor_id:actor.id,reason}}]},
  });
}

export async function reverseLatestProductionBatch(sr,actor,{order_no,number,reason}) {
  const [order]=await sr.entities.WorkOrder.filter({doc_no:order_no});
  const batch=order?.production_batches?.at(-1);
  if (!batch || batch.number!==number || batch.reversal || !["in_progress","paused"].includes(order.status) ||
      !order.material_wip?.tranches || batch.rejected_qty || !batch.journal_id) {
    throw new Error("Açık kısmi sarf emrinde son fişli, firesiz ve ters kaydı olmayan parti gerekli.");
  }
  const amount=scaled(batch.material,2)+scaled(batch.extra,2);
  const day=istanbulToday();
  const [moves,holds,picks,journal]=await Promise.all([
    sr.entities.StockMovement.filter({product_id:order.product_id,lot_no:batch.lot}),
    sr.entities.StockHold.filter({product_id:order.product_id,lot_no:batch.lot,status:"active"}),
    sr.entities.PickBatch.filter({status:{$in:["picking","packed"]}}),
    sr.entities.JournalEntry.get(batch.journal_id),
  ]);
  const [receipt]=moves;
  if (moves.length!==1 || !receipt || receipt.serial_no || receipt.doc_type!=="work_order" ||
      receipt.doc_no!==order.doc_no || receipt.movement_type!=="production_receipt" ||
      receipt.warehouse_id!==order.warehouse_id || receipt.movement_date!==batch.date ||
      receipt.qty!==batch.qty || scaled(receipt.total_cost,2)!==amount || holds.length ||
      picks.some(pick=>pick.lines?.some(line=>line.product_id===order.product_id&&line.lot_no===batch.lot))) {
    throw new Error("Parti kullanılmış, ayrılmış, bloke, seri takipli veya stok bağlantısı tutarsız.");
  }
  if (journal.source!=="work_order_batch_release" || journal.source_id!==`${order.id}-batch-${number}` ||
      journal.entry_date!==batch.date || journal.status!=="posted" || journal.lines.length!==2 ||
      !journal.lines.some(line=>line.account_code==="153"&&scaled(line.debit,2)===amount&&!line.credit) ||
      !journal.lines.some(line=>line.account_code==="151"&&scaled(line.credit,2)===amount&&!line.debit)) {
    throw new Error("Parti fişi mutabakat gerektiriyor.");
  }
  const reversal=await postJournal(sr,{entry_date:day,source:"work_order_batch_reversal",source_id:`${order.id}-batch-reversal-${number}`,
    description:`Üretim parti ters kaydı ${batch.lot} / ${journal.doc_no}`,
    lines:[{account_code:"151",debit:fmt(amount),credit:0,note:reason},{account_code:"153",credit:fmt(amount),debit:0,note:reason}]});
  if (!reversal) throw new Error("Parti ters fişi daha önce kaydedilmiş.");
  const {id:source_movement_id,created_date:_created,updated_date:_updated,...stock}=receipt;
  const movement=await sr.entities.StockMovement.create({...stock,doc_type:"work_order_batch_reversal",
    movement_date:day,movement_type:"production_receipt_reversal",qty:-receipt.qty,total_cost:-receipt.total_cost,source_movement_id});
  return sr.entities.WorkOrder.update(order.id,{
    production_batches:[...order.production_batches.slice(0,-1),{...batch,reversal:{
      date:day,journal_id:reversal.id,movement_id:movement.id,source_movement_id,actor_id:actor.id,reason,
      opening_wip:order.remaining_wip,
    }}],
    accepted_qty:fmt(scaled(order.accepted_qty,3)-scaled(batch.qty,3),3),
    remaining_qty:fmt(scaled(order.remaining_qty,3)+scaled(batch.qty,3),3),
    remaining_wip:fmt(scaled(order.remaining_wip,2)+amount),
  });
}

async function finishWork(sr,order,{loss_type,expense_code,quality_review,serials}={}) {
  const bom=await sr.entities.BillOfMaterials.get(order.bom_id);
  const warehouse=await activeWarehouse(sr,order.warehouse_id);
  const finished=await activeProduct(sr,order.product_id);
  const qty=scaled(order.qty,3);
  const accepted=quality_review?scaled(order.quality_submission.accepted_qty,3):qty;
  const date=istanbulToday();
  const materials=order.material_wip ? await releaseWorkMaterials(sr,order,bom,date)
    : {total:await issueMaterials(sr,order,bom,warehouse,date)};
  const {total}=materials;
  const waste=loss_type==="abnormal"?divRound(total*(qty-accepted),qty):0n;
  const extra = await postProductionAllocations(sr, order, date, accepted, loss_type === "abnormal", expense_code);
  const inventory=total-waste+extra.additional-extra.abnormal;
  if (accepted>0n) await sr.entities.StockMovement.bulkCreate(splitSerialReceipt({
    ...baseMove(finished,warehouse,order.doc_no,serials?.length && finished.shelf_life_days ? addDays(date,finished.shelf_life_days) : null,order.doc_no,"work_order"),
    movement_type:"production_receipt",qty:fmt(accepted,3),unit_cost:fmt(divRound(inventory*10000000n,accepted),6),total_cost:fmt(inventory),
  },serials));
  if (waste>0n) {
    const entry=await postJournal(sr,{entry_date:date,source:"work_order_abnormal_loss",source_id:order.id+"-loss",
      description:`Üretimde anormal fire ${order.doc_no}`,lines:[
        {account_code:expense_code,debit:fmt(waste)},{account_code:"153",credit:fmt(waste)},
      ]});
    if (!entry) throw new Error("Fire fişi daha önce oluşmuş.");
  }
  return sr.entities.WorkOrder.update(order.id,{status:"completed",completed_date:date,total_material_cost:fmt(total),material_wip:materials.wip,
    finished_cost:fmt(inventory),scrap_cost:fmt(waste+extra.abnormal),
    additional_cost:extra.additional ? fmt(extra.additional) : undefined,
    additional_scrap_cost:extra.additional ? fmt(extra.abnormal) : undefined,accepted_qty:fmt(accepted,3),rejected_qty:fmt(qty-accepted,3),
    loss_type,expense_code:loss_type==="abnormal"?expense_code:undefined,quality_review});
}

// Termin sıralı, salt okunur net ihtiyaç. Gelecekteki satın alma veya üretim girişlerini varsaymaz.
export async function datedMaterialPlan(sr,{to}){
  const today=istanbulToday();
  if(to<today) throw new Error("Plan bitişi bugünden önce olamaz.");
  const [orders,lots]=await Promise.all([
    sr.entities.WorkOrder.filter({status:{$in:["released","in_progress","paused","awaiting_quality"]}}),stockLotsRaw(sr,{movement_date:{$lte:today}},{availability:true}),
  ]);
  const demand=orders.filter(o=>(!o.material_wip || (o.material_wip.tranches && stagedUnits(o)<scaled(o.qty,3)))&&(!o.due_date||o.due_date<=to)).sort((a,b)=>(a.due_date??"").localeCompare(b.due_date??"")||a.doc_no.localeCompare(b.doc_no)||a.id.localeCompare(b.id));
  if(demand.length>1000) throw new Error("Plan 1000 açık emri aşıyor; daha kısa dönem seçin.");
  const stock=new Map();
  for(const lot of lots){
    if(lot.held||lot.qtyM<=0n) continue;
    const key=JSON.stringify([lot.warehouse_id,lot.product_id]);
    const group=stock.get(key)??[];
    group.push({...lot});stock.set(key,group);
  }
  for(const group of stock.values()) group.sort((a,b)=>(a.expiry_date||"9999").localeCompare(b.expiry_date||"9999"));
  const rows=new Map(),boms=new Map();let nodes=0;
  async function bomFor(id){if(!boms.has(id)) boms.set(id,await sr.entities.BillOfMaterials.get(id));return boms.get(id);}
  async function expand(order,bom,quantity,date,path,before=0n){
    if(path.has(bom.product_id)||path.size>=12) throw new Error("Reçete döngüsü veya derinlik sınırı.");
    const next=new Set([...path,bom.product_id]);
    for(const line of incrementalRequirements(bom,before,quantity)){
      if(++nodes>20000) throw new Error("Plan 20000 bileşen sınırını aşıyor.");
      if(next.has(line.product_id)) throw new Error("Reçete ürün döngüsü.");
      if(line.required<=0n) continue;
      const key=JSON.stringify([order.warehouse_id,line.product_id]);
      let left=line.required;
      for(const lot of stock.get(key)??[]){
        if(left===0n) break;
        if(lot.expiry_date&&lot.expiry_date<date) continue;
        const take=lot.qtyM<left?lot.qtyM:left;lot.qtyM-=take;left-=take;
      }
      const type=line.component_bom_id?"Ara mamul":"Malzeme";
      const rowKey=JSON.stringify([date,order.warehouse_id,line.product_id,type]);
      const row=rows.get(rowKey)??{id:rowKey,date,warehouse:order.warehouse_name,name:line.name,type,required:0n,allocated:0n,short:0n};
      row.required+=line.required;row.allocated+=line.required-left;row.short+=left;rows.set(rowKey,row);
      if(left>0n&&line.component_bom_id){
        const child=await bomFor(line.component_bom_id);
        if(child.product_id!==line.product_id) throw new Error("Alt reçete bileşeni farklı.");
        await expand(order,child,left,date,next);
      }
    }
  }
  for(const order of demand){
    const date=order.due_date&&order.due_date>today?order.due_date:today;
    await expand(order,await bomFor(order.bom_id),scaled(order.qty,3),date,new Set(),stagedUnits(order));
  }
  return {orderCount:demand.length,undated:demand.filter(o=>!o.due_date).length,overdue:demand.filter(o=>o.due_date&&o.due_date<today).length,rows:[...rows.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.warehouse.localeCompare(b.warehouse,"tr")||a.name.localeCompare(b.name,"tr")).map(r=>({...r,required:fmt(r.required,3),allocated:fmt(r.allocated,3),short:fmt(r.short,3)}))};
}
