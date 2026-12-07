import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {inTransaction,inSnapshot,companyStore} from "../src/lib/database.server.js";
import {saveCatalogMaster} from "../src/lib/master-data.server.js";
import {readMasterGrid} from "../src/lib/master-grid.server.js";
import {masterGridScope} from "../src/lib/master-grid.js";

const admin={id:"logistics-admin",role:"admin",company_id:"a"};
const other={id:"other-admin",role:"admin",company_id:"b"};
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),"efe-logistics-")),path=join(dir,"fixture.sqlite");
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 await inTransaction(db=>{for(const c of ["a","b"])db.prepare("INSERT INTO companies VALUES(?,?)").run(c,c);},path);
 const write=(fn,user=admin)=>inTransaction(db=>fn(companyStore(db,user,{writable:true})),path);
 const read=fn=>inSnapshot(fn,path);
 return {write,read,path};
}
test("vehicle, driver and route masters enforce company-scoped references and normalized uniqueness",async t=>{
 const {write,read}=await fixture(t);
 const setup=await write(async s=>{
  const distributor=await s.entities.OrganizationUnit.create({kind:"distributor",tracking_no:1,revision:1,code:"DIST-LOG",name:"Lojistik Distribütörü",is_active:true,reason:"Sentetik"});
  const warehouse=await s.entities.Warehouse.create({code:"WH-VEH",name:"Araç Deposu",kind:"main",is_active:true});
  const party=await s.entities.Party.create({code:"LOG-C",legal_name:"Rota Müşterisi",party_type:"customer",is_active:true});
  return {distributor,warehouse,party};
 });
 const driver=await write(s=>saveCatalogMaster(s,"Driver",{code:"DRV-01",full_name:"Deneme Şoförü",phone:"5550000000",license_class:"C",is_active:true,distributor_id:setup.distributor.id}));
 const vehicle=await write(s=>saveCatalogMaster(s,"Vehicle",{code:"AR-01",plate:"34 abc 123",vehicle_type:"truck",brand:"Test",model:"T1",capacity_kg:8000,capacity_m3:32,distributor_id:setup.distributor.id,default_driver_id:driver.id,warehouse_id:setup.warehouse.id,status:"active",is_active:true}));
 assert.equal(vehicle.plate,"34 ABC 123");
 await assert.rejects(write(s=>saveCatalogMaster(s,"Vehicle",{code:"AR-02",plate:"34-ABC-123",vehicle_type:"van",is_active:true})),/plakası/);
 await assert.rejects(write(s=>saveCatalogMaster(s,"Driver",{code:"drv-01",full_name:"Mükerrer",is_active:true})),/kodu/);
 const route=await write(s=>saveCatalogMaster(s,"DistributionRoute",{code:"RUT-01",name:"Konya Merkez",distributor_id:setup.distributor.id,default_vehicle_id:vehicle.id,default_driver_id:driver.id,weekdays:[1,3,5],planned_distance_km:45,planned_duration_minutes:240,stops:[{sequence:2,party_id:setup.party.id},{sequence:1,party_id:setup.party.id}],is_active:true}));
 assert.deepEqual(route.stops.map(x=>x.sequence),[1,2]);
 const address=await write(s=>s.entities.PartyAddress.create({party_id:setup.party.id,label:"Merkez teslimat",address:"Test Cad. 1",city:"Konya",district:"Selçuklu",is_active:true}));
 const stop=await write(s=>saveCatalogMaster(s,"DistributionRouteStop",{route_id:route.id,sequence:1,party_id:setup.party.id,address_id:address.id,planned_arrival:"09:30",service_minutes:15,note:"Sabah teslimatı",is_active:true}));
 assert.deepEqual([stop.sequence,stop.address_snapshot.label,stop.address_snapshot.city,stop.planned_arrival],[1,"Merkez teslimat","Konya","09:30"]);
 await assert.rejects(write(s=>saveCatalogMaster(s,"DistributionRouteStop",{route_id:route.id,sequence:2,party_id:setup.party.id,planned_arrival:"25:90",is_active:true})),/Invalid|geçerli|format/i);
 await assert.rejects(write(s=>saveCatalogMaster(s,"DistributionRouteStop",{route_id:route.id,sequence:1,party_id:setup.party.id,is_active:true})),/sırası benzersiz/);
 const otherParty=await write(s=>s.entities.Party.create({code:"LOG-C2",legal_name:"İkinci Rota Müşterisi",party_type:"customer",is_active:true}));
 const otherAddress=await write(s=>s.entities.PartyAddress.create({party_id:otherParty.id,label:"Başka adres",address:"Başka Cad. 2",is_active:true}));
 await assert.rejects(write(s=>saveCatalogMaster(s,"DistributionRouteStop",{route_id:route.id,sequence:3,party_id:setup.party.id,address_id:otherAddress.id,is_active:true})),/adres.*ait değildir/);
 await assert.rejects(write(s=>saveCatalogMaster(s,"DistributionRoute",{code:"RUT-02",name:"Hatalı Rut",stops:[{sequence:1,party_id:setup.party.id},{sequence:1,party_id:setup.party.id}],is_active:true})),/sıra numaraları/);
 await assert.rejects(write(s=>saveCatalogMaster(s,"Vehicle",{code:"AR-03",plate:"42 X 1",vehicle_type:"truck",default_driver_id:"00000000-0000-4000-8000-000000000000",is_active:true})),/bulunamadı/);
 const foreignDriver=await write(s=>saveCatalogMaster(s,"Driver",{code:"DRV-01",full_name:"Diğer şirket şoförü",is_active:true}),other);
 assert.notEqual(foreignDriver.id,driver.id);
 await read(db=>{
  const vehicles=readMasterGrid(db,admin,{entity:"Vehicle",limit:50,offset:0});
  assert.equal(vehicles.total,1);
  assert.deepEqual([vehicles.rows[0].plate,vehicles.rows[0].default_driver_name,vehicles.rows[0].warehouse_name],["34 ABC 123","Deneme Şoförü","Araç Deposu"]);
  const stops=readMasterGrid(db,admin,{entity:"DistributionRouteStop",limit:50,offset:0});
  assert.equal(stops.total,1);
  assert.deepEqual([stops.rows[0].route_code,stops.rows[0].party_code,stops.rows[0].address_label,stops.rows[0].sequence],["RUT-01","LOG-C","Merkez teslimat",1]);
  const routes=readMasterGrid(db,admin,{entity:"DistributionRoute",limit:50,offset:0});
  assert.equal(routes.total,1);
  assert.deepEqual([routes.rows[0].default_vehicle_plate,routes.rows[0].default_driver_name,routes.rows[0].stop_count],["34 ABC 123","Deneme Şoförü",1]);
  assert.throws(()=>masterGridScope({id:"warehouse-user",role:"warehouse",company_id:"a"},"DistributionRouteStop"),/Ana veri erişim yetkisi/);
  assert.equal(readMasterGrid(db,other,{entity:"Vehicle",limit:50,offset:0}).total,0);
 });
});
test("inactive vehicle and driver cannot be assigned to a distribution route",async t=>{
 const {write}=await fixture(t);
 const driver=await write(s=>saveCatalogMaster(s,"Driver",{code:"DRV-X",full_name:"Pasif aday",is_active:false}));
 const vehicle=await write(s=>saveCatalogMaster(s,"Vehicle",{code:"AR-X",plate:"06 XX 006",vehicle_type:"van",status:"out_of_service",is_active:true}));
 await assert.rejects(write(s=>saveCatalogMaster(s,"DistributionRoute",{code:"RUT-X",name:"Hatalı",default_driver_id:driver.id,is_active:true})),/Etkin sürücü/);
 await assert.rejects(write(s=>saveCatalogMaster(s,"DistributionRoute",{code:"RUT-Y",name:"Hatalı",default_vehicle_id:vehicle.id,is_active:true})),/kullanıma uygun araç/);
});
