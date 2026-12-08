import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {inTransaction,companyStore} from "../src/lib/database.server.js";
import {createVehicleLoadManifest,listVehicleLoadManifests,confirmVehicleLoadManifest,recordVehicleReturnCheck,recordVehicleReturnWithFuel,reconcileVehicleReturnStock,vehicleLoadOptions,prepareRouteVehicleLoad,createRouteVehicleLoadManifest,dispatchRouteVehicleLoad} from "../src/lib/vehicle-load.server.js";

import {issueLots,warehouseByKind,stockLotsRaw,istanbulToday} from "../src/lib/stock.server.js";

import {saveCatalogMaster} from "../src/lib/master-data.server.js";
import {deliverOrderImpl,confirmDeliveryImpl} from "../src/lib/sales-docs.server.js";


const admin={id:"load-admin",role:"admin",company_id:"load-a"};
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),"efe-load-")),path=join(dir,"fixture.sqlite");
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 await inTransaction(db=>{db.prepare("INSERT INTO companies VALUES(?,?)").run("load-a","A");},path);
 const write=fn=>inTransaction(db=>fn(companyStore(db,admin,{writable:true})),path);
 const base=await write(async s=>{
  const source=await s.entities.Warehouse.create({code:"MAIN",name:"Ana Depo",kind:"main",is_active:true});
  const vehicleStock=await s.entities.Warehouse.create({code:"VEH-1",name:"Araç 1 Stok",kind:"main",is_active:true});
  const driver=await s.entities.Driver.create({code:"DRV-1",full_name:"Test Sürücü",is_active:true});
  const vehicle=await s.entities.Vehicle.create({code:"V-1",plate:"42 AB 123",status:"active",is_active:true,capacity_kg:1000,capacity_m3:10,warehouse_id:vehicleStock.id});
  const product=await s.entities.Product.create({code:"P-1",name:"Koli",unit:"adet",is_active:true,gross_weight_g:1000,width_mm:100,length_mm:100,height_mm:100});
  await s.entities.StockMovement.create({product_id:product.id,product_name:product.name,warehouse_id:source.id,warehouse_name:source.name,lot_no:"LOT-1",expiry_date:"2027-12-31",movement_type:"goods_receipt",qty:"2000",unit_cost:"10",total_cost:"1000",movement_date:"2026-12-07"});
  return {source,vehicleStock,driver,vehicle,product};
 });
 return {write,base};
}

test("manifest list is company-scoped, filterable and paginated",async t=>{
 const {write,base}=await fixture(t);
 const first=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,load_date:"2026-12-06",lines:[{product_id:base.product.id,qty:2}]}));
 await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,load_date:"2026-12-07",lines:[{product_id:base.product.id,qty:3}]}));
 const result=await write(s=>listVehicleLoadManifests(s,{vehicle_id:base.vehicle.id,from:"2026-12-07",limit:1,offset:0}));
 assert.equal(result.total,1);
 assert.equal(result.items.length,1);
 assert.equal(result.items[0].load_date,"2026-12-07");
 const all=await write(s=>listVehicleLoadManifests(s,{limit:1}));
 assert.equal(all.total,2);
 assert.equal(all.items[0].load_date,"2026-12-07");
 assert.equal(first.status,"draft");
});

test("manifest snapshots vehicle, driver, route, FEFO stock and exact weight/volume",async t=>{
 const {write,base}=await fixture(t);
 const manifest=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,
  lines:[{product_id:base.product.id,qty:12.5}]}));
 assert.equal(manifest.status,"draft");
 assert.equal(manifest.vehicle_plate_snapshot,"42 AB 123");
 assert.equal(manifest.driver_name_snapshot,"Test Sürücü");
 assert.equal(manifest.total_weight_kg,12.5);
 assert.equal(manifest.total_volume_m3,0.0125);
 assert.deepEqual(manifest.lines[0].allocations.map(x=>[x.lot_no,x.qty]),[["LOT-1",12.5]]);
});
test("manifest rejects over-capacity loads and products without physical dimensions",async t=>{
 const {write,base}=await fixture(t);
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,
  lines:[{product_id:base.product.id,qty:1001}]})),/ağırlık kapasitesi aşıldı/);
 const bad=await write(s=>s.entities.Product.create({code:"P-2",name:"Eksik ölçülü",is_active:true,gross_weight_g:500}));
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,
  lines:[{product_id:bad.id,qty:1}]})),/en, boy ve yükseklik/);
});
test("manifest rejects inactive resources and insufficient source stock",async t=>{
 const {write,base}=await fixture(t);
 await write(s=>s.entities.Driver.update(base.driver.id,{is_active:false}));
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,
  lines:[{product_id:base.product.id,qty:1}]})),/etkin sürücü/);
 await write(s=>s.entities.Driver.update(base.driver.id,{is_active:true}));
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,
  lines:[{product_id:base.product.id,qty:2001}]})),/Yetersiz stok/);
});

 test("manifest confirmation transfers stock once and preserves company balance",async t=>{
 const {write,base}=await fixture(t);
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,lines:[{product_id:base.product.id,qty:12.5}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 assert.equal(loaded.status,"loaded");assert.equal(loaded.transfers.length,1);
 const again=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));assert.deepEqual(again.transfers,loaded.transfers);
 const moves=await write(s=>s.entities.StockMovement.filter({doc_type:"warehouse_transfer"}));
 assert.equal(moves.length,2);assert.equal(moves.find(m=>m.warehouse_id===base.source.id).qty,-12.5);assert.equal(moves.find(m=>m.warehouse_id===base.vehicleStock.id).qty,12.5);
 assert.equal(moves.reduce((sum,m)=>sum+m.total_cost,0),0);
 });
 test("confirmation rejects changed capacity and unauthorized actor without stock writes",async t=>{
 const {write,base}=await fixture(t);
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,lines:[{product_id:base.product.id,qty:12.5}]}));
 await assert.rejects(write(s=>confirmVehicleLoadManifest(s,{...admin,role:"accounting"},draft.id)),/yetkisi/);
 await write(s=>s.entities.Vehicle.update(base.vehicle.id,{capacity_kg:1}));
 await assert.rejects(write(s=>confirmVehicleLoadManifest(s,admin,draft.id)),/kapasitesi aşıldı/);
 assert.equal((await write(s=>s.entities.VehicleLoadManifest.get(draft.id))).status,"draft");
 assert.equal((await write(s=>s.entities.WarehouseTransfer.filter())).length,0);
 });

 test("vehicle warehouse is excluded from central sale allocation even after vehicle deactivation",async t=>{
 const {write,base}=await fixture(t);
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,lines:[{product_id:base.product.id,qty:12.5}]}));
 await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 await write(s=>s.entities.Vehicle.update(base.vehicle.id,{is_active:false}));
 const lots=await write(s=>issueLots(s));
 assert.equal(lots.some(l=>l.warehouse_id===base.vehicleStock.id),false);
 assert.equal(lots.find(l=>l.warehouse_id===base.source.id).qtyM,1987500n);
 assert.equal((await write(s=>warehouseByKind(s,"main"))).id,base.source.id);
 });
 test("vehicle loading rejects shared vehicle depot and vehicle depot as source",async t=>{
 const {write,base}=await fixture(t);
 const other=await write(s=>s.entities.Vehicle.create({code:"V-2",plate:"42 ZZ 999",is_active:true,status:"active",warehouse_id:base.vehicleStock.id}));
 const input={vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,lines:[{product_id:base.product.id,qty:1}]};
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,input)),/başka araca/);
 await write(s=>s.entities.Vehicle.update(other.id,{warehouse_id:null}));
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{...input,source_warehouse_id:base.vehicleStock.id})),/merkez kaynak/);
 });

 test("vehicle master prevents shared or stocked warehouse assignment and detachment with open load",async t=>{
 const {write,base}=await fixture(t);
 await assert.rejects(write(s=>saveCatalogMaster(s,"Vehicle",{code:"NEW",plate:"42 ZZ 999",warehouse_id:base.vehicleStock.id})),/başka araca bağlı/);
 await assert.rejects(write(s=>saveCatalogMaster(s,"Vehicle",{code:"NEW",plate:"42 ZZ 999",warehouse_id:base.source.id})),/Bakiyeli depo/);
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,lines:[{product_id:base.product.id,qty:1}]}));
 await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 await assert.rejects(write(s=>saveCatalogMaster(s,"Vehicle",{warehouse_id:null},base.vehicle.id)),/stok veya açık yükleme/);
 assert.equal((await write(s=>s.entities.Vehicle.get(base.vehicle.id))).warehouse_id,base.vehicleStock.id);
 });

 test("confirmation refuses held stock added after draft",async t=>{
 const {write,base}=await fixture(t);
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,lines:[{product_id:base.product.id,qty:1}]}));
 await write(s=>s.entities.StockHold.create({product_id:base.product.id,lot_no:"LOT-1",status:"active"}));
 await assert.rejects(write(s=>confirmVehicleLoadManifest(s,admin,draft.id)),/Yetersiz stok/);
 assert.equal((await write(s=>s.entities.VehicleLoadManifest.get(draft.id))).status,"draft");
 assert.equal((await write(s=>s.entities.WarehouseTransfer.filter())).length,0);
 });

 test("vehicle load options exclude vehicle depots and inactive resources",async t=>{
 const {write,base}=await fixture(t);
 const options=await write(s=>vehicleLoadOptions(s));
 assert.equal(options.vehicles.some(r=>r.id===base.vehicle.id),true);
 assert.equal(options.warehouses.some(r=>r.id===base.vehicleStock.id),false);
 assert.equal(options.warehouses.some(r=>r.id===base.source.id),true);
 await write(s=>s.entities.Driver.update(base.driver.id,{is_active:false}));
 assert.equal((await write(s=>vehicleLoadOptions(s))).drivers.some(r=>r.id===base.driver.id),false);
 });

 test("manifesto can be sourced from an approved order remaining quantities",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-TEST-1",status:"approved",party_id:"party-test",party_name:"Test Müşteri",lines:[{product_id:base.product.id,product_name:base.product.name,qty:100,delivered_qty:0}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:100}]}));
 assert.equal(draft.order_id,order.id);assert.equal(draft.order_no_snapshot,order.doc_no);assert.equal(draft.party_name_snapshot,order.party_name);
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:100}]})),/zaten var/);
 });
 test("order-linked manifesto rejects changed order balance at draft creation",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-TEST-2",status:"approved",party_id:"party-test",party_name:"Test Müşteri",lines:[{product_id:base.product.id,product_name:base.product.name,qty:100,delivered_qty:0}]}));
 await assert.rejects(write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:99}]})),/kalan miktarlarıyla eşleşmiyor/);
 });

 test("order-linked loaded manifesto dispatches only from vehicle stock and links delivery note",async t=>{
  const {write,base}=await fixture(t);
  const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-DSP-1",status:"approved",party_id:"party-test",party_name:"Test Müşteri",lines:[{product_id:base.product.id,product_name:base.product.name,qty:12.5,delivered_qty:0,unit_price:10}]}));
  const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:12.5}]}));
  const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
  const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
  assert.equal(note.loading_id,loaded.id);assert.equal(note.loading_no_snapshot,loaded.doc_no);
  assert.equal(note.vehicle_id,base.vehicle.id);
  const updated=await write(s=>s.entities.VehicleLoadManifest.get(loaded.id));
  assert.equal(updated.status,"in_transit");assert.equal(updated.dispatch_note_id,note.id);
  const moves=await write(s=>s.entities.StockMovement.filter({doc_no:note.doc_no,movement_type:"sale_issue"}));
  assert.equal(moves.length,1);assert.equal(moves[0].warehouse_id,base.vehicleStock.id);assert.equal(moves[0].qty,-12.5);
  const mainLots=await write(s=>stockLotsRaw(s,{warehouse_id:base.source.id}));
  assert.equal(mainLots.find(l=>l.product_id===base.product.id).qtyM,1987500n);
 });

test("failed vehicle delivery returns all stock to source and restores order balance",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-FAIL-1",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Müşteri adreste yok"},admin));
 const manifest=await write(s=>s.entities.VehicleLoadManifest.get(loaded.id));
 assert.equal(manifest.status,"completed");assert.equal(manifest.return_qty,10);
 const orderAfter=await write(s=>s.entities.SalesOrder.get(order.id));
 assert.equal(orderAfter.status,"approved");assert.equal(orderAfter.lines[0].delivered_qty,0);
 const lots=await write(s=>stockLotsRaw(s,{warehouse_id:base.source.id,product_id:base.product.id}));
 assert.equal(lots.reduce((n,l)=>n+l.qtyM,0n),2000000n);
});

test("partial vehicle delivery returns only undelivered lot quantity and bills delivered balance",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-PART-1",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"partial",recipient_name:"Teslim alan",reason:"6 birim teslim alınmadı",delivered_lines:[{line_index:0,qty:4}]},admin));
 const saved=await write(s=>s.entities.DeliveryNote.get(note.id));
 assert.equal(saved.lines[0].shipped_qty,10);assert.equal(saved.lines[0].qty,4);assert.equal(saved.delivery_return_qty,6);
 const orderAfter=await write(s=>s.entities.SalesOrder.get(order.id));
 assert.equal(orderAfter.lines[0].delivered_qty,4);assert.equal(orderAfter.status,"partially_delivered");
 const lots=await write(s=>stockLotsRaw(s,{warehouse_id:base.source.id,product_id:base.product.id}));
 assert.equal(lots.reduce((n,l)=>n+l.qtyM,0n),1996000n);
 const vehicleLots=await write(s=>stockLotsRaw(s,{warehouse_id:base.vehicleStock.id,product_id:base.product.id}));
 assert.equal(vehicleLots.reduce((n,l)=>n+l.qtyM,0n),0n);
});

test("completed vehicle manifest records return odometer/fuel and blocks duplicate return checks",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-RET-CHECK",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Müşteri kapalı"},admin));
 const check=await write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:1250,fuel_added_liters:18.5,fuel_cost:950,return_condition:"good"}));
 assert.equal(check.status,"matched");assert.equal(check.distance_km,1250);assert.equal(check.fuel_added_liters,18.5);
 assert.equal((await write(s=>s.entities.Vehicle.get(base.vehicle.id))).odometer_km,1250);
 await assert.rejects(write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:1260,return_condition:"good"})),/daha önce kaydedilmiş/);
});
test("vehicle return check flags residual vehicle stock and leaves it unchanged for review",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-RET-VAR",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Teslim edilemedi"},admin));
 await write(async s=>{
  await s.entities.Product.update(base.product.id,{serial_required:true});
  for(const serial_no of ["SN-001","SN-002"])await s.entities.StockMovement.create({product_id:base.product.id,product_name:base.product.name,warehouse_id:base.vehicleStock.id,warehouse_name:base.vehicleStock.name,lot_no:"SER-"+serial_no,serial_no,movement_type:"goods_receipt",qty:1,unit_cost:10,total_cost:10,movement_date:"2026-12-07"});
 });
 const check=await write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:100,return_condition:"damaged",damage_note:"Sağ kapıda hasar"}));
 assert.equal(check.status,"review_required");assert.equal(check.unexpected_stock_line_count,2);assert.deepEqual(check.actual_stock_lines.map(row=>row.serial_no).sort(),["SN-001","SN-002"]);assert.equal(check.stock_adjustment_posted,false);
 assert.equal((await write(s=>s.entities.Vehicle.get(base.vehicle.id))).status,"maintenance");
 const remaining=await write(s=>stockLotsRaw(s,{warehouse_id:base.vehicleStock.id,product_id:base.product.id}));
 assert.equal(remaining.reduce((n,l)=>n+l.qtyM,0n),2000n);
});
test("vehicle return stock reconciliation transfers verified residual serial lots to source with audit and blocks duplicates",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-RET-RECON",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Teslim edilemedi"},admin));
 await write(async s=>{
  await s.entities.Product.update(base.product.id,{serial_required:true});
  for(const serial_no of ["SN-R1","SN-R2"])await s.entities.StockMovement.create({product_id:base.product.id,product_name:base.product.name,warehouse_id:base.vehicleStock.id,warehouse_name:base.vehicleStock.name,lot_no:"SER-"+serial_no,serial_no,movement_type:"goods_receipt",qty:1,unit_cost:10,total_cost:10,movement_date:"2026-12-07"});
 });
 const check=await write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:100,return_condition:"good"}));
 assert.equal(check.status,"review_required");
 await assert.rejects(write(s=>reconcileVehicleReturnStock(s,admin,{check_id:check.id,reason:"Fiziki sayım yapıldı ve ana depoya teslim alındı.",physical_return_confirmed:false})),/Fiziki stok teslim teyidi zorunludur/);
 const reconciled=await write(s=>reconcileVehicleReturnStock(s,admin,{check_id:check.id,reason:"Fiziki sayım yapıldı ve ana depoya teslim alındı.",physical_return_confirmed:true}));
 assert.equal(reconciled.status,"matched");assert.equal(reconciled.stock_adjustment_posted,true);assert.equal(reconciled.stock_adjustment_transfers.length,2);
 const remaining=await write(s=>stockLotsRaw(s,{warehouse_id:base.vehicleStock.id,product_id:base.product.id}));
 assert.equal(remaining.reduce((sum,row)=>sum+row.qtyM,0n),0n);
 const source=await write(s=>stockLotsRaw(s,{warehouse_id:base.source.id,product_id:base.product.id}));
 assert.equal(source.reduce((sum,row)=>sum+row.qtyM,0n),2002000n);
 assert.deepEqual(source.map(row=>row.serial_no).filter(Boolean).sort(),["SN-R1","SN-R2"]);
 await assert.rejects(write(s=>reconcileVehicleReturnStock(s,admin,{check_id:check.id,reason:"Tekrar deneme",physical_return_confirmed:true})),/açık stok incelemesi/);
});
test("vehicle return stock reconciliation rejects stale balances without writes",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-RET-STALE",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Teslim edilemedi"},admin));
 await write(s=>s.entities.StockMovement.create({product_id:base.product.id,product_name:base.product.name,warehouse_id:base.vehicleStock.id,warehouse_name:base.vehicleStock.name,lot_no:"EXTRA-STALE",movement_type:"goods_receipt",qty:2,unit_cost:10,total_cost:20,movement_date:"2026-12-07"}));
 const check=await write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:100,return_condition:"good"}));
 await write(s=>s.entities.StockMovement.create({product_id:base.product.id,product_name:base.product.name,warehouse_id:base.vehicleStock.id,warehouse_name:base.vehicleStock.name,lot_no:"EXTRA-STALE",movement_type:"scrap",qty:-1,unit_cost:10,total_cost:-10,movement_date:"2026-12-07"}));
 await assert.rejects(write(s=>reconcileVehicleReturnStock(s,admin,{check_id:check.id,reason:"Fiziki sayım kontrolü yapıldı.",physical_return_confirmed:true})),/sayımından sonra değişmiş/);
 assert.equal((await write(s=>s.entities.VehicleReturnCheck.get(check.id))).stock_adjustment_posted,false);
});
test("vehicle return stock reconciliation refuses negative vehicle balances without creating transfers",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-RET-NEG",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Teslim edilemedi"},admin));
 await write(s=>s.entities.StockMovement.create({product_id:base.product.id,product_name:base.product.name,warehouse_id:base.vehicleStock.id,warehouse_name:base.vehicleStock.name,lot_no:"NEG-LOT",movement_type:"scrap",qty:-1,unit_cost:10,total_cost:-10,movement_date:"2026-12-07"}));
 const check=await write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:100,return_condition:"good"}));
 await assert.rejects(write(s=>reconcileVehicleReturnStock(s,admin,{check_id:check.id,reason:"Negatif bakiye kontrolü yapıldı.",physical_return_confirmed:true})),/Negatif stok farkı otomatik aktarılamaz/);
 assert.equal((await write(s=>s.entities.VehicleReturnCheck.get(check.id))).stock_adjustment_posted,false);
 const transfers=await write(s=>s.entities.WarehouseTransfer.filter({}));
 assert.equal((transfers.items??transfers).filter(row=>row.reference?.startsWith("VRC:"+check.id+":")).length,0);
});
test("vehicle return fuel cost posts one linked expense, cash movement and journal atomically",async t=>{
 const {write,base}=await fixture(t);
 const finance=await write(async s=>{
  await s.entities.Account.create({code:"102",name:"Bankalar",type:"asset",is_active:true});
  await s.entities.Account.create({code:"770",name:"Genel Yönetim Giderleri",type:"expense",is_active:true});
  return s.entities.CashAccount.create({code:"BANK-FUEL",name:"Yakıt Bankası",kind:"bank",gl_code:"102",is_active:true});
 });
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-FUEL",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Teslim edilemedi"},admin));
 await assert.rejects(write(s=>recordVehicleReturnWithFuel(s,admin,{manifest_id:loaded.id,odometer_km:100,fuel_cost:950,return_condition:"good"})),/kasa\/banka hesabı seçin/);
 const check=await write(s=>recordVehicleReturnWithFuel(s,admin,{manifest_id:loaded.id,odometer_km:100,fuel_cost:950,fuel_cash_account_id:finance.id,return_condition:"good"}));
 assert.equal(check.expense_posted,true);assert.ok(check.fuel_expense_id);assert.ok(check.fuel_expense_no);
 const expense=await write(s=>s.entities.Expense.get(check.fuel_expense_id));assert.equal(expense.amount,950);assert.equal(expense.category,"transport");assert.equal(expense.status,"posted");
 const cash=await write(s=>s.entities.CashMovement.filter({source:"expense",source_id:expense.id}));assert.equal((cash.items??cash).length,1);assert.equal((cash.items??cash)[0].account_id,finance.id);
 const journals=await write(s=>s.entities.JournalEntry.filter({source:"expense",source_id:expense.id,status:"posted"}));assert.equal((journals.items??journals).length,1);
});
test("vehicle return check requires both permissions and rejects decreasing odometer",async t=>{
 const {write,base}=await fixture(t);
 const order=await write(s=>s.entities.SalesOrder.create({doc_no:"SO-RET-AUTH",status:"approved",party_id:"party-test",party_name:"Test",lines:[{product_id:base.product.id,product_name:base.product.name,qty:10,delivered_qty:0,unit_price:10}]}));
 const draft=await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:order.id,lines:[{product_id:base.product.id,qty:10}]}));
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 const note=await write(s=>deliverOrderImpl(s,order.id,undefined,{vehicle_load_id:loaded.id}));
 await write(s=>confirmDeliveryImpl(s,note.id,{result:"failed",reason:"Kapalı"},admin));
 await assert.rejects(write(s=>recordVehicleReturnCheck(s,{id:"no-wh",role:"operator",company_id:"load-a"},{manifest_id:loaded.id,odometer_km:100,return_condition:"good"})),/yetkisi gerekli/);
 await assert.rejects(write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:loaded.id,odometer_km:-1,return_condition:"good"})),/başlangıç kilometresinden düşük/);
});


test("delivery matches the customer's selected address when a route contains multiple stops for that customer",async t=>{
 const {write,base}=await fixture(t);
 const result=await write(async s=>{
  const party=await s.entities.Party.create({code:"MULTI-ADDR",legal_name:"Çok Adresli Müşteri",party_type:"customer",is_active:true});
  const address1=await s.entities.PartyAddress.create({party_id:party.id,label:"Merkez",address:"Merkez Cad. 1",city:"Konya",district:"Selçuklu",is_active:true});
  const address2=await s.entities.PartyAddress.create({party_id:party.id,label:"Şube",address:"Şube Sok. 2",city:"Konya",district:"Meram",is_active:true});
  const route=await saveCatalogMaster(s,"DistributionRoute",{code:"R-MULTI-ADDR",name:"Çok Adresli Rota",is_active:true});
  const stop1=await saveCatalogMaster(s,"DistributionRouteStop",{route_id:route.id,sequence:1,party_id:party.id,address_id:address1.id,is_active:true});
  const stop2=await saveCatalogMaster(s,"DistributionRouteStop",{route_id:route.id,sequence:2,party_id:party.id,address_id:address2.id,is_active:true});
  const order=await s.entities.SalesOrder.create({doc_no:"SO-MULTI-ADDR",status:"approved",party_id:party.id,party_name:party.legal_name,delivery_address_id:address2.id,delivery_address_snapshot:{label:address2.label,address:address2.address,city:address2.city,district:address2.district},lines:[{product_id:base.product.id,product_name:base.product.name,qty:1,delivered_qty:0,unit_price:10}]});
  const note=await deliverOrderImpl(s,order.id,undefined,{route_id:route.id});
  const ambiguous=await s.entities.SalesOrder.create({doc_no:"SO-MULTI-AMB",status:"approved",party_id:party.id,party_name:party.legal_name,lines:[{product_id:base.product.id,product_name:base.product.name,qty:1,delivered_qty:0,unit_price:10}]});
  await assert.rejects(deliverOrderImpl(s,ambiguous.id,undefined,{route_id:route.id}),/teslimat adresi seçilmelidir/);
  return {note,stop1,stop2,order};
 });
 assert.equal(result.note.route_stop_id,result.stop2.id);
 assert.equal(result.note.route_stop_sequence_snapshot,2);
 assert.equal(result.note.delivery_address_label_snapshot,"Şube");
});

test("route load preview aggregates multiple customers without stock writes and rejects invalid orders",async t=>{
 const {write,base}=await fixture(t);
 const data=await write(async s=>{
  const route=await s.entities.DistributionRoute.create({code:"B36",name:"Route",is_active:true,weekdays:[]});
  const orders=[];
  for(let n=1;n<=2;n++){
   const party=await s.entities.Party.create({code:"B36-C"+n,legal_name:"Customer "+n,party_type:"customer",is_active:true});
   await s.entities.DistributionRouteStop.create({route_id:route.id,sequence:n,party_id:party.id,is_active:true});
   orders.push(await s.entities.SalesOrder.create({doc_no:"B36-SO"+n,party_id:party.id,status:"approved",lines:[{product_id:base.product.id,qty:n*5,delivered_qty:n}]}));
  }
  return {route,orders};
 });
 const input={vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,route_id:data.route.id,load_date:"2026-12-09",order_ids:data.orders.map(o=>o.id)};
 const preview=await write(s=>prepareRouteVehicleLoad(s,input));
 assert.equal(preview.preview_only,true);assert.equal(preview.customer_count,2);assert.equal(preview.order_count,2);
 assert.equal(preview.lines.length,1);assert.equal(preview.lines[0].qty,12);assert.equal(preview.total_weight_kg,12);
 assert.deepEqual(preview.orders.map(o=>o.lines[0].qty),[4,8]);
 assert.equal((await write(s=>s.entities.VehicleLoadManifest.filter())).length,0);
 assert.equal((await write(s=>s.entities.StockMovement.filter({warehouse_id:base.vehicleStock.id}))).length,0);
 await assert.rejects(write(s=>prepareRouteVehicleLoad(s,{...input,order_ids:[input.order_ids[0],input.order_ids[0]]})),/farklı sipariş/);
 await assert.rejects(write(s=>prepareRouteVehicleLoad(s,{...input,order_ids:[input.order_ids[0],"unassigned"]})),/rota duraklarına uygun/);
 await write(s=>createVehicleLoadManifest(s,admin,{vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,order_id:input.order_ids[0],lines:[{product_id:base.product.id,qty:4}]}));
 await assert.rejects(write(s=>prepareRouteVehicleLoad(s,input)),/açık araç yükleme/);
});

test("multi-customer manifest loads once, dispatches atomically and closes only after all deliveries",async t=>{
 const {write,base}=await fixture(t);
 const setup=await write(async s=>{
  const route=await s.entities.DistributionRoute.create({code:"B36-LIVE",name:"Rota",is_active:true,weekdays:[]});
  const orders=[];
  for(let n=1;n<=2;n++){
   const party=await s.entities.Party.create({code:"B36-LIVE-"+n,legal_name:"Müşteri "+n,party_type:"customer",is_active:true});
   await s.entities.DistributionRouteStop.create({route_id:route.id,sequence:n,party_id:party.id,is_active:true});
   orders.push(await s.entities.SalesOrder.create({doc_no:"B36-LIVE-SO"+n,party_id:party.id,party_name:party.legal_name,status:"approved",lines:[{product_id:base.product.id,product_name:base.product.name,qty:n*5,delivered_qty:0,unit_price:10}]}));
  }
  return {route,orders};
 });
 const input={vehicle_id:base.vehicle.id,driver_id:base.driver.id,source_warehouse_id:base.source.id,route_id:setup.route.id,load_date:istanbulToday(),order_ids:setup.orders.map(o=>o.id)};
 const draft=await write(s=>createRouteVehicleLoadManifest(s,admin,input));
 assert.equal(draft.status,"draft");assert.equal(draft.lines[0].qty,15);
 await assert.rejects(write(s=>createRouteVehicleLoadManifest(s,admin,input)),/açık araç yükleme/);
 await assert.rejects(write(s=>deliverOrderImpl(s,setup.orders[0].id)),/açık rota manifestosuna/);
 const loaded=await write(s=>confirmVehicleLoadManifest(s,admin,draft.id));
 assert.equal(loaded.transfers.length,1);
 await assert.rejects(write(s=>deliverOrderImpl(s,setup.orders[0].id,undefined,{vehicle_load_id:draft.id})),/toplu sevk/);
 const batch=await write(s=>dispatchRouteVehicleLoad(s,admin,draft.id));
 assert.equal(batch.notes.length,2);assert.equal(batch.manifest.dispatches.length,2);
 assert.equal(batch.manifest.status,"in_transit");
 await assert.rejects(write(s=>dispatchRouteVehicleLoad(s,admin,draft.id)),/yüklenmiş rota/);
 await write(s=>confirmDeliveryImpl(s,batch.notes[0].id,{result:"delivered",recipient_name:"Teslim alan"},admin));
 assert.equal((await write(s=>s.entities.VehicleLoadManifest.get(draft.id))).status,"in_transit");
 await write(s=>confirmDeliveryImpl(s,batch.notes[1].id,{result:"partial",recipient_name:"Teslim alan",reason:"Eksik",delivered_lines:[{line_index:0,qty:6}]},admin));
 const done=await write(s=>s.entities.VehicleLoadManifest.get(draft.id));
 assert.equal(done.status,"completed");assert.equal(done.return_qty,4);
 assert.deepEqual(done.dispatches.map(row=>row.result),["delivered","partial"]);
 const remaining=await write(s=>s.entities.SalesOrder.get(setup.orders[1].id));
 assert.equal(remaining.status,"partially_delivered");assert.equal(remaining.lines[0].delivered_qty,6);
 const vehicle=await write(s=>stockLotsRaw(s,{warehouse_id:base.vehicleStock.id}));
 assert.equal(vehicle.reduce((sum,row)=>sum+row.qtyM,0n),0n);
 const source=await write(s=>stockLotsRaw(s,{warehouse_id:base.source.id,product_id:base.product.id}));
 assert.equal(source.reduce((sum,row)=>sum+row.qtyM,0n),1989000n);
 const check=await write(s=>recordVehicleReturnCheck(s,admin,{manifest_id:draft.id,odometer_km:100,return_condition:"good"}));
 assert.equal(check.status,"matched");
 // B11.37: verify return cost and quantity against the original shipment.
 const movements=await write(s=>s.entities.StockMovement.filter({source_delivery_note_id:batch.notes[1].id,movement_type:"delivery_return_in"}));
 const rows=movements.items??movements;
 assert.equal(rows.length,1);
 assert.equal(rows[0].qty,4);
 const confirmed=await write(s=>s.entities.DeliveryNote.get(batch.notes[1].id));
 assert.equal(confirmed.lines[0].shipped_qty,10);
 assert.equal(confirmed.lines[0].qty,6);
 assert.equal(confirmed.total_qty,6);
 assert.equal(confirmed.lines[0].line_cost_total+rows[0].total_cost,batch.notes[1].lines[0].line_cost_total);
 await assert.rejects(write(s=>confirmDeliveryImpl(s,batch.notes[1].id,{result:"failed",reason:"Tekrar teyit"},admin)),/dönüş mutabakatına uygun değil/);
 assert.equal((await write(s=>s.entities.VehicleLoadManifest.get(draft.id))).return_qty,4);
});
