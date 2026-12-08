import { randomUUID } from "node:crypto";
import { normalizeDeliveryProof, persistDeliveryEvidencePhoto } from "./delivery-proof.js";
import { serialKey } from "./stock-serial.server.js";
import { representativeSnapshot } from "./representatives.server.js";
import {confirmedSalesPrice} from "./product-trade.server.js";
import {captureComposition,inheritComposition} from "./composition-snapshot.server.js";
import { recordCash } from "./cash.server.js";
// Teklif, sevk irsaliyesi ve satış iadesi akışları. Mevcut stok/muhasebe çekirdeğine bağlanır.
import { scaled, fmt, lineAmounts, lineToRecord, divRound } from "./money.server.js";
import {cumulativePortion} from "./sales-partition.js";
import {
  istanbulToday, addDays, nextNo, warehouseByKind, issueLots, stockLotsRaw, avgCost, allocateFefo, costTotal,
} from "./stock.server.js";
import { postJournal } from "./accounting.server.js";
import { warehouseTransfer } from "./operations.server.js";
import { createOrderImpl } from "./sales.server.js";

const items = (r) => r.items ?? r;

export async function createQuoteImpl(sr, input) {
  const today = istanbulToday();
  const party = await sr.entities.Party.get(input.party_id);
  if (!party.is_active || party.party_type === "supplier") throw new Error("Etkin müşteri seçilmelidir.");
  const ids = [...new Set(input.lines.map((l) => l.product_id))];
  if (ids.length !== input.lines.length) throw new Error("Teklifte her ürün tek satırda olmalıdır.");
  const products = await Promise.all(ids.map(id => sr.entities.Product.get(id)));
  const pmap = new Map(products.map(product => [product.id, product]));
  let net = 0n;
  let vat = 0n;
  const lines = [];
  for (const l of input.lines) {
    const p = pmap.get(l.product_id);
    if (!p?.is_active) throw new Error("Ürün bulunamadı.");
    const priceMeta=await confirmedSalesPrice(sr,l,party.id,"TRY",today);
    const a = lineAmounts({ qty: l.qty, unit_price: l.unit_price, discount_rate: l.discount_rate || 0, vat_rate: p.vat_rate });
    net += a.net;
    vat += a.vat;
    lines.push(lineToRecord({ product_id: p.id, product_name: p.name, qty: l.qty, unit_price: l.unit_price, discount_rate: l.discount_rate || 0, vat_rate: p.vat_rate, ...priceMeta,...await captureComposition(sr,p) }, a));
  }
  const doc_no = await nextNo(sr, "Quote", `TKF-${today.slice(0, 4)}-`, 6);
  return sr.entities.Quote.create({
    doc_no, quote_date: today, valid_until: addDays(today, 14),
    party_id: party.id, party_name: party.legal_name, representative_snapshot:await representativeSnapshot(sr,party,today), status: "draft",
    lines, total_net: fmt(net), total_vat: fmt(vat), total_gross: fmt(net + vat),
    note: input.note || undefined,
  });
}

export async function quoteActionImpl(sr, { id, action }) {
  const q = await sr.entities.Quote.get(id);
  if (q.status === "converted") throw new Error("Siparişe dönüşmüş teklif değiştirilemez.");
  const status = { send: "sent", accept: "accepted", reject: "rejected", cancel: "cancelled" }[action];
  const allowed = {send:["draft"],accept:["sent"],reject:["sent"],cancel:["draft","sent","accepted"]};
  if (!allowed[action]?.includes(q.status)) throw new Error("Teklifin durumuna bu işlem uygulanamaz.");
  if (action === "accept" && q.valid_until < istanbulToday()) throw new Error("Teklifin süresi dolmuş.");
  await sr.entities.Quote.update(id, { status });
  return { status };
}

export async function convertQuoteImpl(sr, user, quoteId) {
  const q = await sr.entities.Quote.get(quoteId);
  if (q.status === "converted") throw new Error("Teklif zaten siparişe dönüştürüldü.");
  if (q.status !== "accepted" || q.valid_until < istanbulToday()) throw new Error("Yalnız geçerli ve kabul edilmiş teklif dönüştürülür.");
  for (const line of q.lines ?? []) {
    const current = await sr.entities.Product.get(line.product_id);
    if (scaled(current.vat_rate,4) !== scaled(line.vat_rate,4)) throw new Error("Teklifin vergi oranı güncellenmiş. Yeni teklif düzenleyin.");
  }
  const order = await createOrderImpl(sr, user, {
    party_id: q.party_id,
    lines: (q.lines || []).map((l) => ({
      product_id: l.product_id, qty: l.qty, unit_price: l.unit_price, discount_rate: l.discount_rate || 0,
    })),
  }, q);
  await sr.entities.Quote.update(quoteId, { status: "converted", order_id: order.id, order_no: order.doc_no });
  return order;
}

export async function deliverOrderImpl(sr, orderId, quantities, transport = {}) {
  const today = istanbulToday();
  const order = await sr.entities.SalesOrder.get(orderId);
  const vehicleLoad=transport.vehicle_load_id?await sr.entities.VehicleLoadManifest.get(transport.vehicle_load_id):null;
  const activeRouteLoads=await sr.entities.VehicleLoadManifest.filter({status:{$in:["draft","loaded","in_transit"]}});
  if(activeRouteLoads.some(row=>row.id!==vehicleLoad?.id&&(row.order_ids??[]).includes(order.id)))throw new Error("Sipariş açık rota manifestosuna bağlıdır.");
  const multi=Boolean(vehicleLoad?.order_ids?.length);
  const assignment=multi?vehicleLoad.orders?.find(row=>row.order_id===order.id):null;
  if(vehicleLoad){
    if(multi){
      if(!transport.route_batch||!assignment||!["loaded","in_transit"].includes(vehicleLoad.status)||(vehicleLoad.dispatches??[]).some(row=>row.order_id===order.id))throw new Error("Rota manifestosu toplu sevk işlemiyle ve yalnız bir kez sevk edilebilir.");
      const expected=assignment.lines.map(l=>[l.order_line_index,l.product_id,scaled(l.qty,3).toString()]);
      const current=(order.lines??[]).map((l,i)=>[i,l.product_id,scaled(l.qty,3)-scaled(l.delivered_qty??0,3)]).filter(l=>l[2]>0n).map(l=>[l[0],l[1],l[2].toString()]);
      const requested=(quantities??[]).map(l=>[l.line_index,scaled(l.qty,3).toString()]);
      if(JSON.stringify(expected)!==JSON.stringify(current)||JSON.stringify(requested)!==JSON.stringify(expected.map(l=>[l[0],l[2]])))throw new Error("Yüklenen sipariş miktarı değişmiş; sevk mutabakatı gerekli.");
    }else{
      if(vehicleLoad.status!=="loaded")throw new Error("Yalnız yüklenmiş ve henüz sefere çıkmamış manifesto sevk edilebilir.");
      if(vehicleLoad.order_id!==order.id)throw new Error("Manifesto seçilen satış siparişine bağlı değil.");
    }
    if(vehicleLoad.vehicle_id!==transport.vehicle_id&&transport.vehicle_id)throw new Error("Sevk aracı manifesto aracıyla uyuşmuyor.");
    if(vehicleLoad.driver_id!==transport.driver_id&&transport.driver_id)throw new Error("Sevk şoförü manifesto şoförüyle uyuşmuyor.");
    transport={...transport,vehicle_id:vehicleLoad.vehicle_id,driver_id:vehicleLoad.driver_id,route_id:vehicleLoad.route_id};
  }
  if (!["approved","partially_delivered"].includes(order.status)) throw new Error("Yalnızca açık onaylı sipariş sevk edilebilir.");
  const route=transport.route_id?await sr.entities.DistributionRoute.get(transport.route_id):null;
  if(route&&!route.is_active)throw new Error("Etkin dağıtım rotası seçilmelidir.");
  const vehicleId=transport.vehicle_id||route?.default_vehicle_id;
  const vehicle=vehicleId?await sr.entities.Vehicle.get(vehicleId):null;
  if(vehicle&&(!vehicle.is_active||vehicle.status!=="active"))throw new Error("Etkin ve kullanıma uygun araç seçilmelidir.");
  const driverId=transport.driver_id||route?.default_driver_id||vehicle?.default_driver_id;
  const driver=driverId?await sr.entities.Driver.get(driverId):null;
  if(driver&&!driver.is_active)throw new Error("Etkin şoför seçilmelidir.");
  if(driver?.license_expiry&&driver.license_expiry<today)throw new Error("Ehliyet geçerlilik süresi dolmuş şoför sevke atanamaz.");
  const allRouteStops=route?await sr.entities.DistributionRouteStop.filter({route_id:route.id}):[];
  const relationalStops=allRouteStops.filter(stop=>stop.is_active);
  if(allRouteStops.length&&!relationalStops.length)throw new Error("Dağıtım rotasında en az bir etkin durak bulunmalıdır.");
  const plannedStops=(allRouteStops.length?relationalStops:(route?.stops??[])).slice().sort((a,b)=>a.sequence-b.sequence);
  if(route&&!plannedStops.length)throw new Error("Dağıtım rotasında en az bir etkin durak tanımlanmalıdır.");
  const partyStops=plannedStops.filter(stop=>stop.party_id===order.party_id);
  let matchedStop=null;
  const orderAddress=order.delivery_address_id??order.delivery_address_snapshot?.id;
  if(orderAddress){
    const addressMatches=partyStops.filter(stop=>stop.address_id===orderAddress);
    if(addressMatches.length>1)throw new Error("Aynı teslimat adresi rotada birden fazla durak olarak tanımlanmış.");
    matchedStop=addressMatches[0]??(partyStops.length===1&&!partyStops[0].address_id?partyStops[0]:null);
  }else if(partyStops.length===1)matchedStop=partyStops[0];
  else if(partyStops.length>1)throw new Error("Müşterinin rotada birden fazla adres durağı var; siparişte teslimat adresi seçilmelidir.");
  if(route&&!matchedStop)throw new Error("Sipariş müşterisinin seçili teslimat adresi dağıtım rotasında durak olarak bulunmuyor.");
  if(multi&&(matchedStop?.id!==assignment.route_stop_id||(matchedStop?.address_id??null)!==(assignment.address_id??null)))throw new Error("Yükleme rota durağı değişmiş; sevk mutabakatı gerekli.");
  const distributors=[order.distributor_id,route?.distributor_id,vehicle?.distributor_id,driver?.distributor_id].filter(Boolean);
  if(new Set(distributors).size>1)throw new Error("Sipariş, rota, araç ve şoför aynı distribütör kapsamına ait olmalıdır.");
  const deliveryAddressSnapshot=matchedStop?.address_snapshot??order.delivery_address_snapshot??{};
  const transportSnapshot={
    ...(vehicle?{vehicle_id:vehicle.id,vehicle_code_snapshot:vehicle.code,vehicle_plate_snapshot:vehicle.plate}:{}),
    ...(driver?{driver_id:driver.id,driver_code_snapshot:driver.code,driver_name_snapshot:driver.full_name}:{}),
    ...(route?{route_id:route.id,route_code_snapshot:route.code,route_name_snapshot:route.name}:{}),
    ...(matchedStop?{route_stop_id:matchedStop.id,route_stop_sequence_snapshot:matchedStop.sequence,planned_arrival_snapshot:matchedStop.planned_arrival??"",delivery_address_snapshot:deliveryAddressSnapshot,delivery_address_label_snapshot:deliveryAddressSnapshot.label??"",delivery_city_snapshot:deliveryAddressSnapshot.city??"",delivery_district_snapshot:deliveryAddressSnapshot.district??""}:{}),
    dispatch_at:new Date().toISOString(),delivery_result:"in_transit",
  };
  const orderLines=(order.lines??[]).map(line=>({...line}));
  const requested=new Map();
  for(const entry of quantities??[]){
    if(!orderLines[entry.line_index]||requested.has(entry.line_index)) throw new Error("Sevk satırı geçersiz veya tekrar edilmiş.");
    requested.set(entry.line_index,scaled(entry.qty,3));
  }
  const sequence=(order.shipment_count??0)+1;
  const lots = vehicleLoad
    ? (await stockLotsRaw(sr,{warehouse_id:vehicleLoad.vehicle_warehouse_id},{availability:true})).filter(row=>!row.held)
    : await issueLots(sr);
  const doc_no = await nextNo(sr, "DeliveryNote", `IRS-${today.slice(0, 4)}-`, 6);
  const moves = [];
  const lines = [];
  let totalQty = 0n;
  for (let index=0;index<orderLines.length;index++) {
    const l=orderLines[index];
    const before=scaled(l.delivered_qty,3);
    const remaining=scaled(l.qty,3)-before;
    const qty=quantities?requested.get(index)??0n:remaining;
    if(qty<0n||qty>remaining) throw new Error("Sevk miktarı siparişin kalanını aşıyor.");
    if(qty===0n) continue;
    l.delivered_qty=fmt(before+qty,3);
    const p = await sr.entities.Product.get(l.product_id);
    const cost = await avgCost(sr, p);
    const alloc = allocateFefo(lots, p.id, qty, today, p.name);
    let issued = 0n;
    for (const a of alloc) {
      a.lot.qtyM -= a.qtyM;
      const total = costTotal(issued + a.qtyM, cost) - costTotal(issued, cost);
      issued += a.qtyM;
      moves.push({ p, a, cost, total, index });
    }
    totalQty += qty;
    lines.push({
      product_id: l.product_id, product_name: l.product_name, order_line_index:index, qty:fmt(qty,3), line_cost_total:fmt(costTotal(qty,cost)),
      unit_price: l.unit_price, unit_cost: fmt(cost, 6), ...inheritComposition(l), ...(l.sales_unit_snapshot?{sales_unit_snapshot:l.sales_unit_snapshot}:{}),
      lots: alloc.map((a) => ({ lot_no: a.lot.lot_no, expiry_date: a.lot.expiry_date || undefined, serial_no:a.lot.serial_no??undefined, location_id:a.lot.location_id??undefined, qty: fmt(a.qtyM, 3) })),
    });
  }
  if(!lines.length) throw new Error("Pozitif sevk miktarı gerekli.");
  const [pick] = await sr.entities.PickBatch.filter({order_id:order.id,status:{$in:["picking","packed"]}},{limit:1});
  if (pick) {
    if (pick.status!=="packed") throw new Error("Açık toplama emri paketlenmelidir.");
    const key=(product,warehouse,location,lot,expiry,qty)=>JSON.stringify([product,warehouse,location??"",lot,expiry??"",String(qty)]);
    const collected=pick.lines.map(l=>key(l.product_id,l.warehouse_id,l.location_id,l.lot_no,l.expiry_date,scaled(l.qty,3))).sort();
    const current=moves.map(({p,a})=>key(p.id,a.lot.warehouse_id,a.lot.location_id,a.lot.lot_no,a.lot.expiry_date,a.qtyM)).sort();
    if(JSON.stringify(collected)!==JSON.stringify(current)) throw new Error("FEFO lot planı değişti. Toplama emrini iptal edip yeniden oluşturun.");
    await sr.entities.PickBatch.update(pick.id,{status:"dispatched",delivery_no:doc_no});
  }
  const dn = await sr.entities.DeliveryNote.create({
    doc_no, delivery_date: today, order_id: order.id, order_no: order.doc_no, shipment_sequence:sequence,
    party_id: order.party_id, party_name: order.party_name, status: "delivered",currency:order.currency,delivery_address_snapshot:order.delivery_address_snapshot,
    ...transportSnapshot,
    ...(vehicleLoad?{loading_id:vehicleLoad.id,loading_no_snapshot:vehicleLoad.doc_no}:{}),
    lines, total_qty: fmt(totalQty, 3), note: order.note || undefined,
  });
  if (moves.length) {
    await sr.entities.StockMovement.bulkCreate(moves.map(({ p, a, cost, total, index }) => ({
      movement_date: today, product_id: p.id, product_name: p.name, warehouse_id: a.lot.warehouse_id,
      warehouse_name: a.lot.warehouse_name, location_id:a.lot.location_id, location_code:a.lot.location_code, lot_no: a.lot.lot_no, expiry_date: a.lot.expiry_date || undefined,
      movement_type: "sale_issue", qty: -fmt(a.qtyM, 3), unit_cost: fmt(cost, 6),
      total_cost: -fmt(total), doc_type: "delivery_note", doc_no, order_line_index:index,
    })));
  }
  if(vehicleLoad) await sr.entities.VehicleLoadManifest.update(vehicleLoad.id,multi?{
    status:"in_transit",dispatched_at:vehicleLoad.dispatched_at??new Date().toISOString(),
    dispatches:[...(vehicleLoad.dispatches??[]),{order_id:order.id,note_id:dn.id,note_no:dn.doc_no,route_stop_id:matchedStop?.id,result:"in_transit"}],
  }:{
    status:"in_transit",dispatch_note_id:dn.id,dispatch_note_no:dn.doc_no,dispatched_at:new Date().toISOString(),
  });
  await sr.entities.SalesOrder.update(order.id, {
    status:orderLines.every(l=>scaled(l.delivered_qty,3)===scaled(l.qty,3))?"delivered":"partially_delivered",
    delivery_no:doc_no, shipment_count:sequence, lines:orderLines,
  });
  return dn;
}

export async function confirmDeliveryImpl(sr,deliveryNoteId,input,user,db){
  const note=await sr.entities.DeliveryNote.get(deliveryNoteId);
  if(note.delivery_confirmed_at&&note.delivery_result!=="partial")throw new Error("Bu irsaliye yeniden teyit edilemez; teslimat teyidi daha önce işlendi.");
  const result=input.result,recipient=String(input.recipient_name??"").trim(),reason=String(input.reason??"").trim();
  const proof=input.evidence?normalizeDeliveryProof(input.evidence,{delivery_note_id:note.id,doc_no:note.doc_no,result,actor_id:user?.id}):null;
  if(["delivered","partial"].includes(result)&&!recipient)throw new Error("Teslim alan kişi zorunludur.");
  if(["partial","failed"].includes(result)&&!reason)throw new Error("Kısmi/başarısız teslimat için açıklama zorunludur.");
  let confirmedLines=note.lines??[],returnedQty=0n;
  if(note.loading_id){
    const manifest=await sr.entities.VehicleLoadManifest.get(note.loading_id);
    const multi=Boolean(manifest.order_ids?.length);
    const dispatch=multi?manifest.dispatches?.find(row=>row.note_id===note.id&&row.order_id===note.order_id):null;
    if(manifest.status!=="in_transit"||(multi?(!dispatch||dispatch.result!=="in_transit"):manifest.dispatch_note_id!==note.id))throw new Error("Araç yüklemesi bu irsaliye için dönüş mutabakatına uygun değil.");
    const supplied=input.delivered_lines??[];
    const requested=new Map();
    for(const line of supplied){if(!Number.isInteger(line.line_index)||!confirmedLines[line.line_index]||requested.has(line.line_index))throw new Error("Teslimat miktarı satırı geçersiz veya yinelenmiş.");requested.set(line.line_index,scaled(line.qty,3));}
    if(result==="partial"&&supplied.length!==confirmedLines.length)throw new Error("Kısmi teslimatta her irsaliye satırı için teslim edilen miktar girilmelidir.");
    if(result!=="partial"&&supplied.length)throw new Error("Satır bazlı miktarlar yalnız kısmi teslimatta gönderilebilir.");
    const source=await sr.entities.Warehouse.get(manifest.source_warehouse_id);
    const vehicleWarehouse=await sr.entities.Warehouse.get(manifest.vehicle_warehouse_id);
    const revisedOrderLines=(await sr.entities.SalesOrder.get(note.order_id)).lines.map(line=>({...line}));
    const returnedByLine=[];
    const shippedTotal=confirmedLines.reduce((sum,line)=>sum+scaled(line.qty,3),0n);
    for(let index=0;index<confirmedLines.length;index++){
      const line=confirmedLines[index],shipped=scaled(line.qty,3);
      const delivered=result==="delivered"?shipped:result==="failed"?0n:(requested.get(index)??-1n);
      if(delivered<0n||delivered>shipped)throw new Error("Teslim edilen miktar sevk miktarını aşamaz.");
      const returned=shipped-delivered;returnedQty+=returned;
      const allocations=(line.lots??[]).map(lot=>({...lot,qtyM:scaled(lot.qty,3)}));
      const allocated=allocations.reduce((sum,lot)=>sum+lot.qtyM,0n);
      if(allocated!==shipped)throw new Error("İrsaliye lot tahsisi sevk miktarıyla uyuşmuyor; manuel mutabakat gerekli.");
      let left=returned;
      const cost=scaled(line.unit_cost,6);
      const originalCost=line.line_cost_total==null?costTotal(shipped,cost):scaled(line.line_cost_total,2);
      if(originalCost<0n)throw new Error("Sevk maliyeti negatif olamaz; manuel mutabakat gerekli.");
      const keptCost=returned===0n?originalCost:delivered===0n?0n:costTotal(delivered,cost);
      if(keptCost>originalCost)throw new Error("Teslimat maliyeti kaynak sevk maliyetini aşamaz.");
      const returnCost=originalCost-keptCost;
      let assignedReturnCost=0n;
      for(let i=allocations.length-1;i>=0&&left>0n;i--){
        const lot=allocations[i],take=lot.qtyM<left?lot.qtyM:left;
        if(!take)continue;
        if(lot.serial_no&&take!==1000n)throw new Error("Seri numaralı ürün kısmi iadesi yapılamaz; seri bazlı teyit gerekli.");
        const cumulative=returned-left+take;
        const cumulativeCost=cumulative===returned?returnCost:(returnCost*cumulative)/returned;
        const total=cumulativeCost-assignedReturnCost;
        assignedReturnCost=cumulativeCost;
        await sr.entities.StockMovement.create({
          movement_date:istanbulToday(),product_id:line.product_id,product_name:line.product_name,
          warehouse_id:vehicleWarehouse.id,warehouse_name:vehicleWarehouse.name,lot_no:lot.lot_no,
          expiry_date:lot.expiry_date||undefined,serial_no:lot.serial_no||undefined,location_id:lot.location_id||undefined,
          movement_type:"delivery_return_in",qty:fmt(take,3),unit_cost:fmt(cost,6),total_cost:fmt(total),
          doc_type:"delivery_return",doc_no:note.doc_no,source_delivery_note_id:note.id,
        });
        await warehouseTransfer(sr,{product_id:line.product_id,from_id:vehicleWarehouse.id,to_id:source.id,
          lot_no:lot.lot_no,expiry_date:lot.expiry_date||undefined,serial_no:lot.serial_no||undefined,
          from_location_id:lot.location_id||undefined,qty:fmt(take,3),
          reference:"DELIVERY_RETURN:"+note.id+":"+index+":"+i});
        lot.qtyM-=take;left-=take;
      }
      if(left!==0n)throw new Error("İade miktarı irsaliye lotlarıyla karşılanamıyor.");
      const orderIndex=line.order_line_index;
      if(orderIndex!=null&&revisedOrderLines[orderIndex]){
        const current=scaled(revisedOrderLines[orderIndex].delivered_qty??0,3);
        if(current<returned)throw new Error("Sipariş sevk bakiyesi mutabakatı negatif olamaz.");
        revisedOrderLines[orderIndex].delivered_qty=fmt(current-returned,3);
      }
      const kept=allocations.filter(lot=>lot.qtyM>0n).map(({qtyM,...lot})=>({...lot,qty:fmt(qtyM,3)}));
      confirmedLines[index]={...line,shipped_qty:line.qty,qty:fmt(delivered,3),lots:kept,
        line_cost_total:fmt(keptCost)};
      returnedByLine.push({product_id:line.product_id,product_name:line.product_name,qty:fmt(returned,3)});
    }
    if(result==="partial"&&(returnedQty<=0n||returnedQty>=shippedTotal))throw new Error("Kısmi teslimat için hem teslim edilen hem iade edilen miktar bulunmalıdır; tümü teslim edilemediyse başarısız seçin.");
    const order=await sr.entities.SalesOrder.get(note.order_id);
    const allDelivered=revisedOrderLines.every(line=>scaled(line.delivered_qty??0,3)>=scaled(line.qty,3));
    const anyDelivered=revisedOrderLines.some(line=>scaled(line.delivered_qty??0,3)>0n);
    await sr.entities.SalesOrder.update(order.id,{lines:revisedOrderLines,status:allDelivered?"delivered":anyDelivered?"partially_delivered":"approved"});
    if(multi){
      const dispatches=manifest.dispatches.map(row=>row.note_id===note.id?{...row,result,confirmed_at:new Date().toISOString(),return_qty:fmt(returnedQty,3)}:row);
      const done=dispatches.length===manifest.order_ids.length&&dispatches.every(row=>row.result!=="in_transit");
      const returnLines=[...(manifest.return_lines??[]),...returnedByLine.map(row=>({...row,order_id:note.order_id,delivery_note_id:note.id}))];
      await sr.entities.VehicleLoadManifest.update(manifest.id,{dispatches,status:done?"completed":"in_transit",return_qty:fmt(scaled(manifest.return_qty??0,3)+returnedQty,3),return_lines:returnLines,...(done?{returned_at:new Date().toISOString(),returned_by:user?.id||undefined}:{})});
    }else await sr.entities.VehicleLoadManifest.update(manifest.id,{status:"completed",returned_at:new Date().toISOString(),
      returned_by:user?.id||undefined,return_delivery_note_id:note.id,return_qty:fmt(returnedQty,3),return_lines:returnedByLine});
  }else if(result!=="delivered"){
    // Legacy sevklerde araç manifestosu yoktur; teyit kaydı tutulur, stok otomatik değiştirilmez.
  }
  const confirmedAt=new Date().toISOString();
  if(note.route_stop_id&&["delivered","partial"].includes(result)){
    const [stop]=await sr.entities.DistributionRouteStop.filter({id:note.route_stop_id});
    if(stop&&stop.route_id===note.route_id&&stop.party_id===note.party_id&&stop.last_visit_delivery_note_id!==note.id)
      await sr.entities.DistributionRouteStop.update(stop.id,{last_visit_date:istanbulToday(),last_visit_delivery_note_id:note.id,last_visit_result:result,last_visit_actor_id:user?.id||undefined});
  }
  const event={id:randomUUID(),result,confirmed_at:confirmedAt,recipient:recipient||undefined,reason:reason||undefined,
    note:String(input.note??"").trim()||undefined,actor_id:user?.id||undefined,returned_qty:fmt(returnedQty,3)};
  const evidence=proof?await sr.entities.DeliveryEvidence.create(proof.record):null;
  if(evidence&&proof.photo)persistDeliveryEvidencePhoto(db,user?.company_id,evidence.id,proof.photo);
  if(evidence)event.evidence_id=evidence.id;
  const history=[...(note.delivery_history??[]),event].slice(-1000);
  return sr.entities.DeliveryNote.update(deliveryNoteId,{lines:confirmedLines,...(note.loading_id?{total_qty:fmt(confirmedLines.reduce((sum,line)=>sum+scaled(line.qty,3),0n),3)}:{}),delivery_result:result,delivery_confirmed_at:confirmedAt,
    delivery_recipient:recipient||undefined,delivery_confirmation_note:String(input.note??"").trim()||undefined,
    delivery_failure_reason:["partial","failed"].includes(result)?reason:undefined,delivery_return_qty:fmt(returnedQty,3),delivery_history:history});
}

export async function createReturnImpl(sr, input, {posSessionId, allocateRefund} = {}) {
  const today = istanbulToday();
  const inv = await sr.entities.SalesInvoice.get(input.invoice_id);
  if (inv.pos_session_id && inv.pos_session_id!==posSessionId) throw new Error("POS satışını kendi kasa iade ekranından iade edin.");
  if (inv.invoice_mode==="project_service") throw new Error("Hakediş hizmet faturası stok iadesiyle düzeltilemez.");
  if (inv.currency) throw new Error("Dövizli satış iadesi için para birimli mutabakat gerekli.");
  if (inv.status !== "posted") throw new Error("Yalnızca kesinleşmiş faturadan iade alınabilir.");

  const invoiceLines=inv.lines??[];
  const noteIds = inv.delivery_note_ids?.length ? inv.delivery_note_ids : [inv.delivery_note_id].filter(Boolean);
  const notes = await sr.entities.DeliveryNote.filter({id: {$in:noteIds}});
  const sources = [
    ...await sr.entities.StockMovement.filter({doc_type:"sales_invoice",doc_no:inv.doc_no,movement_type:"sale_issue"}),
    ...await sr.entities.StockMovement.filter({doc_type:"delivery_note",doc_no:{$in:notes.map(n=>n.doc_no)},movement_type:"sale_issue"}),
  ];
  const priorReturns=await sr.entities.SalesReturn.filter({invoice_id:inv.id,status:"posted"});
  const history=priorReturns.flatMap(r=>r.lines??[]);
  const priorMoves=priorReturns.length?await sr.entities.StockMovement.filter({doc_type:"sales_return",
    doc_no:{$in:priorReturns.map(row=>row.doc_no)},movement_type:"customer_return_in"}):[];
  const indexesFor=product=>invoiceLines.flatMap((line,index)=>line.product_id===product?[index]:[]);
  const doc_no = await nextNo(sr, "SalesReturn", `IAD-${today.slice(0, 4)}-`, 6);
  const back = await warehouseByKind(sr, "returns");
  const lines = [];
  const moves = [];
  const seen = new Set();
  let net = 0n;
  let vat = 0n;
  let costSum = 0n;

  for (const req of input.lines || []) {
    const qtyM = scaled(req.qty, 3);
    if (qtyM <= 0n) continue;
    const matching=indexesFor(req.product_id);
    if(req.invoice_line_index==null&&matching.length>1) throw new Error("Bu fatura için satır kimliğiyle iade gerekir.");
    const index=req.invoice_line_index??matching[0];
    const invLine=invoiceLines[index];
    if(!invLine || invLine.product_id!==req.product_id) throw new Error("İade kalemi faturada bulunamadı.");
    if(seen.has(index)) throw new Error("Aynı fatura satırı iade belgesinde birden fazla kez seçilemez.");
    seen.add(index);
    if(matching.length>1 && history.some(l=>l.product_id===req.product_id&&l.invoice_line_index==null)) {
      throw new Error("Eski iadenin fatura satırı belirsiz. Önce manuel mutabakat gerekir.");
    }
    const earlier=history.filter(l=>l.product_id===req.product_id&&(l.invoice_line_index==null||l.invoice_line_index===index));
    const returned=earlier.reduce((sum,l)=>sum+scaled(l.qty,3),0n);
    const original=scaled(invLine.qty,3);
    if(qtyM>original-returned) throw new Error(`${invLine.product_name} için iade miktarı kalan fatura miktarını aşıyor.`);
    const fallback=lineAmounts(invLine);
    const unitCost=scaled(invLine.unit_cost,6);
    const originalCost=invLine.line_cost_total==null?costTotal(original,unitCost):scaled(invLine.line_cost_total,2);
    function portion(total,field,defaultOf) {
      const used=earlier.reduce((sum,line)=>sum+(line[field]==null?defaultOf(line):scaled(line[field],2)),0n);
      return cumulativePortion(total,returned,qtyM,original,used);
    }
    const lineNet=portion(invLine.line_net==null?fallback.net:scaled(invLine.line_net,2),"line_net",l=>lineAmounts(l).net);
    const lineVat=portion(invLine.line_vat==null?fallback.vat:scaled(invLine.line_vat,2),"line_vat",l=>lineAmounts(l).vat);
    const lineCost=portion(originalCost,"line_cost_total",l=>costTotal(scaled(l.qty,3),scaled(l.unit_cost,6)));
    const serials = (req.serials ?? []).map(serialKey);
    const productIssues = sources.filter(m => m.product_id === req.product_id);
    const sourceIndex = m => m.doc_type === "sales_invoice" ? m.invoice_line_index :
      inv.invoice_mode === "per_dispatch" ? m.order_line_index == null ? undefined :
        invoiceLines.findIndex(line => line.order_line_index === m.order_line_index) : m.order_line_index;
    if (matching.length > 1 && productIssues.some(m => m.serial_no)) {
      if (productIssues.some(m => !matching.includes(sourceIndex(m))) ||
          productIssues.filter(m => sourceIndex(m) === index).reduce((sum, m) => sum - scaled(m.qty, 3), 0n) !== original) {
        throw new Error("Yinelenen ürün içeren seri numaralı fatura mutabakat gerektiriyor.");
      }
    }
    const issued = productIssues.filter(m => m.serial_no && (matching.length === 1 || sourceIndex(m) === index));
    const alreadyReturned = earlier.flatMap(l => l.serials ?? []);
    const ordinaryRemaining = original - BigInt(issued.length)*1000n - returned + BigInt(alreadyReturned.length)*1000n;
    const ordinary = qtyM - BigInt(serials.length)*1000n;
    if (ordinary < 0n || ordinary > ordinaryRemaining || new Set(serials).size !== serials.length
        || serials.some(key => !issued.some(m => m.serial_no === key) || alreadyReturned.includes(key))) {
      throw new Error("İade miktarı ve seri numaraları faturadaki iade edilebilir birimlerle uyuşmuyor.");
    }
    net+=lineNet;
    vat+=lineVat;
    costSum+=lineCost;
    lines.push({
      serials:serials.length ? serials : undefined,invoice_line_index:index,product_id:invLine.product_id,product_name:invLine.product_name,qty:fmt(qtyM,3),
      unit_price:invLine.unit_price,discount_rate:invLine.discount_rate||0,vat_rate:invLine.vat_rate,
      ...inheritComposition(invLine),
      ...(invLine.sales_unit_snapshot?{sales_unit_snapshot:invLine.sales_unit_snapshot}:{}),
      line_net:fmt(lineNet),line_vat:fmt(lineVat),line_gross:fmt(lineNet+lineVat),unit_cost:invLine.unit_cost,line_cost_total:fmt(lineCost),
    });
    const product = await sr.entities.Product.get(invLine.product_id);
    const expiry = product.shelf_life_days ? addDays(today, product.shelf_life_days) : undefined;
    const returnMove = {
      movement_date: today, product_id: product.id, product_name: product.name,
      warehouse_id: back.id, warehouse_name: back.name, lot_no: `IADE-${doc_no}`,
      expiry_date: expiry, movement_type: "customer_return_in", qty:fmt(qtyM,3),
      unit_cost: invLine.unit_cost, total_cost:fmt(lineCost),
      doc_type: "sales_return", doc_no,
    };
    let assigned = 0n;
    for (let i = 0; i < serials.length; i++) {
      const source = issued.find(m => m.serial_no === serials[i]);
      const cumulative = divRound(lineCost * BigInt(i + 1) * 1000n, qtyM);
      moves.push({...returnMove, lot_no:source.lot_no, expiry_date:source.expiry_date,
        qty:1,total_cost:fmt(cumulative-assigned),source_issue_id:source.id});
      assigned = cumulative;
    }
    if(req.lots?.length&&!ordinary)throw new Error("Lot miktarı serisiz iade miktarıyla uyuşmuyor.");
    if (ordinary) {
      const candidates=productIssues.filter(move=>!move.serial_no&&move.qty<0&&(matching.length===1||sourceIndex(move)===index));
      const sourceTotal=candidates.reduce((sum,row)=>sum-scaled(row.qty,3),0n);
      const provenSources=sourceTotal===original-BigInt(issued.length)*1000n&&candidates.every(row=>row.lot_no);
      const available=candidates.map(source=>({source,remaining:-scaled(source.qty,3)-priorMoves
        .filter(move=>move.source_issue_id===source.id).reduce((sum,move)=>sum+scaled(move.qty,3),0n)}));
      const traceable=provenSources&&available.every(row=>row.remaining>=0n)&&
        available.reduce((sum,row)=>sum+row.remaining,0n)===ordinaryRemaining;
      let allocations=[];
      if(req.lots?.length){
        const requested=new Map(req.lots.map(row=>[row.lot,scaled(row.qty,3)]));
        if(!traceable||requested.size!==req.lots.length||[...requested.values()].reduce((sum,qty)=>sum+qty,0n)!==ordinary)
          throw new Error("İade lotları kaynak hareketler ve miktarla uyuşmuyor.");
        for(const [lot,qty] of requested){
          const slots=available.filter(row=>row.source.lot_no===lot&&row.remaining>0n);
          if(qty<=0n||(slots.length>1&&qty!==slots.reduce((sum,row)=>sum+row.remaining,0n)))
            throw new Error("Aynı lotun birden fazla kaynak sevki var. Kesin bağ için lotun kalan miktarının tamamı gerekli.");
        }
        for(const {source,remaining} of available){
          const need=requested.get(source.lot_no)??0n;
          const qty=remaining<need?remaining:need;
          if(qty>0n){allocations.push({source,qty});requested.set(source.lot_no,need-qty);}
        }
        if([...requested.values()].some(qty=>qty!==0n)) throw new Error("Kaynak lotun iade edilebilir miktarı aşıldı.");
      }else if(traceable&&ordinary===ordinaryRemaining){
        allocations=available.filter(row=>row.remaining>0n).map(({source,remaining})=>({source,qty:remaining}));
      }else{
        allocations=[{qty:ordinary,source:provenSources&&candidates.length===1?candidates[0]:null}];
      }
      let accounted=qtyM-ordinary;
      for(const [part,{source,qty}] of allocations.entries()){
        accounted+=qty;
        const cumulative=divRound(lineCost*accounted,qtyM);
        moves.push({...returnMove,qty:fmt(qty,3),total_cost:fmt(cumulative-assigned),expiry_date:source?source.expiry_date:returnMove.expiry_date,
          lot_no:source&&(matching.length>1||candidates.length>1)?`${returnMove.lot_no}-${index+1}-${part+1}`:returnMove.lot_no,
          source_issue_id:source?.id,source_lot_no:source?.lot_no});
        assigned=cumulative;
      }
    }
  }
  if (!lines.length) throw new Error("İade edilecek kalem seçilmedi.");

  const gross = net + vat;
  const open=scaled(inv.total_gross,2)-scaled(inv.returned_amount,2)-scaled(inv.paid_amount,2)+scaled(inv.refunded_amount,2);
  if(open<0n) throw new Error("Fatura bakiyesi mutabakat gerektiriyor.");
  const refund=gross>open?gross-open:0n;
  const refundLegs=allocateRefund?.(refund);
  if (refundLegs && (refundLegs.some(row=>row.amount<=0n||!row.account_id) ||
      refundLegs.reduce((sum,row)=>sum+row.amount,0n)!==refund)) throw new Error("İade ödeme dağılımı tutarla uyuşmuyor.");
  if(refund>0n&&(!input.refund_account_id&&!refundLegs||!input.refund_reference?.trim())) {
    throw new Error("İade açık bakiyeyi aşıyor. Geri ödeme hesabı ve işlem referansı gerekli.");
  }
  if(refund===0n&&input.refund_account_id) throw new Error("Bu iade geri ödeme gerektirmiyor.");
  const ret = await sr.entities.SalesReturn.create({
    doc_no, return_date: today, party_id: inv.party_id, party_name: inv.party_name,
    invoice_id: inv.id, invoice_no: inv.doc_no, status: "posted", lines, refunded_amount:fmt(refund), refund_reference:refund>0n?input.refund_reference:undefined, refund_account_id:refund>0n?input.refund_account_id:undefined,
    total_net: fmt(net), total_vat: fmt(vat), total_gross: fmt(gross), note: input.note || undefined,
  });
  if (moves.length) await sr.entities.StockMovement.bulkCreate(moves);

  const have610 = items(await sr.entities.Account.filter({ code: "610" }, { limit: 1 }));
  if (!have610.length) await sr.entities.Account.create({ code: "610", name: "Satıştan İadeler", type: "revenue", is_active: true });

  const jlines = [
    { account_code: "610", debit: fmt(net), credit: 0 },
    { account_code: "391", debit: fmt(vat), credit: 0 },
    { account_code: "120", debit: 0, credit: fmt(gross) },
  ];
  if (costSum > 0n) {
    jlines.push({ account_code: "153", debit: fmt(costSum), credit: 0 });
    jlines.push({ account_code: "621", debit: 0, credit: fmt(costSum) });
  }
  await postJournal(sr, {
    entry_date: today, source: "sales_return", source_id: ret.id,
    description: `Satış iadesi ${doc_no} - ${inv.party_name}`, lines: jlines,
  });

  if (refund>0n) {
    const payments=refundLegs??[{account_id:input.refund_account_id,amount:refund}];
    for (const [index,leg] of payments.entries()) {
      await recordCash(sr,{account_id:leg.account_id,direction:"out",amount:fmt(leg.amount),counter_code:"120",
        description:`Satış iadesi geri ödeme kaydı ${doc_no} · ${input.refund_reference}`,date:today,
        source:"sales_return_refund",source_id:ret.id+"-refund"+(refundLegs?`-${index+1}`:""),
        party_name:inv.party_name,party_id:inv.party_id,ref_no:doc_no});
    }
  }
  await sr.entities.SalesInvoice.update(inv.id,{returned_amount:fmt(scaled(inv.returned_amount,2)+gross),
    refunded_amount:fmt(scaled(inv.refunded_amount,2)+refund)});
  return ret;
}

export async function matchLegacyReturnLine(sr,{id,return_line_index,invoice_line_index,reference}) {
  const record=await sr.entities.SalesReturn.get(id);
  if(record.status!=="posted") throw new Error("Kesinleşmiş iade seçin.");
  const invoice=await sr.entities.SalesInvoice.get(record.invoice_id);
  const source=record.lines?.[return_line_index];
  const target=invoice.lines?.[invoice_line_index];
  if(!source||!target||source.invoice_line_index!=null||source.product_id!==target.product_id) throw new Error("İade ve fatura satırı eşleştirilemiyor.");
  const comparators=[["unit_price",2],["vat_rate",4],["discount_rate",4]];
  if(comparators.some(([field,scale])=>scaled(source[field],scale)!==scaled(target[field],scale))) throw new Error("Satırın fiyat, iskonto ve KDV bilgisi uyuşmuyor.");
  const history=(await sr.entities.SalesReturn.filter({invoice_id:invoice.id,status:"posted"})).flatMap(row=>row.lines??[]);
  const used=history.filter(line=>line.invoice_line_index===invoice_line_index).reduce((sum,line)=>sum+scaled(line.qty,3),0n);
  if(used+scaled(source.qty,3)>scaled(target.qty,3)) throw new Error("Eşleştirme fatura miktarını aşıyor.");
  return sr.entities.SalesReturn.update(id,{lines:record.lines.map((line,index)=>index===return_line_index?{
    ...line,invoice_line_index,reconciliation_reference:reference,
  }:line)});
}

export function returnInvoicePage(db,company,{offset,number}) {
  const scope=`company_id=? AND entity='SalesInvoice'
    AND json_extract(data,'$.status')='posted'
    AND coalesce(json_extract(data,'$.currency'),'')=''
    AND coalesce(json_extract(data,'$.invoice_mode'),'')<>'project_service'
    AND coalesce(json_extract(data,'$.pos_session_id'),'')=''
    AND EXISTS (SELECT 1 FROM json_each(data,'$.lines') WHERE json_extract(value,'$.product_id') IS NOT NULL)`;
  const where=number?scope+" AND entity<>'StockMovement' AND json_extract(data,'$.doc_no')=?":scope;
  const params=number?[company,number]:[company];
  const size=50;
  const total=db.prepare(`SELECT count(*) AS n FROM records WHERE ${where}`).get(...params).n;
  const start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
  const rows=db.prepare(`SELECT id,data FROM records WHERE ${where} ORDER BY created_date DESC,id LIMIT ? OFFSET ?`)
    .all(...params,size,start).map(({id,data})=>{
      const {doc_no,party_name,total_gross,lines}=JSON.parse(data);
      return {id,doc_no,party_name,total_gross,lines:lines.map(({product_id,product_name,qty,unit_price,discount_rate,vat_rate,sales_unit_snapshot})=>
        ({product_id,product_name,qty,unit_price,discount_rate,vat_rate,...(sales_unit_snapshot?{sales_unit_snapshot}:{})}))};
    });
  return {rows,total,start,size};
}
