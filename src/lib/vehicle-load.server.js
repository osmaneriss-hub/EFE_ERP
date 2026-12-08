import { allocateFefo, stockLotsRaw, istanbulToday, nextNo, vehicleWarehouseIds } from "./stock.server.js";
import { fmt, scaled } from "./money.server.js";
import { warehouseTransfer } from "./operations.server.js";
import { permits } from "./permissions.js";
import { createExpenseImpl } from "./cash.server.js";
import { distributionRouteDayPlan } from "./distribution-route-planning.server.js";
import { deliverOrderImpl } from "./sales-docs.server.js";

const positive = (value, label) => {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) throw new Error(label + " pozitif olmalıdır.");
  return value;
};

async function planVehicleLoad(sr, input) {
  const [vehicle, driver, warehouse] = await Promise.all([
    sr.entities.Vehicle.get(input.vehicle_id),
    sr.entities.Driver.get(input.driver_id),
    sr.entities.Warehouse.get(input.source_warehouse_id),
  ]);
  if (!vehicle.is_active || vehicle.status !== "active") throw new Error("Yükleme için etkin ve kullanıma uygun araç gerekli.");
  if (!driver.is_active) throw new Error("Yükleme için etkin sürücü gerekli.");
  if (vehicle.distributor_id && driver.distributor_id && vehicle.distributor_id !== driver.distributor_id) throw new Error("Araç ve sürücü aynı distribütöre bağlı olmalıdır.");
  if (!warehouse.is_active || warehouse.kind !== "main") throw new Error("Etkin ana kaynak depo seçilmelidir.");
  if ((await vehicleWarehouseIds(sr)).has(warehouse.id)) throw new Error("Araç deposu merkez kaynak depo olamaz.");
  if (!vehicle.warehouse_id) throw new Error("Araç kartında araç içi stok deposu tanımlanmalıdır.");
  const vehicleWarehouse = await sr.entities.Warehouse.get(vehicle.warehouse_id);
  if (!vehicleWarehouse.is_active || vehicleWarehouse.kind !== "main" || vehicleWarehouse.id === warehouse.id) throw new Error("Etkin ve kaynak depodan farklı araç içi depo gerekli.");
  if ((await sr.entities.Vehicle.filter({warehouse_id:vehicleWarehouse.id})).some(row=>row.id!==vehicle.id)) throw new Error("Araç deposu başka araca da bağlı; ayrı depo gerekli.");
  let route = null;
  if (input.route_id) {
    route = await sr.entities.DistributionRoute.get(input.route_id);
    if (!route.is_active) throw new Error("Etkin dağıtım rotası seçilmelidir.");
    if (route.default_vehicle_id && route.default_vehicle_id !== vehicle.id) throw new Error("Rota varsayılan aracı seçilen araçla uyuşmuyor.");
    if (route.default_driver_id && route.default_driver_id !== driver.id) throw new Error("Rota varsayılan sürücüsü seçilen sürücüyle uyuşmuyor.");
    if (route.distributor_id && vehicle.distributor_id && route.distributor_id !== vehicle.distributor_id) throw new Error("Rota ve araç aynı distribütöre bağlı olmalıdır.");
  }
  positive(vehicle.capacity_kg, "Araç azami ağırlık kapasitesi");
  positive(vehicle.capacity_m3, "Araç azami hacim kapasitesi");
  if (!Array.isArray(input.lines) || input.lines.length < 1 || input.lines.length > 200) throw new Error("Manifestoda 1–200 ürün satırı bulunmalıdır.");
  let orderSnapshot=null;
  if(input.order_id){
    const order=await sr.entities.SalesOrder.get(input.order_id);
    if(!["approved","partially_delivered"].includes(order.status))throw new Error("Araç yüklemesine yalnız açık onaylı sipariş aktarılabilir.");
    const open=(await sr.entities.VehicleLoadManifest.filter({status:{$in:["draft","loaded","in_transit"]}})).filter(row=>row.id!==input.id&&(row.order_id===order.id||(row.order_ids??[]).includes(order.id)));
    if(open.length)throw new Error("Siparişin açık araç yükleme manifestosu zaten var.");
    orderSnapshot={id:order.id,doc_no:order.doc_no,party_id:order.party_id,party_name:order.party_name};
    const outstanding=(order.lines??[]).map((line,index)=>({product_id:line.product_id,qty:fmt(scaled(line.qty,3)-scaled(line.delivered_qty??0,3),3),order_line_index:index})).filter(line=>Number(line.qty)>0);
    if(!outstanding.length)throw new Error("Siparişte yüklenebilir bakiye bulunmuyor.");
    if(input.lines.length!==outstanding.length||outstanding.some((line,index)=>line.product_id!==input.lines[index].product_id||scaled(line.qty,3)!==scaled(input.lines[index].qty,3)))throw new Error("Manifesto satırları siparişin kalan miktarlarıyla eşleşmiyor.");
  }
  const today = input.load_date ?? istanbulToday();
  let totalGrams = 0n, totalCubicMm = 0n;
  const normalized = [];
  const seen = new Set();
  for (const line of input.lines) {
    if (seen.has(line.product_id)) throw new Error("Aynı ürün manifestoda tek satırda birleştirilmelidir.");
    seen.add(line.product_id);
    const product = await sr.entities.Product.get(line.product_id);
    if (!product.is_active) throw new Error("Manifestoda etkin ürün kullanılmalıdır.");
    const quantity = scaled(line.qty, 3);
    if (quantity <= 0n) throw new Error("Yükleme miktarı pozitif olmalıdır.");
    if (!Number.isFinite(product.gross_weight_g) || product.gross_weight_g <= 0) throw new Error("Araç kapasite kontrolü için ürün brüt ağırlığı (g) tanımlanmalıdır: " + product.code);
    if (![product.width_mm, product.length_mm, product.height_mm].every(v => Number.isFinite(v) && v > 0)) throw new Error("Araç hacim kontrolü için ürün en, boy ve yükseklik ölçüleri (mm) tanımlanmalıdır: " + product.code);
    const unitGrams = BigInt(Math.round(product.gross_weight_g));
    const unitCubicMm = BigInt(Math.round(product.width_mm)) * BigInt(Math.round(product.length_mm)) * BigInt(Math.round(product.height_mm));
    totalGrams += unitGrams * quantity / 1000n;
    totalCubicMm += unitCubicMm * quantity / 1000n;
    const lots = await stockLotsRaw(sr, { product_id: product.id, warehouse_id: warehouse.id }, { availability: true });
    const allocations = allocateFefo(lots.filter(l => !l.held), product.id, quantity, today, product.name)
      .map(({ lot, qtyM }) => ({ lot_no: lot.lot_no, expiry_date: lot.expiry_date, qty: fmt(qtyM, 3), serial_no: lot.serial_no ?? null, location_id: lot.location_id ?? null }));
    normalized.push({ product_id: product.id, product_code: product.code, product_name: product.name,
      unit: product.unit ?? "adet", qty: fmt(quantity, 3), unit_weight_g: product.gross_weight_g,
      width_mm: product.width_mm, length_mm: product.length_mm, height_mm: product.height_mm, allocations });
  }
  const totalKg = Number(totalGrams) / 1000;
  const totalM3 = Number(totalCubicMm) / 1e9;
  if (totalKg > vehicle.capacity_kg) throw new Error(`Araç ağırlık kapasitesi aşıldı: ${totalKg.toFixed(3)} / ${vehicle.capacity_kg} kg.`);
  if (totalM3 > vehicle.capacity_m3) throw new Error(`Araç hacim kapasitesi aşıldı: ${totalM3.toFixed(3)} / ${vehicle.capacity_m3} m³.`);
  return {
    load_date: today,
    vehicle_id: vehicle.id, vehicle_code_snapshot: vehicle.code, vehicle_plate_snapshot: vehicle.plate,
    odometer_start_km: Number.isFinite(vehicle.odometer_km) ? vehicle.odometer_km : null,
    driver_id: driver.id, driver_code_snapshot: driver.code, driver_name_snapshot: driver.full_name,
    route_id: route?.id ?? null, route_code_snapshot: route?.code ?? null, route_name_snapshot: route?.name ?? null,
    source_warehouse_id: warehouse.id, source_warehouse_name_snapshot: warehouse.name,
    vehicle_warehouse_id: vehicleWarehouse.id, vehicle_warehouse_name_snapshot: vehicleWarehouse.name,
    total_weight_kg: Number(totalKg.toFixed(3)), total_volume_m3: Number(totalM3.toFixed(6)),
    capacity_weight_kg: vehicle.capacity_kg, capacity_volume_m3: vehicle.capacity_m3,
    lines: normalized, line_count: normalized.length,
    ...(orderSnapshot?{order_id:orderSnapshot.id,order_no_snapshot:orderSnapshot.doc_no,party_id_snapshot:orderSnapshot.party_id,party_name_snapshot:orderSnapshot.party_name}:{}),
  };
}

// Read-only preparation: existing single-order manifest dispatch semantics remain unchanged.
export async function prepareRouteVehicleLoad(sr, input, existingId=null) {
  const ids=input.order_ids;
  if(!Array.isArray(ids)||ids.length<1||ids.length>100||new Set(ids).size!==ids.length)throw new Error("1–100 farklı sipariş seçilmelidir.");
  if(!input.route_id||!input.load_date)throw new Error("Rota ve yükleme tarihi zorunludur.");
  const day=await distributionRouteDayPlan(sr,{date:input.load_date,route_id:input.route_id});
  const route=day.routes[0];
  if(!route)throw new Error("Seçilen tarihte etkin rota planı bulunamadı.");
  const active=await sr.entities.VehicleLoadManifest.filter({status:{$in:["draft","loaded","in_transit"]}});
  const selected=new Set(ids);
  if(active.some(row=>row.id!==existingId&&(selected.has(row.order_id)||(row.order_ids??[]).some(id=>selected.has(id)))))throw new Error("Seçilen siparişin açık araç yükleme manifestosu zaten var.");
  const assigned=new Map();
  for(const stop of route.stops)for(const order of stop.open_orders){
    if(!selected.has(order.id))continue;
    if(assigned.has(order.id))throw new Error("Sipariş birden fazla rota durağına atanmış.");
    assigned.set(order.id,{stop,order});
  }
  if(assigned.size!==ids.length)throw new Error("Seçilen siparişlerin tamamı günün rota duraklarına uygun olmalıdır.");
  const totals=new Map(),orders=[];
  for(const {stop,order} of assigned.values()){
    const current=await sr.entities.SalesOrder.get(order.id);
    if(current.distributor_id&&route.distributor_id&&current.distributor_id!==route.distributor_id)throw new Error("Sipariş ve rota distribütörü uyuşmuyor.");
    const lines=[];
    for(const [index,line] of (current.lines??[]).entries()){
      const qty=scaled(line.qty,3)-scaled(line.delivered_qty??0,3);
      if(qty<=0n)continue;
      totals.set(line.product_id,(totals.get(line.product_id)??0n)+qty);
      lines.push({order_line_index:index,product_id:line.product_id,qty:fmt(qty,3)});
    }
    orders.push({order_id:order.id,order_no:order.doc_no,party_id:stop.party_id,route_stop_id:stop.id,sequence:stop.sequence,address_id:stop.address_id,lines});
  }
  const plan=await planVehicleLoad(sr,{...input,order_id:undefined,lines:[...totals].map(([product_id,qty])=>({product_id,qty:fmt(qty,3)}))});
  return {...plan,orders,order_count:orders.length,customer_count:new Set(orders.map(o=>o.party_id)).size,preview_only:true};
}

export async function createRouteVehicleLoadManifest(sr,actor,input){
  if(!permits(actor,"dispatch:write"))throw new Error("Dağıtım yazma yetkisi gerekli.");
  const {preview_only,...plan}=await prepareRouteVehicleLoad(sr,input);
  const doc_no=await nextNo(sr,"VehicleLoadManifest",`YKM-${plan.load_date.slice(0,4)}-`,6);
  return sr.entities.VehicleLoadManifest.create({...plan,order_ids:plan.orders.map(o=>o.order_id),doc_no,status:"draft",created_by:actor.id});
}

function routeOrderSnapshot(orders){
  return JSON.stringify((orders??[]).map(o=>[o.order_id,o.party_id,o.route_stop_id,o.address_id,o.lines.map(l=>[l.order_line_index,l.product_id,scaled(l.qty,3).toString()])]));
}

export async function dispatchRouteVehicleLoad(sr,actor,id){
  if(!permits(actor,"dispatch:write")||!permits(actor,"warehouse:write"))throw new Error("Dağıtım ve depo yazma yetkisi gerekli.");
  const manifest=await sr.entities.VehicleLoadManifest.get(id);
  if(!manifest.order_ids?.length||!manifest.orders?.length)throw new Error("Çok siparişli rota manifestosu gerekli.");
  if(manifest.status!=="loaded")throw new Error("Yalnız yüklenmiş rota manifestosu sevk edilebilir.");
  const notes=[];
  for(const order of manifest.orders){
    notes.push(await deliverOrderImpl(sr,order.order_id,order.lines.map(l=>({line_index:l.order_line_index,qty:l.qty})),{vehicle_load_id:id,route_batch:true}));
  }
  return {manifest:await sr.entities.VehicleLoadManifest.get(id),notes};
}

export async function createVehicleLoadManifest(sr, actor, input) {
  const plan = await planVehicleLoad(sr,input);
  const doc_no = await nextNo(sr,"VehicleLoadManifest",`YKM-${plan.load_date.slice(0,4)}-`,6);
  return sr.entities.VehicleLoadManifest.create({...plan,doc_no,status:"draft",created_by:actor.id});
}


export async function listVehicleLoadManifests(sr, filters = {}) {
  const { vehicle_id, driver_id, route_id, status, from, to, offset = 0, limit = 50 } = filters;
  const rows = await sr.entities.VehicleLoadManifest.filter();
  const matched = rows.filter(row =>
    (!vehicle_id || row.vehicle_id === vehicle_id) &&
    (!driver_id || row.driver_id === driver_id) &&
    (!route_id || row.route_id === route_id) &&
    (!status || row.status === status) &&
    (!from || row.load_date >= from) &&
    (!to || row.load_date <= to)
  ).sort((a, b) => (b.load_date ?? "").localeCompare(a.load_date ?? "") || (b.doc_no ?? "").localeCompare(a.doc_no ?? ""));
  const page=matched.slice(offset,offset+limit);
  const checks=await sr.entities.VehicleReturnCheck.filter({manifest_id:{$in:page.map(row=>row.id)}});
  const byManifest=new Map(checks.map(row=>[row.manifest_id,row]));
  return { items: page.map(row=>({...row,return_check:byManifest.get(row.id)??null})), total: matched.length, offset, limit };
}

// Call only inside the scoped write transaction. A failed transfer rolls back the whole manifest.
export async function confirmVehicleLoadManifest(sr, actor, id) {
  if(!permits(actor,"dispatch:write") || !permits(actor,"warehouse:write")) throw new Error("Yükleme ve depo işlem yetkisi gerekli.");
  const original=await sr.entities.VehicleLoadManifest.get(id);
  if(original.status==="loaded") return original;
  if(original.status!=="draft") throw new Error("Yalnız taslak manifesto yüklenebilir.");
  if(original.load_date!==istanbulToday()) throw new Error("Fiili yükleme gününün manifestosu gerekli.");
  let plan;
  if(original.order_ids?.length){
    const {preview_only,...fresh}=await prepareRouteVehicleLoad(sr,original,original.id);
    if(routeOrderSnapshot(fresh.orders)!==routeOrderSnapshot(original.orders))throw new Error("Sipariş veya rota planı değişmiş; yeni manifesto gerekli.");
    plan=fresh;
  }else plan=await planVehicleLoad(sr,original);
  if(plan.vehicle_warehouse_id!==original.vehicle_warehouse_id) throw new Error("Araç deposu değişmiş; yeni manifesto gerekli.");
  const existing=await stockLotsRaw(sr,{warehouse_id:plan.vehicle_warehouse_id});
  if(existing.some(l=>l.qtyM!==0n)) throw new Error("Araç deposunda bakiye var; önce araç dönüş mutabakatı gerekli.");
  const other=await sr.entities.VehicleLoadManifest.filter({vehicle_id:plan.vehicle_id,status:{$in:["loaded","in_transit"]}});
  if(other.length) throw new Error("Araçta kapanmamış yükleme var.");
  const transfers=[];
  for(const [i,line] of plan.lines.entries()) {
    for(const [j,a] of line.allocations.entries()) {
      const transfer=await warehouseTransfer(sr,{product_id:line.product_id,from_id:plan.source_warehouse_id,to_id:plan.vehicle_warehouse_id,lot_no:a.lot_no,expiry_date:a.expiry_date??undefined,from_location_id:a.location_id??undefined,qty:a.qty,serial_no:a.serial_no??undefined,reference:"YKM:"+id+":"+i+":"+j});
      transfers.push({id:transfer.id,doc_no:transfer.doc_no,product_id:line.product_id,lot_no:a.lot_no,serial_no:a.serial_no,qty:a.qty});
    }
  }
  return sr.entities.VehicleLoadManifest.update(id,{...plan,status:"loaded",loaded_by:actor.id,loaded_at:new Date().toISOString(),transfers});
}

export async function recordVehicleReturnCheck(sr,actor,input){
  if(!permits(actor,"dispatch:write")||!permits(actor,"warehouse:write"))throw new Error("Araç dönüş mutabakatı için dağıtım ve depo yazma yetkisi gerekli.");
  const manifest=await sr.entities.VehicleLoadManifest.get(input.manifest_id);
  if(manifest.status!=="completed")throw new Error("Araç dönüş sayımı yalnız teslimat ve stok dönüşü tamamlanmış manifestoda yapılabilir.");
  if(manifest.return_check_id)throw new Error("Bu manifesto için araç dönüş sayımı daha önce kaydedilmiş.");
  const vehicle=await sr.entities.Vehicle.get(manifest.vehicle_id);
  const start=Number.isFinite(manifest.odometer_start_km)?manifest.odometer_start_km:(Number.isFinite(vehicle.odometer_km)?vehicle.odometer_km:0);
  if(input.odometer_km<start)throw new Error("Dönüş kilometresi yükleme başlangıç kilometresinden düşük olamaz.");
  if(input.fuel_added_liters!=null&&input.fuel_added_liters<0)throw new Error("Yakıt miktarı negatif olamaz.");
  if(input.fuel_cost!=null&&input.fuel_cost<0)throw new Error("Yakıt tutarı negatif olamaz.");
  if(input.return_condition!=="good"&&!input.damage_note?.trim())throw new Error("Hasar veya bakım durumu için açıklama zorunludur.");
  const movementResult=await sr.entities.StockMovement.filter({warehouse_id:manifest.vehicle_warehouse_id});
  const actual=vehicleStockSnapshot(movementResult.items??movementResult);
  const status=actual.length?"review_required":"matched";
  const check=await sr.entities.VehicleReturnCheck.create({
    manifest_id:manifest.id,manifest_no:manifest.doc_no,vehicle_id:vehicle.id,
    vehicle_plate_snapshot:manifest.vehicle_plate_snapshot,driver_id:manifest.driver_id,
    driver_name_snapshot:manifest.driver_name_snapshot,return_date:input.return_date??istanbulToday(),
    odometer_start_km:start,odometer_return_km:input.odometer_km,
    distance_km:input.odometer_km-start,fuel_added_liters:input.fuel_added_liters??null,
    fuel_cost:input.fuel_cost??null,return_condition:input.return_condition,
    damage_note:input.damage_note?.trim()||null,actual_stock_lines:actual,
    unexpected_stock_line_count:actual.length,status,recorded_by:actor.id,
    stock_adjustment_posted:false,expense_posted:false,
  });
  await sr.entities.Vehicle.update(vehicle.id,{odometer_km:input.odometer_km,...(input.return_condition==="good"?{}:{status:"maintenance"})});
  await sr.entities.VehicleLoadManifest.update(manifest.id,{return_check_id:check.id,return_check_status:status});
  return check;
}


function vehicleStockSnapshot(movements) {
 const balances=new Map();
 for(const movement of movements){
  const key=JSON.stringify([movement.product_id,movement.lot_no,movement.expiry_date??"",movement.location_id??"",movement.serial_no??""]);
  const row=balances.get(key)??{product_id:movement.product_id,product_name:movement.product_name,lot_no:movement.lot_no,serial_no:movement.serial_no??null,expiry_date:movement.expiry_date??null,location_id:movement.location_id??null,qtyM:0n};
  row.qtyM+=scaled(movement.qty,3);balances.set(key,row);
 }
 return [...balances.values()].filter(row=>row.qtyM!==0n).map(({qtyM,...row})=>({...row,qty:fmt(qtyM,3)}));
}
export async function recordVehicleReturnWithFuel(sr,actor,input){
 const check=await recordVehicleReturnCheck(sr,actor,input);
 if(scaled(input.fuel_cost??0,2)<=0n)return check;
 if(!permits(actor,"cash:write"))throw new Error("Yakıt giderini muhasebeleştirmek için kasa/banka yazma yetkisi gerekli.");
 if(!input.fuel_cash_account_id)throw new Error("Yakıt gideri için kasa/banka hesabı seçin.");
 const manifest=await sr.entities.VehicleLoadManifest.get(check.manifest_id);
 const expense=await createExpenseImpl(sr,{
  cash_account_id:input.fuel_cash_account_id,center_id:input.fuel_center_id,
  amount:fmt(scaled(input.fuel_cost,2)),category:"transport",
  description:"Araç yakıt gideri — "+manifest.vehicle_plate_snapshot,
  counter_code:"770",expense_date:check.return_date,
  note:"Araç dönüşü "+manifest.doc_no+" / kontrol "+check.id,
 },actor);
 return sr.entities.VehicleReturnCheck.update(check.id,{
  expense_posted:true,fuel_expense_id:expense.id,fuel_expense_no:expense.doc_no,
  fuel_cash_account_id:input.fuel_cash_account_id,fuel_center_id:input.fuel_center_id??undefined,
 });
}

export async function reconcileVehicleReturnStock(sr,actor,input){
 if(input.physical_return_confirmed!==true)throw new Error("Fiziki stok teslim teyidi zorunludur.");
 if(!permits(actor,"dispatch:write")||!permits(actor,"warehouse:write"))throw new Error("Araç dönüş stok mutabakatı için dağıtım ve depo yazma yetkisi gerekli.");
 const check=await sr.entities.VehicleReturnCheck.get(input.check_id);
 if(check.status!=="review_required"||check.stock_adjustment_posted)throw new Error("Yalnız açık stok incelemesi mutabakata alınabilir.");
 const manifest=await sr.entities.VehicleLoadManifest.get(check.manifest_id);
 if(manifest.status!=="completed"||manifest.return_check_id!==check.id)throw new Error("Dönüş kontrolü tamamlanmış manifestoya bağlı değil.");
 const movementsResult=await sr.entities.StockMovement.filter({warehouse_id:manifest.vehicle_warehouse_id});
 const current=vehicleStockSnapshot(movementsResult.items??movementsResult);
 const keyOf=row=>JSON.stringify([row.product_id,row.lot_no,row.expiry_date??"",row.location_id??"",row.serial_no??""]);
 const saved=new Map((check.actual_stock_lines??[]).map(row=>[keyOf(row),scaled(row.qty,3)]));
 const live=new Map(current.map(row=>[keyOf(row),scaled(row.qty,3)]));
 if(saved.size!==live.size||[...saved].some(([key,qty])=>live.get(key)!==qty))throw new Error("Araç deposu dönüş sayımından sonra değişmiş; yeni sayım alınmadan aktarım yapılamaz.");
 if(!current.length)throw new Error("Araç deposunda aktarılacak stok farkı bulunmuyor.");
 if(current.some(row=>scaled(row.qty,3)<0n))throw new Error("Negatif stok farkı otomatik aktarılamaz; manuel inceleme gerekli.");
 const transfers=[];
 for(const [index,row] of current.entries()){
  const available=await stockLotsRaw(sr,{warehouse_id:manifest.vehicle_warehouse_id,product_id:row.product_id,lot_no:row.lot_no},{availability:true});
  const lot=available.find(item=>(item.expiry_date??"")===(row.expiry_date??"")&&(item.location_id??"")===(row.location_id??"")&&(item.serial_no??"")===(row.serial_no??""));
  if(!lot||lot.held||lot.qtyM!==scaled(row.qty,3))throw new Error("Stok lotu bloke edilmiş veya sayım miktarıyla uyuşmuyor: "+row.lot_no);
  const transfer=await warehouseTransfer(sr,{product_id:row.product_id,from_id:manifest.vehicle_warehouse_id,to_id:manifest.source_warehouse_id,lot_no:row.lot_no,expiry_date:row.expiry_date??undefined,serial_no:row.serial_no??undefined,from_location_id:row.location_id??undefined,qty:row.qty,reference:"VRC:"+check.id+":"+index});
  transfers.push({id:transfer.id,doc_no:transfer.doc_no,product_id:row.product_id,lot_no:row.lot_no,serial_no:row.serial_no,qty:row.qty});
 }
 const updated=await sr.entities.VehicleReturnCheck.update(check.id,{status:"matched",stock_adjustment_posted:true,stock_adjustment_reason:input.reason.trim(),stock_adjustment_by:actor.id,stock_adjustment_at:new Date().toISOString(),stock_adjustment_transfers:transfers});
 await sr.entities.VehicleLoadManifest.update(manifest.id,{return_check_status:"matched"});
 return updated;
}

export async function vehicleLoadOptions(sr) {
  const [vehicles,drivers,routes,warehouses,products,cashAccounts,costCenters,budgetEvents]=await Promise.all([
    ...["Vehicle","Driver","DistributionRoute","Warehouse","Product"].map(entity=>sr.entities[entity].filter()),
    sr.entities.CashAccount.filter({is_active:true}),sr.entities.CostCenter.filter({}),sr.entities.ExpenseBudgetPolicy.filter({}),
  ]);
  budgetEvents.sort((a,b)=>(b.version??0)-(a.version??0));
  const excluded=new Set(vehicles.map(row=>row.warehouse_id).filter(Boolean));
  const activeWarehouses=new Set(warehouses.filter(row=>row.is_active&&row.kind==="main").map(row=>row.id));
  return {
    vehicles:vehicles.filter(row=>row.is_active&&row.status==="active"&&activeWarehouses.has(row.warehouse_id)).map(({id,code,plate,default_driver_id,capacity_kg,capacity_m3})=>({id,code,plate,default_driver_id,capacity_kg,capacity_m3})),
    drivers:drivers.filter(row=>row.is_active).map(({id,code,full_name})=>({id,code,full_name})),
    routes:routes.filter(row=>row.is_active).map(({id,code,name})=>({id,code,name})),
    warehouses:warehouses.filter(row=>activeWarehouses.has(row.id)&&!excluded.has(row.id)).map(({id,code,name})=>({id,code,name})),
    products:products.filter(row=>row.is_active).map(({id,code,name,unit})=>({id,code,name,unit})),
    cash_accounts:cashAccounts.map(({id,code,name,kind})=>({id,code,name,kind})),
    cost_centers:costCenters.map(({id,code,name})=>({id,code,name})),
    expense_budget_enabled:budgetEvents[0]?.enabled??false,
    orders:(await sr.entities.SalesOrder.filter({status:{$in:["approved","partially_delivered"]}})).filter(row=>!(row.lines??[]).every(line=>scaled(line.qty,3)<=scaled(line.delivered_qty??0,3))).map(row=>({id:row.id,doc_no:row.doc_no,party_name:row.party_name,lines:(row.lines??[]).map((line,index)=>({product_id:line.product_id,product_name:line.product_name,qty:fmt(scaled(line.qty,3)-scaled(line.delivered_qty??0,3),3),order_line_index:index})).filter(line=>Number(line.qty)>0)})),
  };
}
