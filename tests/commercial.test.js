import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addUser } from "../src/lib/session.server.js";
import { companyStore,inSnapshot,inTransaction } from "../src/lib/database.server.js";
import { createOpportunity,opportunityAction,createProject,submitProgress,certifyProgress,dealerCatalog,assignDealer,scopeDealer,setDealerPrice,dealerOrder } from "../src/lib/commercial.server.js";
import { createQuoteImpl,quoteActionImpl,convertQuoteImpl } from "../src/lib/sales-docs.server.js";
import { postStockImpl } from "../src/lib/finance.server.js";
import { currentWorkspace,publishWorkspace,saveWorkspace } from "../src/lib/workspace.server.js";
import { importBankStatement } from "../src/lib/bank-import.server.js";
const today="2026-12-02";

async function setup(t) {
  const dir=mkdtempSync(join(tmpdir(),"efe-expansion-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,"test.sqlite");
  const companies={a:"Şirket A",b:"Şirket B"};
  const user=async(company,role,email)=>({
    id:await addUser({companyId:company,companyName:companies[company],role,email,password:"isolated-fixture-password",fullName:email},file),
    company_id:company,role,
  });
  const admin=await user("a","admin","admin@a.test");
  const write=(fn,actor=admin)=>inTransaction(db=>fn(companyStore(db,actor,{writable:true}),db),file);
  const read=(fn,actor=admin)=>inSnapshot(db=>fn(companyStore(db,actor),db),file);
  const rows=await write(async sr=>{
    const party=await sr.entities.Party.create({code:"CAR",legal_name:"Bayi",party_type:"customer",is_active:true});
    const second=await sr.entities.Party.create({code:"CAR2",legal_name:"İkinci bayi",party_type:"customer",is_active:true});
    const product=await sr.entities.Product.create({code:"MAL",name:"Ürün",is_active:true,selling_price:50,purchase_price:20,vat_rate:20});
    const warehouse=(await sr.entities.Warehouse.filter({kind:"main"}))[0];
    const bank=(await sr.entities.CashAccount.filter({kind:"bank"}))[0];
    await postStockImpl(sr,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:20,lot_no:"L",movement_type:"goods_receipt"});
    return {party,second,product,bank};
  });
  return {...rows,admin,write,read,user};
}

test("CRM kazanımı aynı carinin siparişe dönüşen teklifini gerektirir",async t=>{
  const {party,second,product,admin,write}=await setup(t);
  const opportunity=await write(sr=>createOpportunity(sr,admin,{party_id:party.id,name:"Fırsat",estimated_amount:180,due_date:today}));
  const lines=[{product_id:product.id,qty:3,unit_price:50,discount_rate:0}];
  const bad=await write(sr=>createQuoteImpl(sr,{party_id:second.id,lines}));
  await assert.rejects(write(sr=>opportunityAction(sr,admin,{id:opportunity.id,action:"link",quote_id:bad.id})),/aynı cariye/);
  const quote=await write(sr=>createQuoteImpl(sr,{party_id:party.id,lines}));
  await write(sr=>opportunityAction(sr,admin,{id:opportunity.id,action:"link",quote_id:quote.id}));
  await assert.rejects(write(sr=>opportunityAction(sr,admin,{id:opportunity.id,action:"won"})),/siparişe/);
  const order=await write(async sr=>{
    await quoteActionImpl(sr,{id:quote.id,action:"send"});
    await quoteActionImpl(sr,{id:quote.id,action:"accept"});
    return convertQuoteImpl(sr,admin,quote.id);
  });
  const won=await write(sr=>opportunityAction(sr,admin,{id:opportunity.id,action:"won"}));
  assert.equal(won.order_id,order.id);
});

test("Hakediş onayında görev ayrılığı ve kümülatif sözleşme sınırı",async t=>{
  const {party,admin,user,write,read}=await setup(t);
  const reviewer=await user("a","finance","fin@a.test");
  const project=await write(sr=>createProject(sr,{name:"Proje",code:"A",party_id:party.id,contract_amount:100}));
  const claim=await write(sr=>submitProgress(sr,admin,{project_id:project.id,reference:"H1",date:today,amount:70}));
  await assert.rejects(write(sr=>certifyProgress(sr,admin,claim.id)),/kendi/);
  await write(sr=>certifyProgress(sr,reviewer,claim.id),reviewer);
  const excess=await write(sr=>submitProgress(sr,admin,{project_id:project.id,reference:"H2",date:today,amount:40}));
  await assert.rejects(write(sr=>certifyProgress(sr,reviewer,excess.id),reviewer),/yetersiz/);
  assert.equal((await read(sr=>sr.entities.Project.get(project.id))).certified_amount,70);
});

test("Bayi fiyatı, carisi ve kapsamı istemciden değiştirilemez",async t=>{
  const {party,product,admin,user,write,read}=await setup(t);
  const dealer=await user("a","dealer","bayi@a.test");
  const foreign=await user("b","dealer","bayi@b.test");
  await assert.rejects(write((sr,db)=>assignDealer(db,sr,admin,{user_id:foreign.id,party_id:party.id})),/şirk/iu);
  await write((sr,db)=>assignDealer(db,sr,admin,{user_id:dealer.id,party_id:party.id}));
  await write(sr=>setDealerPrice(sr,{party_id:party.id,product_id:product.id,unit_price:40}));
  const visible=await read(async(sr,db)=>dealerCatalog(sr,await scopeDealer(db,sr,dealer)),dealer);
  assert.equal(visible[0].unit_price,40);
  assert(!("purchase_price" in visible[0]));
  await assert.rejects(write(async(sr,db)=>dealerOrder(sr,dealer,await scopeDealer(db,sr,dealer),[{product_id:product.id,qty:2,expected_price:35}]),dealer),/fiyat/);
  const order=await write(async(sr,db)=>dealerOrder(sr,dealer,await scopeDealer(db,sr,dealer),[{product_id:product.id,qty:2,expected_price:40}]),dealer);
  assert.equal(order.total_gross,96);
});

test("Çalışma alanı sürüm kaydı, yayın, geri alma ve izin koruması",async t=>{
  const {admin,write,read}=await setup(t);
  const sales={...admin,role:"sales"};
  await assert.rejects(write((_,db)=>saveWorkspace(db,admin,{role:"sales",paths:["/yonetim"]})),/geçersiz/);
  const v1=await write((_,db)=>saveWorkspace(db,admin,{role:"sales",paths:["/crm"]}));
  const v2=await write((_,db)=>saveWorkspace(db,admin,{role:"sales",paths:["/urunler","/crm"]}));
  await write((_,db)=>publishWorkspace(db,admin,{role:"sales",version:v2.version}));
  assert.deepEqual(await read((_,db)=>currentWorkspace(db,sales)),["/urunler","/crm"]);
  await write((_,db)=>publishWorkspace(db,admin,{role:"sales",version:v1.version}));
  assert.deepEqual(await read((_,db)=>currentWorkspace(db,sales)),["/crm"]);
});

test("Ekstre CSV tekrarında çift kayıt yok ve kısmi hata geri alınır",async t=>{
  const {bank,write,read}=await setup(t);
  const header="referans;tarih;yön;tutar;açıklama";
  const row=(ref,date,amount)=>[ref,date,"in",amount,"Test"].join(";");
  const csv=[header,row("E1",today,"10,50")].join("\n");
  assert.deepEqual(await write(sr=>importBankStatement(sr,bank.id,csv)),{inserted:1,skipped:0});
  assert.deepEqual(await write(sr=>importBankStatement(sr,bank.id,csv)),{inserted:0,skipped:1});
  await assert.rejects(write(sr=>importBankStatement(sr,bank.id,[header,row("E2",today,"2"),row("E3","2026-02-31","2")].join("\n"))),/geçersiz/);
  assert.equal((await read(sr=>sr.entities.BankStatementLine.list())).length,1);
});

test("Raf transferi ve FEFO sevk stok hareketinde konumu korur",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {addWarehouseLocation}=await import("../src/lib/location.server.js");
  const {createOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {stockLotsRaw}=await import("../src/lib/stock.server.js");
  const main=(await read(sr=>sr.entities.Warehouse.filter({kind:"main"})))[0];
  const shelf=await write(sr=>addWarehouseLocation(sr,{warehouse_id:main.id,code:"RAF01",name:"Raf 1"}));
  await write(sr=>warehouseTransfer(sr,{product_id:product.id,from_id:main.id,to_id:main.id,to_location_id:shelf.id,lot_no:"L",qty:20,reference:"RF1"}));
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:2,unit_price:50,discount_rate:0}]}));
  await write(sr=>deliverOrderImpl(sr,order.id));
  const [lot]=await read(sr=>stockLotsRaw(sr));
  assert.equal(lot.location_code,"RAF01");
  assert.equal(lot.qtyM,18000n);
});

test("sevk anında rota varsayılan araç ve şoförü snapshot olarak irsaliyeye kaydeder",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {addWarehouseLocation}=await import("../src/lib/location.server.js");
  const {warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {createOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {saveCatalogMaster}=await import("../src/lib/master-data.server.js");
  const main=(await read(sr=>sr.entities.Warehouse.filter({kind:"main"})))[0];
  const shelf=await write(sr=>addWarehouseLocation(sr,{warehouse_id:main.id,code:"RLOG",name:"Rota Raf"}));
  await write(sr=>warehouseTransfer(sr,{product_id:product.id,from_id:main.id,to_id:main.id,to_location_id:shelf.id,lot_no:"L",qty:20,reference:"TR-LOG-1"}));
  const driver=await write(sr=>saveCatalogMaster(sr,"Driver",{code:"DRV-TR",full_name:"Rota Şoförü",is_active:true}));
  const vehicle=await write(sr=>saveCatalogMaster(sr,"Vehicle",{code:"AR-TR",plate:"42 TR 042",vehicle_type:"van",default_driver_id:driver.id,status:"active",is_active:true}));
  const route=await write(sr=>saveCatalogMaster(sr,"DistributionRoute",{code:"RUT-TR",name:"Konya Merkez",default_vehicle_id:vehicle.id,default_driver_id:driver.id,is_active:true}));
  const deliveryAddress=await write(sr=>sr.entities.PartyAddress.create({party_id:party.id,label:"Merkez",address:"Test Cad. 1",city:"Konya",district:"Selçuklu",is_active:true}));
  await write(sr=>saveCatalogMaster(sr,"DistributionRouteStop",{route_id:route.id,sequence:1,party_id:party.id,address_id:deliveryAddress.id,is_active:true}));
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:2,unit_price:50,discount_rate:0}]}));
  const result=await write(sr=>deliverOrderImpl(sr,order.id,undefined,{route_id:route.id}));
  assert.equal(result.vehicle_id,vehicle.id);assert.equal(result.vehicle_plate_snapshot,"42 TR 042");
  assert.equal(result.driver_id,driver.id);assert.equal(result.driver_name_snapshot,"Rota Şoförü");
  assert.equal(result.route_id,route.id);assert.equal(result.route_code_snapshot,"RUT-TR");
  assert.equal(result.route_stop_sequence_snapshot,1);assert.equal(result.delivery_address_snapshot.city,"Konya");assert.equal(result.delivery_city_snapshot,"Konya");assert.equal(result.delivery_address_label_snapshot,"Merkez");
  assert.equal(result.delivery_result,"in_transit");assert.ok(result.dispatch_at);
  const otherParty=await write(sr=>sr.entities.Party.create({code:"OTHER-ROUTE",legal_name:"Başka müşteri",party_type:"customer",is_active:true}));
  const otherRoute=await write(sr=>saveCatalogMaster(sr,"DistributionRoute",{code:"RUT-OTHER",name:"Diğer müşteri rotası",default_vehicle_id:vehicle.id,default_driver_id:driver.id,is_active:true}));
  await write(sr=>saveCatalogMaster(sr,"DistributionRouteStop",{route_id:otherRoute.id,sequence:1,party_id:party.id,is_active:true}));
  const otherOrder=await write(sr=>createOrderImpl(sr,admin,{party_id:otherParty.id,lines:[{product_id:product.id,qty:1,unit_price:50,discount_rate:0}]}));
  await assert.rejects(write(sr=>deliverOrderImpl(sr,otherOrder.id,undefined,{route_id:otherRoute.id})),/durak olarak bulunmuyor/);
  const inactiveRoute=await write(sr=>saveCatalogMaster(sr,"DistributionRoute",{code:"RUT-INACTIVE",name:"Pasif durak rotası",is_active:true}));
  const inactiveStop=await write(sr=>saveCatalogMaster(sr,"DistributionRouteStop",{route_id:inactiveRoute.id,sequence:1,party_id:party.id,is_active:true}));
  await write(sr=>saveCatalogMaster(sr,"DistributionRouteStop",{route_id:inactiveRoute.id,sequence:1,party_id:party.id,is_active:false},inactiveStop.id));
  const inactiveOrder=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50,discount_rate:0}]}));
  await assert.rejects(write(sr=>deliverOrderImpl(sr,inactiveOrder.id,undefined,{route_id:inactiveRoute.id})),/en az bir etkin durak/);
  const emptyRoute=await write(sr=>saveCatalogMaster(sr,"DistributionRoute",{code:"RUT-EMPTY",name:"Boş rota",is_active:true}));
  const emptyOrder=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50,discount_rate:0}]}));
  await assert.rejects(write(sr=>deliverOrderImpl(sr,emptyOrder.id,undefined,{route_id:emptyRoute.id})),/en az bir etkin durak/);
});
test("süresi dolmuş ehliyetli sürücü sevk emrine atanamaz",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {addWarehouseLocation}=await import("../src/lib/location.server.js");
  const {createOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {saveCatalogMaster}=await import("../src/lib/master-data.server.js");
  const main=(await read(sr=>sr.entities.Warehouse.filter({kind:"main"})))[0];
  const shelf=await write(sr=>addWarehouseLocation(sr,{warehouse_id:main.id,code:"ROLD",name:"Eski Rota Raf"}));
  await write(sr=>warehouseTransfer(sr,{product_id:product.id,from_id:main.id,to_id:main.id,to_location_id:shelf.id,lot_no:"L",qty:20,reference:"TR-OLD-1"}));
  const driver=await write(sr=>saveCatalogMaster(sr,"Driver",{code:"DRV-OLD",full_name:"Süresi Dolmuş",license_expiry:"2025-01-01",is_active:true}));
  const vehicle=await write(sr=>saveCatalogMaster(sr,"Vehicle",{code:"AR-OLD",plate:"42 OLD 042",vehicle_type:"van",default_driver_id:driver.id,status:"active",is_active:true}));
  const route=await write(sr=>saveCatalogMaster(sr,"DistributionRoute",{code:"RUT-OLD",name:"Eski Rut",default_vehicle_id:vehicle.id,default_driver_id:driver.id,stops:[{sequence:1,party_id:party.id}],is_active:true}));
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50,discount_rate:0}]}));
  await assert.rejects(write(sr=>deliverOrderImpl(sr,order.id,undefined,{route_id:route.id})),/Ehliyet geçerlilik/);
});
test("delivery confirmation records recipient and delivery outcome",async t=>{
  const {write}=await setup(t);
  const {confirmDeliveryImpl}=await import("../src/lib/sales-docs.server.js");
  const note=await write(sr=>sr.entities.DeliveryNote.create({doc_no:"IRS-TEYIT-1",status:"delivered",delivery_result:"in_transit"}));
  await assert.rejects(write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:""})),/Teslim alan kişi/);
  const partial=await write(sr=>confirmDeliveryImpl(sr,note.id,{result:"partial",recipient_name:"Depo Yetkilisi",reason:"2 koli eksik",note:"Kalanı sonraki sevkte"},{id:"delivery-user"}));
  assert.deepEqual([partial.delivery_result,partial.delivery_recipient,partial.delivery_failure_reason,partial.delivery_confirmation_note],["partial","Depo Yetkilisi","2 koli eksik","Kalanı sonraki sevkte"]);
  assert.equal(partial.delivery_history.length,1);assert.equal(partial.delivery_history[0].actor_id,"delivery-user");
  const delivered=await write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Depo Yetkilisi"},{id:"delivery-user"}));
  assert.equal(delivered.delivery_result,"delivered");assert.ok(delivered.delivery_confirmed_at);assert.equal(delivered.delivery_history.length,2);
  await assert.rejects(write(sr=>confirmDeliveryImpl(sr,note.id,{result:"failed",reason:"Kapalı"})),/yeniden teyit edilemez/);
});
test("Satış analizi iadeyi doğru düşer ve müşteri/ay kırılımında aynı toplamı verir",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {salesAnalysis}=await import("../src/lib/bi.server.js");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl}=await import("../src/lib/sales-docs.server.js");
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:3,unit_price:50,discount_rate:0}]}));
  const invoice=await write(sr=>invoiceOrderImpl(sr,order.id));
  await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1}]}));
  const {saveDefinition,saveCatalogMaster}=await import('../src/lib/master-data.server.js');
  await write(async sr=>{const cat=await saveDefinition(sr,{kind:'category',code:'CAT',name:'Kategori',parent_id:'',is_active:true});await saveCatalogMaster(sr,'Product',{category_id:cat.id,selling_price:50},product.id);});
  for(const dimension of ["customer","month","product","day","category","brand","representative","region","party_group"]){
    const [row]=await read(sr=>salesAnalysis(sr,{from:invoice.invoice_date,to:invoice.invoice_date,dimension}));
    assert.deepEqual([row.net,row.vat,row.cost,row.margin],[100,20,40,60]);
    if(dimension==="category")assert.equal(row.name,"Kategori");
  }
});

test("İK izin onayı ve çalışma gününün çakışması, bordro taslak tekilliği",async t=>{
  const {admin,write,user}=await setup(t);
  const {addPersonnel,recordAttendance,requestAbsence,decideAbsence,preparePayroll}=await import("../src/lib/workforce.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const now=istanbulToday();
  const employee=await write(sr=>addPersonnel(sr,{code:"001",name:"Test personel",department:"Operasyon",start_date:addDays(now,-20)}));
  const reviewer=await user("a","hr","hr@a.test");
  await write(sr=>recordAttendance(sr,admin,{personnel_id:employee.id,date:now,minutes:480}));
  const conflict=await write(sr=>requestAbsence(sr,admin,{personnel_id:employee.id,from:now,to:now,kind:"annual"}));
  await assert.rejects(write(sr=>decideAbsence(sr,admin,{id:conflict.id,approve:true})),/başka/);
  await assert.rejects(write(sr=>decideAbsence(sr,reviewer,{id:conflict.id,approve:true}),reviewer),/puantaj/);
  const yesterday=addDays(now,-1);
  const leave=await write(sr=>requestAbsence(sr,admin,{personnel_id:employee.id,from:yesterday,to:yesterday,kind:"annual"}));
  await write(sr=>decideAbsence(sr,reviewer,{id:leave.id,approve:true}),reviewer);
  await assert.rejects(write(sr=>recordAttendance(sr,admin,{personnel_id:employee.id,date:yesterday,minutes:480})),/izin/);
  const input={personnel_id:employee.id,month:now.slice(0,7),gross:1000,deductions:150};
  const draft=await write(sr=>preparePayroll(sr,admin,input));
  assert.deepEqual([draft.net,draft.minutes,draft.status],[850,480,"draft"]);
  await assert.rejects(write(sr=>preparePayroll(sr,admin,input)),/etkin/);
});

test("Pazaryeri referansı stok rezervasyonunu tekrarlamaz",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {importMarketplaceOrder}=await import("../src/lib/marketplace.server.js");
  const input={channel:"test",external_ref:"PAZ-01",party_id:party.id,lines:[{product_code:product.code,qty:2,unit_price:50}]};
  const first=await write(sr=>importMarketplaceOrder(sr,admin,input));
  const replay=await write(sr=>importMarketplaceOrder(sr,admin,input));
  assert.equal(first.doc_no,replay.doc_no);
  assert.equal(replay.replay,true);
  await assert.rejects(write(sr=>importMarketplaceOrder(sr,admin,{...input,lines:[{...input.lines[0],qty:3}]})),/farklı içerik/);
  assert.equal((await read(sr=>sr.entities.SalesOrder.list())).length,1);
});

test("Toplama doğrulaması olmadan paket veya fatura yok, sevk stoktan bir kez düşer",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {beginPicking,completePicking,confirmPick}=await import("../src/lib/picking.server.js");
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:2,unit_price:50,discount_rate:0}]}));
  const pick=await write(sr=>beginPicking(sr,admin,order.id));
  await assert.rejects(write(sr=>invoiceOrderImpl(sr,order.id)),/toplama emri/);
  await assert.rejects(write(sr=>completePicking(sr,{id:pick.id,action:"pack"})),/doğrulayın/);
  const scan={id:pick.id,line_index:0,product_code:product.code,lot_no:"L",qty:2};
  await assert.rejects(write(sr=>confirmPick(sr,{...scan,lot_no:"yanlış"})),/eşleşmeli/);
  await write(sr=>confirmPick(sr,scan));
  await write(sr=>completePicking(sr,{id:pick.id,action:"pack"}));
  const delivery=await write(sr=>completePicking(sr,{id:pick.id,action:"dispatch"}));
  assert.equal(delivery.status,"dispatched");
  await write(sr=>invoiceOrderImpl(sr,order.id));
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({movement_type:"sale_issue"}))).length,1);
});

test("Alt reçete brüt ihtiyacı çoğaltılır ve ürün döngüsü reddedilir",async t=>{
  const {product,write,read}=await setup(t);
  const {createBom,previewBomNeeds}=await import("../src/lib/operations.server.js");
  const main=(await read(sr=>sr.entities.Warehouse.filter({kind:"main"})))[0];
  const sub=await write(sr=>sr.entities.Product.create({code:"SUB",name:"Yarı mamul",is_active:true}));
  const finished=await write(sr=>sr.entities.Product.create({code:"FIN",name:"Mamul",is_active:true}));
  const child=await write(sr=>createBom(sr,{product_id:sub.id,revision:"1",output_qty:1,lines:[{product_id:product.id,qty:3}]}));
  const root=await write(sr=>createBom(sr,{product_id:finished.id,revision:"1",output_qty:1,lines:[{product_id:sub.id,qty:2,component_bom_id:child.id}]}));
  const rows=await read(sr=>previewBomNeeds(sr,{bom_id:root.id,warehouse_id:main.id,qty:4}));
  assert.deepEqual(rows.map(r=>[r.level,r.required]),[[1,8],[2,24]]);
  await assert.rejects(write(sr=>createBom(sr,{product_id:product.id,revision:"1",output_qty:1,lines:[{product_id:finished.id,qty:1,component_bom_id:root.id}]})),/döngü/);
});

test("Kısmi mal kabulü, fazla teslimin reddi ve 329 bakiyesinin kapanması",async t=>{
  const {product,write,read}=await setup(t);
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl}=await import("../src/lib/purchase.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const supplier=await write(sr=>sr.entities.Party.create({code:"TED",legal_name:"Tedarikçi",party_type:"supplier",is_active:true}));
  const po=await write(sr=>createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:3,unit_cost:10}]}));
  await write(sr=>approvePurchaseOrderImpl(sr,po.id));
  assert.equal((await write(sr=>receivePurchaseOrderImpl(sr,po.id,[{line_index:0,qty:1}]))).status,"partially_received");
  await assert.rejects(write(sr=>invoicePurchaseOrderImpl(sr,po.id)),/mal kabul/);
  await assert.rejects(write(sr=>receivePurchaseOrderImpl(sr,po.id,[{line_index:0,qty:3}])),/kalanını/);
  assert.equal((await write(sr=>receivePurchaseOrderImpl(sr,po.id))).status,"received");
  await write(sr=>invoicePurchaseOrderImpl(sr,po.id));
  const ledger=await read(sr=>mizanImpl(sr,"2026-01-01","2099-12-31"));
  assert.equal(ledger.rows.find(row=>row.code==="329").balance,0);
});

test("Kapasite vardiya ve termin sınırını, operatör ve iş merkezi çakışmalarını engeller",async t=>{
  const {admin,write,read}=await setup(t);
  const {addCenter,setCapacityDay,scheduleWork,capacityBoard}=await import("../src/lib/capacity.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const date=istanbulToday();
  const center=await write(sr=>addCenter(sr,{code:"A",name:"Merkez A"}));
  const other=await write(sr=>addCenter(sr,{code:"B",name:"Merkez B"}));
  const [one,two,three]=await write(sr=>sr.entities.WorkOrder.bulkCreate([
    {doc_no:"WO1",status:"released",due_date:date,operator_id:"o1"},
    {doc_no:"WO2",status:"released",due_date:date,operator_id:"o1"},
    {doc_no:"WO3",status:"released",due_date:date,operator_id:"o2"},
  ]));
  for(const c of [center,other]) await write(sr=>setCapacityDay(sr,{date,center_id:c.id,start_minute:480,end_minute:960}));
  const slot={date,center_id:center.id,order_id:one.id,start_minute:500,duration:60};
  await write(sr=>scheduleWork(sr,admin,slot));
  await assert.rejects(write(sr=>scheduleWork(sr,admin,{...slot,order_id:two.id,center_id:other.id})),/operatör/);
  await assert.rejects(write(sr=>scheduleWork(sr,admin,{...slot,order_id:three.id})),/merkezi/);
  await assert.rejects(write(sr=>scheduleWork(sr,admin,{...slot,start_minute:950})),/vardiyaya/);
  await assert.rejects(write(sr=>scheduleWork(sr,admin,{...slot,date:addDays(date,1)})),/termin/);
  await assert.rejects(write(sr=>setCapacityDay(sr,{date,center_id:center.id,start_minute:520,end_minute:960})),/dışarıda/);
  assert.equal((await read(sr=>capacityBoard(sr,date))).rows.find(r=>r.center_id===center.id).booked,60);
});

test("Yönetici yalnız kendi şirketinde başka hesabın rollerini değiştirebilir; oturumlar düşer",async t=>{
  const {admin,user,write,read}=await setup(t);
  const {adminAccounts,setAccountAccess}=await import("../src/lib/accounts-admin.server.js");
  const account=await user("a","warehouse","depo@a.test");
  const external=await user("b","sales","satis@b.test");
  const input={id:account.id,locked:true,roles:["sales"]};
  await write((_,db)=>db.prepare("INSERT INTO sessions VALUES(?,?,?)").run("fixture",account.id,9999999999));
  await assert.rejects(write((_,db)=>setAccountAccess(db,admin,{...input,id:external.id})),/şirk/iu);
  await assert.rejects(write((_,db)=>setAccountAccess(db,admin,{...input,id:admin.id})),/Kendi/);
  await write((_,db)=>setAccountAccess(db,admin,input));
  const target=(await read((_,db)=>adminAccounts(db,admin))).find(row=>row.id===account.id);
  assert.deepEqual([target.locked,target.roles],[true,["sales"]]);
  assert.equal(await read((_,db)=>db.prepare("SELECT count(*) AS n FROM sessions WHERE user_id=?").get(account.id).n),0);
});

test("Net reçete önizlemesi ara mamul stoğunu kullanır ve yalnız kalan miktarı alt seviyeye açar",async t=>{
  const {product,admin,write,read}=await setup(t);
  const {createBom,previewBomNeeds}=await import("../src/lib/operations.server.js");
  const main=(await read(sr=>sr.entities.Warehouse.filter({kind:"main"})))[0];
  const sub=await write(sr=>sr.entities.Product.create({code:"SUBNET",name:"Yarı mamul",is_active:true,purchase_price:10}));
  const finished=await write(sr=>sr.entities.Product.create({code:"FINNET",name:"Mamul",is_active:true}));
  const child=await write(sr=>createBom(sr,{product_id:sub.id,revision:"1",output_qty:1,lines:[{product_id:product.id,qty:3}]}));
  const root=await write(sr=>createBom(sr,{product_id:finished.id,revision:"1",output_qty:1,lines:[{product_id:sub.id,qty:2,component_bom_id:child.id}]}));
  await write(sr=>postStockImpl(sr,admin,{product_id:sub.id,warehouse_id:main.id,qty:3,lot_no:"NET",movement_type:"goods_receipt"}));
  const rows=await read(sr=>previewBomNeeds(sr,{bom_id:root.id,warehouse_id:main.id,qty:4,mode:"net"}));
  assert.deepEqual(rows.map(r=>[r.level,r.required,r.allocated,r.short]),[[1,8,3,5],[2,15,15,0]]);
});

test("İç ciro kaydı tedarikçi borcunu kapatır, kasa yaratmaz ve tekrar edilemez",async t=>{
  const {party,admin,write,read}=await setup(t);
  const {createChequeImpl,chequeActionImpl}=await import("../src/lib/cash.server.js");
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const supplier=await write(sr=>sr.entities.Party.create({code:"TEDCIRO",legal_name:"Tedarikçi",party_type:"supplier",is_active:true}));
  const inv=await write(sr=>sr.entities.PurchaseInvoice.create({doc_no:"PF001",invoice_date:today,party_id:supplier.id,party_name:supplier.legal_name,status:"posted",total_gross:90,paid_amount:0}));
  const cheque=await write(sr=>createChequeImpl(sr,{direction:"received",kind:"cheque",party_id:party.id,amount:90,due_date:today}));
  const data={id:cheque.id,action:"endorse",invoice_id:inv.id,endorsement_ref:"İÇ-01"};
  assert.equal((await write(sr=>chequeActionImpl(sr,data))).status,"endorsed");
  assert.equal((await read(sr=>sr.entities.PurchaseInvoice.get(inv.id))).paid_amount,90);
  assert.equal((await read(sr=>sr.entities.CashMovement.list())).length,0);
  await assert.rejects(write(sr=>chequeActionImpl(sr,data)),/portföyde/);
  const st=await read(sr=>statementImpl(sr,{party_id:supplier.id,from:"2026-01-01",to:"2099-12-31",actor:admin}));
  assert.equal(st.closing,0);
  const note=await write(sr=>createChequeImpl(sr,{direction:"given",kind:"note",party_id:supplier.id,amount:10,due_date:today}));
  assert.equal(note.account_code,"321");
});

test("Proje gideri bir kez finans defterine işlenir ve proje özetinde görünür",async t=>{
  const {party,bank,write,read}=await setup(t);
  const {projectsWithExpenses}=await import("../src/lib/commercial.server.js");
  const {createExpenseImpl}=await import("../src/lib/cash.server.js");
  const project=await write(sr=>createProject(sr,{name:"Masraf projesi",code:"MAS",party_id:party.id,contract_amount:100}));
  await write(sr=>createExpenseImpl(sr,{cash_account_id:bank.id,project_id:project.id,category:"office",amount:12.5,description:"Örnek proje gideri"}));
  assert.equal((await read(sr=>projectsWithExpenses(sr)))[0].expense_total,12.5);
  assert.equal((await read(sr=>sr.entities.JournalEntry.filter({source:"expense"}))).length,1);
});

test("Kısmi sevkiyatlar bir kez stoktan düşer, kalan rezervasyon korunur ve iptal hepsini ters çevirir",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {createOrderImpl,invoiceOrderImpl,cancelInvoiceImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const input=qty=>({party_id:party.id,lines:[{product_id:product.id,qty,unit_price:50,discount_rate:0}]});
  const order=await write(sr=>createOrderImpl(sr,admin,input(12)));
  const first=await write(sr=>deliverOrderImpl(sr,order.id,[{line_index:0,qty:5}]));
  assert.equal((await read(sr=>sr.entities.SalesOrder.get(order.id))).status,"partially_delivered");
  await assert.rejects(write(sr=>invoiceOrderImpl(sr,order.id)),/faturalanabilir/);
  await assert.rejects(write(sr=>deliverOrderImpl(sr,order.id,[{line_index:0,qty:8}])),/kalanını/);
  await assert.rejects(write(sr=>createOrderImpl(sr,admin,input(9))),/Yetersiz stok/);
  await write(sr=>createOrderImpl(sr,admin,input(8)));
  const second=await write(sr=>deliverOrderImpl(sr,order.id));
  const invoice=await write(sr=>invoiceOrderImpl(sr,order.id));
  assert.deepEqual(new Set(invoice.delivery_note_ids),new Set([first.id,second.id]));
  assert.equal(invoice.lines[0].line_cost_total,240);
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({movement_type:"sale_issue"}))).length,2);
  await write(sr=>cancelInvoiceImpl(sr,invoice.id,"Kabul iptal"));
  assert.equal((await read(sr=>sr.entities.DeliveryNote.filter({status:"cancelled"}))).length,2);
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({movement_type:"customer_return_in"}))).reduce((n,r)=>n+r.qty,0),12);
});

test("Aynı ürünlü eski faturada iade satır bazında doğru tutarı kullanır",async t=>{
  const {party,product,write,read}=await setup(t);
  const {createReturnImpl}=await import("../src/lib/sales-docs.server.js");
  const item={product_id:product.id,product_name:product.name,qty:1,vat_rate:20,discount_rate:0,unit_cost:20};
  const inv=await write(sr=>sr.entities.SalesInvoice.create({doc_no:"LEGACY",status:"posted",party_id:party.id,party_name:party.legal_name,
    total_gross:180,paid_amount:0,lines:[{...item,unit_price:50,line_net:50,line_vat:10},{...item,unit_price:100,line_net:100,line_vat:20}]}));
  const req=(index)=>({invoice_id:inv.id,lines:[{product_id:product.id,invoice_line_index:index,qty:1}]});
  await assert.rejects(write(sr=>createReturnImpl(sr,req(undefined))),/satır kimliği/);
  assert.equal((await write(sr=>createReturnImpl(sr,req(1)))).total_gross,120);
  await assert.rejects(write(sr=>createReturnImpl(sr,req(1))),/miktarı/);
  assert.equal((await write(sr=>createReturnImpl(sr,req(0)))).total_gross,60);
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(inv.id))).returned_amount,180);
});

test("Sevk başına fatura, tam tahsilattan iade ve eski satır mutabakatı",async t=>{
  const {party,product,bank,admin,write,read}=await setup(t);
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl,createReturnImpl,matchLegacyReturnLine}=await import("../src/lib/sales-docs.server.js");
  const {invoiceDelivery}=await import("../src/lib/dispatch-invoice.server.js");
  const {createCollectionImpl}=await import("../src/lib/finance.server.js");
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:4,unit_price:50}]}));
  const first=await write(sr=>deliverOrderImpl(sr,order.id,[{line_index:0,qty:1}]));
  const a=await write(sr=>invoiceDelivery(sr,first.id));
  await assert.rejects(write(sr=>invoiceDelivery(sr,first.id)),/faturalanabilir/);
  await assert.rejects(write(sr=>invoiceOrderImpl(sr,order.id)));
  const second=await write(sr=>deliverOrderImpl(sr,order.id));
  const b=await write(sr=>invoiceDelivery(sr,second.id));
  const invoice=await read(sr=>sr.entities.SalesInvoice.get(b.id));
  assert.equal(invoice.total_gross,180);
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(a.id))).total_gross,60);
  assert.equal((await read(sr=>sr.entities.SalesOrder.get(order.id))).status,"invoiced");
  await write(sr=>createCollectionImpl(sr,{party_id:party.id,method:"cash",amount:180,allocations:[{invoice_id:b.id,amount:180}]}));
  const ret=await write(sr=>createReturnImpl(sr,{invoice_id:b.id,refund_account_id:bank.id,refund_reference:"BANK-01",lines:[{product_id:product.id,qty:1}]}));
  assert.equal(ret.refunded_amount,60);
  await assert.rejects(write(sr=>createReturnImpl(sr,{invoice_id:b.id,refund_account_id:bank.id,refund_reference:"BANK-01",lines:[{product_id:product.id,qty:1}]})));
  const before=await read(sr=>sr.entities.JournalEntry.list());
  await write(sr=>sr.entities.SalesReturn.update(ret.id,{lines:ret.lines.map(({invoice_line_index,...line})=>line)}));
  const matched=await write(sr=>matchLegacyReturnLine(sr,{id:ret.id,return_line_index:0,invoice_line_index:0,reference:"CHECK-01"}));
  assert.equal(matched.lines[0].invoice_line_index,0);
  assert.equal((await read(sr=>sr.entities.JournalEntry.list())).length,before.length);
  const statement=await read(sr=>statementImpl(sr,{party_id:party.id,from:"2000-01-01",to:"2099-01-01"}));
  assert.equal(statement.closing,60);
  assert.equal(statement.aging.total,60);
  const {reverseSalesReturn}=await import("../src/lib/sales-return-correction.server.js");
  const reverse={id:ret.id,reference:"DUZ-PAID",reason:"Geri ödemeli iade düzeltmesi"};
  await assert.rejects(write(sr=>reverseSalesReturn(sr,reverse)),/Geri alınmış/);
  await write(sr=>reverseSalesReturn(sr,{...reverse,recovery_account_id:bank.id,recovery_reference:"BANK-REC"}));
  const corrected=await read(sr=>sr.entities.SalesInvoice.get(b.id));
  assert.equal(corrected.refunded_amount,0);
  assert.equal(corrected.returned_amount,0);
  const [recovery]=await read(sr=>sr.entities.CashMovement.filter({source:"sales_return_recovery"}));
  assert.equal(recovery.amount,60);
  assert.equal(recovery.direction,"in");
  assert.equal((await read(sr=>statementImpl(sr,{party_id:party.id,from:"2000-01-01",to:"2099-01-01"}))).closing,60);

});

test("Alış iadesi stok ve borcu azaltır, çek cirosu ters kaydı borcu açar",async t=>{
  const {party,product,write,read}=await setup(t);
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl}=await import("../src/lib/purchase.server.js");
  const {returnPurchaseInvoiceImpl}=await import("../src/lib/purchase-return.server.js");
  const {createChequeImpl,chequeActionImpl}=await import("../src/lib/cash.server.js");
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const supplier=await write(sr=>sr.entities.Party.create({code:"TED",legal_name:"Tedarikçi",party_type:"supplier",is_active:true}));
  const order=await write(async sr=>{
    const row=await createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:5,unit_cost:20}]});
    await approvePurchaseOrderImpl(sr,row.id);
    await receivePurchaseOrderImpl(sr,row.id);
    await invoicePurchaseOrderImpl(sr,row.id);
    return row;
  });
  const [invoice]=await read(sr=>sr.entities.PurchaseInvoice.filter({order_id:order.id}));
  const input={id:invoice.id,line_index:0,qty:2,reference:"TED-RET-01"};
  await write(sr=>returnPurchaseInvoiceImpl(sr,input));
  await assert.rejects(write(sr=>returnPurchaseInvoiceImpl(sr,input)),/zaten/);
  const [stock]=await read(sr=>sr.entities.StockMovement.filter({doc_type:"purchase_return"}));
  assert.equal(stock.qty,-2);
  assert.equal(stock.total_cost,-40);
  const cheque=await write(sr=>createChequeImpl(sr,{party_id:party.id,direction:"received",kind:"cheque",amount:50,due_date:today}));
  await write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"endorse",invoice_id:invoice.id,endorsement_ref:"CIRO-01"}));
  await write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"reverse_endorsement",reversal_ref:"CIRO-02"}));
  await assert.rejects(write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"reverse_endorsement",reversal_ref:"CIRO-02"})));
  const current=await read(sr=>sr.entities.PurchaseInvoice.get(invoice.id));
  assert.equal(current.paid_amount,0);
  assert.equal(current.returned_amount,48);
  const statement=await read(sr=>statementImpl(sr,{party_id:supplier.id,from:"2000-01-01",to:"2099-01-01"}));
  assert.equal(statement.closing,-72);
  const secondSupplier=await write(sr=>sr.entities.Party.create({code:"TED2",legal_name:"İkinci tedarikçi",party_type:"supplier",is_active:true}));
  const nextInvoice=await write(sr=>sr.entities.PurchaseInvoice.create({doc_no:"PF-CIRO2",invoice_date:today,
    party_id:secondSupplier.id,party_name:secondSupplier.legal_name,status:"posted",total_gross:50,paid_amount:0}));
  // Reopen a record from the previous release without the newer embedded history.
  await write(sr=>sr.entities.Cheque.update(cheque.id,{endorsements:undefined}));
  await assert.rejects(write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"endorse",invoice_id:nextInvoice.id,endorsement_ref:"CIRO-01"})),/zaten/);
  await write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"endorse",invoice_id:nextInvoice.id,endorsement_ref:"CIRO-03"}));
  const oldStatement=await read(sr=>statementImpl(sr,{party_id:supplier.id,from:"2000-01-01",to:"2099-01-01"}));
  assert.equal(oldStatement.closing,-72);
  assert.equal(oldStatement.lines.filter(row=>row.kind.startsWith("Çek cirosu")).length,2);
  const newStatement=()=>read(sr=>statementImpl(sr,{party_id:secondSupplier.id,from:"2000-01-01",to:"2099-01-01"}));
  assert.equal((await newStatement()).closing,0);
  await write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"reverse_endorsement",reversal_ref:"CIRO-04"}));
  assert.equal((await newStatement()).closing,-50);
  assert.equal((await read(sr=>sr.entities.Cheque.get(cheque.id))).endorsements.length,2);

});

test("Döviz hareketinde bağımsız bakiye, referans ve kur hassasiyeti",async t=>{
  const {bank,write,read}=await setup(t);
  const {postForeignCashImpl}=await import("../src/lib/foreign-cash.server.js");
  const input={account_id:bank.id,direction:"in",currency:"USD",foreign_amount:100.01,exchange_rate:33.123456,
    description:"Test döviz hareketi",reference:"FX-1",movement_date:today,counter_code:"120"};
  await write(sr=>postForeignCashImpl(sr,input));
  await assert.rejects(write(sr=>postForeignCashImpl(sr,input)),/zaten/);
  await assert.rejects(write(sr=>postForeignCashImpl(sr,{...input,currency:"EUR",direction:"out",reference:"FX-2"})),/yetersiz/);
  const [movement]=await read(sr=>sr.entities.ForeignMovement.list());
  assert.equal(movement.amount,3312.68);
  assert.equal(movement.exchange_rate,33.123456);
});

test("Ödenmiş alış iadesi tedarikçi geri ödemesiyle kapanır",async t=>{
  const {product,bank,write,read}=await setup(t);
  const purchase=await import("../src/lib/purchase.server.js");
  const {returnPurchaseInvoiceImpl,settlePurchaseReturnImpl}=await import("../src/lib/purchase-return.server.js");
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const supplier=await write(sr=>sr.entities.Party.create({code:"IADETED",legal_name:"İade tedarikçisi",party_type:"supplier",is_active:true}));
  const invoice=await write(async sr=>{
    const order=await purchase.createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:3,unit_cost:20}]});
    await purchase.approvePurchaseOrderImpl(sr,order.id);
    await purchase.receivePurchaseOrderImpl(sr,order.id);
    await purchase.invoicePurchaseOrderImpl(sr,order.id);
    const [invoice]=await sr.entities.PurchaseInvoice.filter({order_id:order.id});
    await purchase.payPurchaseInvoiceImpl(sr,{id:invoice.id,amount:60,cash_account_id:bank.id});
    return invoice;
  });
  const input={id:invoice.id,line_index:0,qty:2,reference:"AI-ODEME"};
  await assert.rejects(write(sr=>returnPurchaseInvoiceImpl(sr,{...input,refund_account_id:bank.id})),/birlikte/);
  await write(sr=>returnPurchaseInvoiceImpl(sr,input));
  const [pending]=await read(sr=>sr.entities.PurchaseReturn.list());
  assert.equal(pending.refund_due_amount,36);
  assert.equal(pending.refunded_amount,0);
  assert.equal((await read(sr=>statementImpl(sr,{party_id:supplier.id,from:"2000-01-01",to:"2099-01-01"}))).closing,36);
  const settlement={id:pending.id,refund_account_id:bank.id,refund_reference:"BANK-ODEME"};
  await write(sr=>settlePurchaseReturnImpl(sr,{...settlement,amount:10}));
  await assert.rejects(write(sr=>settlePurchaseReturnImpl(sr,settlement)));
  await assert.rejects(write(sr=>settlePurchaseReturnImpl(sr,{...settlement,refund_reference:"BANK-ODEME-2",amount:27})),/aşıyor/);
  await write(sr=>settlePurchaseReturnImpl(sr,{...settlement,refund_reference:"BANK-ODEME-2"}));
  await assert.rejects(write(sr=>settlePurchaseReturnImpl(sr,settlement)),/bekleyen/);
  const refunds=await read(sr=>sr.entities.CashMovement.filter({source:"purchase_return_refund"}));
  assert.deepEqual(refunds.map(row=>row.amount).sort((a,b)=>a-b),[10,26]);
  assert(refunds.every(row=>row.direction==="in"));
  const stat=await read(sr=>statementImpl(sr,{party_id:supplier.id,from:"2000-01-01",to:"2099-01-01"}));
  assert.equal(stat.closing,0);
  await assert.rejects(write(sr=>returnPurchaseInvoiceImpl(sr,{...input,qty:1,reference:"AI-2",
    refund_account_id:bank.id,refund_reference:"BANK-ODEME"})));
  assert.equal((await read(sr=>sr.entities.PurchaseInvoice.get(invoice.id))).refunded_amount,36);
});

test("Alış iadesinde fatura matrahı ve lot maliyeti ayrı muhasebeleşir",async t=>{
  const {product,write,read}=await setup(t);
  const purchase=await import("../src/lib/purchase.server.js");
  const {returnPurchaseInvoiceImpl}=await import("../src/lib/purchase-return.server.js");
  const supplier=await write(sr=>sr.entities.Party.create({code:"FARK",legal_name:"Fark tedarikçisi",party_type:"supplier",is_active:true}));
  const invoice=await write(async sr=>{
    const order=await purchase.createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:3,unit_cost:20.123}]});
    await purchase.approvePurchaseOrderImpl(sr,order.id);
    await purchase.receivePurchaseOrderImpl(sr,order.id);
    await purchase.invoicePurchaseOrderImpl(sr,order.id);
    return (await sr.entities.PurchaseInvoice.filter({order_id:order.id}))[0];
  });
  const input={id:invoice.id,line_index:0,qty:3,reference:"FARK-01"};
  await write(sr=>returnPurchaseInvoiceImpl(sr,input));
  const [returned]=await read(sr=>sr.entities.PurchaseReturn.list());
  assert.equal(returned.stock_cost,60.37);
  assert.equal(returned.cost_variance,0.01);
  const [entry]=await read(sr=>sr.entities.JournalEntry.filter({source:"purchase_return"}));
  assert.equal(entry.lines.find(line=>line.account_code==="153").credit,60.36);
  assert.equal(entry.total_debit,entry.total_credit);
});

test("Eski satış iadesi ters kaydı kaynak fişi ve lotu korur, cari ile satış analizini düzeltir",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl}=await import("../src/lib/sales-docs.server.js");
  const {reverseSalesReturn}=await import("../src/lib/sales-return-correction.server.js");
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const {salesAnalysis}=await import("../src/lib/bi.server.js");
  const window={from:"2000-01-01",to:"2099-01-01"};
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:3,unit_price:50}]}));
  const invoice=await write(sr=>invoiceOrderImpl(sr,order.id));
  const ret=await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1}]}));
  const input={id:ret.id,reference:"DUZ-01",reason:"Yanlış belgeyle ilişkilendirme"};
  const asLegacy=ret.lines.map(({invoice_line_index,...line})=>line);
  await write(sr=>sr.entities.SalesReturn.update(ret.id,{lines:asLegacy}));
  const [receipt]=await read(sr=>sr.entities.StockMovement.filter({doc_type:"sales_return",doc_no:ret.doc_no}));
  const correction=await write(sr=>reverseSalesReturn(sr,input));
  assert.equal(correction.doc_no,ret.doc_no);
  await assert.rejects(write(sr=>reverseSalesReturn(sr,input)),/terslenmemiş/);
  const [out]=await read(sr=>sr.entities.StockMovement.filter({doc_type:"sales_return_reversal",doc_no:ret.doc_no}));
  assert.equal(out.lot_no,receipt.lot_no);
  assert.equal(out.qty,-1);
  assert.equal(out.total_cost,-receipt.total_cost);
  const statement=await read(sr=>statementImpl(sr,{party_id:party.id,...window}));
  assert.equal(statement.closing,180);
  assert.equal(statement.lines.filter(row=>row.kind.startsWith("Satış iadesi")).length,2);
  assert.equal((await read(sr=>salesAnalysis(sr,{...window,dimension:"product"})))[0].net,150);
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(invoice.id))).returned_amount,0);
  const replacement=await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1}]}));
  const [lot]=await read(sr=>sr.entities.StockMovement.filter({doc_type:"sales_return",doc_no:replacement.doc_no}));
  await write(sr=>postStockImpl(sr,admin,{warehouse_id:lot.warehouse_id,product_id:product.id,qty:1,
    lot_no:lot.lot_no,movement_type:"count_loss"}));
  await assert.rejects(write(sr=>reverseSalesReturn(sr,{...input,id:replacement.id})),/kullanılmış/);
  assert.equal((await read(sr=>sr.entities.SalesReturn.get(replacement.id))).status,"posted");
});

test("Dövizli satış ve alış faturası kur teyidi, banka kapaması ve döviz ekstresi",async t=>{
  const {party,product,bank,admin,write,read}=await setup(t);
  const sales=await import("../src/lib/sales.server.js");
  const purchase=await import("../src/lib/purchase.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {settleForeignInvoice}=await import("../src/lib/foreign-settlement.server.js");
  const {reconcileStatementLine,matchBankAccountByReference}=await import("../src/lib/reports.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {invoiceDelivery}=await import("../src/lib/dispatch-invoice.server.js");
  const day=istanbulToday();
  const orderRate={currency:"USD",exchange_rate:29,exchange_rate_date:day,exchange_rate_reference:"Test sipariş kuru"};
  const billRate={exchange_rate:30,exchange_rate_date:day,exchange_rate_reference:"Test teslim kuru"};
  const sale=await write(sr=>sales.createOrderImpl(sr,admin,{...orderRate,party_id:party.id,lines:[{product_id:product.id,qty:3,unit_price:10}]}));
  assert.equal(sale.total_gross,1044);
  await assert.rejects(write(sr=>sales.invoiceOrderImpl(sr,sale.id)),/kur tarihi/);
  const first=await write(sr=>deliverOrderImpl(sr,sale.id,[{line_index:0,qty:2}]));
  const saleRef=await write(sr=>invoiceDelivery(sr,first.id,billRate));
  const invoice=await read(sr=>sr.entities.SalesInvoice.get(saleRef.id));
  assert.equal(invoice.foreign_gross,24);
  assert.equal(invoice.total_gross,720);
  const settlement={id:invoice.id,kind:"sale",account_id:bank.id,foreign_amount:24,exchange_rate:30,reference:"USD-1"};
  await assert.rejects(write(sr=>settleForeignInvoice(sr,{...settlement,exchange_rate:31})),/kur farkı/i);
  await write(sr=>settleForeignInvoice(sr,settlement));
  const [foreign]=await read(sr=>sr.entities.ForeignMovement.filter({reference:"USD-1"}));
  for(const currency of ["EUR","USD"]) {
    const external_key=currency==="USD"?"USD-1":"EUR-E";
    await write(sr=>importBankStatement(sr,bank.id,`referans;tarih;yön;tutar;açıklama;döviz\n${external_key};${day};in;24;Test;${currency}`));
    const [line]=await read(sr=>sr.entities.BankStatementLine.filter({external_key}));
    const match=()=>write(sr=>reconcileStatementLine(sr,{id:line.id,movement_id:foreign.cash_movement_id}));
    if(currency==="EUR") await assert.rejects(match(),/para birimi/);
    else {
      assert.deepEqual(await write(sr=>matchBankAccountByReference(sr,bank.id)),{matched:1,review:1});
      assert.equal((await read(sr=>sr.entities.BankStatementLine.get(line.id))).movement_id,foreign.cash_movement_id);
    }
  }
  const supplier=await write(sr=>sr.entities.Party.create({code:"UST",legal_name:"Döviz tedarikçisi",party_type:"supplier",is_active:true}));
  const buy=await write(sr=>purchase.createPurchaseOrderImpl(sr,{...orderRate,party_id:supplier.id,lines:[{product_id:product.id,qty:2,unit_cost:5}]}));
  await write(sr=>purchase.approvePurchaseOrderImpl(sr,buy.id));
  await write(sr=>purchase.receivePurchaseOrderImpl(sr,buy.id));
  await write(sr=>purchase.invoicePurchaseOrderImpl(sr,buy.id,billRate));
  const [billed]=await read(sr=>sr.entities.PurchaseInvoice.filter({order_id:buy.id}));
  assert.equal(billed.foreign_gross,12);
  assert.equal(billed.total_gross,360);
  await write(sr=>settleForeignInvoice(sr,{id:billed.id,kind:"purchase",account_id:bank.id,foreign_amount:12,exchange_rate:30,reference:"USD-2"}));
  assert.equal((await read(sr=>sr.entities.PurchaseInvoice.get(billed.id))).paid_amount,360);
  const second=await write(sr=>deliverOrderImpl(sr,sale.id));
  const secondRef=await write(sr=>invoiceDelivery(sr,second.id,billRate));
  const gain={...settlement,id:secondRef.id,reference:"USD-3",foreign_amount:12,exchange_rate:31,
    difference_reference:"FARK-USD",difference_net:10,difference_vat:2};
  await assert.rejects(write(sr=>settleForeignInvoice(sr,{...gain,difference_vat:1})),/uyuşmuyor/);
  await write(sr=>settleForeignInvoice(sr,gain));
  const [gainMovement]=await read(sr=>sr.entities.ForeignMovement.filter({reference:"USD-3"}));
  const [gainJournal]=await read(sr=>sr.entities.JournalEntry.filter({source_id:gainMovement.id}));
  assert.equal(gainJournal.lines.find(line=>line.account_code==="646").credit,10);
  assert.equal(gainJournal.lines.find(line=>line.account_code==="391").credit,2);
  assert.equal(gainJournal.lines.find(line=>line.account_code==="120").credit,360);
  const {statementImpl}=await import("../src/lib/statement.server.js");
  assert.equal((await read(sr=>statementImpl(sr,{party_id:party.id,from:day,to:day}))).closing,0);

  const open=await write(sr=>sales.createOrderImpl(sr,admin,{...orderRate,party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:10}]}));
  const toValue=await write(sr=>sales.invoiceOrderImpl(sr,open.id,billRate));
  const {postForeignValuation}=await import("../src/lib/foreign-valuation.server.js");
  const value={id:toValue.id,kind:"sale",exchange_rate:32,reference:"Test değerleme kuru"};
  const valuation=await write(sr=>postForeignValuation(sr,value));
  await assert.rejects(write(sr=>postForeignValuation(sr,value)),/değerlemesi kaydedildi/);
  await assert.rejects(write(sr=>settleForeignInvoice(sr,{...settlement,id:toValue.id,reference:"USD-4",foreign_amount:12})),/değerlemesi kaydedildi/);
  const [valuationEntry]=await read(sr=>sr.entities.JournalEntry.filter({doc_no:valuation.doc_no}));
  const [reverseEntry]=await read(sr=>sr.entities.JournalEntry.filter({doc_no:valuation.reversal_doc_no}));
  assert.deepEqual(valuationEntry.lines.map(line=>line.account_code),["120","646"]);
  assert.equal(valuationEntry.total_debit,24);
  assert.equal(valuationEntry.lines[0].debit,reverseEntry.lines[0].credit);
  assert(reverseEntry.entry_date>day);

});

test("Toplu döviz değerlemesi alıcı, satıcı ve bankayı tek fişte dengeler",async t=>{
  const {bank,party,admin,write,read,user}=await setup(t);
  const {postForeignCashImpl}=await import("../src/lib/foreign-cash.server.js");
  const {postForeignValuationBatch}=await import("../src/lib/foreign-valuation-batch.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const bankInput={account_id:bank.id,currency:"USD",direction:"in",foreign_amount:100,exchange_rate:30,
    reference:"BATCH-IN",movement_date:day,counter_code:"120",description:"Değerleme test ekstresi"};
  await write(async sr=>{
    for(const [entity,doc_no] of [["SalesInvoice","TD-SALE"],["PurchaseInvoice","TD-BUY"]]) {
      await sr.entities[entity].create({doc_no,invoice_date:day,party_id:party.id,currency:"USD",status:"posted",foreign_gross:12,total_gross:360});
    }
    await postForeignCashImpl(sr,bankInput);
  });
  const rates={currency:"USD",exchange_rate:32,reference:"Test değerleme kuru"};
  await write((_,db)=>db.prepare("INSERT INTO closed_periods(company_id,from_date,to_date,actor_id,created_date) VALUES (?,?,?,?,?)").run("a",addDays(day,1),addDays(day,1),admin.id,new Date().toISOString()));
  await assert.rejects(write(sr=>postForeignValuationBatch(sr,rates)),/Kapalı dönem/);
  assert.equal((await read(sr=>sr.entities.ForeignValuationBatch.list())).length,0);
  await write((_,db)=>db.prepare("DELETE FROM closed_periods WHERE company_id=?").run("a"));
  const result=await write(sr=>postForeignValuationBatch(sr,rates));
  assert.equal(result.positions,3);
  assert.equal(result.changed,3);
  const [book]=await read(sr=>sr.entities.JournalEntry.filter({doc_no:result.journal_no}));
  const [reverse]=await read(sr=>sr.entities.JournalEntry.filter({doc_no:result.reversal_journal_no}));
  assert.deepEqual(Object.fromEntries(book.lines.map(row=>[row.account_code,[row.debit,row.credit]])),
    {"102":[200,0],"120":[24,0],"320":[0,24],"646":[0,224],"656":[24,0]});
  assert.deepEqual(reverse.lines.map(line=>[line.debit,line.credit]),book.lines.map(line=>[line.credit,line.debit]));
  await assert.rejects(write(sr=>postForeignValuationBatch(sr,rates)),/çakışıyor/);
  await assert.rejects(write(sr=>postForeignCashImpl(sr,{...bankInput,reference:"AFTER-BATCH"})),/çakışıyor/);
  await write(sr=>postForeignCashImpl(sr,{...bankInput,reference:"AFTER-BATCH",currency:"EUR"}));
  const tenant=await user("b","admin","value-b@b.test");
  assert.equal((await read(sr=>sr.entities.ForeignValuationBatch.list(),tenant)).length,0);
});

test("Geçmiş tarihli döviz değerlemesi sonraki tahsilatı ve banka hareketini dışarıda bırakır",async t=>{
  const {bank,party,write,read}=await setup(t);
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const {postForeignCashImpl}=await import("../src/lib/foreign-cash.server.js");
  const {settleForeignInvoice}=await import("../src/lib/foreign-settlement.server.js");
  const {postForeignValuationBatch}=await import("../src/lib/foreign-valuation-batch.server.js");
  const day=istanbulToday();
  const cutoff=addDays(day,-1);
  const bankMovement={account_id:bank.id,currency:"USD",direction:"in",foreign_amount:10,exchange_rate:30,
    counter_code:"120",description:"Eski banka hareketi",reference:"HIST-1",movement_date:cutoff};
  const invoice=await write(async sr=>{
    await postForeignCashImpl(sr,bankMovement);
    return sr.entities.SalesInvoice.create({doc_no:"HIST-SALE",invoice_date:cutoff,party_id:party.id,party_name:party.legal_name,
      currency:"USD",status:"posted",foreign_gross:12,total_gross:360,lines:[{vat_rate:20}]});
  });
  await write(sr=>settleForeignInvoice(sr,{id:invoice.id,kind:"sale",account_id:bank.id,foreign_amount:12,exchange_rate:30,reference:"HIST-2"}));
  const input={currency:"USD",exchange_rate:32,reference:"Test kapama kuru",valuation_date:cutoff};
  await assert.rejects(write(sr=>postForeignValuationBatch(sr,{...input,valuation_date:addDays(day,1)})),/İleri tarihli/);
  const result=await write(sr=>postForeignValuationBatch(sr,input));
  const record=await read(sr=>sr.entities.ForeignValuationBatch.get(result.id));
  assert.equal(record.valuation_date,cutoff);
  assert.equal(record.reversal_date,day);
  assert.deepEqual(record.positions.map(row=>[row.kind,row.foreign_amount,row.book_amount,row.difference]),
    [["bank",10,300,20],["sale",12,360,24]]);
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(invoice.id))).paid_amount,360);
  await assert.rejects(write(sr=>postForeignCashImpl(sr,{...bankMovement,reference:"HIST-3"})),/çakışıyor/);
  await write(sr=>postForeignCashImpl(sr,{...bankMovement,movement_date:day,reference:"HIST-4"}));
});

test("Onaylı proje hakedişi hizmet faturası, KDV, cari tahsilat ve proje özetine bağlanır",async t=>{
  const {party,admin,write,read,user}=await setup(t);
  const reviewer=await user("a","finance","project-fin@a.test");
  const {invoiceProjectProgress}=await import("../src/lib/project-billing.server.js");
  const {cancelInvoiceImpl}=await import("../src/lib/sales.server.js");
  const {createCollectionImpl}=await import("../src/lib/finance.server.js");
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const {projectsWithExpenses}=await import("../src/lib/commercial.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const project=await write(sr=>createProject(sr,{name:"Kurulum",code:"HAK-1",party_id:party.id,contract_amount:1000}));
  const claim=await write(sr=>submitProgress(sr,admin,{project_id:project.id,reference:"HAK-01",date:day,amount:250,description:"Kurulum hizmeti"}));
  const input={id:claim.id,acceptance_date:day,acceptance_reference:"KABUL-01",vat_rate:20,ordinary_vat:"confirmed"};
  await assert.rejects(write(sr=>invoiceProjectProgress(sr,input)),/onaylı hakediş/);
  await write(sr=>certifyProgress(sr,reviewer,claim.id),reviewer);
  await assert.rejects(write(sr=>invoiceProjectProgress(sr,{...input,acceptance_date:addDays(day,1)})),/Kabul tarihi/);
  await assert.rejects(write(sr=>invoiceProjectProgress(sr,{...input,ordinary_vat:undefined})),/KDV usulü/);
  const initial=await write(sr=>invoiceProjectProgress(sr,input));
  await assert.rejects(write(sr=>invoiceProjectProgress(sr,input)),/onaylı hakediş/);
  await write(sr=>cancelInvoiceImpl(sr,initial.id,"Hatalı belge açıklaması"));
  const billed=await write(sr=>invoiceProjectProgress(sr,input));
  assert.notEqual(billed.doc_no,initial.doc_no);
  const invoice=await read(sr=>sr.entities.SalesInvoice.get(billed.id));
  assert.equal(invoice.project_progress_id,claim.id);
  assert.deepEqual([invoice.total_net,invoice.total_vat,invoice.total_gross],[250,50,300]);
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({doc_no:billed.doc_no}))).length,0);
  const [journal]=await read(sr=>sr.entities.JournalEntry.filter({source_id:billed.id}));
  assert.deepEqual(journal.lines.map(row=>[row.account_code,row.debit,row.credit]),[["120",300,0],["600",0,250],["391",0,50]]);
  await write(sr=>createCollectionImpl(sr,{party_id:party.id,amount:100,method:"cash",allocations:[{invoice_id:billed.id,amount:100}]}));
  await assert.rejects(write(sr=>cancelInvoiceImpl(sr,billed.id,"Tahsilatlı belge")),/Tahsilat eşleşmiş/);
  const statement=await read(sr=>statementImpl(sr,{party_id:party.id,from:"2000-01-01",to:"2099-01-01"}));
  assert.equal(statement.closing,200);
  const [overview]=await read(sr=>projectsWithExpenses(sr));
  assert.equal(overview.billed_amount,250);
  assert.equal(overview.collected_amount,100);
});

test("Kalite onayı mamul, sarf ve anormal fireyi birlikte kaydeder",async t=>{
  const {product,admin,write,read,user}=await setup(t);
  const operator=await user("a","operator","quality-op@a.test");
  const planner=await user("a","planning","quality-plan@a.test");
  const {createBom,planWork,workAction,reviewWorkQuality}=await import("../src/lib/operations.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const job=await write(async sr=>{
    const finished=await sr.entities.Product.create({code:"KALITE",name:"Mamul",is_active:true});
    const [warehouse]=await sr.entities.Warehouse.filter({kind:"main"});
    const bom=await createBom(sr,{product_id:finished.id,revision:"K1",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    return planWork(sr,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:operator.id,qty:4,due_date:istanbulToday(),quality_required:true},admin);
  });
  await write(sr=>workAction(sr,{id:job.id,action:"start"},operator));
  await assert.rejects(write(sr=>workAction(sr,{id:job.id,action:"complete",accepted_qty:3,rejected_qty:1},operator)),/gerekçe/);
  const report={id:job.id,action:"complete",accepted_qty:3,rejected_qty:1,quality_note:"Ölçüm toleransı dışında"};
  await write(sr=>workAction(sr,report,operator));
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({doc_no:job.doc_no}))).length,0);
  const decision={id:job.id,decision:"approve",loss_type:"abnormal",expense_code:"689"};
  await assert.rejects(write(sr=>reviewWorkQuality(sr,decision,operator)),/kendi kalite/);
  await write(sr=>reviewWorkQuality(sr,{id:job.id,decision:"return",reason:"Ölçümü tekrar doğrula"},planner));
  await write(sr=>workAction(sr,report,operator));
  await assert.rejects(write(sr=>reviewWorkQuality(sr,{...decision,expense_code:"153"},planner)),/gider hesabı/);
  const complete=await write(sr=>reviewWorkQuality(sr,decision,planner));
  assert.deepEqual([complete.accepted_qty,complete.rejected_qty,complete.total_material_cost,complete.finished_cost,complete.scrap_cost],[3,1,80,60,20]);
  const [entry]=await read(sr=>sr.entities.JournalEntry.filter({source:"work_order_abnormal_loss"}));
  assert.deepEqual(entry.lines.map(l=>[l.account_code,l.debit,l.credit]),[["689",20,0],["153",0,20]]);
  await assert.rejects(write(sr=>reviewWorkQuality(sr,decision,planner)),/İnceleme bekleyen/);
});

test("KDV mahsup fişi devreden tutarı sonraki ayın 360 hesabına taşır",async t=>{
  const {write,read}=await setup(t);
  const {postJournal,mizanImpl}=await import("../src/lib/accounting.server.js");
  const {vatMonth,closeVatMonth}=await import("../src/lib/vat-close.server.js");
  const receipt=(sr,day,input,output)=>postJournal(sr,{entry_date:day,description:"KDV testi",source:"manual",
    lines:[{account_code:"191",debit:input},{account_code:"391",credit:output},
      {account_code:"100",debit:Math.max(0,output-input),credit:Math.max(0,input-output)}]});
  await write(sr=>receipt(sr,"2025-04-15",120,80));
  await write(sr=>receipt(sr,"2025-05-15",50,130));
  const unready=await read(sr=>vatMonth(sr,"2025-05"));
  assert.equal(unready.eligible,false);
  await assert.rejects(write(sr=>closeVatMonth(sr,{month:"2025-05",reference:"MAYIS"})),/mutabakat/);
  const first=await write(sr=>closeVatMonth(sr,{month:"2025-04",reference:"NİSAN"}));
  assert.equal(first.carry,40);
  const second=await write(sr=>closeVatMonth(sr,{month:"2025-05",reference:"MAYIS"}));
  assert.deepEqual([second.opening,second.payable,second.carry],[40,40,0]);
  const report=await read(sr=>mizanImpl(sr,"2025-05-01","2025-05-31"));
  assert.equal(report.rows.find(row=>row.code==="360").balance,-40);
  assert.equal(report.vat.calculated,130);
  assert.equal(report.vat.deductible,50);
  await assert.rejects(write(sr=>receipt(sr,"2025-04-30",1,0)),/Kapanmış KDV/);
  await assert.rejects(write(sr=>closeVatMonth(sr,{month:"2025-05",reference:"TEKRAR"})),/kapatılmış/);
});

test("Yıllık amortisman normal ve azalan yöntemleri son yılda bakiyeyi sıfırlar",async t=>{
  const {write,read}=await setup(t);
  const {createAssetImpl,depreciateImpl}=await import("../src/lib/assets.server.js");
  const defaults={name:"Makine",category:"machinery",acquisition_date:"2022-06-01",acquisition_cost:1200,vat_rate:0,
    useful_life_years:3,depreciation_method:"annual_declining",statutory_reference:"Test cetvel referansı"};
  await assert.rejects(write(sr=>createAssetImpl(sr,{...defaults,category:"vehicle"})),/taşıt dışı/);
  const declining=await write(sr=>createAssetImpl(sr,defaults));
  const linear=await write(sr=>createAssetImpl(sr,{...defaults,depreciation_method:"annual_linear"}));
  await assert.rejects(write(sr=>depreciateImpl(sr,{id:linear.id,upto:"2022-12-30"})),/tamamlanmış/);
  for(const [asset,amounts] of [[declining,[600,300,300]],[linear,[400,400,400]]]){
    const id=asset.id;
    const result=await write(sr=>depreciateImpl(sr,{id,upto:"2024-12-31"}));
    assert.deepEqual(result,{periods:3,total:1200,accumulated:1200});
    const rows=await read(sr=>sr.entities.JournalEntry.filter({source_id:{$regex:"^"+id+"-annual-"}},{sort:"entry_date"}));
    assert.deepEqual(rows.map(row=>row.total_debit),amounts);
    await assert.rejects(write(sr=>depreciateImpl(sr,{id,upto:"2024-12-31"})),/tamamlanmış/);
  }
});

test("Son KDV mahsubu terslenir, düzeltilir ve yeni fişle kapatılır",async t=>{
  const {admin,write,read}=await setup(t);
  const {postJournal,mizanImpl}=await import("../src/lib/accounting.server.js");
  const {closeVatMonth,reopenVatMonth}=await import("../src/lib/vat-close.server.js");
  const sale=(sr,amount)=>postJournal(sr,{entry_date:"2025-04-15",source:"manual",description:"Vergi düzeltmesi testi",
    lines:[{account_code:"100",debit:amount},{account_code:"391",credit:amount}]});
  await write(sr=>sale(sr,100));
  await write(sr=>closeVatMonth(sr,{month:"2025-04",reference:"K-1"}));
  const open=(month)=>write((sr,db)=>reopenVatMonth(sr,db,admin.company_id,{month,reference:"DUZ-1",reason:"Dönem belge düzeltmesi"}));
  await write(sr=>closeVatMonth(sr,{month:"2025-05",reference:"K-2"}));
  await assert.rejects(open("2025-04"),/Yalnız son/);
  await open("2025-05");
  const reverted=await open("2025-04");
  assert.equal(reverted.calculated,100);
  assert.equal(reverted.closed,false);
  assert(reverted.reversal_journal_no);
  await write(sr=>sale(sr,20));
  const corrected=await write(sr=>closeVatMonth(sr,{month:"2025-04",reference:"K-3"}));
  assert.equal(corrected.payable,120);
  const rows=await read(sr=>sr.entities.VatClose.filter({month:"2025-04"}));
  assert.equal(rows.length,2);
  const trial=await read(sr=>mizanImpl(sr,"2025-04-01","2025-04-30"));
  assert.equal(trial.vat.calculated,120);
  assert.equal(trial.rows.find(row=>row.code==="360").balance,-120);
  await write(sr=>postJournal(sr,{entry_date:"2025-05-10",source:"manual",description:"Vergi ödemesi",
    lines:[{account_code:"360",debit:20},{account_code:"100",credit:20}]}));
  await assert.rejects(open("2025-04"),/360 hesabında/);
});

test("Sabit kıymet cetvel sürümü edinme tarihinde doğrulanır ve kartta sabitlenir",async t=>{
  const {write,read}=await setup(t);
  const {addAssetSchedule}=await import("../src/lib/asset-schedule.server.js");
  const {createAssetImpl,depreciateImpl}=await import("../src/lib/assets.server.js");
  const rule={schedule_code:"TEST-M",description:"Test makinesi",category:"machinery",valid_from:"2020-01-01",
    useful_life_years:3,normal_rate:33.33,source_reference:"Sentetik cetvel kabulü"};
  const old=await write(sr=>addAssetSchedule(sr,rule));
  const value={name:"Makine",category:"machinery",acquisition_date:"2022-06-01",acquisition_cost:1200,vat_rate:0,
    depreciation_method:"annual_linear",schedule_id:old.id};
  const asset=await write(sr=>createAssetImpl(sr,value));
  await assert.rejects(write(sr=>addAssetSchedule(sr,{...rule,valid_from:"2022-01-01"})),/mevcut kıymetin/);
  const next=await write(sr=>addAssetSchedule(sr,{...rule,valid_from:"2023-01-01",useful_life_years:4,normal_rate:25}));
  assert.equal((await read(sr=>sr.entities.AssetSchedule.get(old.id))).valid_to,"2022-12-31");
  await assert.rejects(write(sr=>createAssetImpl(sr,{...value,schedule_id:next.id})),/uyuşmuyor/);
  const run=await write(sr=>depreciateImpl(sr,{id:asset.id,upto:"2022-12-31"}));
  assert.equal(run.total,399.96);
  const saved=await read(sr=>sr.entities.FixedAsset.get(asset.id));
  assert.deepEqual([saved.useful_life_years,saved.statutory_rate],[3,33.33]);
});

test("Binek kıst amortismanı ilk ayı sayar ve farkı son yıla taşır",async t=>{
  const {write,read}=await setup(t);
  const {createAssetImpl,depreciateImpl}=await import("../src/lib/assets.server.js");
  const data={name:"Binek araç",category:"vehicle",acquisition_date:"2020-10-31",acquisition_cost:120000,
    useful_life_years:5,depreciation_method:"passenger_prorata",statutory_reference:"Sentetik cetvel referansı"};
  await assert.rejects(write(sr=>createAssetImpl(sr,{...data,vat_rate:20})),/indirilecek KDV/);
  const asset=await write(sr=>createAssetImpl(sr,data));
  assert.equal((await write(sr=>depreciateImpl(sr,{id:asset.id,upto:"2020-12-31"}))).total,6000);
  await write(sr=>depreciateImpl(sr,{id:asset.id,upto:"2024-12-31"}));
  const rows=await read(sr=>sr.entities.JournalEntry.filter({source_id:{$regex:"^"+asset.id+"-annual-"}},{sort:"entry_date"}));
  assert.deepEqual(rows.map(row=>row.total_debit),[6000,24000,24000,24000,42000]);
  const [entry]=await read(sr=>sr.entities.JournalEntry.filter({source_id:asset.id+"-acquisition"}));
  assert.deepEqual(entry.lines.map(row=>row.account_code),["254","100"]);
});

test("Binek vergi raporu: tavan altı/üstü, edinim yılı, ilk/son kıst ve fiş değişmezliği",async t=>{
  const {write,read,user}=await setup(t);
  const {createAssetImpl,depreciateImpl}=await import("../src/lib/assets.server.js");
  const {passengerTaxReport,classifyPassengerAsset}=await import("../src/lib/passenger-tax.server.js");
  const base={name:"Binek",category:"vehicle",acquisition_date:"2020-10-31",useful_life_years:5,
    depreciation_method:"passenger_prorata",statutory_reference:"Test VUK",vat_rate:0};
  const doc={passenger_acquisition_type:"new",passenger_tax_treatment:"capitalized",passenger_tax_reference:"Sentetik fatura"};
  const over=await write(sr=>createAssetImpl(sr,{...base,...doc,acquisition_cost:600000}));
  const under=await write(sr=>createAssetImpl(sr,{...base,...doc,acquisition_cost:120000}));
  const legacy=await write(sr=>createAssetImpl(sr,{...base,acquisition_cost:600000}));
  const second=await write(sr=>createAssetImpl(sr,{...base,...doc,passenger_acquisition_type:"used",passenger_tax_treatment:"excluded",acquisition_cost:600000}));
  const excluded=await write(sr=>createAssetImpl(sr,{...base,...doc,passenger_tax_treatment:"excluded",acquisition_cost:600000}));
  await assert.rejects(write(sr=>createAssetImpl(sr,{...base,acquisition_cost:600000,passenger_acquisition_type:"new"})),/birlikte gerekli/);
  for (const asset of [over,under,legacy,second,excluded]) await write(sr=>depreciateImpl(sr,{id:asset.id,upto:"2024-12-31"}));
  const before=await read(sr=>sr.entities.JournalEntry.filter({}));
  const report=year=>read(sr=>passengerTaxReport(sr,{year}));
  const first=await report(2020), regular=await report(2022), last=await report(2024);
  const values=(rows,id)=>{const r=rows.find(x=>x.id===id);return [r.accounting_expense,r.deductible,r.kke_g,r.tax_limit];};
  assert.deepEqual(values(first,over.id),[30000,15000,15000,300000]);
  assert.deepEqual(values(regular,over.id),[120000,60000,60000,300000]);
  assert.deepEqual(values(last,over.id),[210000,150000,60000,300000]);
  assert.deepEqual(values(first,under.id),[6000,6000,0,300000]);
  assert.deepEqual(values(last,under.id),[42000,42000,0,300000]);
  assert.deepEqual(values(last,second.id),[210000,150000,60000,300000]);
  assert.deepEqual(values(first,excluded.id),[30000,8000,22000,160000]);
  assert.deepEqual(values(last,legacy.id),[210000,null,null,null]);
  await write(sr=>classifyPassengerAsset(sr,{id:legacy.id,...doc}));
  assert.deepEqual(values(await report(2024),legacy.id),[210000,150000,60000,300000]);
  await assert.rejects(write(sr=>classifyPassengerAsset(sr,{id:legacy.id,...doc})),/zaten kayıtlı/);
  const other=await user("b","admin","tax@b.test");
  assert.deepEqual(await read(sr=>passengerTaxReport(sr,{year:2024}),other),[]);
  await assert.rejects(write(sr=>classifyPassengerAsset(sr,{id:legacy.id,...doc}),other));
  assert.deepEqual(await read(sr=>sr.entities.JournalEntry.filter({})),before);
});

test("Binek vergi raporu: doğrulanmamış yıl ve fiş/kart uyumsuzluğu tutar üretmez",async t=>{
  const {write,read}=await setup(t);
  const {createAssetImpl,depreciateImpl}=await import("../src/lib/assets.server.js");
  const {passengerTaxReport,PASSENGER_LIMITS}=await import("../src/lib/passenger-tax.server.js");
  assert.deepEqual(PASSENGER_LIMITS[2026],[1380000,2600000]);
  const data={name:"Binek",category:"vehicle",acquisition_date:"2025-12-15",acquisition_cost:3000000,useful_life_years:5,
    depreciation_method:"passenger_prorata",statutory_reference:"Sentetik",vat_rate:0,
    passenger_acquisition_type:"used",passenger_tax_treatment:"excluded",passenger_tax_reference:"Sentetik fatura"};
  const asset=await write(sr=>createAssetImpl(sr,data));
  await write(sr=>depreciateImpl(sr,{id:asset.id,upto:"2025-12-31"}));
  const report=year=>read(sr=>passengerTaxReport(sr,{year}));
  const [first]=await report(2025);
  assert.deepEqual([first.accounting_expense,first.deductible,first.kke_g,first.tax_limit],[50000,35000,15000,2100000]);
  await write(sr=>sr.entities.FixedAsset.update(asset.id,{accumulated_depreciation:50001}));
  assert.equal((await report(2025))[0].deductible,null);
  const legacy=await write(sr=>createAssetImpl(sr,{...data,acquisition_date:"2019-12-10"}));
  await write(sr=>depreciateImpl(sr,{id:legacy.id,upto:"2020-12-31"}));
  assert.equal((await report(2020))[0].deductible,null);
});

test("Çoklu vardiya, duruş, yeniden planlama ve şirket izolasyonu",async t=>{
  const {admin,write,read,user}=await setup(t);
  const {addCenter,setCapacityDay,scheduleWork,capacityBoard,addDowntime,cancelDowntime}=await import("../src/lib/capacity.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const date=istanbulToday();
  const center=await write(sr=>addCenter(sr,{code:"V1",name:"Üretim"}));
  const base={center_id:center.id,date};
  await write(sr=>setCapacityDay(sr,{...base,start_minute:480,end_minute:720}));
  await write(sr=>setCapacityDay(sr,{...base,shift_no:2,start_minute:780,end_minute:1080}));
  await assert.rejects(write(sr=>setCapacityDay(sr,{...base,shift_no:3,start_minute:700,end_minute:900})),/çakışamaz/);
  const order=await write(sr=>sr.entities.WorkOrder.create({doc_no:"W-MULTI",status:"released",due_date:date,operator_id:"o1"}));
  const stop=await write(sr=>addDowntime(sr,admin,{...base,start_minute:800,end_minute:840,reason:"Bakım"}));
  await assert.rejects(write(sr=>scheduleWork(sr,admin,{...base,order_id:order.id,start_minute:810,duration:20})),/duruş/);
  await assert.rejects(write(sr=>scheduleWork(sr,admin,{...base,order_id:order.id,start_minute:700,duration:100})),/vardiyaya/);
  await write(sr=>scheduleWork(sr,admin,{...base,order_id:order.id,start_minute:840,duration:60}));
  await assert.rejects(write(sr=>addDowntime(sr,admin,{...base,start_minute:850,end_minute:860,reason:"Arıza"})),/yeniden planlayın/);
  let board=await read(sr=>capacityBoard(sr,date));
  assert.deepEqual(board.rows.map(r=>[r.shift_no,r.booked,r.blocked,r.available]),[[1,0,0,240],[2,60,40,200]]);
  const other=await user("b","admin","backup@b.test");
  await assert.rejects(write(sr=>cancelDowntime(sr,other,stop.id),other),/bulunamadı/);
  assert.equal((await read(sr=>capacityBoard(sr,date),other)).rows.length,0);
  await write(sr=>cancelDowntime(sr,admin,stop.id));
  await write(sr=>scheduleWork(sr,admin,{...base,order_id:order.id,start_minute:810,duration:20}));
  board=await read(sr=>capacityBoard(sr,date));
  assert.deepEqual(board.rows.map(r=>[r.booked,r.blocked,r.available]),[[0,0,240],[20,0,280]]);
});

test("Termin bazlı MRP stok tahsisini tekrarlamaz, SKT ve alt reçete açılımını hesaba katar",async t=>{
  const {admin,product,write,read}=await setup(t);
  const {createBom,planWork,datedMaterialPlan}=await import("../src/lib/operations.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const date=istanbulToday(),later=addDays(date,3);
  const main=(await read(sr=>sr.entities.Warehouse.filter({kind:"main"})))[0];
  const sub=await write(sr=>sr.entities.Product.create({code:"MRP-S",name:"Yarı mamul",is_active:true,purchase_price:10}));
  const fin=await write(sr=>sr.entities.Product.create({code:"MRP-F",name:"Mamul",is_active:true}));
  const child=await write(sr=>createBom(sr,{product_id:sub.id,revision:"1",output_qty:1,lines:[{product_id:product.id,qty:2}]}));
  const root=await write(sr=>createBom(sr,{product_id:fin.id,revision:"1",output_qty:1,lines:[{product_id:sub.id,qty:1,component_bom_id:child.id}]}));
  await write(sr=>postStockImpl(sr,admin,{product_id:sub.id,warehouse_id:main.id,qty:5,lot_no:"EXP",expiry_date:addDays(date,1),movement_type:"goods_receipt"}));
  const base={bom_id:root.id,warehouse_id:main.id,operator_id:"fixture",qty:3};
  await write(sr=>planWork(sr,{...base,due_date:date},admin));
  await write(sr=>planWork(sr,{...base,due_date:later,qty:12},admin));
  await write(sr=>planWork(sr,{...base,due_date:addDays(later,1)},admin));
  const report=await read(sr=>datedMaterialPlan(sr,{to:later}));
  assert.equal(report.orderCount,2);
  assert.deepEqual(report.rows.filter(r=>r.name===sub.name).map(r=>[r.required,r.allocated,r.short]),[[3,3,0],[12,0,12]]);
  assert.deepEqual(report.rows.filter(r=>r.name===product.name).map(r=>[r.required,r.allocated,r.short]),[[24,20,4]]);
  assert.equal((await read(sr=>datedMaterialPlan(sr,{to:later}))).rows.length,report.rows.length);
});

test('Stok uyarıları: açık rezervasyon, SKT, asgari stok ve şirket izolasyonu',async t=>{
  const {product,party,admin,write,read,user}=await setup(t);
  const {inventoryHealth}=await import('../src/lib/inventory-health.server.js');
  const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');
  const {createOrderImpl}=await import('../src/lib/sales.server.js');
  const now=istanbulToday();
  await write(async sr=>{
    await sr.entities.Product.update(product.id,{min_stock:25});
    const warehouse=(await sr.entities.Warehouse.filter({kind:'main'}))[0];
    await postStockImpl(sr,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:3,lot_no:'EX',expiry_date:addDays(now,-1),movement_type:'goods_receipt'});
    await postStockImpl(sr,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:4,lot_no:'NEAR',expiry_date:addDays(now,7),movement_type:'goods_receipt'});
    await createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:5,unit_price:50,discount_rate:0}]});
  });
  const [row]=(await read(sr=>inventoryHealth(sr,{days:30}))).rows;
  assert.deepEqual([row.usable,row.expired,row.soon,row.reserved,row.free,row.short],[24,3,4,5,19,6]);
  const foreign=await user('b','admin','stock@b.test');
  assert.equal((await read(sr=>inventoryHealth(sr),foreign)).rows.length,0);
});

test('Aylık personel özeti: dönem sınırı, bekleyen izin dışlama ve şirket izolasyonu',async t=>{
  const {write,read,user}=await setup(t);
  const {monthlyWorkforceSummary}=await import('../src/lib/workforce.server.js');
  const worker=await write(async sr=>{
    const w=await sr.entities.Personnel.create({code:'P-1',name:'Deneme',department:'Depo',start_date:'2026-01-01',is_active:true});
    await sr.entities.Attendance.create({personnel_id:w.id,date:'2026-03-02',minutes:480});
    await sr.entities.Attendance.create({personnel_id:w.id,date:'2026-04-02',minutes:60});
    await sr.entities.Absence.create({personnel_id:w.id,from:'2026-02-28',to:'2026-03-01',status:'approved'});
    await sr.entities.Absence.create({personnel_id:w.id,from:'2026-03-10',to:'2026-03-12',status:'pending'});
    return w;
  });
  const [row]=await read(sr=>monthlyWorkforceSummary(sr,'2026-03'));
  assert.equal(row.id,worker.id);assert.deepEqual([row.work_days,row.minutes,row.leave_calendar_days],[1,480,1]);
  const foreign=await user('b','hr','summary@b.test');
  assert.deepEqual(await read(sr=>monthlyWorkforceSummary(sr,'2026-03'),foreign),[]);
});

test('Ana veri: kategori hiyerarşisi, barkod tekilliği, temsilci, şirket izolasyonu ve eski kart',async t=>{
  const {product,party,write,read,user}=await setup(t);
  const {saveDefinition,saveCatalogMaster,enrichMasterRows}=await import('../src/lib/master-data.server.js');
  const def=(sr,kind,code,parent_id='')=>saveDefinition(sr,{kind,code,name:code,parent_id,is_active:true});
  const cat=await write(sr=>def(sr,'category','GIDA'));
  const sub=await write(sr=>def(sr,'subcategory','KAHVE',cat.id));
  const rep=await write(sr=>def(sr,'representative','S1'));
  const cat2=await write(sr=>def(sr,'category','DİĞER'));
  await assert.rejects(write(sr=>def(sr,'category','gida')),/UNIQUE/);
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{category_id:cat2.id,subcategory_id:sub.id,selling_price:50},product.id)),/üst kategori/);
  await write(sr=>saveCatalogMaster(sr,'Product',{category_id:cat.id,subcategory_id:sub.id,barcode:'123456',selling_price:50},product.id));
  await write(sr=>saveCatalogMaster(sr,'Party',{representative_id:rep.id},party.id));
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{code:'OTHER',barcode:'123456',selling_price:1})),/Barkod/);
  await assert.rejects(write(sr=>saveDefinition(sr,{...cat,is_active:false},cat.id)),/pasifleştirilemez/);
  const foreign=await user('b','admin','master@b.test');
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{code:'X',category_id:cat.id,selling_price:1},undefined),foreign),/bulunamadı/);
  const [row]=await read(async sr=>enrichMasterRows(sr,'Product',[await sr.entities.Product.get(product.id)]));
  assert.deepEqual([row.name,row.category_name,row.subcategory_name,row.selling_price],['Ürün','GIDA','KAHVE',50]);
  const [p]=await read(async sr=>enrichMasterRows(sr,'Party',[await sr.entities.Party.get(party.id)]));assert.equal(p.representative_name,'S1');
  await write(sr=>saveCatalogMaster(sr,'Product',{category_id:'',subcategory_id:'',barcode:'',selling_price:50},product.id));
  assert.equal((await read(sr=>sr.entities.Product.get(product.id))).category_id,'');
});

test('Yoğun tablo: Türkçe arama, sayısal sıralama, filtre ve güvenli CSV',async()=>{
  const {filterGrid,gridCsv}=await import('../src/lib/grid-tools.js');
  const cols=[{key:'name',label:'Ad'},{key:'value',label:'Tutar'}];
  const rows=[{name:'İstanbul',value:10},{name:'İzmir',value:2},{name:'=1+1',value:1}];
  assert.deepEqual(filterGrid(rows,cols,{search:'i',sortKey:'value'}).map(r=>r.value),[2,10]);
  assert.equal(filterGrid(rows,cols,{filterKey:'value',filterValue:'10'}).length,1);
  assert.ok(gridCsv(cols,rows).includes('"\'=1+1";1'));
});

test('Ürün ticari kartı: birim, çoklu barkod, şirket kapsamı ve ana barkod çakışması',async t=>{
  const {saveProductTrade,productTrade}=await import('../src/lib/product-trade.server.js');
  const {saveCatalogMaster}=await import('../src/lib/master-data.server.js');
  const {product,write,read,user}=await setup(t);
  const unit=await write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'Koli',factor:12,is_active:true}));
  await write(sr=>saveProductTrade(sr,'barcode',product.id,{barcode:'000123',unit_id:unit.id,is_active:true}));
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{barcode:'000123'},product.id)),/Barkod/);
  await assert.rejects(write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'koli',factor:10,is_active:true},unit.id)),/kullanılan/);
  await assert.rejects(write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'paket',factor:1.0001,is_active:true})),/hassasiyet/);
  const outsider=await user('b','admin','other@b.test');
  await assert.rejects(read(sr=>productTrade(sr,product.id),outsider),/bulunamadı/);
  const r=await read(sr=>productTrade(sr,product.id));assert.equal(r.barcodes[0].barcode,'000123');assert.equal(r.units[0].factor,12);assert.equal(r.movementCount,1);assert.equal(r.movements[0].qty,20);
});
test('Fiyat önizlemesi: müşteri önceliği, miktar kademesi, tarih, döviz, KDV ve çakışma',async t=>{
  const {saveProductTrade,previewProductPrice}=await import('../src/lib/product-trade.server.js');
  const {product,party,write,read}=await setup(t);
  const unit=await write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'koli',factor:12,is_active:true}));
  const base={name:'2026 liste',party_id:'',unit_id:unit.id,currency:'TRY',valid_from:'2026-01-01',valid_to:'2026-12-31',min_qty:1,unit_price:100,discount_rate:0,is_active:true};
  await write(sr=>saveProductTrade(sr,'price',product.id,base));
  await write(sr=>saveProductTrade(sr,'price',product.id,{...base,min_qty:5,unit_price:90}));
  await write(sr=>saveProductTrade(sr,'price',product.id,{...base,party_id:party.id,unit_price:80,discount_rate:10}));
  await assert.rejects(write(sr=>saveProductTrade(sr,'price',product.id,{...base,unit_price:99})),/çakışan/);
  const input={unit_id:unit.id,party_id:party.id,currency:'TRY',date:today,qty:5};
  const result=await read(sr=>previewProductPrice(sr,product.id,input));assert.equal(result.base_qty,60);assert.equal(result.price.net,360);assert.equal(result.price.gross,432);
  assert.equal((await read(sr=>previewProductPrice(sr,product.id,{...input,party_id:''}))).price.unit_price,90);
  assert.equal((await read(sr=>previewProductPrice(sr,product.id,{...input,currency:'USD'}))).price,null);
  assert.equal((await read(sr=>previewProductPrice(sr,product.id,{...input,date:'2027-01-01'}))).price,null);
  assert.equal((await read(sr=>sr.entities.Product.get(product.id))).selling_price,50);
});

test('Kayıtlı görünüm: kullanıcı/şirket/rol ayrımı, eski sütunlar ve bozuk depolama',async()=>{
  const {gridViewKey,normalizeGridView,parseGridViews}=await import('../src/lib/grid-tools.js');
  const user={id:'u',company_id:'a',role:'admin'};
  assert.notEqual(gridViewKey(user,'Product'),gridViewKey({...user,company_id:'b'},'Product'));
  assert.notEqual(gridViewKey(user,'Product'),gridViewKey({...user,role:'sales'},'Product'));
  assert.notEqual(gridViewKey(user,'Product'),gridViewKey({...user,id:'v'},'Product'));
  assert.notEqual(gridViewKey(user,'Product'),gridViewKey(user,'Party'));
  assert.equal(gridViewKey(null,'Product'),null);
  const cols=[{key:'code'},{key:'name'}];
  const v=normalizeGridView({filterKey:'removed',filterValue:'x',sortKey:'name',hidden:['removed','code','code'],size:250,descending:true},cols);
  assert.deepEqual(v,{search:'',filterKey:'',filterValue:'',sortKey:'name',descending:true,hidden:['code'],size:250});
  assert.deepEqual(normalizeGridView({hidden:['code','name'],size:999},cols).hidden,[]);
  assert.deepEqual(parseGridViews('{',cols),[]);
  assert.deepEqual(parseGridViews(JSON.stringify([{name:'Satış',view:v}]),cols),[{name:'Satış',view:v}]);
});

test('Satış liste fiyatı: işlem anı doğrulama, teklif dönüşümü ve fatura fiyat geçmişi',async t=>{
  const {saveProductTrade,salesPricePreview}=await import('../src/lib/product-trade.server.js');
  const {createOrderImpl,invoiceOrderImpl}=await import('../src/lib/sales.server.js');
  const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');
  const {party,second,product,admin,write,read,user}=await setup(t);
  const day=istanbulToday();
  const base={name:'Özel liste',party_id:party.id,unit_id:'',currency:'TRY',valid_from:addDays(day,-1),valid_to:addDays(day,30),min_qty:2,unit_price:60,discount_rate:10,is_active:true};
  const rule=await write(sr=>saveProductTrade(sr,'price',product.id,base));
  const line={product_id:product.id,qty:2,unit_price:60,discount_rate:10,price_rule_id:rule.id};
  assert.equal((await read(sr=>salesPricePreview(sr,{...line,party_id:party.id,currency:'TRY'},day))).id,rule.id);
  const outsider=await user('b','admin','price@b.test');
  await assert.rejects(read(sr=>salesPricePreview(sr,{...line,party_id:party.id,currency:'TRY'},day),outsider),/bulunamadı/);
  await assert.rejects(write(sr=>createOrderImpl(sr,admin,{party_id:second.id,lines:[line]})),/Fiyat kuralı/);
  await assert.rejects(write(sr=>createQuoteImpl(sr,{party_id:party.id,lines:[{...line,unit_price:59}]})),/Fiyat kuralı/);
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[line]}));
  assert.equal(order.total_gross,129.6);assert.equal(order.lines[0].price_snapshot.rule_id,rule.id);
  const quote=await write(sr=>createQuoteImpl(sr,{party_id:party.id,lines:[line]}));
  await write(sr=>saveProductTrade(sr,'price',product.id,{...base,unit_price:70},rule.id));
  await assert.rejects(write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[line]})),/Fiyat kuralı/);
  const converted=await write(async sr=>{await quoteActionImpl(sr,{id:quote.id,action:'send'});await quoteActionImpl(sr,{id:quote.id,action:'accept'});return convertQuoteImpl(sr,admin,quote.id);});
  assert.equal(converted.total_gross,quote.total_gross);assert.deepEqual(converted.lines[0].price_snapshot,quote.lines[0].price_snapshot);
  const invoice=await write(sr=>invoiceOrderImpl(sr,order.id));
  assert.equal(invoice.total_gross,129.6);assert.deepEqual(invoice.lines[0].price_snapshot,order.lines[0].price_snapshot);
  const manual=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{...line,price_rule_id:undefined,unit_price:55}]}));
  assert.equal(manual.lines[0].price_snapshot,undefined);
});

test('Cari risk: açık siparişten faturaya geçişte çift sayım yok, limit ve şirket izolasyonu',async t=>{
  const {createOrderImpl,invoiceOrderImpl}=await import('../src/lib/sales.server.js');
  const {statementImpl}=await import('../src/lib/statement.server.js');
  const {istanbulToday}=await import('../src/lib/stock.server.js');
  const {party,product,admin,write,read,user}=await setup(t);
  const day=istanbulToday();
  await write(sr=>sr.entities.Party.update(party.id,{credit_limit:200}));
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:2,unit_price:50,discount_rate:0}]}));
  const report=()=>read(sr=>statementImpl(sr,{party_id:party.id,from:day,to:day}));
  let r=await report();assert.equal(r.risk.order_open,120);assert.equal(r.risk.invoice_open,0);assert.equal(r.risk.available,80);
  await write(sr=>invoiceOrderImpl(sr,order.id));
  r=await report();assert.equal(r.risk.order_open,0);assert.equal(r.risk.invoice_open,120);assert.equal(r.risk.total,120);
  const next=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:2,unit_price:50,discount_rate:0}]}));
  assert.equal(next.status,'pending_approval');r=await report();assert.equal(r.risk.available,-40);
  const outsider=await user('b','admin','risk@b.test');await assert.rejects(read(sr=>statementImpl(sr,{party_id:party.id,from:day,to:day}),outsider),/bulunamadı/);
});

test('Temsilci hedef ve prim: teklif ataması korunur, iade/ters/iptal, eski belge ve şirket ayrımı',async t=>{
  const {party,second,product,admin,write,read,user}=await setup(t);
  const {saveDefinition,saveCatalogMaster}=await import('../src/lib/master-data.server.js');
  const {saveRepresentativePlan,representativePerformance}=await import('../src/lib/representatives.server.js');
  const {createOrderImpl,invoiceOrderImpl,cancelInvoiceImpl}=await import('../src/lib/sales.server.js');
  const {createReturnImpl}=await import('../src/lib/sales-docs.server.js');
  const {reverseSalesReturn}=await import('../src/lib/sales-return-correction.server.js');
  const {istanbulToday}=await import('../src/lib/stock.server.js');
  const month=istanbulToday().slice(0,7);
  const rep=await write(sr=>saveDefinition(sr,{kind:'representative',code:'A',name:'Temsilci A',is_active:true}));
  const rep2=await write(sr=>saveDefinition(sr,{kind:'representative',code:'B',name:'Temsilci B',is_active:true}));
  await write(sr=>saveCatalogMaster(sr,'Party',{representative_id:rep.id},party.id));
  const plan={representative_id:rep.id,month,target_net:200,commission_rate:5,reference:'2026 planı',expected_revision:0};
  await write(sr=>saveRepresentativePlan(sr,plan));
  await assert.rejects(write(sr=>saveRepresentativePlan(sr,plan)),/değişti/);
  await write(sr=>saveRepresentativePlan(sr,{...plan,expected_revision:1,reference:'Revizyon kararı',commission_rate:4}));
  const lines=[{product_id:product.id,qty:3,unit_price:50,discount_rate:0}];
  const quote=await write(sr=>createQuoteImpl(sr,{party_id:party.id,lines}));
  await write(sr=>saveCatalogMaster(sr,'Party',{representative_id:rep2.id},party.id));
  const order=await write(async sr=>{await quoteActionImpl(sr,{id:quote.id,action:'send'});await quoteActionImpl(sr,{id:quote.id,action:'accept'});return convertQuoteImpl(sr,admin,quote.id);});
  assert.equal(order.representative_snapshot.representative_id,rep.id);
  const invoice=await write(sr=>invoiceOrderImpl(sr,order.id));
  assert.equal(invoice.representative_snapshot.representative_id,rep.id);
  const report=()=>read(sr=>representativePerformance(sr,month));
  const get=async id=>(await report()).rows.find(r=>r.id===id);
  assert.equal((await get(rep.id)).commission,6);assert.equal((await get(rep.id)).achievement,75);
  const ret=await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1}]}));
  assert.equal((await get(rep.id)).net,100);assert.equal((await get(rep.id)).commission,4);
  await write(sr=>reverseSalesReturn(sr,{id:ret.id,reference:'REP-TEST',reason:'İade düzeltme'}));
  assert.equal((await get(rep.id)).net,150);
  const order2=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines}));
  const invoice2=await write(sr=>invoiceOrderImpl(sr,order2.id));
  assert.equal(invoice2.representative_snapshot.representative_id,rep2.id);
  await write(sr=>cancelInvoiceImpl(sr,invoice2.id,'Test iptali'));
  assert.equal((await get(rep2.id)).net,0);assert.equal((await get(rep2.id)).cancels,150);
  const order3=await write(sr=>createOrderImpl(sr,admin,{party_id:second.id,lines}));
  await write(sr=>sr.entities.SalesOrder.update(order3.id,{representative_snapshot:null}));
  await write(sr=>invoiceOrderImpl(sr,order3.id));
  assert.equal((await get('legacy')).net,150);assert.equal((await get('legacy')).commission,null);
  const foreign=await user('b','admin','rep@b.test');
  assert.equal((await read(sr=>representativePerformance(sr,month),foreign)).rows.length,0);
  await assert.rejects(write(sr=>saveRepresentativePlan(sr,plan),foreign),/bulunamadı/);
  assert.equal((await get(rep.id)).plan.revision,2);
});

test('Temsilci performansı: farklı dönem iade ve iptal, eksik tarih ve net negatif prim yok',async t=>{
  const {party,write,read}=await setup(t);
  const {saveDefinition}=await import('../src/lib/master-data.server.js');
  const {representativeSnapshot,saveRepresentativePlan,representativePerformance}=await import('../src/lib/representatives.server.js');
  const rep=await write(sr=>saveDefinition(sr,{kind:'representative',code:'R',name:'Temsilci',is_active:true}));
  await write(async sr=>{
    const snapshot=await representativeSnapshot(sr,{...party,representative_id:rep.id},'2026-10-10');
    const inv=await sr.entities.SalesInvoice.create({status:'posted',invoice_date:'2026-10-10',total_net:100,representative_snapshot:snapshot,doc_no:'R1',party_id:party.id});
    await sr.entities.SalesReturn.create({status:'posted',invoice_id:inv.id,return_date:'2026-11-01',total_net:40,doc_no:'I1'});
    await sr.entities.SalesInvoice.create({status:'cancelled',invoice_date:'2026-10-11',cancel_date:'2026-11-03',total_net:80,representative_snapshot:snapshot,doc_no:'R2'});
    await sr.entities.SalesInvoice.create({status:'cancelled',invoice_date:'2026-11-11',total_net:80,representative_snapshot:snapshot,doc_no:'R3'});
    await saveRepresentativePlan(sr,{representative_id:rep.id,month:'2026-11',target_net:200,commission_rate:5,reference:'Plan'});
  });
  const oct=await read(sr=>representativePerformance(sr,'2026-10'));assert.equal(oct.rows[0].net,180);
  const nov=await read(sr=>representativePerformance(sr,'2026-11'));assert.equal(nov.rows[0].net,-120);assert.equal(nov.rows[0].commission,0);assert.equal(nov.issues.length,1);
});

test('Alacak merkezi: güncel yaşlandırma, iade/tahsilat, belirsiz vade, risk ve şirket ayrımı',async t=>{
  const {party,second,product,admin,write,read,user}=await setup(t);
  const {receivablesOverview}=await import('../src/lib/receivables.server.js');
  const {createOrderImpl,invoiceOrderImpl,exposure}=await import('../src/lib/sales.server.js');
  const {createReturnImpl}=await import('../src/lib/sales-docs.server.js');
  const {createCollectionImpl}=await import('../src/lib/finance.server.js');
  const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');
  const day=istanbulToday();
  await write(sr=>sr.entities.Party.update(party.id,{credit_limit:300}));
  const input={party_id:party.id,lines:[{product_id:product.id,qty:4,unit_price:50,discount_rate:0}]};
  const order=await write(sr=>createOrderImpl(sr,admin,input));
  const invoice=await write(sr=>invoiceOrderImpl(sr,order.id));
  await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1}]}));
  await write(sr=>createCollectionImpl(sr,{party_id:party.id,method:'cash',amount:60,allocations:[{invoice_id:invoice.id,amount:60}]}));
  await write(sr=>sr.entities.SalesInvoice.update(invoice.id,{due_date:addDays(day,-45)}));
  await write(sr=>createOrderImpl(sr,admin,{...input,lines:[{...input.lines[0],qty:2}]}));
  await write(sr=>sr.entities.SalesInvoice.create({party_id:second.id,party_name:second.legal_name,doc_no:'VADESIZ',status:'posted',invoice_date:day,total_gross:25}));
  const report=await read(sr=>receivablesOverview(sr,day));
  const r=report.rows.find(r=>r.id===party.id);
  assert.equal(r.d60,120);assert.equal(r.open,120);assert.equal(r.orders,120);assert.equal(r.risk,240);assert.equal(r.available,60);
  const existing=await read(sr=>exposure(sr,party.id,day));assert.equal(r.risk,Number(existing.open)/100);
  assert.equal(report.rows.find(r=>r.id===second.id).unknown,25);assert.equal(report.issues.length,1);
  assert.equal(report.details.find(r=>r.id===invoice.id).paid,60);
  const outsider=await user('b','admin','receivable@b.test');assert.equal((await read(sr=>receivablesOverview(sr,day),outsider)).rows.length,0);
});

test('Temsilci ve alacak: parçalı sevk faturaları ve atamasız yeni belge',async t=>{
  const {party,second,product,admin,write,read}=await setup(t);
  const {saveDefinition,saveCatalogMaster}=await import('../src/lib/master-data.server.js');
  const {representativePerformance}=await import('../src/lib/representatives.server.js');
  const {receivablesOverview}=await import('../src/lib/receivables.server.js');
  const {createOrderImpl,invoiceOrderImpl,exposure}=await import('../src/lib/sales.server.js');
  const {deliverOrderImpl}=await import('../src/lib/sales-docs.server.js');
  const {invoiceDelivery}=await import('../src/lib/dispatch-invoice.server.js');
  const {istanbulToday}=await import('../src/lib/stock.server.js');
  const day=istanbulToday();const month=day.slice(0,7);
  const rep=await write(sr=>saveDefinition(sr,{kind:'representative',code:'R',name:'Temsilci',is_active:true}));
  await write(sr=>saveCatalogMaster(sr,'Party',{representative_id:rep.id},party.id));
  const lines=[{product_id:product.id,qty:4,unit_price:50,discount_rate:0}];
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines}));
  const note=await write(sr=>deliverOrderImpl(sr,order.id,[{line_index:0,qty:1}]));
  const first=await write(sr=>invoiceDelivery(sr,note.id));
  const r1=await read(sr=>receivablesOverview(sr,day));const row=r1.rows.find(r=>r.id===party.id);
  assert.equal(row.open,60);assert.equal(row.orders,180);assert.equal(row.risk,240);
  assert.equal(row.risk,Number((await read(sr=>exposure(sr,party.id,day))).open)/100);
  await write(sr=>saveCatalogMaster(sr,'Party',{representative_id:''},party.id));
  const rest=await write(sr=>deliverOrderImpl(sr,order.id));const last=await write(sr=>invoiceDelivery(sr,rest.id));
  for(const id of [first.id,last.id])assert.equal((await read(sr=>sr.entities.SalesInvoice.get(id))).representative_snapshot.representative_id,rep.id);
  const unassigned=await write(sr=>createOrderImpl(sr,admin,{party_id:second.id,lines}));await write(sr=>invoiceOrderImpl(sr,unassigned.id));
  const report=await read(sr=>representativePerformance(sr,month));
  assert.equal(report.rows.find(r=>r.id===rep.id).net,200);assert.equal(report.rows.find(r=>r.id==='unassigned').net,200);assert.equal(report.rows.find(r=>r.id==='legacy'),undefined);
});

// R28: same order must not contribute twice when received and invoiced.
test('Tedarik merkezi: kısmi kabul, fatura, ödeme, iade alacağı, birim fiyat ve şirket kapsamı',async t=>{
  const {write,read,product,bank,user}=await setup(t);
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl,payPurchaseInvoiceImpl}=await import('../src/lib/purchase.server.js');
  const {procurementOverview}=await import('../src/lib/procurement-overview.server.js');
  const {istanbulToday}=await import('../src/lib/stock.server.js');
  const date=istanbulToday(),range={from:date,to:date};
  const vendor=await write(sr=>sr.entities.Party.create({code:'T1',legal_name:'Tedarikçi 1',party_type:'supplier',is_active:true,payment_term_days:0}));
  const draft=await write(sr=>createPurchaseOrderImpl(sr,{party_id:vendor.id,lines:[{product_id:product.id,qty:10,unit_cost:20}]}));
  await write(sr=>approvePurchaseOrderImpl(sr,draft.id));
  await write(sr=>receivePurchaseOrderImpl(sr,draft.id,[{line_index:0,qty:4}]));
  const report=()=>read(sr=>procurementOverview(sr,range,date));
  let d=await report();let row=d.rows.find(r=>r.id===vendor.id);
  assert.equal(row.ordered,144);assert.equal(row.received,96);assert.equal(row.open,0);assert.equal(row.exposure,240);assert.equal(d.commitments[0].remaining_qty,6);
  await write(sr=>receivePurchaseOrderImpl(sr,draft.id));
  await write(sr=>invoicePurchaseOrderImpl(sr,draft.id));
  const invoice=await read(async sr=>(await sr.entities.PurchaseInvoice.filter({order_id:draft.id}))[0]);
  d=await report();row=d.rows.find(r=>r.id===vendor.id);
  assert.equal(row.commitment,0);assert.equal(row.open,240);assert.equal(row.exposure,240);assert.equal(d.prices[0].average,20);
  // Actual payment then actual return of one paid unit, leaving separately collectible refund.
  await write(sr=>payPurchaseInvoiceImpl(sr,{id:invoice.id,amount:240,cash_account_id:bank.id}));
  const {returnPurchaseInvoiceImpl}=await import('../src/lib/purchase-return.server.js');
  await write(sr=>returnPurchaseInvoiceImpl(sr,{id:invoice.id,line_index:0,qty:1,reference:'R28 test'}));
  d=await report();row=d.rows.find(r=>r.id===vendor.id);assert.equal(row.open,0);assert.equal(row.refund,24);assert.equal(d.refunds.length,1);
  const outsider=await user('b','admin','r28@b.test');const isolated=await read(sr=>procurementOverview(sr,range,date),outsider);assert.equal(isolated.rows.length,0);assert.equal(isolated.prices.length,0);
});

test('Tedarik merkezi: ağırlıklı fiyat, dönem, vade, eski ve dövizli belge ayrımı',async t=>{
  const {write,read,product}=await setup(t);
  const {procurementOverview}=await import('../src/lib/procurement-overview.server.js');
  const ids=await write(async sr=>{
    const p=await sr.entities.Party.create({code:'TED1',legal_name:'Tedarik A',party_type:'supplier',is_active:true});
    const q=await sr.entities.Party.create({code:'TED2',legal_name:'Tedarik B',party_type:'both',is_active:true});
    const create=(party,doc_no,invoice_date,due_date,qty,net,extra={})=>sr.entities.PurchaseInvoice.create({party_id:party.id,party_name:party.legal_name,doc_no,invoice_date,due_date,status:'posted',total_net:net,total_gross:net,paid_amount:0,lines:[{product_id:product.id,product_name:product.name,qty,line_net:net}],...extra});
    await create(p,'F01','2026-11-01','2026-11-15',2,20);
    await create(p,'F02','2026-11-20','2026-12-01',8,160,{currency:'EUR',paid_amount:60});
    await create(p,'F03','2026-10-01','2026-08-01',1,15);
    await create(p,'F04','2026-11-25','2026-12-25',1,999,{status:'cancelled'});
    await create(q,'F05','2026-11-18','2026-02-30',4,60);
    await create(q,'F06','2026-11-19','2026-12-25',1,10,{paid_amount:20});
    await sr.entities.PurchaseOrder.create({doc_no:'P01',party_id:p.id,status:'draft',order_date:'2026-11-01',lines:[{product_id:product.id,qty:2,line_gross:100}]});
    return {p:p.id,q:q.id};
  });
  const d=await read(sr=>procurementOverview(sr,{from:'2026-11-01',to:'2026-11-30'},'2026-12-03'));
  const a=d.rows.find(r=>r.id===ids.p),b=d.rows.find(r=>r.id===ids.q),price=d.prices.find(r=>r.party_id===ids.p);
  assert.equal(a.d30,120);assert.equal(a.d90p,15);assert.equal(a.open,135);assert.equal(a.period_net,180);assert.equal(a.commitment,0);
  assert.equal(price.qty,10);assert.equal(price.average,18);assert.equal(price.min,10);assert.equal(price.max,20);assert.equal(price.last,20);assert.equal(price.last_doc,'F02');
  assert.equal(b.unknown,60);assert.equal(b.open,60);assert.equal(d.issues.length,2);assert.equal(d.priceHistory.some(r=>r.doc_no==='F04'),false);assert.equal(d.payables.find(r=>r.doc_no==='F02').currency,'EUR');
  await assert.rejects(read(sr=>procurementOverview(sr,{from:'2026-02-30',to:'2026-11-30'})),/Tarih aralığı/);
  const {canOpen}=await import('../src/lib/permissions.js');assert.equal(canOpen({role:'procurement'},'/tedarik-merkezi'),true);assert.equal(canOpen({role:'sales'},'/tedarik-merkezi'),false);
});

test('İkmal merkezi: rezervasyon, SKT, kısmi mal kabul ve faturalama çift sayılmaz',async t=>{
  const {write,read,product,party,admin,user}=await setup(t);
  const {replenishmentOverview}=await import('../src/lib/replenishment.server.js');
  const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');
  const {createOrderImpl}=await import('../src/lib/sales.server.js');
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl}=await import('../src/lib/purchase.server.js');
  const date=istanbulToday();
  const order=await write(async sr=>{
    await sr.entities.Product.update(product.id,{min_stock:30});
    const main=(await sr.entities.Warehouse.filter({kind:'main'}))[0];
    const other=(await sr.entities.Warehouse.filter({kind:'returns'}))[0];
    await postStockImpl(sr,admin,{product_id:product.id,warehouse_id:main.id,qty:3,lot_no:'EX',expiry_date:addDays(date,-1),movement_type:'goods_receipt'});
    await postStockImpl(sr,admin,{product_id:product.id,warehouse_id:main.id,qty:4,lot_no:'NEAR',expiry_date:addDays(date,7),movement_type:'goods_receipt'});
    await postStockImpl(sr,admin,{product_id:product.id,warehouse_id:other.id,qty:2,lot_no:'RETURN',movement_type:'goods_receipt'});
    await createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:5,unit_price:50,discount_rate:0}]});
    const vendor=await sr.entities.Party.create({code:'IKM',legal_name:'Tedarikçi',party_type:'supplier',is_active:true});
    return createPurchaseOrderImpl(sr,{party_id:vendor.id,lines:[{product_id:product.id,qty:10,unit_cost:20}]});
  });
  const report=()=>read(sr=>replenishmentOverview(sr,{days:30},date));
  let d=await report(),r=d.rows[0];
  assert.deepEqual([r.usable,r.expired,r.soon,r.excluded,r.reserved,r.free,r.inbound,r.needNow,r.needAfter],[24,3,4,2,5,19,0,11,11]);
  await write(sr=>approvePurchaseOrderImpl(sr,order.id));
  d=await report();r=d.rows[0];assert.deepEqual([r.inbound,r.projected,r.needAfter],[10,29,1]);
  await write(sr=>receivePurchaseOrderImpl(sr,order.id,[{line_index:0,qty:4}]));
  d=await report();r=d.rows[0];assert.deepEqual([r.usable,r.inbound,r.projected,r.needNow,r.needAfter],[28,6,29,7,1]);
  assert.equal(d.incoming[0].remaining,6);assert.equal(d.incoming[0].received,4);assert.equal(d.reservations[0].remaining,5);assert.equal('party_name' in d.reservations[0],false);assert.equal('unit_price' in d.reservations[0],false);
  await write(sr=>receivePurchaseOrderImpl(sr,order.id));
  await write(sr=>invoicePurchaseOrderImpl(sr,order.id));
  d=await report();r=d.rows[0];assert.deepEqual([r.usable,r.inbound,r.projected,r.needAfter],[34,0,29,1]);assert.equal(d.incoming.length,0);
  assert.equal(d.lotRows.find(l=>l.lot==='RETURN').state,'Kapsam dışı depo');
  assert.equal(d.lotRows.find(l=>l.lot==='EX').state,'SKT geçmiş');
  const other=await user('b','admin','ikmal@b.test');assert.equal((await read(sr=>replenishmentOverview(sr),other)).rows.length,0);
  await assert.rejects(read(sr=>replenishmentOverview(sr,{days:366})),/SKT aralığı/);
});

test('İkmal merkezi: negatif lot ve tutarsız belge öneriyi durdurur, pasif ürün önerilmez',async t=>{
  const {write,read,product}=await setup(t);
  const {replenishmentOverview}=await import('../src/lib/replenishment.server.js');
  const {canOpen}=await import('../src/lib/permissions.js');
  await write(async sr=>{
    const w=(await sr.entities.Warehouse.filter({kind:'main'}))[0];
    const passive=await sr.entities.Product.create({code:'PAS',name:'Pasif ürün',is_active:false,min_stock:100});
    await sr.entities.StockMovement.create({product_id:passive.id,warehouse_id:w.id,qty:1,lot_no:'P'});
    await sr.entities.StockMovement.create({product_id:product.id,warehouse_id:w.id,qty:-1,lot_no:'NEG'});
    await sr.entities.PurchaseOrder.create({doc_no:'BAD',status:'approved',lines:[{product_id:product.id,qty:1,received_qty:2}]});
  });
  const d=await read(sr=>replenishmentOverview(sr));const r=d.rows.find(x=>x.id===product.id),p=d.rows.find(x=>x.code==='PAS');
  assert.equal(r.state,'İnceleme');assert.equal(r.needNow,null);assert.equal(r.needAfter,null);assert.equal(r.negative,1);assert.equal(d.issues.length,2);
  assert.equal(p.state,'Pasif');assert.equal(p.needAfter,null);
  assert.equal(canOpen({role:'procurement'},'/stok-planlama'),true);assert.equal(canOpen({role:'planning'},'/stok-planlama'),true);assert.equal(canOpen({role:'sales'},'/stok-planlama'),false);
});

test('Depo sayımı: bağımsız onay, lot farkı, 197/397 fişleri, şirket ayrımı ve tekrar engeli',async t=>{
  const {write,read,user,admin,product}=await setup(t);
  const {countBoard,startCount,saveCount,countAction}=await import('../src/lib/stock-count.server.js');
  const {stockLotsRaw}=await import('../src/lib/stock.server.js');
  const worker=await user('a','warehouse','sayim@a.test'),outside=await user('b','admin','sayim@b.test');
  const w=await read(async sr=>(await sr.entities.Warehouse.filter({kind:'main'}))[0]);
  await write(sr=>postStockImpl(sr,admin,{product_id:product.id,warehouse_id:w.id,qty:5,lot_no:'L2',movement_type:'goods_receipt'}));
  let s=await write(sr=>startCount(sr,worker,{warehouse_id:w.id,note:'Dönem sayımı'}),worker);
  assert.equal(s.lines.length,2);assert.equal('fingerprint' in s,false);
  await assert.rejects(write(sr=>startCount(sr,worker,{warehouse_id:w.id}),worker),/açık sayım/);
  await assert.rejects(write(sr=>countAction(sr,worker,{id:s.id,revision:s.revision,action:'submit'}),worker),/Tüm satırlar/);
  await assert.rejects(write(sr=>saveCount(sr,worker,{id:s.id,revision:s.revision,lines:[{line_no:1,counted:1.0001}]}),worker),/üç ondalık/);
  const lines=s.lines.map(l=>({line_no:l.line_no,counted:l.lot_no==='L'?18:7}));
  s=await write(sr=>saveCount(sr,worker,{id:s.id,revision:s.revision,lines}),worker);
  await assert.rejects(write(sr=>saveCount(sr,worker,{id:s.id,revision:1,lines}),worker),/güncellendi/);
  s=await write(sr=>countAction(sr,worker,{id:s.id,revision:s.revision,action:'submit'}),worker);
  await assert.rejects(write(sr=>countAction(sr,worker,{id:s.id,revision:s.revision,action:'approve'}),worker),/yetkisi/);
  assert.equal((await read(sr=>countBoard(sr,outside),outside)).sessions.length,0);
  await assert.rejects(write(sr=>countAction(sr,outside,{id:s.id,revision:s.revision,action:'approve'}),outside),/bulunamadı/);
  const approved=await write(sr=>countAction(sr,admin,{id:s.id,revision:s.revision,action:'approve'}));
  assert.equal(approved.status,'approved');assert.equal(approved.lines.filter(l=>l.movement_id).length,2);
  const lots=await read(sr=>stockLotsRaw(sr));assert.equal(lots.find(l=>l.lot_no==='L').qtyM,18000n);assert.equal(lots.find(l=>l.lot_no==='L2').qtyM,7000n);
  const journals=await read(sr=>sr.entities.JournalEntry.filter({source_id:{$in:approved.lines.map(l=>l.movement_id)}}));
  assert.equal(journals.length,2);assert.ok(journals.every(j=>j.total_debit===j.total_credit));assert.ok(journals.some(j=>j.lines.some(l=>l.account_code==='197'&&l.debit===40)));assert.ok(journals.some(j=>j.lines.some(l=>l.account_code==='397'&&l.credit===40)));
  await assert.rejects(write(sr=>countAction(sr,admin,{id:s.id,revision:approved.revision,action:'approve'})),/kapanmış/);
});

test('Depo sayımı: hareket sonrası eski sayım ve kendi onayı engellenir; kapalı dönem atomik geri alınır',async t=>{
  const {write,read,user,admin,product}=await setup(t);
  const {startCount,saveCount,countAction}=await import('../src/lib/stock-count.server.js');
  const {istanbulToday}=await import('../src/lib/stock.server.js');
  const {canOpen}=await import('../src/lib/permissions.js');
  const other=await user('a','admin','onay@a.test');
  const w=await read(async sr=>(await sr.entities.Warehouse.filter({kind:'main'}))[0]);
  const prepare=async()=>{let s=await write(sr=>startCount(sr,admin,{warehouse_id:w.id}));s=await write(sr=>saveCount(sr,admin,{id:s.id,revision:s.revision,lines:s.lines.map(l=>({line_no:l.line_no,counted:l.expected-1}))}));return write(sr=>countAction(sr,admin,{id:s.id,revision:s.revision,action:'submit'}));};
  let s=await prepare();await assert.rejects(write(sr=>countAction(sr,admin,{id:s.id,revision:s.revision,action:'approve'})),/Kendi/);
  await write(sr=>postStockImpl(sr,admin,{product_id:product.id,warehouse_id:w.id,qty:1,lot_no:'L',movement_type:'goods_receipt'}));
  await assert.rejects(write(sr=>countAction(sr,other,{id:s.id,revision:s.revision,action:'approve'}),other),/stok hareketi/);
  await write(sr=>countAction(sr,admin,{id:s.id,revision:s.revision,action:'cancel',reason:'Yeni hareket var'}));
  s=await prepare();const day=istanbulToday();
  const before=await read(sr=>sr.entities.StockMovement.filter());
  await write((sr,db)=>db.prepare('INSERT INTO closed_periods(company_id,from_date,to_date,actor_id,created_date) VALUES(?,?,?,?,?)').run('a',day,day,admin.id,new Date().toISOString()));
  await assert.rejects(write(sr=>countAction(sr,other,{id:s.id,revision:s.revision,action:'approve'}),other),/Kapalı dönem/);
  assert.deepEqual(await read(sr=>sr.entities.StockMovement.filter()),before);assert.equal((await read(sr=>sr.entities.StockCount.get(s.id))).status,'submitted');
  assert.equal(canOpen({role:'warehouse'},'/stok-sayim'),true);assert.equal(canOpen({role:'sales'},'/stok-sayim'),false);
});

test('Tedarikçi teklifleri: aynı sepet karşılaştırması, termin, bağımsız karar ve tek taslak sipariş',async t=>{
  const {write,read,user,admin,product}=await setup(t);
  const {startRFQ,addRFQBid,rfqAction,rfqBoard}=await import('../src/lib/supplier-rfq.server.js');
  const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');
  const buyer=await user('a','procurement','alici@a.test'),outside=await user('b','admin','teklif@b.test');
  const [a,b]=await write(async sr=>[await sr.entities.Party.create({code:'TA',legal_name:'Tedarikçi A',party_type:'supplier',is_active:true}),await sr.entities.Party.create({code:'TB',legal_name:'Tedarikçi B',party_type:'supplier',is_active:true})]);
  const day=istanbulToday(),required=addDays(day,5),later=addDays(day,9);
  let r=await write(sr=>startRFQ(sr,buyer,{title:'Toplu alım',required_date:required,lines:[{product_id:product.id,qty:5}]}),buyer);
  const input={id:r.id,revision:r.revision,party_id:a.id,reference:'T-A',valid_until:required,promised_date:required,prices:[{product_id:product.id,unit_cost:20}]};
  r=await write(sr=>addRFQBid(sr,buyer,input),buyer);assert.equal(r.bids[0].total_gross,120);
  await assert.rejects(write(sr=>addRFQBid(sr,buyer,{...input,revision:r.revision}),buyer),/tekrar/);
  r=await write(sr=>addRFQBid(sr,buyer,{...input,revision:r.revision,party_id:b.id,reference:'T-B',promised_date:later,prices:[{product_id:product.id,unit_cost:18}]}),buyer);assert.equal(r.bids[1].total_gross,108);
  const decide={id:r.id,revision:r.revision,action:'award',bid_no:1,reason:'Daha erken termin'};
  await assert.rejects(write(sr=>rfqAction(sr,buyer,decide),buyer),/yetkisi/);
  assert.equal((await read(sr=>rfqBoard(sr,outside),outside)).requests.length,0);
  await assert.rejects(write(sr=>rfqAction(sr,outside,decide),outside),/bulunamadı/);
  const result=await write(sr=>rfqAction(sr,admin,decide));
  const order=await read(sr=>sr.entities.PurchaseOrder.get(result.order_id));assert.equal(result.status,'awarded');assert.equal(order.status,'draft');assert.equal(order.rfq_id,r.id);assert.equal(order.promised_date,required);assert.equal(order.total_gross,120);assert.equal(order.party_id,a.id);
  await assert.rejects(write(sr=>rfqAction(sr,admin,{...decide,revision:result.revision})),/kapanmış/);assert.equal((await read(sr=>sr.entities.PurchaseOrder.filter())).length,1);
  const {canOpen}=await import('../src/lib/permissions.js');assert.equal(canOpen({role:'procurement'},'/tedarikci-teklifleri'),true);assert.equal(canOpen({role:'warehouse'},'/tedarikci-teklifleri'),false);
});

test('Tedarikçi teklifleri: eksik sepet, yanlış fiyat, kendi onayı, değişen KDV ve geri alma',async t=>{
  const {write,read,user,admin,product}=await setup(t);
  const {startRFQ,addRFQBid,rfqAction}=await import('../src/lib/supplier-rfq.server.js');
  const {istanbulToday}=await import('../src/lib/stock.server.js');const day=istanbulToday();
  const other=await user('a','admin','teklif-onay@a.test');
  const {p,v}=await write(async sr=>({p:await sr.entities.Product.create({code:'IKI',name:'İkinci',is_active:true,vat_rate:10}),v:await sr.entities.Party.create({code:'VEN',legal_name:'Tedarikçi',party_type:'supplier',is_active:true})}));
  let r=await write(sr=>startRFQ(sr,admin,{title:'İki ürün',required_date:day,lines:[{product_id:product.id,qty:1},{product_id:p.id,qty:2}]}));
  const input={id:r.id,revision:r.revision,party_id:v.id,reference:'Ref',valid_until:day,promised_date:day,prices:[{product_id:product.id,unit_cost:10},{product_id:p.id,unit_cost:5}]};
  await assert.rejects(write(sr=>addRFQBid(sr,admin,{...input,prices:[input.prices[0]]})),/Tüm talep/);
  await assert.rejects(write(sr=>addRFQBid(sr,admin,{...input,prices:[{...input.prices[0],unit_cost:1.001},input.prices[1]]})),/hassasiyeti/);
  r=await write(sr=>addRFQBid(sr,admin,input));assert.equal(r.bids[0].total_gross,23);
  const decide={id:r.id,revision:r.revision,action:'award',bid_no:1,reason:'En iyi teklif'};
  await assert.rejects(write(sr=>rfqAction(sr,admin,decide)),/Kendi talebinizi/);
  await write(sr=>sr.entities.Product.update(p.id,{vat_rate:20}));await assert.rejects(write(sr=>rfqAction(sr,other,decide),other),/vergi oranı/);
  assert.equal((await read(sr=>sr.entities.PurchaseOrder.filter())).length,0);assert.equal((await read(sr=>sr.entities.SupplierRFQ.get(r.id))).status,'open');
  const cancelled=await write(sr=>rfqAction(sr,other,{...decide,action:'cancel',reason:'Vergi oranı değişti'}),other);assert.equal(cancelled.status,'cancelled');
});

test('Sayım farkı: ikinci fiş hatasında ilk hareket ve yevmiye de geri alınır',async t=>{
  const {write,read,user,admin,product}=await setup(t);const {startCount,saveCount,countAction}=await import('../src/lib/stock-count.server.js');
  const worker=await user('a','warehouse','atomik@a.test');const w=await read(async sr=>(await sr.entities.Warehouse.filter({kind:'main'}))[0]);
  await write(sr=>postStockImpl(sr,admin,{product_id:product.id,warehouse_id:w.id,qty:5,lot_no:'L2',movement_type:'goods_receipt'}));
  let s=await write(sr=>startCount(sr,worker,{warehouse_id:w.id}),worker);
  s=await write(sr=>saveCount(sr,worker,{id:s.id,revision:s.revision,lines:s.lines.map(l=>({line_no:l.line_no,counted:l.expected+1}))}),worker);
  s=await write(sr=>countAction(sr,worker,{id:s.id,revision:s.revision,action:'submit'}),worker);
  const before=await read(async sr=>({stock:await sr.entities.StockMovement.filter(),journal:await sr.entities.JournalEntry.filter()}));
  await write((_,db)=>db.exec(`CREATE TRIGGER test_second_count BEFORE INSERT ON records WHEN NEW.entity='StockMovement' AND json_extract(NEW.data,'$.note') LIKE 'Sayım % / 2' BEGIN SELECT RAISE(ABORT,'Sentetik ikinci fiş hatası'); END;`));
  await assert.rejects(write(sr=>countAction(sr,admin,{id:s.id,revision:s.revision,action:'approve'})),/Sentetik ikinci fiş hatası/);
  assert.deepEqual(await read(async sr=>({stock:await sr.entities.StockMovement.filter(),journal:await sr.entities.JournalEntry.filter()})),before);
  assert.equal((await read(sr=>sr.entities.StockCount.get(s.id))).status,'submitted');
});

test('Teslim performansı: gerçek kısmi mal kabul, termin eksikliği, sipariş KPI ve şirket izolasyonu',async t=>{
  const {write,read,user,product}=await setup(t);
  const {deliveryPerformance}=await import('../src/lib/delivery-performance.server.js');
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl}=await import('../src/lib/purchase.server.js');
  const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');const day=istanbulToday(),earlier=addDays(day,-5);
  const vendor=await write(sr=>sr.entities.Party.create({code:'TDP',legal_name:'Termin tedarikçisi',party_type:'supplier',is_active:true}));
  const make=async promised=>write(async sr=>{const o=await createPurchaseOrderImpl(sr,{party_id:vendor.id,order_date:earlier,promised_date:promised??undefined,lines:[{product_id:product.id,qty:5,unit_cost:20}]});await approvePurchaseOrderImpl(sr,o.id);return o;});
  const onTime=await make(day),late=await make(addDays(day,-1)),unknown=await make(null),pending=await make(addDays(day,1));
  await write(sr=>receivePurchaseOrderImpl(sr,onTime.id));await write(sr=>receivePurchaseOrderImpl(sr,late.id,[{line_index:0,qty:2}]));await write(sr=>receivePurchaseOrderImpl(sr,unknown.id));
  let d=await read(sr=>deliveryPerformance(sr,{from:earlier,to:day}));assert.equal(d.rows.length,4);assert.equal(d.rows.find(x=>x.id===late.id).classification,'Gecikmiş açık');assert.equal(d.rows.find(x=>x.id===pending.id).classification,'Termin bekliyor');assert.equal(d.rows.find(x=>x.id===unknown.id).classification,'Termin yok');assert.equal(d.lines.find(x=>x.doc_no===late.doc_no).remaining,3);assert.equal(d.suppliers[0].rate,100);
  await write(sr=>receivePurchaseOrderImpl(sr,late.id));d=await read(sr=>deliveryPerformance(sr,{from:earlier,to:day}));assert.equal(d.rows.find(x=>x.id===late.id).classification,'Geç tamamlandı');assert.equal(d.lines.find(x=>x.doc_no===late.doc_no).received,5);assert.equal(d.suppliers[0].rate,50);
  const outside=await user('b','procurement','teslim@b.test');assert.equal((await read(sr=>deliveryPerformance(sr,{from:earlier,to:day}),outside)).rows.length,0);
  await write(sr=>sr.entities.PurchaseOrder.update(late.id,{lines:[{...late.lines[0],received_qty:4}]}));d=await read(sr=>deliveryPerformance(sr,{from:earlier,to:day}));assert.equal(d.issues.length,1);assert.equal(d.suppliers[0].rate,100);assert.equal(d.lines.some(x=>x.doc_no===late.doc_no),false);
});

test('Depo barkod sorgusu: ana/alternatif birim, gerçek lotlar, pasif tanım, çakışma ve şirket izolasyonu',async t=>{
  const {write,read,user,product}=await setup(t);const {warehouseScan}=await import('../src/lib/warehouse-scan.server.js');const {saveProductTrade}=await import('../src/lib/product-trade.server.js');const {canOpen}=await import('../src/lib/permissions.js');
  await write(sr=>sr.entities.Product.update(product.id,{barcode:'001234',unit:'adet'}));
  const u=await write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'koli',factor:12,is_active:true}));const b=await write(sr=>saveProductTrade(sr,'barcode',product.id,{barcode:'KOLI12',unit_id:u.id,is_active:true}));
  const worker=await user('a','warehouse','scan@a.test');const scan=code=>read(sr=>warehouseScan(sr,{barcode:code}),worker);
  const base=await scan('001234');assert.equal(base.factor,1);assert.equal(base.lots[0].qty,20);assert.equal(base.product.purchase_price,undefined);
  const alt=await scan('KOLI12');assert.equal(alt.factor,12);assert.equal(alt.unit,'koli');assert.equal(alt.lots[0].qty,20);assert.equal(await scan('1234'),null);
  const outside=await user('b','warehouse','scan@b.test');assert.equal(await read(sr=>warehouseScan(sr,{barcode:'001234'}),outside),null);
  await write(sr=>sr.entities.ProductBarcode.update(b.id,{is_active:false}));await assert.rejects(scan('KOLI12'),/Pasif/);
  await write(sr=>sr.entities.ProductBarcode.update(b.id,{barcode:'001234'}));await assert.rejects(scan('001234'),/çakışması/);
  assert.equal(canOpen(worker,'/depo-barkod'),true);assert.equal(canOpen({role:'sales'},'/depo-barkod'),false);assert.equal(canOpen({role:'procurement'},'/teslim-performansi'),true);
});


test('Alış siparişi: manuel termin kaydı, geçersiz tarih ve aynı ürünlü iki satırın bağımsız teslimi',async t=>{
  const {write,read,product}=await setup(t);
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl}=await import('../src/lib/purchase.server.js');const {deliveryPerformance}=await import('../src/lib/delivery-performance.server.js');const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');const day=istanbulToday();
  const v=await write(sr=>sr.entities.Party.create({code:'VD',legal_name:'Terminli satıcı',party_type:'supplier',is_active:true}));
  const input={party_id:v.id,lines:[{product_id:product.id,qty:2,unit_cost:20},{product_id:product.id,qty:3,unit_cost:21}]};
  await assert.rejects(write(sr=>createPurchaseOrderImpl(sr,{...input,promised_date:addDays(day,-1)})),/termin/);await assert.rejects(write(sr=>createPurchaseOrderImpl(sr,{...input,promised_date:'2026-02-30'})),/termin/);
  const order=await write(sr=>createPurchaseOrderImpl(sr,{...input,promised_date:day}));assert.equal(order.promised_date,day);await write(sr=>approvePurchaseOrderImpl(sr,order.id));
  await write(sr=>receivePurchaseOrderImpl(sr,order.id,[{line_index:1,qty:3}]));let d=await read(sr=>deliveryPerformance(sr,{from:day,to:day}));assert.equal(d.rows[0].completed_lines,1);assert.equal(d.rows[0].classification,'Termin bekliyor');assert.deepEqual(d.lines.map(l=>l.received),[0,3]);
  await write(sr=>receivePurchaseOrderImpl(sr,order.id));d=await read(sr=>deliveryPerformance(sr,{from:day,to:day}));assert.equal(d.rows[0].completed_lines,2);assert.equal(d.suppliers[0].rate,100);
});

test('Barkodlu transfer: gerçek birim dönüşümü, kaynak ve hedef raf, tekrar, yetki, izolasyon ve toplama kilidi',async t=>{
  const {write,read,user,product,party,admin}=await setup(t);const {warehouseScan,barcodeTransfer,barcodeDestinations}=await import('../src/lib/warehouse-scan.server.js');const {saveProductTrade}=await import('../src/lib/product-trade.server.js');const {addWarehouseLocation}=await import('../src/lib/location.server.js');const {warehouseTransfer}=await import('../src/lib/operations.server.js');
  const worker=await user('a','warehouse','move@a.test'),outsider=await user('b','warehouse','move@b.test');
  const [w]=await read(sr=>sr.entities.Warehouse.filter({kind:'main'}));
  const shelf=await write(sr=>addWarehouseLocation(sr,{warehouse_id:w.id,code:'A-01',name:'A rafı'}));
  const unit=await write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'koli',factor:12,is_active:true}));await write(sr=>saveProductTrade(sr,'barcode',product.id,{barcode:'TR12',unit_id:unit.id,is_active:true}));
  assert.equal((await read(sr=>barcodeDestinations(sr),worker)).locations[0].id,shelf.id);
  const input={barcode:'TR12',product_id:product.id,expected_unit:'koli',expected_factor:12,from_id:w.id,to_id:w.id,to_location_id:shelf.id,lot_no:'L',qty:1,reference:'BAR1'};
  const run=(data=input,actor=worker)=>write(sr=>barcodeTransfer(sr,actor,data),actor);
  await assert.rejects(run({...input,expected_factor:10}),/yeniden sorgulayın/);await assert.rejects(run({...input,qty:2}),/miktar yetersiz/);await assert.rejects(run({...input,qty:0.0001}),/Miktar/);
  await assert.rejects(run(input,{...worker,role:'planning'}),/yetkisi/);await assert.rejects(run(input,outsider),/yeniden sorgulayın/);
  const out=await run();assert.equal(out.qty,12);const scan=await read(sr=>warehouseScan(sr,{barcode:'TR12'}));assert.deepEqual(scan.lots.map(l=>[l.location_id,l.qty]).sort((a,b)=>a[1]-b[1]),[[null,8],[shelf.id,12]]);
  const moves=await read(sr=>sr.entities.StockMovement.filter({doc_no:out.doc_no}));assert.equal(moves.length,2);assert.equal(moves.reduce((n,m)=>n+m.total_cost,0),0);
  await assert.rejects(run({...input,qty:0.5}),/referansı/);
  const {createOrderImpl}=await import('../src/lib/sales.server.js');const {beginPicking}=await import('../src/lib/picking.server.js');
  const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:20,unit_price:50,discount_rate:0}]}));
  await write(sr=>beginPicking(sr,worker,order.id),worker);
  await assert.rejects(run({...input,qty:0.5,reference:'BAR2'}),/toplama emrine/);
  await assert.rejects(write(sr=>warehouseTransfer(sr,{product_id:product.id,from_id:w.id,to_id:w.id,from_location_id:shelf.id,lot_no:'L',qty:1,reference:'BAR3'})),/toplama emrine/);
});

test('Üretim maliyeti: sarf, normal/anormal fire, sıfır mamul, fiş mutabakatı ve şirket izolasyonu',async t=>{
  const {write,read,user,product,admin}=await setup(t);const {createBom,planWork,workAction,reviewWorkQuality}=await import('../src/lib/operations.server.js');const {productionCostOverview}=await import('../src/lib/production-cost.server.js');const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');const {canOpen}=await import('../src/lib/permissions.js');
  const day=istanbulToday(),op=await user('a','operator','cost-op@a.test'),planner=await user('a','planning','cost-plan@a.test');
  const {bom,warehouse}=await write(async sr=>{const finished=await sr.entities.Product.create({code:'MAMUL',name:'Mamul',is_active:true});const [warehouse]=await sr.entities.Warehouse.filter({kind:'main'});const bom=await createBom(sr,{product_id:finished.id,revision:'R',output_qty:1,lines:[{product_id:product.id,qty:1}]});return {bom,warehouse};});
  async function complete(accepted,loss){const job=await write(sr=>planWork(sr,{bom_id:bom.id,warehouse_id:warehouse.id,qty:4,operator_id:op.id,due_date:day,quality_required:true},admin));await write(sr=>workAction(sr,{id:job.id,action:'start'},op));await write(sr=>workAction(sr,{id:job.id,action:'complete',accepted_qty:accepted,rejected_qty:4-accepted,quality_note:'Sentetik kalite'},op));return write(sr=>reviewWorkQuality(sr,{id:job.id,decision:'approve',loss_type:loss,expense_code:loss==='abnormal'?'689':undefined},planner));}
  const normal=await complete(3,'normal'),abnormal=await complete(3,'abnormal'),all=await complete(0,'abnormal');
  const report=()=>read(sr=>productionCostOverview(sr,{from:day,to:day}),planner);
  const d=await report();assert.deepEqual(d.totals,{orders:3,verified:3,review:0,material:240,additional:0,inventory:140,waste:100});assert.equal(d.products[0].unit_cost,23.333333);assert.equal(d.rows.find(r=>r.id===all.id).unit_cost,null);assert.equal(d.details.length,5);
  const outsider=await user('b','planning','cost@b.test');assert.equal((await read(sr=>productionCostOverview(sr,{from:day,to:day}),outsider)).totals.orders,0);assert.equal(canOpen(op,'/uretim-maliyet'),false);assert.equal(canOpen(planner,'/uretim-maliyet'),true);
  assert.equal((await read(sr=>productionCostOverview(sr,{from:addDays(day,-1),to:addDays(day,-1)}))).totals.orders,0);
  await write(sr=>sr.entities.WorkOrder.update(normal.id,{finished_cost:1}));const [entry]=await read(sr=>sr.entities.JournalEntry.filter({source_id:abnormal.id+'-loss'}));await write(sr=>sr.entities.JournalEntry.update(entry.id,{total_debit:1}));const bad=await report();assert.equal(bad.issues.length,2);assert.equal(bad.totals.verified,1);assert.equal(bad.totals.material,80);assert.equal(bad.rows.find(r=>r.id===normal.id).material,null);
});

test('Barkodlu transfer: kapalı dönem, küsurat hassasiyeti ve ikinci hareket hatasında atomik geri alma',async t=>{
  const {write,read,admin,product}=await setup(t);const {barcodeTransfer}=await import('../src/lib/warehouse-scan.server.js');const {saveProductTrade}=await import('../src/lib/product-trade.server.js');const {addWarehouseLocation}=await import('../src/lib/location.server.js');const {istanbulToday}=await import('../src/lib/stock.server.js');
  const [w]=await read(sr=>sr.entities.Warehouse.filter({kind:'main'}));const shelf=await write(sr=>addWarehouseLocation(sr,{warehouse_id:w.id,code:'R-01',name:'Raf'}));const unit=await write(sr=>saveProductTrade(sr,'unit',product.id,{unit:'paket',factor:1.125,is_active:true}));await write(sr=>saveProductTrade(sr,'barcode',product.id,{barcode:'PACK',unit_id:unit.id,is_active:true}));
  const input={barcode:'PACK',product_id:product.id,expected_unit:'paket',expected_factor:1.125,from_id:w.id,to_id:w.id,to_location_id:shelf.id,lot_no:'L',qty:2,reference:'PACK-1'};
  const before=await read(async sr=>({moves:await sr.entities.StockMovement.filter(),transfers:await sr.entities.WarehouseTransfer.filter()}));
  await assert.rejects(write(sr=>barcodeTransfer(sr,admin,{...input,qty:0.001})),/hassasiyet/);
  await write((_,db)=>db.exec(`CREATE TRIGGER test_barcode_move BEFORE INSERT ON records WHEN NEW.entity='StockMovement' AND json_extract(NEW.data,'$.movement_type')='transfer_in' BEGIN SELECT RAISE(ABORT,'Sentetik hedef hareketi hatası'); END;`));
  await assert.rejects(write(sr=>barcodeTransfer(sr,admin,input)),/Sentetik hedef hareketi/);
  assert.deepEqual(await read(async sr=>({moves:await sr.entities.StockMovement.filter(),transfers:await sr.entities.WarehouseTransfer.filter()})),before);
  const day=istanbulToday();await write((_,db)=>{db.exec('DROP TRIGGER test_barcode_move');db.prepare('INSERT INTO closed_periods VALUES(?,?,?,?,?)').run(admin.company_id,day,day,admin.id,new Date().toISOString());});
  await assert.rejects(write(sr=>barcodeTransfer(sr,admin,input)),/Kapalı dönem/);
  assert.deepEqual(await read(async sr=>({moves:await sr.entities.StockMovement.filter(),transfers:await sr.entities.WarehouseTransfer.filter()})),before);
});

test('Nakit planı: gerçek fatura/tahsilat/ödeme, vade, senaryo, kasa bakiyesi ve şirket kapsamı',async t=>{
  const {party,product,admin,bank,write,read,user}=await setup(t);
  const {cashPlan}=await import('../src/lib/cash-plan.server.js');const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');const {createOrderImpl,invoiceOrderImpl}=await import('../src/lib/sales.server.js');const {createCollectionImpl}=await import('../src/lib/finance.server.js');const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl,payPurchaseInvoiceImpl}=await import('../src/lib/purchase.server.js');const {canOpen}=await import('../src/lib/permissions.js');
  const day=istanbulToday(),vendor=await write(sr=>sr.entities.Party.create({code:'NKT',legal_name:'Satıcı',party_type:'supplier',payment_term_days:2,is_active:true}));
  const sale=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:4,unit_price:50,discount_rate:0}]}));const inv=await write(sr=>invoiceOrderImpl(sr,sale.id));
  await write(sr=>createCollectionImpl(sr,{party_id:party.id,method:'cash',amount:60,allocations:[{invoice_id:inv.id,amount:60}]}));await write(sr=>sr.entities.SalesInvoice.update(inv.id,{due_date:addDays(day,-1)}));
  const po=await write(sr=>createPurchaseOrderImpl(sr,{party_id:vendor.id,lines:[{product_id:product.id,qty:10,unit_cost:20}]}));await write(sr=>approvePurchaseOrderImpl(sr,po.id));await write(sr=>receivePurchaseOrderImpl(sr,po.id));await write(sr=>invoicePurchaseOrderImpl(sr,po.id));const [pi]=await read(sr=>sr.entities.PurchaseInvoice.filter({order_id:po.id}));await write(sr=>payPurchaseInvoiceImpl(sr,{id:pi.id,amount:40,cash_account_id:bank.id}));
  await write(sr=>sr.entities.PurchaseInvoice.update(pi.id,{due_date:addDays(day,2)}));
  const run=(collectionPercent=50,actor=admin)=>read(sr=>cashPlan(sr,{days:7,collectionPercent},day),actor);const r=await run();assert.equal(r.ready,true);assert.deepEqual(r.totals,{opening:20,incoming:90,outgoing:200,closing:-90,minimum:-90,shortfall:90});assert.equal(r.rows[0].balance,110);assert.equal(r.rows[2].balance,-90);assert.equal(r.details.find(d=>d.kind==='Tahsilat').overdue,'Evet');assert.equal((await run(100)).totals.closing,0);assert.equal((await run(0)).totals.closing,-180);
  const outsider=await user('b','finance','plan@b.test');assert.equal((await run(100,outsider)).totals.closing,0);assert.equal(canOpen(outsider,'/nakit-planlama'),true);assert.equal(canOpen({role:'sales_manager'},'/nakit-planlama'),false);assert.equal(canOpen({role:'procurement'},'/nakit-planlama'),false);await assert.rejects(run(101),/geçersiz/);
});

test('Nakit planı: vadesiz/döviz/ileri vade ayrımı, iade alacağı ve bozuk/ileri tarihli kayıtta plan durur',async t=>{
  const {write,read,party,bank}=await setup(t);const {cashPlan}=await import('../src/lib/cash-plan.server.js');const {istanbulToday,addDays}=await import('../src/lib/stock.server.js');const day=istanbulToday();
  const {bad,pi}=await write(async sr=>{const create=(doc_no,due_date,extra={})=>sr.entities.SalesInvoice.create({doc_no,party_id:party.id,invoice_date:day,due_date,status:'posted',total_gross:50,...extra});await create('VADESIZ',null);await create('DOVIZ',day,{currency:'EUR'});await create('SONRA',addDays(day,9));const bad=await create('KONTROL',day,{paid_amount:51});const pi=await sr.entities.PurchaseInvoice.create({doc_no:'P01',party_id:party.id,invoice_date:day,due_date:day,status:'posted',total_gross:100,paid_amount:100,returned_amount:20,refund_due_amount:20,refunded_amount:0});await sr.entities.PurchaseReturn.create({doc_no:'I01',party_id:party.id,invoice_id:pi.id,return_date:day,status:'posted',refund_due_amount:20,refunded_amount:0});await sr.entities.ForeignMovement.create({account_id:bank.id,currency:'EUR',movement_date:day});return {bad,pi};});
  const run=()=>read(sr=>cashPlan(sr,{days:7,collectionPercent:100},day));let d=await run();assert.equal(d.ready,false);assert.equal(d.rows.length,0);assert.equal(d.totals,null);assert.equal(d.issues.length,1);assert.equal(d.accounts.find(a=>a.id===bank.id).balance,null);assert.equal(d.accounts.find(a=>a.id===bank.id).status,'Döviz hareketli hesap');assert.deepEqual(d.excluded.map(x=>x.reason).sort(),['Dövizli belge','Geri ödeme vadesi belirsiz','Plan dönemi dışında','Vade belirsiz'].sort());
  await write(sr=>sr.entities.SalesInvoice.update(bad.id,{paid_amount:50}));d=await run();assert.equal(d.ready,true);assert.equal(d.totals.outgoing,0);assert.equal(d.totals.incoming,0);assert.equal(d.excluded.find(x=>x.kind==='Tedarikçi iade alacağı').open,20);await write(sr=>sr.entities.PurchaseInvoice.update(pi.id,{invoice_date:addDays(day,1)}));assert.equal((await run()).ready,false);
  await write(sr=>sr.entities.PurchaseInvoice.update(pi.id,{invoice_date:day}));await write(sr=>sr.entities.CashMovement.create({doc_no:'FUTURE',account_id:bank.id,movement_date:addDays(day,1),direction:'out',amount:10}));assert.equal((await run()).ready,false);
});

test('Üretim ek maliyet senaryosu: gerçek mutabık iş emri, kuruş hassasiyeti, sıfır kabul, izolasyon ve kayıt değişmezliği',async t=>{
  const {write,read,admin,product,user}=await setup(t);const {createBom,planWork,workAction,reviewWorkQuality}=await import('../src/lib/operations.server.js');const {productionCostScenario}=await import('../src/lib/production-cost.server.js');const {istanbulToday}=await import('../src/lib/stock.server.js');const day=istanbulToday(),op=await user('a','operator','extra-op@a.test'),planner=await user('a','planning','extra-plan@a.test');
  const {bom,warehouse}=await write(async sr=>{const f=await sr.entities.Product.create({code:'F01',name:'Mamul',is_active:true});const [warehouse]=await sr.entities.Warehouse.filter({kind:'main'});const bom=await createBom(sr,{product_id:f.id,revision:'R',output_qty:1,lines:[{product_id:product.id,qty:1}]});return {bom,warehouse};});
  async function complete(accepted){const j=await write(sr=>planWork(sr,{bom_id:bom.id,warehouse_id:warehouse.id,qty:4,operator_id:op.id,due_date:day,quality_required:true},admin));await write(sr=>workAction(sr,{id:j.id,action:'start'},op));await write(sr=>workAction(sr,{id:j.id,action:'complete',accepted_qty:accepted,rejected_qty:4-accepted,quality_note:'Sentetik kalite'},op));return write(sr=>reviewWorkQuality(sr,{id:j.id,decision:'approve',loss_type:'abnormal',expense_code:'689'},planner));}
  const job=await complete(3),zero=await complete(0);const input={id:job.id,from:day,to:day,labor:12.34,machine:10,overhead:7.66};const snapshot=()=>read(async sr=>({jobs:await sr.entities.WorkOrder.filter(),moves:await sr.entities.StockMovement.filter(),journals:await sr.entities.JournalEntry.filter()}));const before=await snapshot();const run=(data=input,actor=planner)=>read(sr=>productionCostScenario(sr,data,day),actor);const r=await run();assert.equal(r.material,60);assert.equal(r.additional,30);assert.equal(r.total,90);assert.equal(r.unit_cost,30);assert.deepEqual(await snapshot(),before);await assert.rejects(run({...input,labor:0.001}),/geçersiz/);await assert.rejects(run({...input,labor:-1}),/negatif/);await assert.rejects(run({...input,id:zero.id}),/Mutabık/);const outside=await user('b','planning','extra@b.test');await assert.rejects(run(input,outside),/Mutabık/);await write(sr=>sr.entities.WorkOrder.update(job.id,{finished_cost:1}));await assert.rejects(run(),/Mutabık/);
});

const budget = await import("../src/lib/budget.server.js");
const budgetPeriod = "2026-11";

async function budgetFixture(t) {
  const fixture = await setup(t);
  const { write } = fixture;
  const dimensions = await write(async store => {
    const department = await budget.saveBudgetDimension(store, { kind: "department", code: "ops", name: "Operasyon" });
    const center = await budget.saveBudgetDimension(store, { kind: "center", code: "depo", name: "Depo", department_id: department.id });
    return { department, center };
  });
  return { ...fixture, ...dimensions };
}

test("Bütçe teklif ve revizyonu bağımsız onay, red, eski sürüm ve tek bekleyen revizyon kurallarına uyar", async t => {
  const { admin, user, write, read, center, department } = await budgetFixture(t);
  const reviewer = await user("a", "executive", "budget-review@a.test");
  const foreign = await user("b", "finance", "budget@b.test");
  const input = { month: budgetPeriod, center_id: center.id, account_code: "770", amount: "100.10", reason: "İlk bütçe", base_revision: 0 };
  const submit = (fields = {}, actor = admin) => write(store => budget.submitBudget(store, actor, { ...input, ...fields }), actor);
  const decide = (row, approve, actor = reviewer) => write(store =>
    budget.reviewBudget(store, actor, { id: row.id, approve, reason: "Kontrol edildi" }), actor);
  const report = (actor = admin) => read(store => budget.budgetReport(store, budgetPeriod), actor);

  await assert.rejects(submit({ account_code: "100" }), /gider hesabı/);
  await assert.rejects(submit({}, foreign), /Kayıt bulunamadı/);
  await assert.rejects(write(store => budget.saveBudgetDimension(store, { kind: "center", code: "DEP", name: "Depo", department_id: department.id }), foreign), /Kayıt bulunamadı/);
  const [first] = await Promise.allSettled([submit(), submit()]);
  assert.equal(first.status, "fulfilled");
  assert.equal((await report()).revisions.length, 1);
  assert.equal((await report()).rows[0].budget, null);
  await assert.rejects(submit({ base_revision: 1 }), /bekleyen/);
  await assert.rejects(decide(first.value, true, admin), /Kendi/);
  await assert.rejects(decide(first.value, true, foreign), /Kayıt bulunamadı/);
  await decide(first.value, true);
  await assert.rejects(decide(first.value, true), /değerlendirildi/);
  assert.equal((await report()).totals.budget, 100.10);
  await assert.rejects(submit(), /geçmişi değişti/);
  const second = await submit({ amount: "200", base_revision: 1, reason: "Revizyon iki" });
  assert.equal((await report()).totals.budget, 100.10);
  await decide(second, false);
  assert.equal((await report()).totals.budget, 100.10);
  const third = await submit({ amount: "150.25", base_revision: 2, reason: "Revizyon üç" });
  await decide(third, true);
  const current = await report();
  assert.equal(current.totals.budget, 150.25);
  assert.equal(current.rows[0].approved, 3);
  assert.equal(current.revisions.length, 3);
  assert.deepEqual((await report(foreign)).rows, []);
});

test("Bütçe gerçekleşeni, atanmamış ve bütçesiz gideri uzlaştırır; yevmiye değişmeden atama denetlenir", async t => {
  const { write, read, admin, user, center } = await budgetFixture(t);
  const { postJournal } = await import("../src/lib/accounting.server.js");
  const reviewer = await user("a", "executive", "variance-review@a.test");
  const row = await write(store => budget.submitBudget(store, admin, {
    month: budgetPeriod, center_id: center.id, account_code: "770", amount: "100.10", reason: "Dönem planı", base_revision: 0,
  }));
  await write(store => budget.reviewBudget(store, reviewer, { id: row.id, approve: true, reason: "Uygun" }), reviewer);
  const [charge, credit] = await write(async store => [
    await postJournal(store, { entry_date: budgetPeriod + "-05", description: "Gider", lines: [
      { account_code: "770", debit: 130.33, credit: 0 }, { account_code: "780", debit: 20, credit: 0 },
      { account_code: "100", debit: 0, credit: 150.33 },
    ] }),
    await postJournal(store, { entry_date: budgetPeriod + "-06", description: "Ters kayıt", lines: [
      { account_code: "770", debit: 0, credit: 10.11 }, { account_code: "100", debit: 10.11, credit: 0 },
    ] }),
  ]);
  const assign = (entry, index, to = center.id, previous = null) => write(store => budget.classifyBudgetLine(store, {
    journal_id: entry.id, line_index: index, center_id: to, previous_center_id: previous, reason: "Kaynak belge kontrolü",
  }));
  await assert.rejects(assign(charge, 2), /gider satırı/);
  await assign(charge, 0);
  await assign(credit, 0);
  await assert.rejects(assign(credit, 0), /ataması değişti/);
  const report = await read(store => budget.budgetReport(store, budgetPeriod));
  assert.deepEqual(report.totals, { budget: 100.10, actual: 140.22, covered: 120.22, outside: 20, unassigned: 20, variance: -20.12, reserved: 0, available: -20.12 });
  assert.equal(report.rows.find(row => row.center_id === center.id).status, "Aşım");
  assert.equal(report.details.length, 3);
  assert.deepEqual(await read(store => store.entities.JournalEntry.get(charge.id)), charge);
  assert.deepEqual(await read(store => store.entities.JournalEntry.get(credit.id)), credit);
  await assign(charge, 0, null, center.id);
  const auditCount = await read((_, db) => db.prepare("SELECT COUNT(*) n FROM audit_log WHERE entity='JournalCostCenter'").get().n);
  assert.equal(auditCount, 3);
  assert.equal((await read(store => budget.budgetReport(store, "2026-10"))).totals.actual, 0);
});

test("Personel masraf merkezi şirket kapsamlıdır; eski alan ve kesintili bordro taslağının kayıt anı korunur", async t => {
  const { write, read, center, department, user, admin } = await budgetFixture(t);
  const { addPersonnel, assignPersonnelCenter, preparePayroll } = await import("../src/lib/workforce.server.js");
  const foreign = await user("b", "hr", "dimension-hr@b.test");
  const worker = await write(store => addPersonnel(store, { code: "P-R34", name: "Sentetik", department: "Eski bölüm", start_date: "2025-01-01" }));
  const foreignWorker = await write(store => addPersonnel(store, { code: "P-R34", name: "Sentetik", department: "Eski bölüm", start_date: "2025-01-01" }), foreign);
  await assert.rejects(write(store => assignPersonnelCenter(store, {
    id: foreignWorker.id, center_id: center.id, previous_center_id: null, reason: "Şirket dışı",
  }), foreign), /Kayıt bulunamadı/);
  await write(store => assignPersonnelCenter(store, { id: worker.id, center_id: center.id, previous_center_id: null, reason: "Görev ataması" }));
  const draft = await write(store => preparePayroll(store, admin, { personnel_id: worker.id, month: "2025-01", gross: 100.11, deductions: 20.02 }));
  await write(store => assignPersonnelCenter(store, { id: worker.id, center_id: null, previous_center_id: center.id, reason: "Görev bitti" }));
  assert.equal(draft.net, 80.09);
  assert.equal(draft.cost_center_code, center.code);
  assert.equal(draft.department_code, department.code);
  assert.equal((await read(store => store.entities.Personnel.get(worker.id))).department, "Eski bölüm");
  assert.deepEqual(await read(store => store.entities.PayrollDraft.get(draft.id)), draft);
});

test("Bütçe yönetim kilidi: bekleyen onay, stale sürüm, işlem geçmişi, sınıflandırma ve şirket ayrımı", async t => {
  const { write, read, admin, user, center } = await budgetFixture(t);
  const reviewer = await user("a", "executive", "period-review@a.test");
  const foreign = await user("b", "executive", "period-other@b.test");
  const { permits } = await import("../src/lib/permissions.js");
  assert.equal(permits(reviewer, "budget:approve"), true);
  assert.equal(permits({role: "finance"}, "budget:approve"), false);
  const input = { month: budgetPeriod, center_id: center.id, account_code: "770", amount: "100", reason: "Başlangıç bütçesi", base_revision: 0 };
  const lock = (locked, base_version, actor = reviewer) => write(store => budget.setBudgetPeriod(store, actor, { month: budgetPeriod, locked, base_version, reason: "Yönetim kararı" }), actor);
  const proposal = await write(store => budget.submitBudget(store, admin, input));
  await assert.rejects(lock(true, 0), /bekleyen/);
  await write(store => budget.reviewBudget(store, reviewer, { id: proposal.id, approve: true, reason: "Uygun" }), reviewer);
  await lock(true, 0);
  await assert.rejects(lock(false, 0), /durumu değişti/);
  await assert.rejects(write(store => budget.submitBudget(store, admin, { ...input, base_revision: 1 })), /kilitli/);
  const { postJournal } = await import("../src/lib/accounting.server.js");
  const journal = await write(store => postJournal(store, { entry_date: budgetPeriod + "-02", description: "Gider", lines: [{ account_code: "770", debit: 10, credit: 0 }, { account_code: "100", debit: 0, credit: 10 }] }));
  const assign = () => write(store => budget.classifyBudgetLine(store, { journal_id: journal.id, line_index: 0, center_id: center.id, previous_center_id: null, reason: "Masraf ataması" }));
  await assert.rejects(assign(), /kilitli/);
  const report = () => read(store => budget.budgetReport(store, budgetPeriod));
  assert.equal((await report()).totals.unassigned, 10);
  assert.equal((await read(store => budget.budgetReport(store, budgetPeriod), foreign)).period.locked, false);
  await lock(false, 1);
  await assign();
  const after = await report();
  assert.equal(after.period.locked, false);
  assert.deepEqual(after.period.history.map(row => row.version), [2, 1]);
  assert.equal(after.totals.covered, 10);
  assert.deepEqual(await read(store => store.entities.JournalEntry.get(journal.id)), journal);
});

test("Yıllık bütçe özeti 12 dönem, son onaylı revizyon, negatif gider ve şirket kapsamını korur", async t => {
  const { write, read, admin, user, center } = await budgetFixture(t);
  const reviewer = await user("a", "executive", "annual-review@a.test");
  const foreign = await user("b", "executive", "annual-other@b.test");
  const proposal = async (month, amount, base_revision = 0) => write(store => budget.submitBudget(store, admin, { month, center_id: center.id, account_code: "770", amount, reason: "Yıllık plan", base_revision }));
  const approve = row => write(store => budget.reviewBudget(store, reviewer, { id: row.id, approve: true, reason: "Onay" }), reviewer);
  await approve(await proposal("2026-01", "100.10"));
  await proposal("2026-01", "999.99", 1);
  await approve(await proposal("2026-02", "200.20"));
  await approve(await proposal("2025-12", "500"));
  const { postJournal } = await import("../src/lib/accounting.server.js");
  const create = (date, debit, credit) => write(store => postJournal(store, { entry_date: date, description: "Gider", lines: [{ account_code: "770", debit, credit }, { account_code: "100", debit: credit, credit: debit }] }));
  for (const journal of [await create("2026-01-03", 120.12, 0), await create("2026-02-03", 0, 10.01)]) {
    await write(store => budget.classifyBudgetLine(store, { journal_id: journal.id, line_index: 0, center_id: center.id, previous_center_id: null, reason: "Yıllık masraf" }));
  }
  await create("2026-03-01", 20.03, 0);
  await write(store => budget.setBudgetPeriod(store, reviewer, { month: "2026-02", locked: true, reason: "Dönem kontrolü", base_version: 0 }), reviewer);
  const data = await read(store => budget.annualBudgetReport(store, "2026"));
  assert.equal(data.rows.length, 12);
  assert.deepEqual(data.totals, { budget: 300.30, actual: 130.14, covered: 110.11, outside: 20.03, unassigned: 20.03, variance: 190.19, reserved: 0, available: 190.19 });
  assert.equal(data.rows[0].pending_revisions, 1);
  assert.equal(data.rows[1].locked, true);
  assert.equal(data.rows[1].actual, -10.01);
  assert.equal((await read(store => budget.annualBudgetReport(store, "2026"), foreign)).totals.budget, 0);
  await assert.rejects(read(store => budget.annualBudgetReport(store, "26")), /Geçersiz/);
});

test("Seri mal kabul, raf transferi, irsaliye faturası, iade ve ters kayıt aynı birimi izler", async t => {
  const {admin,party,write,read,user}=await setup(t);
  const stock=await import("../src/lib/stock.server.js");
  const serial=await import("../src/lib/stock-serial.server.js");
  const purchase=await import("../src/lib/purchase.server.js");
  const {returnPurchaseInvoiceImpl}=await import("../src/lib/purchase-return.server.js");
  const {warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {createOrderImpl,invoiceOrderImpl,cancelInvoiceImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl,createReturnImpl}=await import("../src/lib/sales-docs.server.js");
  const {invoiceDelivery}=await import("../src/lib/dispatch-invoice.server.js");
  const {reverseSalesReturn}=await import("../src/lib/sales-return-correction.server.js");
  const {product,main,shelf,po}=await write(async sr=>{
    const product=await sr.entities.Product.create({code:"SERIAL",name:"Seri ürün",is_active:true,purchase_price:10,vat_rate:20});
    const main=await stock.warehouseByKind(sr,"main");
    const shelf=await sr.entities.WarehouseLocation.create({warehouse_id:main.id,code:"SER-RAF",is_active:true});
    const supplier=await sr.entities.Party.create({code:"SER-TED",legal_name:"Tedarikçi",party_type:"supplier",is_active:true});
    const po=await purchase.createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:3,unit_cost:10.015}]});
    await purchase.approvePurchaseOrderImpl(sr,po.id);
    return {product,main,shelf,po};
  });
  const receive=serials=>write(sr=>purchase.receivePurchaseOrderImpl(sr,po.id,[{line_index:0,qty:serials.length,serials}]));
  await receive(["a-01"]);
  await assert.rejects(receive(["new","A-01"]),/daha önce/);
  assert.equal((await read(sr=>sr.entities.PurchaseOrder.get(po.id))).lines[0].received_qty,1);
  const history=(serial_no,actor=admin)=>read(sr=>serial.stockSerialHistory(sr,{product_id:product.id,serial_no}),actor);
  assert.deepEqual(await history("NEW"),[]);
  await receive(["B-01","C-01"]);
  const bill=await write(sr=>purchase.invoicePurchaseOrderImpl(sr,po.id));
  const [purchaseInvoice]=await read(sr=>sr.entities.PurchaseInvoice.filter({doc_no:bill.doc_no}));
  const purchaseReturn={id:purchaseInvoice.id,line_index:0,qty:1,reference:"IADE-TED"};
  await assert.rejects(write(sr=>returnPurchaseInvoiceImpl(sr,{...purchaseReturn,serials:["YOK"]})),/asıl alış satırı/);
  await write(sr=>returnPurchaseInvoiceImpl(sr,{...purchaseReturn,serials:["B-01"]}));
  const transfer={product_id:product.id,from_id:main.id,to_id:main.id,to_location_id:shelf.id,lot_no:"SER-A-01",reference:"SER-TR"};
  await assert.rejects(write(sr=>warehouseTransfer(sr,{...transfer,qty:.5})),/bir adet/);
  await write(sr=>warehouseTransfer(sr,{...transfer,qty:1}));
  const order=()=>write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50}]}));
  const first=await order();
  const note=await write(sr=>deliverOrderImpl(sr,first.id));
  const invoice=await write(sr=>invoiceDelivery(sr,note.id));
  const returnSale=serials=>write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1,serials}]}));
  await assert.rejects(returnSale(["C-01"]),/iade edilebilir/);
  await assert.rejects(returnSale([]),/iade edilebilir/);
  const ret=await returnSale(["a-01"]);
  await write(sr=>reverseSalesReturn(sr,{id:ret.id,reference:"SER-DUZ",reason:"Fiziksel teslim düzeltmesi"}));
  await returnSale(["A-01"]);
  const next=await order();
  const direct=await write(sr=>invoiceOrderImpl(sr,next.id));
  await write(sr=>cancelInvoiceImpl(sr,direct.id,"Seri stok iptal denemesi"));
  assert.deepEqual((await history("a-01")).map(m=>m.type),[
    "customer_return_in","sales_return_reversal_out","customer_return_in","sale_issue","transfer_in","transfer_out","goods_receipt",
  ]);
  assert.equal((await history("B-01"))[0].type,"purchase_return_out");
  assert.equal((await history("C-01"))[0].type,"customer_return_in");
  const outsider=await user("b","warehouse","serial-outsider@b.test");
  assert.deepEqual(await history("A-01",outsider),[]);
});

test("Seri üretim sarfı, kaliteyle mamul girişi, maliyet mutabakatı ve onaylı sayım", async t => {
  const {write,read,user,admin}=await setup(t);
  const stock=await import("../src/lib/stock.server.js");
  const {stockSerialHistory}=await import("../src/lib/stock-serial.server.js");
  const {createBom,planWork,workAction,reviewWorkQuality}=await import("../src/lib/operations.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const {startCount,saveCount,countAction}=await import("../src/lib/stock-count.server.js");
  const operator=await user("a","operator","serial-op@a.test");
  const warehouseUser=await user("a","warehouse","serial-count@a.test");
  const day=stock.istanbulToday();
  const {material,finished,warehouse,job}=await write(async sr=>{
    const warehouse=await stock.warehouseByKind(sr,"main");
    const material=await sr.entities.Product.create({code:"SER-SARF",name:"Seri sarf",is_active:true,purchase_price:12});
    const finished=await sr.entities.Product.create({code:"SER-MAMUL",name:"Seri mamul",is_active:true});
    await postStockImpl(sr,admin,{product_id:material.id,warehouse_id:warehouse.id,qty:1,lot_no:"GIRIS",movement_type:"goods_receipt",serial_no:"RM-1"});
    const bom=await createBom(sr,{product_id:finished.id,revision:"1",output_qty:2,lines:[{product_id:material.id,qty:1}]});
    const job=await planWork(sr,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:operator.id,qty:2,due_date:day,quality_required:true},admin);
    return {material,finished,warehouse,job};
  });
  await write(sr=>workAction(sr,{id:job.id,action:"start"},operator),operator);
  const finish={id:job.id,action:"complete",accepted_qty:2,rejected_qty:0,serials:["FG-1","FG-2"]};
  await assert.rejects(write(sr=>workAction(sr,{...finish,serials:["fg-1","FG-1"]},operator),operator),/farklı/);
  await write(sr=>workAction(sr,finish,operator),operator);
  await write(sr=>reviewWorkQuality(sr,{id:job.id,decision:"approve"},admin));
  const costs=await read(sr=>productionCostOverview(sr,{from:day,to:day}));
  assert.equal(costs.totals.verified,1);
  assert.equal(costs.totals.inventory,12);
  assert.equal((await read(sr=>stockSerialHistory(sr,{product_id:material.id,serial_no:"RM-1"})))[0].type,"production_issue");
  let count=await write(sr=>startCount(sr,warehouseUser,{warehouse_id:warehouse.id}),warehouseUser);
  const line=count.lines.find(l=>l.serial_no==="FG-1");
  assert(line);
  const save=lines=>write(sr=>saveCount(sr,warehouseUser,{id:count.id,revision:count.revision,lines}),warehouseUser);
  await assert.rejects(save([{line_no:line.line_no,counted:.25}]),/0 veya 1/);
  count=await save(count.lines.map(l=>({line_no:l.line_no,counted:l.line_no===line.line_no?0:l.expected})));
  count=await write(sr=>countAction(sr,warehouseUser,{id:count.id,revision:count.revision,action:"submit"}),warehouseUser);
  await write(sr=>countAction(sr,admin,{id:count.id,revision:count.revision,action:"approve"}));
  assert.equal((await read(sr=>stockSerialHistory(sr,{product_id:finished.id,serial_no:"FG-1"})))[0].type,"count_loss");
});

test("FEFO, seri birimi bölmeden aynı üründeki normal lotu kullanır", async () => {
  const {allocateFefo}=await import("../src/lib/stock.server.js");
  const ordinary={product_id:"p",qtyM:500n,expiry_date:"2027-01-01"};
  const serial={product_id:"p",qtyM:1000n,serial_no:"A"};
  const moves=allocateFefo([ordinary,serial],"p",1400n,today,"Ürün");
  assert.deepEqual(moves.map(m=>m.qtyM),[400n,1000n]);
  assert.throws(()=>allocateFefo([serial],"p",500n,today,"Ürün"),/bölünemez/);
});

test("Harcama talebi görev ayrılığı ile onaylanır; kasa ve yevmiye yalnız kesin kayıtta oluşur", async t=>{
  const {write,read,user,admin,bank}=await setup(t);
  const finance=await user("a","finance","spend-finance@a.test");
  const executive=await user("a","executive","spend-exec@a.test");
  const outsider=await user("b","executive","spend-outside@b.test");
  const {createExpenseImpl,expenseApprovalAction}=await import("../src/lib/cash.server.js");
  const expense=await write(sr=>createExpenseImpl(sr,{cash_account_id:bank.id,category:"office",
    description:"Sentetik gider talebi",amount:42.25,approval_mode:"request"},finance),finance);
  const action=(actor,action,id=expense.id)=>write(sr=>expenseApprovalAction(sr,actor,{id,action,reason:"Belge kontrol edildi"}),actor);
  const journals=()=>read(sr=>sr.entities.JournalEntry.filter({source:"expense",source_id:expense.id}));
  assert.equal(expense.status,"pending_approval");
  await assert.rejects(action(finance,"post"),/Yalnız onaylanmış/);
  await assert.rejects(action(finance,"approve"),/yetkisi/);
  await assert.rejects(action(outsider,"approve"),/bulunamadı/);
  const own=await write(sr=>createExpenseImpl(sr,{cash_account_id:bank.id,category:"office",
    description:"Reddedilen sentetik talep",amount:15,approval_mode:"request"},admin));
  await assert.rejects(action(admin,"approve",own.id),/Kendi/);
  assert.equal((await action(executive,"reject",own.id)).status,"rejected");
  assert.equal((await action(executive,"approve")).status,"approved");
  await assert.rejects(action(executive,"post"),/yetkisi/);
  assert.equal((await journals()).length,0);
  assert.equal((await action(finance,"post")).status,"posted");
  await assert.rejects(action(finance,"post"),/Yalnız onaylanmış/);
  assert.equal((await journals()).length,1);
  const movements=await read(sr=>sr.entities.CashMovement.filter({source:"expense"}));
  assert.deepEqual(movements.map(m=>m.amount),[42.25]);
});

test("Bütçe rezervasyonu eşzamanlı aşımı önler, ret/iptal serbest bırakır ve kesin kayıt bir kez gerçekleşir", async t=>{
  const {write,read,user,bank}=await setup(t);
  const budget=await import("../src/lib/budget.server.js");
  const {createExpenseImpl,expenseApprovalAction}=await import("../src/lib/cash.server.js");
  const finance=await user("a","finance","r37-finance@a.test");
  const executive=await user("a","executive","r37-executive@a.test");
  const outsider=await user("b","finance","r37-finance@b.test");
  const month="2026-12";
  const center=await write(async sr=>{
    const department=await budget.saveBudgetDimension(sr,{kind:"department",code:"R37",name:"Operasyon"});
    return budget.saveBudgetDimension(sr,{kind:"center",code:"OPS",name:"İşletme",department_id:department.id});
  });
  const scope={month,center_id:center.id,account_code:"770",reason:"Onaylı gider tavanı"};
  const propose=(amount,base_revision)=>write(sr=>budget.submitBudget(sr,finance,{...scope,amount,base_revision}),finance);
  const decide=id=>write(sr=>budget.reviewBudget(sr,executive,{id,approve:true,reason:"Bütçe incelendi"}),executive);
  const first=await propose("100.10",0);
  await decide(first.id);
  const enable=()=>write(sr=>budget.setExpenseBudgetPolicy(sr,executive,{enabled:true,base_version:0,reason:"Aylık limit uygulanır"}),executive);
  const input={cash_account_id:bank.id,center_id:center.id,expense_date:month+"-02",category:"office",description:"Bütçe testi"};
  const create=(amount,approval_mode="request",override={})=>write(sr=>createExpenseImpl(sr,{...input,amount,approval_mode,...override},finance),finance);
  const action=(id,action,actor)=>write(sr=>expenseApprovalAction(sr,actor,{id,action,reason:"Gider belgesi incelendi"}),actor);
  const totals=()=>read(sr=>budget.budgetReport(sr,month)).then(r=>[r.totals.reserved,r.totals.covered,r.totals.available]);
  const legacy=await create(2,"request",{center_id:undefined});
  await assert.rejects(enable(),/merkezi olmayan/);
  await action(legacy.id,"cancel",finance);
  await enable();
  assert.equal((await read(sr=>budget.expenseBudgetPolicy(sr),outsider)).enabled,false);
  await assert.rejects(create(1,"direct",{center_id:undefined}),/Masraf merkezi/);
  await assert.rejects(create(1,"direct",{counter_code:"780"}),/onaylı aylık bütçe/);
  const attempts=await Promise.allSettled([create(60.05),create(60.05)]);
  assert.deepEqual(attempts.map(x=>x.status).sort(),["fulfilled","rejected"]);
  assert.match(attempts.find(x=>x.status==="rejected").reason.message,/kullanılabilir bütçeyi/);
  const held=attempts.find(x=>x.status==="fulfilled").value;
  assert.deepEqual(await totals(),[60.05,0,40.05]);
  const annual=await read(sr=>budget.annualBudgetReport(sr,"2026"));
  assert.deepEqual([annual.totals.reserved,annual.totals.available],[60.05,40.05]);
  await assert.rejects(action(held.id,"cancel",outsider),/bulunamadı/);
  const lower=await propose("59.99",1);
  await assert.rejects(decide(lower.id),/rezerve/);
  await assert.rejects(create(40.06,"direct"),/kullanılabilir bütçeyi/);
  await create(40.05,"direct");
  await action(held.id,"approve",executive);
  assert.deepEqual(await totals(),[60.05,40.05,0]);
  await action(held.id,"cancel",finance);
  assert.deepEqual(await totals(),[0,40.05,60.05]);
  const rejected=await create(60.05);
  await action(rejected.id,"reject",executive);
  const final=await create(60.05);
  await action(final.id,"approve",executive);
  const confirmations=await Promise.allSettled([action(final.id,"post",finance),action(final.id,"post",finance)]);
  assert.equal(confirmations.filter(x=>x.status==="fulfilled").length,1);
  assert.deepEqual(await totals(),[0,100.1,0]);
  const entries=await read(sr=>sr.entities.JournalEntry.filter({source:"expense"}));
  assert.equal(entries.length,2);
  assert.equal((await read(sr=>sr.entities.JournalCostCenter.filter({expense_id:final.id}))).length,1);
});

test("Zorunlu seri takibi eski lot, serisiz kabul ve yanlış fatura satırına iadeyi durdurur",async t=>{
  const {write,read,user,admin,party,product:legacy}=await setup(t);
  const {saveCatalogMaster}=await import("../src/lib/master-data.server.js");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl,deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {invoiceDelivery}=await import("../src/lib/dispatch-invoice.server.js");
  const {warehouseByKind}=await import("../src/lib/stock.server.js");
  const purchase=await import("../src/lib/purchase.server.js");
  const outsider=await user("b","admin","r37-stock@b.test");
  await assert.rejects(write(sr=>saveCatalogMaster(sr,"Product",{unit:"adet",serial_required:true},legacy.id)),/lot bakiyesi/);
  const {product,warehouse,po}=await write(async sr=>{
    const product=await saveCatalogMaster(sr,"Product",{code:"SER37",name:"Serili ürün",unit:"adet",serial_required:true,is_active:true,selling_price:50,vat_rate:20});
    const warehouse=await warehouseByKind(sr,"main");
    const supplier=await sr.entities.Party.create({code:"SER37SUP",legal_name:"Seri Tedarik",party_type:"supplier",is_active:true});
    const po=await purchase.createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:4,unit_cost:10}]});
    await purchase.approvePurchaseOrderImpl(sr,po.id);
    return {product,warehouse,po};
  });
  await assert.rejects(write(sr=>saveCatalogMaster(sr,"Product",{serial_required:false},product.id),outsider),/bulunamadı/);
  await assert.rejects(write(sr=>postStockImpl(sr,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:1,lot_no:"SER-UNTRACKED",movement_type:"goods_receipt"})),/zorunlu/);
  const receipt={line_index:0,qty:4};
  await assert.rejects(write(sr=>purchase.receivePurchaseOrderImpl(sr,po.id,[receipt])),/zorunlu/);
  const previous=await read(sr=>sr.entities.PurchaseOrder.get(po.id));
  assert.equal(previous.lines[0].received_qty??0,0);
  await write(sr=>purchase.receivePurchaseOrderImpl(sr,po.id,[{...receipt,serials:["R37-1","R37-2","R37-3","R37-4"]}]));
  for (const dispatched of [false,true]) {
    const order=await write(async sr=>{
      const base=await createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50}]});
      // Older/imported orders can contain the same product on several lines.
      return sr.entities.SalesOrder.update(base.id,{lines:[base.lines[0],{...base.lines[0]}],total_net:100,total_vat:20,total_gross:120});
    });
    const invoice=dispatched ? await write(async sr=>invoiceDelivery(sr,(await deliverOrderImpl(sr,order.id)).id)) :
      await write(sr=>invoiceOrderImpl(sr,order.id));
    const sources=await read(sr=>sr.entities.StockMovement.filter({product_id:product.id,movement_type:"sale_issue"}));
    const marker=dispatched?"order_line_index":"invoice_line_index";
    const source=sources.find(row=>row.doc_type===(dispatched?"delivery_note":"sales_invoice")&&row[marker]===1);
    const line={product_id:product.id,qty:1,serials:[source.serial_no]};
    await assert.rejects(write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{...line,invoice_line_index:0}]})),/iade edilebilir/);
    const result=await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{...line,invoice_line_index:1}]}));
    assert.equal(result.lines[0].invoice_line_index,1);
  }
});

test("Fiili üretim gideri kaynak belgeyi tekilleştirir, tamamlamada mamul ve anormal fireye dağılır", async t=>{
  const {product,admin,bank,write,read,user}=await setup(t);
  const operator=await user("a","operator","r37-production@a.test");
  const outsider=await user("b","accounting","r37-production@b.test");
  const {createBom,planWork,workAction,reviewWorkQuality}=await import("../src/lib/operations.server.js");
  const {createExpenseImpl}=await import("../src/lib/cash.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const costs=await import("../src/lib/production-allocation.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const {job,entries}=await write(async sr=>{
    await costs.ensureProductionExpenseAccounts(sr);
    const finished=await sr.entities.Product.create({code:"R37-FG",name:"Mamul",is_active:true});
    const [warehouse]=await sr.entities.Warehouse.filter({kind:"main"});
    const bom=await createBom(sr,{product_id:finished.id,revision:"R37",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const job=await planWork(sr,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:operator.id,qty:4,due_date:day,quality_required:true},admin);
    const entries=[];
    for(const [counter_code,amount] of [["720",30],["730",20],["730",10]]) {
      entries.push(await createExpenseImpl(sr,{cash_account_id:bank.id,counter_code,amount,category:"other",description:"Gerçek kaynak gideri",expense_date:day},admin));
    }
    return {job,entries};
  });
  const inputs=entries.map((entry,index)=>({order_no:job.doc_no,expense_no:entry.doc_no,kind:["labor","machine","overhead"][index],reason:"Fiili maliyet dayanağı"}));
  await assert.rejects(write(sr=>costs.allocateProductionExpense(sr,outsider,inputs[0]),outsider),/Açık iş emri/);
  await assert.rejects(write(sr=>costs.allocateProductionExpense(sr,admin,{...inputs[0],kind:"machine"})),/720 işçilik/);
  const pending=await write(sr=>costs.allocateProductionExpense(sr,admin,inputs[0]));
  await assert.rejects(write(sr=>costs.allocateProductionExpense(sr,admin,inputs[0])),/başka/);
  await write(sr=>costs.cancelProductionAllocation(sr,admin,{id:pending.id,reason:"Yeniden ilişkilendir"}));
  for(const input of inputs) await write(sr=>costs.allocateProductionExpense(sr,admin,input));
  await write(sr=>workAction(sr,{id:job.id,action:"start"},operator),operator);
  await write(sr=>workAction(sr,{id:job.id,action:"complete",accepted_qty:3,rejected_qty:1,quality_note:"Ölçüm dışı"},operator),operator);
  const finished=await write(sr=>reviewWorkQuality(sr,{id:job.id,decision:"approve",loss_type:"abnormal",expense_code:"689"},admin));
  assert.deepEqual([finished.total_material_cost,finished.additional_cost,finished.finished_cost,finished.scrap_cost],[80,60,105,35]);
  const report=await read(sr=>productionCostOverview(sr,{from:day,to:day}));
  assert.deepEqual([report.totals.verified,report.totals.additional,report.totals.inventory],[1,60,105]);
  assert.equal(report.allocations.filter(row=>row.status==="posted").length,3);
  const [journal]=await read(sr=>sr.entities.JournalEntry.filter({source:"work_order_cost_allocation",source_id:job.id}));
  assert.deepEqual(journal.lines.map(l=>[l.account_code,l.debit,l.credit]),[["153",45,0],["689",15,0],["720",0,30],["730",0,30]]);
  await assert.rejects(write(sr=>costs.cancelProductionAllocation(sr,admin,{id:report.allocations.find(r=>r.status==="posted").id,reason:"Geçersiz iptal"})),/bekleyen/);
});

test("R38 aynı kaynak gideri iş emirlerine kuruş hassasiyetinde böler, rezervasyonu bırakır ve çift yüklemez", async t=>{
  const {product,admin,bank,write,read,user}=await setup(t);
  const operator=await user("a","operator","r38-operator@a.test");
  const outsider=await user("b","accounting","r38-other@b.test");
  const {createBom,planWork,workAction}=await import("../src/lib/operations.server.js");
  const {createExpenseImpl}=await import("../src/lib/cash.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const costs=await import("../src/lib/production-allocation.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const {jobs,expense}=await write(async sr=>{
    await costs.ensureProductionExpenseAccounts(sr);
    const finished=await sr.entities.Product.create({code:"R38-FG",name:"Mamul",is_active:true});
    const [warehouse]=await sr.entities.Warehouse.filter({kind:"main"});
    const bom=await createBom(sr,{product_id:finished.id,revision:"R38",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const jobs=[];
    for(let i=0;i<3;i++)jobs.push(await planWork(sr,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:operator.id,qty:1,due_date:day,quality_required:false},admin));
    const expense=await createExpenseImpl(sr,{cash_account_id:bank.id,counter_code:"720",amount:100.01,category:"other",description:"R38 kısmi dağıtım",expense_date:day},admin);
    return {jobs,expense};
  });
  const input=(i,amount)=>({order_no:jobs[i].doc_no,expense_no:expense.doc_no,kind:"labor",reason:"Kaynak maliyet paylaşımı",amount});
  const allocate=(i,amount)=>write(sr=>costs.allocateProductionExpense(sr,admin,input(i,amount)));
  const pool=async()=> (await read(sr=>costs.productionExpensePool(sr,day))).find(row=>row.id===expense.id);
  const amounts=async()=>{const p=await pool();return [p.total,p.pending,p.posted,p.remaining];};
  assert.deepEqual(await amounts(),[100.01,0,0,100.01]);
  await allocate(0,"33.34");
  const second=await allocate(1,"66.67");
  await assert.rejects(allocate(2,"0.01"),/aşıyor/);
  await assert.rejects(allocate(0,"1.00"),/başka/);
  assert.deepEqual(await amounts(),[100.01,100.01,0,0]);
  await write(sr=>costs.cancelProductionAllocation(sr,admin,{id:second.id,reason:"Yükleme yeniden bölünsün"}));
  assert.deepEqual(await amounts(),[100.01,33.34,0,66.67]);
  await assert.rejects(allocate(1,"66.671"),/Kuruş/);
  const both=await Promise.allSettled([allocate(1,"40.00"),allocate(2,"40.00")]);
  assert.equal(both.filter(r=>r.status==='fulfilled').length,1);
  const missing=both[0].status==='fulfilled'?2:1;
  await allocate(missing,"26.67");
  assert.deepEqual(await amounts(),[100.01,100.01,0,0]);
  assert.deepEqual(await read(sr=>costs.productionExpensePool(sr,day),outsider),[]);
  for(const job of jobs){
    await write(sr=>workAction(sr,{id:job.id,action:"start"},operator),operator);
    await write(sr=>workAction(sr,{id:job.id,action:"complete",accepted_qty:1,rejected_qty:0},operator),operator);
  }
  assert.deepEqual(await amounts(),[100.01,0,100.01,0]);
  const report=await read(sr=>productionCostOverview(sr,{from:day,to:day},day,true));
  assert.deepEqual([report.totals.verified,report.totals.additional,report.totals.inventory],[3,100.01,160.01]);
  assert.equal(report.sourcePool[0].remaining,0);
  assert.equal((await read(sr=>productionCostOverview(sr,{from:day,to:day},day))).sourcePool,undefined);
  const journals=await read(sr=>sr.entities.JournalEntry.filter({source:"work_order_cost_allocation"}));
  assert.equal(journals.reduce((sum,j)=>sum+Math.round(j.total_credit*100),0),10001);
});

test('Tekliften bütçeli sipariş ve teslim performansında iptal edilen bakiye', async t => {
  const { write, read, user, admin, product } = await setup(t);
  const { startRFQ, addRFQBid, rfqAction, rfqBoard } = await import('../src/lib/supplier-rfq.server.js');
  const { saveBudgetDimension, submitBudget, reviewBudget, budgetReport } = await import('../src/lib/budget.server.js');
  const { approvePurchaseOrderImpl, receivePurchaseOrderImpl, cancelPurchaseOrderImpl, invoicePurchaseOrderImpl } = await import('../src/lib/purchase.server.js');
  const { deliveryPerformance } = await import('../src/lib/delivery-performance.server.js');
  const { istanbulToday } = await import('../src/lib/stock.server.js');
  const day = istanbulToday();
  const month = day.slice(0, 7);
  const buyer = await user('a', 'procurement', 'rfq-budget@a.test');
  const outsider = await user('b', 'admin', 'rfq-budget@b.test');
  async function createCenter(store, code) {
    const department = await saveBudgetDimension(store, { kind: 'department', code, name: 'Satın alma' });
    return saveBudgetDimension(store, { kind: 'center', code, name: 'Stok', department_id: department.id });
  }
  const foreignCenter = await write(store => createCenter(store, 'OTHER'), outsider);
  const [center, vendor] = await write(async store => [
    await createCenter(store, 'STOK'),
    await store.entities.Party.create({ code: 'T-BUD', legal_name: 'Tedarikçi', party_type: 'supplier', is_active: true }),
  ]);
  const request = {
    title: 'Bütçeli stok teklifi', required_date: day, budget_center_id: center.id,
    lines: [{ product_id: product.id, qty: 5 }],
  };
  await assert.rejects(write(store => startRFQ(store, buyer, { ...request, budget_center_id: foreignCenter.id }), buyer), /bulunamadı/);
  assert.deepEqual((await read(store => rfqBoard(store, buyer), buyer)).centers.map(item => item.id), [center.id]);
  let rfq = await write(store => startRFQ(store, buyer, request), buyer);
  rfq = await write(store => addRFQBid(store, buyer, {
    id: rfq.id, revision: rfq.revision, party_id: vendor.id, reference: 'T-STOK', valid_until: day,
    promised_date: day, prices: [{ product_id: product.id, unit_cost: 20 }],
  }), buyer);
  const awarded = await write(store => rfqAction(store, admin, {
    id: rfq.id, revision: rfq.revision, action: 'award', bid_no: 1, reason: 'Teyitli fiyat',
  }));
  const order = await read(store => store.entities.PurchaseOrder.get(awarded.order_id));
  assert.equal(order.budget_center_id, center.id);
  assert.equal(order.status, 'draft');
  await assert.rejects(write(store => approvePurchaseOrderImpl(store, order.id)), /onaylı 153/);
  await write(async store => {
    const revision = await submitBudget(store, buyer, {
      month, center_id: center.id, account_code: '153', amount: '120', reason: 'Stok alımı', base_revision: 0,
    });
    await reviewBudget(store, admin, { id: revision.id, approve: true });
  });
  await write(store => approvePurchaseOrderImpl(store, order.id));
  assert.equal((await read(store => budgetReport(store, month))).totals.reserved, 100);
  await write(store => receivePurchaseOrderImpl(store, order.id, [{ line_index: 0, qty: 2 }]));
  await write(store => cancelPurchaseOrderImpl(store, order.id));
  const report = () => read(store => deliveryPerformance(store, { from: day, to: day }));
  assert.equal((await report()).rows.find(row => row.id === order.id).classification, 'Kalanı iptal edildi');
  await write(store => invoicePurchaseOrderImpl(store, order.id, { receipt_batch: 1 }));
  const performance = await report();
  const line = performance.lines.find(row => row.doc_no === order.doc_no);
  assert.deepEqual([line.received, line.remaining, line.cancelled], [2, 0, 3]);
  assert.equal(performance.issues.length, 0);
  assert.equal(performance.suppliers[0].cancelled_remainder, 1);
  assert.equal(performance.suppliers[0].rate, null);
  const totals = (await read(store => budgetReport(store, month))).totals;
  assert.deepEqual([totals.actual, totals.reserved, totals.available], [40, 0, 80]);
  assert.equal((await read(store => deliveryPerformance(store, { from: day, to: day }), outsider)).rows.length, 0);
});

test("151 üretim gideri önceki açık dönemde devre alınır, mizan ve tamamlamayla mutabık kalır", async t=>{
  const {product,admin,bank,write,read,user}=await setup(t);
  const operator=await user("a","operator","r44-operator@a.test");
  const outsider=await user("b","accounting","r44-out@b.test");
  const {createBom,planWork,workAction,reviewWorkQuality}=await import("../src/lib/operations.server.js");
  const {createExpenseImpl}=await import("../src/lib/cash.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const {budgetReport}=await import("../src/lib/budget.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const costs=await import("../src/lib/production-allocation.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const day=istanbulToday(), prior=addDays(day.slice(0,7)+"-01",-1);
  const {job,priorExpense,currentExpense}=await write(async (store,db)=>{
    await costs.ensureProductionExpenseAccounts(store);
    const finished=await store.entities.Product.create({code:"R44-FG",name:"Mamul",is_active:true});
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    const bom=await createBom(store,{product_id:finished.id,revision:"R44",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const job=await planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:operator.id,
      qty:4,due_date:day,quality_required:true},admin);
    db.prepare("UPDATE records SET created_date=? WHERE company_id=? AND entity='WorkOrder' AND id=?").run(prior+"T08:00:00Z","a",job.id);
    const expense=(expense_date,counter_code,amount)=>createExpenseImpl(store,{
      expense_date,counter_code,amount,description:"Üretim gideri",cash_account_id:bank.id,category:"other",
    },admin);
    return {job,priorExpense:await expense(prior,"720",40.01),currentExpense:await expense(day,"730",20)};
  });
  const input={order_no:job.doc_no,expense_no:priorExpense.doc_no,kind:"labor",reason:"Dönem devir dayanağı",carry_date:prior};
  await assert.rejects(write(store=>costs.allocateProductionExpense(store,outsider,input),outsider),/Açık iş emri/);
  const close=()=>write((_,db)=>db.prepare("INSERT INTO closed_periods(company_id,from_date,to_date,actor_id,created_date) VALUES(?,?,?,?,?)")
    .run("a",prior,prior,admin.id,new Date().toISOString()));
  await close();
  await assert.rejects(write(store=>costs.allocateProductionExpense(store,admin,input)),/Kapalı dönem/);
  assert.equal((await read(store=>store.entities.ProductionCostAllocation.filter())).length,0);
  await write((_,db)=>db.prepare("DELETE FROM closed_periods WHERE company_id=? AND from_date=?").run("a",prior));
  const carried=await write(store=>costs.allocateProductionExpense(store,admin,input));
  await assert.rejects(write(store=>costs.cancelProductionAllocation(store,admin,{id:carried.id,reason:"Geçersiz iptal"})),/151/);
  await assert.rejects(write(store=>costs.carryProductionAllocation(store,admin,{id:carried.id,date:prior,reason:"Tekrar deneme"})),/devredilmemiş/);
  await close();
  await write(store=>costs.allocateProductionExpense(store,admin,{
    order_no:job.doc_no,expense_no:currentExpense.doc_no,kind:"overhead",reason:"Cari dönem gideri",
  }));
  const report=(to=day)=>read(store=>productionCostOverview(store,{from:prior,to},day,true));
  let overview=await report();
  assert.deepEqual(overview.wip.map(row=>[row.amount,row.status]),[[40.01,"Mutabık"]]);
  const priorBudget=await read(store=>budgetReport(store,prior.slice(0,7)));
  assert.equal(priorBudget.totals.actual,40.01);
  const before=await read(store=>mizanImpl(store,prior,prior));
  assert.equal(before.rows.find(row=>row.code==="151").balance,40.01);
  await write(store=>workAction(store,{id:job.id,action:"start"},operator),operator);
  await write(store=>workAction(store,{id:job.id,action:"complete",accepted_qty:3,rejected_qty:1,quality_note:"Kalite dışı"},operator),operator);
  const final=await write(store=>reviewWorkQuality(store,{id:job.id,decision:"approve",loss_type:"abnormal",expense_code:"689"},admin));
  assert.deepEqual([final.total_material_cost,final.additional_cost,final.finished_cost,final.scrap_cost],[80,60.01,105.01,35]);
  assert.equal((await report(prior)).wip[0].amount,40.01);
  overview=await report();
  assert.equal(overview.wip.length,0);
  assert.equal(overview.totals.verified,1);
  assert.equal((await read(store=>mizanImpl(store,prior,day))).rows.find(row=>row.code==="151").balance,0);
  const [posting]=await read(store=>store.entities.JournalEntry.filter({source:"work_order_cost_allocation",source_id:job.id}));
  assert.deepEqual(posting.lines.map(line=>[line.account_code,line.debit,line.credit]),[
    ["153",45.01,0],["689",15,0],["151",0,40.01],["730",0,20],
  ]);
});

test("Ürün stok eşikleri ve onaylı ikmalden teklif talebi birlikte çalışır", async t=>{
  const {product,admin,write,read,user}=await setup(t);
  const {saveCatalogMaster}=await import("../src/lib/master-data.server.js");
  const {replenishmentOverview}=await import("../src/lib/replenishment.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {startReplenishmentRFQ}=await import("../src/lib/supplier-rfq.server.js");
  const planner=await user("a","planning","r44-plan@a.test");
  const buyer=await user("a","procurement","r44-buyer@a.test");
  const outsider=await user("b","procurement","r44-out-buy@b.test");
  await assert.rejects(write(store=>saveCatalogMaster(store,"Product",{min_stock:25,safety_stock:30,max_stock:28},product.id)),/Azami stok/);
  await assert.rejects(write(store=>saveCatalogMaster(store,"Product",{safety_stock:20.0001},product.id)),/üç ondalık/);
  await write(store=>saveCatalogMaster(store,"Product",{min_stock:25,safety_stock:30,max_stock:50},product.id));
  const item=()=>read(async store=>(await replenishmentOverview(store)).rows.find(row=>row.id===product.id));
  assert.deepEqual(await item().then(row=>[row.minimum,row.safety,row.maximum,row.needAfter,row.surplus]),[25,30,50,10,0]);
  const input={product_id:product.id,expected_qty:10,required_date:istanbulToday()};
  await assert.rejects(write(store=>startReplenishmentRFQ(store,planner,input),planner),/yetkisi/);
  await assert.rejects(write(store=>startReplenishmentRFQ(store,outsider,input),outsider),/değişti/);
  await assert.rejects(write(store=>startReplenishmentRFQ(store,buyer,{...input,expected_qty:11}),buyer),/değişti/);
  const requests=await Promise.allSettled([1,2].map(()=>write(store=>startReplenishmentRFQ(store,buyer,input),buyer)));
  assert.equal(requests.filter(result=>result.status==="fulfilled").length,1);
  assert.match(String(requests.find(result=>result.status==="rejected").reason),/zaten açık/);
  const request=requests.find(result=>result.status==="fulfilled").value;
  assert.equal(request.lines[0].qty,10);
  assert.equal(request.replenishment_snapshot.free,20);
  assert.equal((await read(store=>store.entities.PurchaseOrder.filter())).length,0);
  assert.equal((await read(store=>store.entities.JournalEntry.filter({source:"purchase_receipt"}))).length,0);
  await write(async store=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:40,lot_no:"FAZLA",movement_type:"goods_receipt"});
  });
  assert.deepEqual(await item().then(row=>[row.needAfter,row.surplus,row.state]),[0,10,"Azami üstü"]);
});

test("CRM ziyaret planı ve geçmişi kişiye, yönetim rolüne ve şirkete göre kapsamlanır", async t=>{
  const {party,write,read,user}=await setup(t);
  const sales=await user("a","sales","r44-sales@a.test");
  const colleague=await user("a","sales","r44-colleague@a.test");
  const manager=await user("a","sales_manager","r44-manager@a.test");
  const outsider=await user("b","sales_manager","r44-out-sales@b.test");
  const {planCustomerVisit,listCustomerVisits,resolveCustomerVisit}=await import("../src/lib/crm-visits.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const today=istanbulToday(),due=addDays(today,2);
  const payload={party_id:party.id,subject:"Planlı müşteri görüşmesi",planned_date:due};
  await assert.rejects(write(store=>planCustomerVisit(store,outsider,payload),outsider),/bulunamadı/);
  const visit=await write(store=>planCustomerVisit(store,sales,payload),sales);
  assert.equal((await read(store=>listCustomerVisits(store,sales),sales)).length,1);
  assert.equal((await read(store=>listCustomerVisits(store,colleague),colleague)).length,0);
  assert.equal((await read(store=>listCustomerVisits(store,outsider),outsider)).length,0);
  const complete={id:visit.id,decision:"complete",visited_on:today,result:"Ürün ihtiyaçları kaydedildi"};
  await assert.rejects(write(store=>resolveCustomerVisit(store,colleague,complete),colleague),/bulunamadı/);
  await assert.rejects(write(store=>resolveCustomerVisit(store,manager,{...complete,visited_on:due}),manager),/arasında/);
  const done=await write(store=>resolveCustomerVisit(store,manager,complete),manager);
  assert.deepEqual([done.status,done.visited_on,done.resolved_by],["visit_completed",today,manager.id]);
  await assert.rejects(write(store=>resolveCustomerVisit(store,sales,{id:visit.id,decision:"cancel",result:"Tekrar iptal"}),sales),/planlanan/);
  assert.equal((await read(store=>listCustomerVisits(store,manager),manager))[0].result,complete.result);
});

test("Stok yaşlandırma tarih kesiminde FIFO bakiyesini ve kökeni belirsiz lotu ayırır",async t=>{
  const {write,read,user,product}=await setup(t);
  const {stockAgeReport}=await import("../src/lib/stock-age.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  await write(async(store,db)=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    const time=(days)=>addDays(day,days);
    const add=(lot,offset,type,qty)=>store.entities.StockMovement.create({
      product_id:product.id,warehouse_id:warehouse.id,lot_no:lot,movement_date:time(offset),movement_type:type,qty,
    });
    await add("AGE",-140,"goods_receipt",10);
    await add("AGE",-120,"goods_receipt",8);
    await add("AGE",-110,"sale_issue",-12);
    await add("AGE",-1,"goods_receipt",4);
    await add("TRANSFER",-115,"transfer_in",5);
    await add("NEG",-50,"sale_issue",-2);
    db.prepare("UPDATE records SET data=json_set(data,'$.movement_date',?) WHERE company_id=? AND entity='StockMovement' AND json_extract(data,'$.lot_no')='L'").run(time(-130),"a");
  });
  const cutoff=addDays(day,-10);
  const historical=await read(store=>stockAgeReport(store,{as_of:cutoff,idle_days:30}));
  const lot=historical.rows.find(row=>row.lot==="AGE");
  assert.deepEqual([lot.qty,lot.age,lot.oldest_age,lot.idle],[6,110,110,true]);
  const transfer=historical.rows.find(row=>row.lot==="TRANSFER");
  assert.deepEqual([transfer.qty,transfer.unknown_qty,transfer.age],[5,5,null]);
  assert.equal(historical.rows.find(row=>row.lot==="NEG").idle,null);
  const current=await read(store=>stockAgeReport(store,{as_of:day,idle_days:90}));
  assert.equal(current.rows.find(row=>row.lot==="AGE").qty,10);
  const other=await user("b","planning","r45-stock@b.test");
  assert.deepEqual((await read(store=>stockAgeReport(store,{as_of:day,idle_days:90}),other)).rows,[]);
});

test("Üç seviyeli kategori ürün grubunu doğrular ve bağlı ağacın taşınmasını engeller",async t=>{
  const {write,read,user,product}=await setup(t);
  const {saveDefinition,saveCatalogMaster,enrichMasterRows,categoryDefinitions}=await import("../src/lib/master-data.server.js");
  const def=(store,kind,code,parent_id="")=>saveDefinition(store,{kind,code,name:code,parent_id,is_active:true});
  const {root,alternate,branch,group}=await write(async store=>{
    const root=await def(store,"category","R45-ROOT");
    const alternate=await def(store,"category","R45-ALT");
    const branch=await def(store,"subcategory","R45-BRANCH",root.id);
    const group=await def(store,"product_group","R45-GROUP",branch.id);
    return {root,alternate,branch,group};
  });
  await assert.rejects(write(store=>saveDefinition(store,{...branch,parent_id:group.id},branch.id)),/üst kategori/);
  await assert.rejects(write(store=>saveDefinition(store,{...group,parent_id:group.id},group.id)),/üst kategori/);
  await assert.rejects(write(store=>saveDefinition(store,{...branch,parent_id:alternate.id},branch.id)),/değiştirilemez/);
  await assert.rejects(write(store=>saveCatalogMaster(store,"Product",{category_id:root.id,product_group_id:group.id},product.id)),/seçilen alt kategori/);
  await write(store=>saveCatalogMaster(store,"Product",{category_id:root.id,subcategory_id:branch.id,product_group_id:group.id},product.id));
  const [enriched]=await read(async store=>enrichMasterRows(store,"Product",[await store.entities.Product.get(product.id)]));
  assert.deepEqual([enriched.category_name,enriched.subcategory_name,enriched.product_group_name],["R45-ROOT","R45-BRANCH","R45-GROUP"]);
  await assert.rejects(write(store=>saveDefinition(store,{...group,is_active:false},group.id)),/pasifleştirilemez/);
  const outsider=await user("b","admin","r45-category@b.test");
  assert.deepEqual(await read(categoryDefinitions,outsider),[]);
});

test("CRM ziyaret görevi sorumluya atanır, gecikme ve şirket sınırı korunur",async t=>{
  const {write,read,user,party}=await setup(t);
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const {planCustomerVisit,planCustomerTask,listCustomerTasks,resolveCustomerTask}=await import("../src/lib/crm-visits.server.js");
  const day=istanbulToday();
  const sales=await user("a","sales","r45-task@a.test");
  const colleague=await user("a","sales","r45-other@a.test");
  const manager=await user("a","sales_manager","r45-manager@a.test");
  const outsider=await user("b","sales_manager","r45-out-task@b.test");
  const visit=await write(store=>planCustomerVisit(store,sales,{party_id:party.id,subject:"Satış ziyareti",planned_date:day}),sales);
  const input={visit_id:visit.id,subject:"Teyit alın",due_date:day,priority:"high",assignee:"visit_owner"};
  await assert.rejects(write(store=>planCustomerTask(store,colleague,input),colleague),/bulunamadı/);
  const tasks=await Promise.allSettled([1,2].map(()=>write(store=>planCustomerTask(store,manager,input),manager)));
  assert.equal(tasks.filter(result=>result.status==="fulfilled").length,1);
  const task=tasks.find(result=>result.status==="fulfilled").value;
  assert.deepEqual([task.owner_id,task.party_id,task.priority],[sales.id,party.id,"high"]);
  assert.equal((await read(store=>listCustomerTasks(store,sales,addDays(day,1)),sales))[0].overdue,true);
  assert.deepEqual(await read(store=>listCustomerTasks(store,outsider),outsider),[]);
  assert.deepEqual(await read(store=>listCustomerTasks(store,colleague),colleague),[]);
  const complete={id:task.id,decision:"complete",result:"Teyit alındı"};
  await assert.rejects(write(store=>resolveCustomerTask(store,colleague,complete),colleague),/bulunamadı/);
  await write(store=>resolveCustomerTask(store,sales,complete),sales);
  await assert.rejects(write(store=>resolveCustomerTask(store,manager,complete),manager),/açık görev/);
  const [resolved]=await read(store=>listCustomerTasks(store,manager,addDays(day,1)),manager);
  assert.deepEqual([resolved.status,resolved.overdue,resolved.result],["task_completed",false,"Teyit alındı"]);
});

test("Fazla mesai kaynak puantajına bağlı, bağımsız onaylı ve aylık çalışmaya eklenmez",async t=>{
  const {write,read,user}=await setup(t);
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {addPersonnel,recordAttendance,requestOvertime,decideOvertime,monthlyWorkforceSummary,preparePayroll}=await import("../src/lib/workforce.server.js");
  const day=istanbulToday();
  const author=await user("a","hr","r45-hr@a.test");
  const reviewer=await user("a","hr","r45-approver@a.test");
  const outsider=await user("b","hr","r45-hr@b.test");
  const {worker,attendance}=await write(async store=>{
    const worker=await addPersonnel(store,{code:"R45",name:"Personel",department:"Üretim",start_date:day});
    const attendance=await recordAttendance(store,author,{personnel_id:worker.id,date:day,minutes:480});
    return {worker,attendance};
  },author);
  const input={attendance_id:attendance.id,minutes:90,reason:"Belgeli ek çalışma"};
  await assert.rejects(write(store=>requestOvertime(store,outsider,input),outsider),/bulunamadı/);
  await assert.rejects(write(store=>requestOvertime(store,author,{...input,minutes:481}),author),/aşamaz/);
  const requests=await Promise.allSettled([1,2].map(()=>write(store=>requestOvertime(store,author,input),author)));
  assert.equal(requests.filter(result=>result.status==="fulfilled").length,1);
  const row=requests.find(result=>result.status==="fulfilled").value;
  const approve={id:row.id,approve:true,reason:"Kaynak puantaj teyit edildi"};
  await assert.rejects(write(store=>decideOvertime(store,author,approve),author),/başka/);
  await write(store=>decideOvertime(store,reviewer,approve),reviewer);
  await assert.rejects(write(store=>decideOvertime(store,reviewer,approve),reviewer),/bekleyen/);
  const [summary]=await read(store=>monthlyWorkforceSummary(store,day.slice(0,7)),reviewer);
  assert.deepEqual([summary.minutes,summary.overtime_minutes],[480,90]);
  const draft=await write(store=>preparePayroll(store,reviewer,{personnel_id:worker.id,month:day.slice(0,7),gross:1000,deductions:100}),reviewer);
  assert.deepEqual([draft.minutes,draft.gross,draft.net,draft.status],[480,1000,900,"draft"]);
});

test("151 malzeme sarfı talebi bir kez tüketir ve kapanışta stok ile fişleri mutabık bırakır",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const op=await user("a","operator","r45-material@a.test");
  const other=await user("b","admin","r45-foreign@b.test");
  const {createBom,planWork,issueWorkMaterialsToWip,workAction,reviewWorkQuality,materialPlan,datedMaterialPlan}=await import("../src/lib/operations.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const job=await write(async store=>{
    const raw=(await store.entities.Warehouse.filter({kind:"main"}))[0];
    const made=await store.entities.Product.create({code:"R45-MAMUL",name:"Mamul",is_active:true});
    const bom=await createBom(store,{product_id:made.id,revision:"R45",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    return planWork(store,{bom_id:bom.id,warehouse_id:raw.id,operator_id:op.id,qty:4,due_date:day,quality_required:true},admin);
  });
  const input={order_no:job.doc_no,reason:"Malzeme üretime teslim edildi"};
  assert.equal((await read(materialPlan))[0].required,4);
  await assert.rejects(write(store=>issueWorkMaterialsToWip(store,other,input),other),/açık iş emri/);
  const outcomes=await Promise.allSettled([1,2].map(()=>write(store=>issueWorkMaterialsToWip(store,admin,input))));
  assert.equal(outcomes.filter(result=>result.status==="fulfilled").length,1);
  assert.deepEqual(await read(materialPlan),[]);
  assert.deepEqual((await read(store=>datedMaterialPlan(store,{to:day}))).rows,[]);
  const overview=()=>read(store=>productionCostOverview(store,{from:day,to:day},day,true));
  assert.deepEqual((await overview()).wip.map(row=>[row.expense_no,row.amount,row.status]),[["Malzeme sarfı",80,"Mutabık"]]);
  assert.equal((await read(store=>mizanImpl(store,day,day))).rows.find(row=>row.code==="151").balance,80);
  await write(store=>workAction(store,{id:job.id,action:"start"},op),op);
  await write(store=>workAction(store,{id:job.id,action:"complete",accepted_qty:3,rejected_qty:1,quality_note:"Kalite dışı"},op),op);
  await write(store=>reviewWorkQuality(store,{id:job.id,decision:"approve",loss_type:"abnormal",expense_code:"689"},admin));
  const after=await overview();
  const [row]=after.rows;
  assert.deepEqual([row.material,row.inventory,row.waste,row.yield_rate,row.status],[80,60,20,75,"Mutabık"]);
  assert.equal(after.details.filter(move=>move.type==="Sarf").length,1);
  assert.equal(after.wip.length,0);
  assert.equal((await read(store=>mizanImpl(store,day,day))).rows.find(row=>row.code==="151").balance,0);
});

test("Lot geri çağırma iş emri ve sevki bağlar, müşteri adını yetkiye göre gösterir",async t=>{
  const {write,read,user,product,party,admin}=await setup(t);
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const material={product_id:product.id,lot:"R46-RAW"};
  await write(async store=>{
    const finished=await store.entities.Product.create({code:"R46-FG",name:"Mamul"});
    const movement=(values)=>store.entities.StockMovement.create({movement_date:"2026-12-01",...values});
    await movement({product_id:product.id,lot_no:material.lot,qty:-1,movement_type:"production_issue",doc_type:"work_order",doc_no:"WO-R46"});
    await movement({product_id:finished.id,lot_no:"R46-FG-LOT",qty:1,movement_type:"production_receipt",doc_type:"work_order",doc_no:"WO-R46"});
    await store.entities.DeliveryNote.create({doc_no:"SN-R46",party_name:party.legal_name});
    await movement({product_id:finished.id,lot_no:"R46-FG-LOT",qty:-1,movement_type:"sale_issue",doc_type:"delivery_note",doc_no:"SN-R46"});
    await movement({product_id:product.id,lot_no:material.lot,qty:-1,movement_type:"production_issue",doc_type:"work_order",doc_no:"WO-OPEN"});
    await movement({product_id:finished.id,lot_no:"UNRELATED",qty:-1,movement_type:"sale_issue",doc_type:"delivery_note",doc_no:"SN-OTHER"});
  },admin);
  const report=await read(store=>lotRecall(store,material,true));
  assert.deepEqual(report.shipments.map(row=>[row.document,row.customer]),[["SN-R46",party.legal_name]]);
  assert.deepEqual(report.unresolved_jobs,["WO-OPEN"]);
  assert.equal((await read(store=>lotRecall(store,material))).shipments[0].customer,undefined);
  const outsider=await user("b","admin","r46-lot@b.test");
  await assert.rejects(read(store=>lotRecall(store,material,true),outsider),/bulunamadı/);
});

test("100 adetlik iş emri 40/35/25 partide 151 bakiyesini kuruş farkı bırakmadan kapatır",async t=>{
  const {write,read,user,product,admin,bank}=await setup(t);
  const {createBom,planWork,issueWorkMaterialsToWip,workAction,completeProductionBatch}=await import("../src/lib/operations.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {createExpenseImpl}=await import("../src/lib/cash.server.js");
  const costs=await import("../src/lib/production-allocation.server.js");
  const op=await user("a","operator","r47-op@a.test");
  const other=await user("a","operator","r47-other@a.test");
  const day=istanbulToday();
  const {job,expense}=await write(async store=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:80,unit_cost:20,lot_no:"R47",movement_type:"goods_receipt"});
    const finished=await store.entities.Product.create({code:"R47-FG",name:"Partili mamul",is_active:true});
    const bom=await createBom(store,{product_id:finished.id,revision:"R47",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const job=await planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:op.id,qty:100,due_date:day},admin);
    await costs.ensureProductionExpenseAccounts(store);
    const expense=await createExpenseImpl(store,{expense_date:day,counter_code:"720",amount:100.01,description:"Parti işçiliği",
      cash_account_id:bank.id,category:"other"},admin);
    await costs.allocateProductionExpense(store,admin,{order_no:job.doc_no,expense_no:expense.doc_no,kind:"labor",
      reason:"Parti işçiliği",carry_date:day});
    await issueWorkMaterialsToWip(store,admin,{order_no:job.doc_no,reason:"Tam reçete sarfı"});
    return {job,expense};
  });
  await write(store=>workAction(store,{id:job.id,action:"start"},op),op);
  const post=(qty,expected_completed,actor=op)=>write(store=>completeProductionBatch(store,actor,{id:job.id,qty,expected_completed}),actor);
  await assert.rejects(post(40,0,other),/Atanmadığınız/);
  const both=await Promise.allSettled([post(40,0),post(40,0)]);
  assert.equal(both.filter(result=>result.status==="fulfilled").length,1);
  assert.match(String(both.find(result=>result.status==="rejected").reason),/değişti/);
  const first=both.find(result=>result.status==="fulfilled").value;
  assert.deepEqual([first.accepted_qty,first.remaining_qty,first.remaining_wip],[40,60,1260.01]);
  await assert.rejects(write(store=>costs.allocateProductionExpense(store,admin,{order_no:job.doc_no,
    expense_no:expense.doc_no,kind:"labor",reason:"Sonradan tekrar"})),/havuzu değiştirilemez/);
  await assert.rejects(write(store=>workAction(store,{id:job.id,action:"complete"},op),op),/parti girişiyle/);
  const report=()=>read(store=>productionCostOverview(store,{from:day,to:day},day,true));
  assert.equal((await report()).wip[0].amount,1260.01);
  const second=await post(35,40);
  assert.deepEqual([second.accepted_qty,second.remaining_qty,second.remaining_wip],[75,25,525]);
  await assert.rejects(post(26,75),/aşıyor/);
  const final=await post(25,75);
  assert.deepEqual([final.status,final.total_material_cost,final.additional_cost,final.finished_cost,final.remaining_wip],
    ["completed",2000,100.01,2100.01,0]);
  const result=await report();
  assert.equal(result.rows[0].status,"Mutabık");
  assert.deepEqual(result.details.filter(row=>row.type==="Mamul girişi").map(row=>[row.qty,row.cost]).sort((a,b)=>b[0]-a[0]),
    [[40,840],[35,735.01],[25,525]]);
  assert.equal(result.wip.length,0);
  assert.deepEqual(result.batches.map(row=>[row.accepted,row.opening,row.released,row.inventory,row.closing]),[
    [40,2100.01,840,840,1260.01],[35,1260.01,735.01,735.01,525],[25,525,525,525,0],
  ]);
  assert(result.batches.every(row=>row.journal_no&&row.status==="Mutabık"));
  assert.equal((await read(store=>mizanImpl(store,day,day))).rows.find(row=>row.code==="151").balance,0);
});

test("Karantina lotu rezervasyon, sevk, fatura, POS, üretim ve transferde çıkışı engeller",async t=>{
  const {write,read,user,product,party,admin}=await setup(t);
  const {placeStockHold,releaseStockHold}=await import("../src/lib/stock-hold.server.js");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {posSale}=await import("../src/lib/commercial.server.js");
  const {createBom,planWork,issueWorkMaterialsToWip,warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {replenishmentOverview}=await import("../src/lib/replenishment.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const op=await user("a","operator","r47-hold-op@a.test");
  const other=await user("b","admin","r47-hold-out@b.test");
  const input={party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50,discount_rate:0}]};
  const {order,job,from,to}=await write(async store=>{
    const [from]=await store.entities.Warehouse.filter({kind:"main"});
    const to=await store.entities.Warehouse.create({name:"Diğer depo",code:"R47",kind:"main",is_active:true});
    const finished=await store.entities.Product.create({code:"R47-HFG",name:"Karantina mamul",is_active:true});
    const bom=await createBom(store,{product_id:finished.id,revision:"R47",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    return {order:await createOrderImpl(store,admin,input),job:await planWork(store,{
      bom_id:bom.id,warehouse_id:from.id,operator_id:op.id,qty:1,due_date:day},admin),from,to};
  });
  const hold=await write(store=>placeStockHold(store,admin,{product_id:product.id,lot_no:"L",kind:"quarantine",reason:"Kalite incelemesi"}));
  await assert.rejects(write(store=>createOrderImpl(store,admin,input)),/Yetersiz stok/);
  await assert.rejects(write(store=>invoiceOrderImpl(store,order.id)),/stok/i);
  await assert.rejects(write(store=>deliverOrderImpl(store,order.id,[{line_index:0,qty:1}])),/stok/i);
  await assert.rejects(write(store=>posSale(store,admin,{party_id:party.id,lines:[{product_id:product.id,qty:1,expected_price:50}]})),/stok/i);
  await assert.rejects(write(store=>issueWorkMaterialsToWip(store,admin,{order_no:job.doc_no,reason:"Sarf denemesi"})),/stok/i);
  await assert.rejects(write(store=>warehouseTransfer(store,{product_id:product.id,from_id:from.id,to_id:to.id,
    qty:1,lot_no:"L",reference:"R47-HOLD"})),/bloke/);
  const [stock]=await read(async store=>(await replenishmentOverview(store)).rows);
  assert.deepEqual([stock.usable,stock.held],[0,20]);
  await assert.rejects(write(store=>releaseStockHold(store,other,{id:hold.id,reason:"Yetkisiz"}),other),/bulunamadı/);
  await write(store=>releaseStockHold(store,admin,{id:hold.id,reason:"Kalite serbest bırakma"}));
  await write(store=>invoiceOrderImpl(store,order.id));
});

test("Yerel stok analizi modele yalnız şirketin toplu stok ölçülerini verir",async t=>{
  const {write,read,user,product}=await setup(t);
  const {analyzeStockWithAi}=await import("../src/lib/ai-stock.server.js");
  await write(store=>store.entities.Product.update(product.id,{name:"Gizli ürün",min_stock:30}));
  const prompts=[];
  const explain=async(topic,facts)=>{prompts.push([topic,facts]);return {result:"Sentetik yorum"};};
  const report=await read(store=>analyzeStockWithAi(store,"critical",explain));
  assert.deepEqual(report.facts,{products:1,needed_now:1,needed_after_open_orders:1,products_with_holds:0,data_warnings:0});
  assert.doesNotMatch(JSON.stringify(prompts),/Gizli ürün/);
  const other=await user("b","procurement","r47-ai@b.test");
  assert.equal((await read(store=>analyzeStockWithAi(store,"critical",explain),other)).facts.products,0);
  const fallback=await read(store=>analyzeStockWithAi(store,"idle",()=>{throw new Error("secret provider url");}));
  assert.equal(fallback.comment,null);
  assert.doesNotMatch(JSON.stringify(fallback),/secret/);
});

test("Geri lot izi alış kaynağını ve yalnız bağlı seri iadesinin net miktarını gösterir",async t=>{
  const {write,read,product}=await setup(t);
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const output=await write(async(store, db)=>{
    const output=await store.entities.Product.create({code:"R47-TRACE",name:"Seri mamul"});
    const receipt=(product_id,lot_no,movement_type,doc_type,doc_no,qty,extra={})=>({product_id,lot_no,movement_type,doc_type,doc_no,
      qty,movement_date:"2026-12-01",...extra});
    const add=(id,data)=>db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)")
      .run("a","StockMovement",id,"2026-12-01","2026-12-01",JSON.stringify(data));
    await store.entities.PurchaseOrder.create({doc_no:"PO-R47",party_name:"Kaynak tedarikçi",invoice_no:"PF-R47"});
    add("raw",receipt(product.id,"RAW-S47","goods_receipt","purchase_order","PO-R47",1));
    add("issue",receipt(product.id,"RAW-S47","production_issue","work_order","WO-S47",-1));
    add("output",receipt(output.id,"SER-S47","production_receipt","work_order","WO-S47",1,{serial_no:"S47"}));
    add("sale",receipt(output.id,"SER-S47","sale_issue","sales_invoice","SF-R47",-1,{serial_no:"S47"}));
    add("return",receipt(output.id,"SER-S47","customer_return_in","sales_return","SR-R47",1,{serial_no:"S47",source_issue_id:"sale"}));
    return output;
  });
  const query={product_id:output.id,lot:"S47",direction:"backward"};
  const result=await read(store=>lotRecall(store,query,true,true));
  assert.equal(result.purchase_sources[0].supplier,"Kaynak tedarikçi");
  assert.deepEqual(result.shipments.map(row=>[row.linked_return_qty,row.net_qty]),[[1,0]]);
  assert.equal(result.movements.filter(row=>row.lot==="RAW-S47").length,2);
  assert.deepEqual((await read(store=>lotRecall(store,query))).purchase_sources,[]);
});

test("Kalite onaylı partiler ret, normal ve anormal fire ile önceki dönem 151 bakiyesini kapatır",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const op=await user("a","operator","r48-quality@a.test");
  const {createBom,planWork,issueWorkMaterialsToWip,workAction,completeProductionBatch,reviewWorkQuality}=await import("../src/lib/operations.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const day=istanbulToday(),prior=addDays(day.slice(0,7)+"-01",-1);
  const job=await write(async(store,db)=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    const finished=await store.entities.Product.create({code:"R48-Q",name:"Kaliteli parti",is_active:true});
    const bom=await createBom(store,{product_id:finished.id,revision:"R48",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const job=await planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:op.id,qty:10,due_date:day,quality_required:true},admin);
    const staged=await issueWorkMaterialsToWip(store,admin,{order_no:job.doc_no,reason:"Tam reçete sarfı"});
    await store.entities.WorkOrder.update(job.id,{material_wip:{...staged.material_wip,date:prior}});
    db.prepare("UPDATE records SET data=json_set(data,'$.entry_date',?) WHERE company_id=? AND id=?").run(prior,"a",staged.material_wip.journal_id);
    db.prepare("UPDATE records SET data=json_set(data,'$.movement_date',?) WHERE company_id=? AND entity='StockMovement' AND json_extract(data,'$.doc_no')=?").run(prior,"a",job.doc_no);
    db.prepare("INSERT INTO closed_periods(company_id,from_date,to_date,actor_id,created_date) VALUES(?,?,?,?,?)").run("a",prior,prior,admin.id,new Date().toISOString());
    return job;
  });
  await write(store=>workAction(store,{id:job.id,action:"start"},op),op);
  const submit=(qty,rejected_qty,expected_completed)=>write(store=>completeProductionBatch(store,op,{
    id:job.id,qty,rejected_qty,expected_completed,quality_note:"Kalite gözlemi",
  }),op);
  const review=(row,decision,loss_type)=>write(store=>reviewWorkQuality(store,{id:job.id,decision,loss_type,
    expense_code:"689",reason:"Kalite kararı",expected_submission_id:row.quality_submission.id},admin));
  const first=await submit(3,1,0);
  assert.equal(first.status,"awaiting_quality");
  await review(first,"return");
  assert.equal((await read(store=>store.entities.StockMovement.filter({doc_no:job.doc_no,movement_type:"production_receipt"}))).length,0);
  const revised=await submit(3,1,0);
  await assert.rejects(review(first,"approve","normal"),/değişti/);
  const partial=await review(revised,"approve","normal");
  assert.deepEqual([partial.accepted_qty,partial.rejected_qty,partial.remaining_wip],[3,1,120]);
  const final=await review(await submit(4,2,4),"approve","abnormal");
  assert.deepEqual([final.status,final.accepted_qty,final.rejected_qty,final.finished_cost,final.scrap_cost,final.remaining_wip],
    ["completed",7,3,160,40,0]);
  const report=await read(store=>productionCostOverview(store,{from:prior,to:day},day,true));
  assert.deepEqual([report.rows[0].status,report.wip.length],["Mutabık",0]);
  assert.equal((await read(store=>mizanImpl(store,prior,day))).rows.find(row=>row.code==="151").balance,0);
  assert.equal(final.batch_reviews.length,3);
});

test("Tedarikçi sözleşmesi bağımsız onay, miktar yarışı, iptal ve fatura vadesini korur",async t=>{
  const {write,read,user,admin,product}=await setup(t);
  const buyer=await user("a","procurement","r48-buyer@a.test");
  const outside=await user("b","procurement","r48-buyer@b.test");
  const purchase=await import("../src/lib/purchase.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const vendor=await write(store=>store.entities.Party.create({code:"V48",legal_name:"Tedarikçi",is_active:true,party_type:"supplier",payment_term_days:8}));
  const contract=await write(store=>purchase.createPurchaseContract(store,buyer,{
    party_id:vendor.id,product_id:product.id,valid_from:day,valid_to:addDays(day,10),min_qty:2,max_qty:10,
    unit_cost:31.25,lead_days:3,payment_term_days:45,
  }),buyer);
  const order=(qty,actor=buyer)=>write(store=>purchase.orderFromPurchaseContract(store,{id:contract.id,qty}),actor);
  await assert.rejects(order(2),/onaylı/);
  await assert.rejects(write(store=>purchase.approvePurchaseContract(store,buyer,{id:contract.id,reason:"Onay gerekçesi"}),buyer),/Başka/);
  await write(store=>purchase.approvePurchaseContract(store,admin,{id:contract.id,reason:"Bağımsız onay"}));
  await assert.rejects(order(2,outside),/bulunamadı/);
  await assert.rejects(order(1),/asgari/);
  const race=await Promise.allSettled([order(7),order(7)]);
  assert.equal(race.filter(item=>item.status==="fulfilled").length,1);
  const first=race.find(item=>item.status==="fulfilled").value;
  assert.deepEqual([first.lines[0].unit_cost,first.promised_date,first.contract_no],[31.25,addDays(day,3),contract.doc_no]);
  assert.equal((await read(purchase.listPurchaseContracts))[0].remaining_qty,3);
  await write(store=>purchase.cancelPurchaseOrderImpl(store,first.id));
  const final=await order(10);
  await write(store=>purchase.approvePurchaseOrderImpl(store,final.id));
  await write(store=>purchase.receivePurchaseOrderImpl(store,final.id));
  await write(store=>purchase.invoicePurchaseOrderImpl(store,final.id));
  const [invoice]=await read(store=>store.entities.PurchaseInvoice.filter({order_id:final.id}));
  assert.deepEqual([invoice.total_net,invoice.due_date],[312.5,addDays(day,45)]);
  assert.equal((await read(purchase.listPurchaseContracts))[0].remaining_qty,0);
});

test("Yetkili karantina transferi lotu bloke tutar ve çıkış yetkisi tekrar kullanılamaz",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const {placeStockHold}=await import("../src/lib/stock-hold.server.js");
  const {transferHeldStock,warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {issueLots,stockLotsRaw}=await import("../src/lib/stock.server.js");
  const other=await user("b","admin","r48-hold-out@b.test");
  const {from,to,hold}=await write(async store=>{
    const [from]=await store.entities.Warehouse.filter({kind:"main"});
    const to=await store.entities.Warehouse.create({name:"İnceleme alanı",code:"R48",kind:"main",is_active:true});
    const hold=await placeStockHold(store,admin,{product_id:product.id,lot_no:"L",kind:"quarantine",reason:"Kalite incelemesi"});
    return {from,to,hold};
  });
  const input={id:hold.id,from_id:from.id,to_id:to.id,qty:4,reference:"R48-QL",reason:"İnceleme rafına taşıma"};
  await assert.rejects(write(store=>warehouseTransfer(store,{...input,product_id:product.id,lot_no:"L"})),/bloke/);
  await assert.rejects(write(store=>transferHeldStock(store,other,input),other),/bulunamadı/);
  const transfer=await write(store=>transferHeldStock(store,admin,input));
  assert.deepEqual([transfer.hold_id,transfer.hold_transfer_actor_id,transfer.hold_transfer_reason],[hold.id,admin.id,input.reason]);
  assert.deepEqual(await read(async store=>(await stockLotsRaw(store,{product_id:product.id})).map(row=>Number(row.qtyM)).sort()),[16000,4000]);
  assert.deepEqual(await read(issueLots),[]);
  const [movement]=await read(store=>store.entities.StockMovement.filter({doc_no:transfer.doc_no,movement_type:"transfer_out"}));
  await assert.rejects(write(store=>store.entities.StockMovement.create(movement)),/bloke/);
});

test("Bütçe açıklaması modele yalnız doğrulanmış şirket toplamlarını gönderir",async t=>{
  const {write,read,user,admin}=await setup(t);
  const {analyzeBudgetWithAi}=await import("../src/lib/ai-budget.server.js");
  const {saveBudgetDimension,submitBudget,reviewBudget}=await import("../src/lib/budget.server.js");
  const month="2026-12";
  await write(async store=>{
    const department=await saveBudgetDimension(store,{kind:"department",code:"GZ",name:"Gizli departman"});
    const center=await saveBudgetDimension(store,{kind:"center",code:"MR",name:"Gizli masraf merkezi",department_id:department.id});
    const revision=await submitBudget(store,admin,{month,center_id:center.id,account_code:"153",amount:"123.45",reason:"Onay",base_revision:0});
    await reviewBudget(store,{id:"other"},{id:revision.id,approve:true});
  });
  const explain=async(topic,facts)=>({topic,wire:JSON.stringify(facts)});
  const result=await read(store=>analyzeBudgetWithAi(store,month,explain));
  assert.equal(result.facts.onayli_butce_tl,123.45);
  assert.doesNotMatch(result.comment.wire,/Gizli/);
  const outside=await user("b","finance","r48-budget-ai@b.test");
  assert.equal((await read(store=>analyzeBudgetWithAi(store,month,explain),outside)).facts.onayli_butce_tl,0);
  const fallback=await read(store=>analyzeBudgetWithAi(store,month,()=>{throw new Error("provider secret");}));
  assert.equal(fallback.comment,null);
  assert.doesNotMatch(JSON.stringify(fallback),/secret/);
});

test("Serisiz tek çıkışın kısmi ve tam iadesi sevki netler, çok çıkışlı kaynak belirsiz kalır",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl,deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const orderInput=qty=>({party_id:party.id,lines:[{product_id:product.id,qty,unit_price:50,discount_rate:0}]});
  const first=await write(store=>createOrderImpl(store,admin,orderInput(5)));
  const invoice=await write(store=>invoiceOrderImpl(store,first.id));
  const returnQty=(doc,qty)=>write(store=>createReturnImpl(store,{invoice_id:doc.id,lines:[{product_id:product.id,qty}]}));
  const report=()=>read(store=>lotRecall(store,{product_id:product.id,lot:"L"}));
  await returnQty(invoice,2);
  assert.deepEqual((await report()).shipments.map(row=>[row.linked_return_qty,row.net_qty]),[[2,3]]);
  await returnQty(invoice,3);
  assert.deepEqual((await report()).shipments.map(row=>row.net_qty),[0]);
  const second=await write(store=>createOrderImpl(store,admin,orderInput(4)));
  const note=await write(store=>deliverOrderImpl(store,second.id,[{line_index:0,qty:2}]));
  await write(store=>deliverOrderImpl(store,second.id));
  const consolidated=await write(store=>invoiceOrderImpl(store,second.id));
  await returnQty(consolidated,1);
  const result=await report();
  assert.equal(result.shipments.length,3);
  assert.equal(result.shipments.find(row=>row.document===note.doc_no).net_qty,null);
  assert.equal(result.shipments.filter(row=>row.quantity_status==="İnceleme gerekli").length,2);
  const [quantity]=result.quantities;
  assert.deepEqual([quantity.shipped,quantity.returned_verified,quantity.net_verified,quantity.unresolved_shipped],[9,5,0,4]);
});

test("Bordro taslağı bağımsız iç inceleme gerektirir, güncel puantajı doğrular ve fiş üretmez",async t=>{
  const {admin,user,write,read}=await setup(t);
  const reviewer=await user("a","hr","r49-payroll@a.test");
  const outsider=await user("b","hr","r49-payroll@b.test");
  const {addPersonnel,preparePayroll,recordAttendance,reviewPayrollDraft}=await import("../src/lib/workforce.server.js");
  const worker=await write(store=>addPersonnel(store,{code:"PAY49",name:"Sentetik Personel",department:"Üretim",start_date:"2026-01-01"}));
  const input={personnel_id:worker.id,month:"2026-11",gross:100, deductions:10};
  const decision={approve:true,reason:"İç inceleme tamamlandı"};
  const draft=await write(store=>preparePayroll(store,admin,input));
  await assert.rejects(write(store=>preparePayroll(store,admin,input)),/etkin/);
  await assert.rejects(write(store=>reviewPayrollDraft(store,admin,{id:draft.id,...decision})),/başka/);
  await assert.rejects(write(store=>reviewPayrollDraft(store,outsider,{id:draft.id,...decision}),outsider),/bulunamadı/);
  await write(store=>recordAttendance(store,admin,{personnel_id:worker.id,date:"2026-11-02",minutes:480}));
  await assert.rejects(write(store=>reviewPayrollDraft(store,reviewer,{id:draft.id,...decision}),reviewer),/Puantaj/);
  await write(store=>reviewPayrollDraft(store,reviewer,{id:draft.id,...decision,approve:false}),reviewer);
  const revised=await write(store=>preparePayroll(store,admin,input));
  const approved=await write(store=>reviewPayrollDraft(store,reviewer,{id:revised.id,...decision}),reviewer);
  assert.deepEqual([approved.status,approved.minutes,approved.net,approved.reviewer_id],["reviewed",480,90,reviewer.id]);
  await assert.rejects(write(store=>reviewPayrollDraft(store,reviewer,{id:revised.id,...decision}),reviewer),/bekleyen/);
  assert.deepEqual(await read(store=>store.entities.JournalEntry.filter({source_id:approved.id})),[]);
});

test("Sözleşme askısı yeni bağlantı ve taslak onayını engeller, onaylı siparişi ve fiyatı korur",async t=>{
  const {write,read,admin,user,product}=await setup(t);
  const vendor=await write(store=>store.entities.Party.create({code:"VEN49",legal_name:"R49 Tedarikçi",party_type:"supplier",is_active:true}));
  const buyer=await user("a","procurement","r49-buyer@a.test");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const day=istanbulToday();
  const purchase=await import("../src/lib/purchase.server.js");
  const contract=await write(store=>purchase.createPurchaseContract(store,buyer,{party_id:vendor.id,product_id:product.id,valid_from:day,valid_to:day,unit_cost:32,min_qty:1,max_qty:10,lead_days:0,payment_term_days:10}),buyer);
  await write(store=>purchase.approvePurchaseContract(store,admin,{id:contract.id,reason:"Tedarik koşulları"}));
  const order=()=>write(store=>purchase.orderFromPurchaseContract(store,{id:contract.id,qty:2}));
  const confirmed=await order();
  const draft=await order();
  await write(store=>purchase.approvePurchaseOrderImpl(store,confirmed.id));
  const paused=await write(store=>purchase.suspendPurchaseContract(store,admin,{id:contract.id,reason:"Tedarik incelemesi"}));
  assert.deepEqual([paused.status,paused.suspended_by],["suspended",admin.id]);
  await assert.rejects(order(),/Geçerli/);
  await assert.rejects(write(store=>purchase.approvePurchaseOrderImpl(store,draft.id)),/sözleşme/);
  await write(store=>purchase.cancelPurchaseOrderImpl(store,draft.id));
  await write(store=>purchase.receivePurchaseOrderImpl(store,confirmed.id));
  await write(store=>purchase.invoicePurchaseOrderImpl(store,confirmed.id));
  const [invoice]=await read(store=>store.entities.PurchaseInvoice.filter({order_id:confirmed.id}));
  assert.equal(invoice.total_net,64);
  assert.equal((await read(purchase.listPurchaseContracts))[0].remaining_qty,8);
  const reviewer=await user("a","admin","r50-contract-review@a.test");
  const resume={id:contract.id,action:"resume",reason:"Bağımsız yeniden inceleme"};
  await assert.rejects(write(store=>purchase.setPurchaseContractStatus(store,admin,resume)),/farklı/);
  await write(store=>purchase.setPurchaseContractStatus(store,reviewer,resume),reviewer);
  const resumedOrder=await order();
  assert.equal(resumedOrder.lines[0].unit_cost,32);
  const closed=await write(store=>purchase.setPurchaseContractStatus(store,admin,{id:contract.id,action:"terminate",reason:"Sözleşme sona erdi"}));
  assert.deepEqual(closed.status_history.map(row=>row.action),["suspend","resume","terminate"]);
  await assert.rejects(order(),/Geçerli/);
  assert.equal((await read(store=>store.entities.PurchaseInvoice.get(invoice.id))).total_net,64);
});

test("Karantina tasfiyesi bağımsız onay, stok ve yevmiyeyi aynı işlemde korur",async t=>{
  const {write,read,admin,user,product}=await setup(t);
  const planner=await user("a","planning","r50-planner@a.test");
  const outsider=await user("b","admin","r50-other@b.test");
  const {placeStockHold}=await import("../src/lib/stock-hold.server.js");
  const {requestStockDisposal,decideStockDisposal}=await import("../src/lib/stock-disposal.server.js");
  const {istanbulToday,issueLots,stockLotsRaw}=await import("../src/lib/stock.server.js");
  const [warehouse]=await read(store=>store.entities.Warehouse.filter({kind:"main"}));
  const hold=await write(store=>placeStockHold(store,planner,{product_id:product.id,lot_no:"L",kind:"quarantine",reason:"Kalite reddi"}),planner);
  const day=istanbulToday();
  const request=(qty)=>write(store=>requestStockDisposal(store,planner,{hold_id:hold.id,warehouse_id:warehouse.id,qty,
    reason:"Kalite ret kararı",movement_type:"scrap",expense_code:"689"}),planner);
  const draft=await request(12);
  const second=await request(12);
  const decision={id:draft.id,decision:"approve",reason:"Bağımsız tasfiye kararı"};
  await assert.rejects(write(store=>decideStockDisposal(store,planner,decision),planner),/bağımsız/);
  await assert.rejects(write(store=>decideStockDisposal(store,outsider,decision),outsider),/bulunamadı/);
  await write((_,db)=>db.prepare("INSERT INTO closed_periods VALUES(?,?,?,?,?)").run("a",day,day,admin.id,new Date().toISOString()));
  await assert.rejects(write(store=>decideStockDisposal(store,admin,decision)),/Kapalı/);
  assert.equal((await read(store=>store.entities.StockDisposal.get(draft.id))).status,"pending");
  await write((_,db)=>db.prepare("DELETE FROM closed_periods WHERE company_id=?").run("a"));
  const results=await Promise.allSettled([draft,second].map(row=>write(store=>decideStockDisposal(store,admin,{...decision,id:row.id}))));
  assert.equal(results.filter(result=>result.status==="fulfilled").length,1);
  const approved=results.find(result=>result.status==="fulfilled").value;
  const movement=await read(store=>store.entities.StockMovement.get(approved.movement_id));
  const journal=await read(store=>store.entities.JournalEntry.get(approved.journal_id));
  assert.deepEqual([movement.qty,movement.total_cost,journal.total_debit,journal.total_credit],[-12,-240,240,240]);
  assert.deepEqual(journal.lines.map(line=>line.account_code),["689","153"]);
  assert.equal((await read(store=>stockLotsRaw(store,{product_id:product.id})))[0].qtyM,8000n);
  assert.deepEqual(await read(issueLots),[]);
  await assert.rejects(write(store=>store.entities.StockMovement.create(movement)),/bloke/);
  await assert.rejects(write(store=>decideStockDisposal(store,planner,{...decision,id:approved.id,decision:"cancel"}),planner),/Bekleyen/);
  const pendingId=approved.id===draft.id?second.id:draft.id;
  const cancelled=await write(store=>decideStockDisposal(store,planner,{...decision,id:pendingId,decision:"cancel"}),planner);
  assert.equal(cancelled.status,"cancelled");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const [totals]=(await read(store=>lotRecall(store,{product_id:product.id,lot:"L"}))).quantities;
  assert.deepEqual([totals.physical,totals.quarantined,totals.disposed],[8,8,12]);
});

test("Fiziki imha gideri kapalı döneme yazılmaz ve eşzamanlı düzeltme stoku geri getirmez",async t=>{
  const {write,read,user,product}=await setup(t);
  const planner=await user("a","planning","r53-planner@a.test");
  const accountant=await user("a","accounting","r53-accounting@a.test");
  const {placeStockHold}=await import("../src/lib/stock-hold.server.js");
  const {requestStockDisposal,decideStockDisposal,correctStockDisposalExpense}=await import("../src/lib/stock-disposal.server.js");
  const {istanbulToday,issueLots,stockLotsRaw}=await import("../src/lib/stock.server.js");
  const [warehouse]=await read(store=>store.entities.Warehouse.filter({kind:"main"}));
  const hold=await write(store=>placeStockHold(store,planner,{product_id:product.id,lot_no:"L",kind:"quarantine",reason:"Kalite reddi"}),planner);
  const draft=await write(store=>requestStockDisposal(store,planner,{hold_id:hold.id,warehouse_id:warehouse.id,qty:12,
    reason:"Fiziki imha talebi",movement_type:"expiry_destroy",expense_code:"689"}),planner);
  const approved=await write((store)=>decideStockDisposal(store,{id:"independent"},{id:draft.id,decision:"approve",reason:"Onaylı fiziki imha"}));
  const correction={id:draft.id,expense_code:"770",reason:"Yanlış gider sınıfının düzeltilmesi"};
  const apply=()=>write(store=>correctStockDisposalExpense(store,accountant,correction),accountant);
  const moves=()=>read(store=>store.entities.StockMovement.filter({product_id:product.id}));
  const before=await moves();
  const day=istanbulToday();
  await write((_,db)=>db.prepare("INSERT INTO closed_periods VALUES(?,?,?,?,?)").run("a",day,day,accountant.id,new Date().toISOString()));
  await assert.rejects(apply(),/Kapalı/);
  assert.equal((await read(store=>store.entities.StockDisposal.get(draft.id))).expense_correction,undefined);
  await write((_,db)=>db.prepare("DELETE FROM closed_periods WHERE company_id=?").run("a"));
  const attempts=await Promise.allSettled([apply(),apply()]);
  assert.equal(attempts.filter(result=>result.status==="fulfilled").length,1);
  const {expense_correction:result}=await read(store=>store.entities.StockDisposal.get(draft.id));
  const journal=await read(store=>store.entities.JournalEntry.get(result.journal_id));
  assert.equal(result.original_journal_id,approved.journal_id);
  assert.deepEqual(journal.lines.map(({account_code,debit,credit})=>[account_code,debit,credit]),[["770",240,0],["689",0,240]]);
  assert.deepEqual(await moves(),before);
  assert.equal((await read(store=>stockLotsRaw(store,{product_id:product.id})))[0].qtyM,8000n);
  assert.deepEqual(await read(issueLots),[]);
});

test("Satıştan tahsilata teklif, rezervasyon, sevk, fatura ve yevmiye aynı belge zincirinde kapanır",async t=>{
  const {write,read,admin,user,product,party}=await setup(t);
  const outsider=await user("b","admin","r50-sales-other@b.test");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {createCollectionImpl}=await import("../src/lib/finance.server.js");
  const lines=[{product_id:product.id,qty:12,unit_price:50,discount_rate:0}];
  const quote=await write(store=>createQuoteImpl(store,{party_id:party.id,lines}));
  await write(store=>quoteActionImpl(store,{id:quote.id,action:"send"}));
  await write(store=>quoteActionImpl(store,{id:quote.id,action:"accept"}));
  const order=await write(store=>convertQuoteImpl(store,admin,quote.id));
  assert.equal((await read(store=>store.entities.Quote.get(quote.id))).order_id,order.id);
  await assert.rejects(write(store=>createOrderImpl(store,admin,{party_id:party.id,lines:[{...lines[0],qty:9}]})),/Yetersiz stok/);
  const note=await write(store=>deliverOrderImpl(store,order.id));
  const invoice=await write(store=>invoiceOrderImpl(store,order.id));
  assert.deepEqual(invoice.delivery_note_ids,[note.id]);
  const collection=await write(store=>createCollectionImpl(store,{party_id:party.id,amount:invoice.total_gross,method:"cash",
    allocations:[{invoice_id:invoice.id,amount:invoice.total_gross}]}));
  const result=await read(async(store,db)=>{
    const posted=await store.entities.SalesInvoice.get(invoice.id);
    const [saleEntry]=await store.entities.JournalEntry.filter({source_id:invoice.id});
    const [cashEntry]=await store.entities.JournalEntry.filter({source_id:collection.id});
    const movements=await store.entities.StockMovement.filter({movement_type:"sale_issue"});
    const audit=db.prepare("SELECT count(*) AS total FROM audit_log WHERE company_id=? AND record_id IN (?,?,?,?,?)")
      .get(admin.company_id,quote.id,order.id,note.id,invoice.id,collection.id);
    return {posted,saleEntry,cashEntry,movements,audit};
  });
  assert.equal(result.posted.paid_amount,720);
  assert.deepEqual(result.movements.map(row=>[row.doc_no,row.qty]),[[note.doc_no,-12]]);
  assert.equal(result.saleEntry.lines.find(row=>row.account_code==="120").debit,720);
  assert.equal(result.cashEntry.lines.find(row=>row.account_code==="120").credit,720);
  assert(result.audit.total>=5);
  await assert.rejects(read(store=>store.entities.SalesInvoice.get(invoice.id),outsider),/bulunamadı/);
});

test("Çok kaynaklı iki seviyeli lot, sevk, iade, karantina ve fişli tasfiyeye kadar izlenir",async t=>{
  const {write,read,admin,user,product,party}=await setup(t);
  const operator=await user("a","operator","r50-lot-operator@a.test");
  const planner=await user("a","planning","r50-lot-planner@a.test");
  const {createBom,planWork,workAction}=await import("../src/lib/operations.server.js");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl,deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {placeStockHold}=await import("../src/lib/stock-hold.server.js");
  const {requestStockDisposal,decideStockDisposal}=await import("../src/lib/stock-disposal.server.js");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {warehouse,half,finished}=await write(async store=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:2,unit_cost:20,lot_no:"SOURCE-B",movement_type:"goods_receipt"});
    const half=await store.entities.Product.create({code:"HALF50",name:"Yarı mamul",is_active:true});
    const finished=await store.entities.Product.create({code:"FINISH50",name:"Mamul",is_active:true,vat_rate:20});
    return {warehouse,half,finished};
  });
  const produce=async(output,input)=>{
    const job=await write(async store=>{
      const bom=await createBom(store,{product_id:output.id,revision:"R50",output_qty:1,lines:[{product_id:input.id,qty:1}]});
      return planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:operator.id,qty:22,due_date:istanbulToday()},admin);
    });
    await write(store=>workAction(store,{id:job.id,action:"start"},operator),operator);
    return write(store=>workAction(store,{id:job.id,action:"complete"},operator),operator);
  };
  const halfJob=await produce(half,product);
  const finishedJob=await produce(finished,half);
  const order=await write(store=>createOrderImpl(store,admin,{party_id:party.id,lines:[{product_id:finished.id,qty:4,unit_price:50}]}));
  const note=await write(store=>deliverOrderImpl(store,order.id));
  const invoice=await write(store=>invoiceOrderImpl(store,order.id));
  await write(store=>createReturnImpl(store,{invoice_id:invoice.id,lines:[{product_id:finished.id,qty:1}]}));
  const hold=await write(store=>placeStockHold(store,planner,{
    product_id:finished.id,lot_no:finishedJob.doc_no,kind:"quarantine",reason:"Kaynak lot geri çağırma",
  }),planner);
  const disposal=await write(store=>requestStockDisposal(store,planner,{hold_id:hold.id,warehouse_id:warehouse.id,
    qty:2,reason:"Geri çağırma tasfiyesi",movement_type:"scrap",expense_code:"689"}),planner);
  const approved=await write(store=>decideStockDisposal(store,admin,{id:disposal.id,decision:"approve",reason:"Karantina incelemesi"}));
  const journal=await read(store=>store.entities.JournalEntry.get(approved.journal_id));
  assert.deepEqual([journal.total_debit,journal.total_credit],[40,40]);
  const back=await read(store=>lotRecall(store,{product_id:finished.id,lot:finishedJob.doc_no,direction:"backward"}));
  assert(back.movements.some(row=>row.document===halfJob.doc_no&&row.lot==="L"));
  assert(back.movements.some(row=>row.document===halfJob.doc_no&&row.lot==="SOURCE-B"));
  const forward=await read(store=>lotRecall(store,{product_id:product.id,lot:"SOURCE-B"}));
  assert.deepEqual(forward.shipments.map(row=>[row.document,row.net_qty]),[[note.doc_no,3]]);
  const totals=forward.quantities.find(row=>row.product_id===finished.id);
  assert.deepEqual([totals.produced,totals.physical,totals.quarantined,totals.returned_verified,totals.disposed],[22,17,16,1,2]);
});

test("POS ve bayi ürün sayfaları 100.000 kayıt içinde son ürünü ve şirkete bağlı fiyatı bulur",async t=>{
  const {write,read,party,user}=await setup(t);
  await user("b","admin","catalog-other@b.test");
  const {cartProductPage}=await import("../src/lib/commercial.server.js");
  await write((_,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    const add=(entity,id,data,company="a")=>insert.run(company,entity,id,today,today,JSON.stringify(data));
    for(let index=1;index<=100000;index++) {
      const code="Z"+String(index).padStart(6,"0");
      add("Product",code,{code,name:"İzlenen "+code,barcode:"B"+code,is_active:true,selling_price:25});
    }
    add("DealerPrice","override",{product_id:"Z100000",party_id:party.id,unit_price:17});
    add("Product","foreign",{code:"Z200000",name:"İzlenen Z100000",is_active:true,selling_price:1},"b");
  });
  await read((_,db)=>{
    const list=(search,offset=0,selectedParty=null)=>cartProductPage(db,"a",selectedParty,{search,offset});
    const last=list("",100000);
    assert.deepEqual(last.rows.map(row=>row.id),["Z100000"]);
    assert.equal(last.next,null);
    assert.deepEqual(list("izlenen Z100000").rows.map(row=>row.unit_price),[25]);
    assert.deepEqual(list("BZ100000",0,party.id).rows.map(row=>row.unit_price),[17]);
    assert.equal(list("",0).next,48);
  });
});

test("Dashboard 51. kasa hesabının açılış bakiyesini de toplar",async t=>{
  const {write,read}=await setup(t);
  const {dashboardImpl}=await import("../src/lib/finance.server.js");
  const original=await read(dashboardImpl);
  await write(sr=>sr.entities.CashAccount.bulkCreate(Array.from({length:51},(_,index)=>({
    code:"ZZ"+String(index).padStart(2,"0"),name:"Kasa "+index,kind:"cash",gl_code:"100",opening_balance:10,is_active:true,
  }))));
  const after=await read(dashboardImpl);
  assert.equal(after.cash_accounts,original.cash_accounts+51);
  assert.equal(after.cash_total,original.cash_total+510);
});

test("Yerel e-belge taslakları ilk 500 sonrası adayı işler ve mevcut taslakları atlar",async t=>{
  const {write,read,party}=await setup(t);
  const {createPendingEDocsImpl,saveSettingsImpl}=await import("../src/lib/etransform.server.js");
  await write(async (sr,db)=>{
    await saveSettingsImpl(sr,{company_name:"Sentetik",tax_number:"1234567890",integrator:"manual"});
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let index=0;index<=500;index++){
      const id=String(index).padStart(3,"0");
      const date=index===500?"2026-01-01":today;
      insert.run("a","SalesInvoice","invoice-"+id,date,date,JSON.stringify({
        doc_no:"TEST-"+id,status:"posted",party_id:party.id,party_name:party.legal_name,
        invoice_date:date,total_gross:10,total_net:10,total_vat:0,lines:[],
      }));
      if(index<500) insert.run("a","EDocument","draft-"+id,today,today,JSON.stringify({invoice_id:"invoice-"+id,status:"queued"}));
    }
  });
  const result=await write(createPendingEDocsImpl);
  assert.deepEqual(result,{created:1,skipped:500});
  assert.equal((await read(sr=>sr.entities.EDocument.filter({invoice_id:"invoice-500"})))[0].status,"queued");
  assert.deepEqual(await write(createPendingEDocsImpl),{created:0,skipped:501});
});

test("Kısmi 151 sarfları 40/35/25 üretiminin stokunu, maliyet dilimlerini ve kalan ihtiyacını bağlar",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const {createBom,planWork,issueWorkMaterialsToWip,workAction,completeProductionBatch,materialPlan,datedMaterialPlan,reverseLatestProductionBatch,reverseLatestMaterialTranche}=await import("../src/lib/operations.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const {istanbulToday,stockLotsRaw}=await import("../src/lib/stock.server.js");
  const op=await user("a","operator","r55-operator@a.test");
  const foreign=await user("b","admin","r55-other@b.test");
  const day=istanbulToday();
  const {job,output,warehouse}=await write(async store=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:80,unit_cost:20,
      lot_no:"R55-RAW",movement_type:"goods_receipt"});
    const output=await store.entities.Product.create({code:"R55-FG",name:"Kısmi sarf mamulü",is_active:true});
    const bom=await createBom(store,{product_id:output.id,revision:"R55",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const job=await planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:op.id,qty:100,due_date:day},admin);
    return {job,output,warehouse};
  });
  const stage=(qty,expected_staged,actor=admin)=>write(store=>issueWorkMaterialsToWip(store,actor,{
    order_no:job.doc_no,reason:"Kısmi reçete sarfı",qty,expected_staged,
  }),actor);
  const post=(qty,expected_completed)=>write(store=>completeProductionBatch(store,op,{id:job.id,qty,expected_completed}),op);
  const balance=()=>read(async store=>(await mizanImpl(store,day,day)).rows.find(row=>row.code==="151").balance);
  const overview=()=>read(store=>productionCostOverview(store,{from:day,to:day},day,true));
  await assert.rejects(stage(40,0,foreign),/açık iş emri/);
  const attempts=await Promise.allSettled([stage(45,0),stage(45,0)]);
  assert.equal(attempts.filter(row=>row.status==="fulfilled").length,1);
  assert.equal(await balance(),900);
  assert.equal((await read(materialPlan))[0].required,55);
  assert.equal((await read(store=>datedMaterialPlan(store,{to:day}))).rows[0].required,55);
  await write(store=>workAction(store,{id:job.id,action:"start"},op),op);
  await assert.rejects(post(46,0),/yeterli 151/);
  assert.equal((await post(40,0)).remaining_wip,100);
  assert.equal(await balance(),100);
  const reverse=number=>write(store=>reverseLatestProductionBatch(store,admin,{order_no:job.doc_no,number,reason:"Yanlış parti kaydını geri al"}));
  const reverseMaterial=()=>write(store=>reverseLatestMaterialTranche(store,admin,{
    order_no:job.doc_no,number:1,reason:"Kısmi sarfı geri al",
  }));
  await assert.rejects(reverseMaterial(),/mamul veya fireye/);
  const reversed=await Promise.allSettled([reverse(1),reverse(1)]);
  assert.equal(reversed.filter(row=>row.status==="fulfilled").length,1);
  assert.equal(await balance(),900);
  assert.deepEqual(await read(store=>stockLotsRaw(store,{product_id:output.id})),[]);
  assert.equal((await reverseMaterial()).material_wip.staged_qty,0);
  assert.equal(await balance(),0);
  await assert.rejects(reverseMaterial(),/son kısmi sarf/);
  assert.equal((await read(materialPlan))[0].required,100);
  assert.equal((await read(store=>stockLotsRaw(store,{product_id:product.id}))).reduce((sum,row)=>sum+row.qtyM,0n),100000n);
  await write(store=>postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:1,unit_cost:121,
    lot_no:"R55-PRICE",movement_type:"goods_receipt"}));
  const replacement=await stage(45,0);
  assert.notEqual(replacement.material_wip.amount,900);
  const replay=await post(40,0);
  assert.equal(await balance(),replay.remaining_wip);
  assert.notEqual(replay.remaining_wip,100);
  await write(store=>postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:55,unit_cost:30,
    lot_no:"R55-LATER",movement_type:"goods_receipt"}));
  const secondStage=await stage(30,45);
  assert.equal(secondStage.material_wip.staged_qty,75);
  assert.equal(await balance(),secondStage.remaining_wip);
  const second=await post(35,40);
  assert.equal(second.remaining_wip,0);
  const usedBatch=second.production_batches.at(-1);
  await write(store=>postStockImpl(store,admin,{product_id:output.id,warehouse_id:warehouse.id,qty:1,
    lot_no:usedBatch.lot,movement_type:"count_loss"}));
  await assert.rejects(reverse(usedBatch.number),/kullanılmış/);
  assert.equal(await balance(),0);
  await stage(25,75);
  const final=await post(25,75);
  assert.deepEqual([final.status,final.accepted_qty,final.remaining_wip],["completed",100,0]);
  assert.equal(await balance(),0);
  assert.equal((await overview()).rows[0].status,"Mutabık");
  const report=await overview();
  assert.deepEqual(report.batches.map(batch=>batch.accepted),[40,-40,40,35,25]);
  assert.deepEqual(report.materialStages.map(row=>[row.qty,row.staged_qty,Boolean(row.reversal_doc_no)]),
    [[45,100,true],[45,100,false],[30,100,false],[25,100,false]]);
  assert.equal((await read(store=>stockLotsRaw(store,{product_id:output.id}))).reduce((sum,row)=>sum+row.qtyM,0n),99000n);
});

test("100 adet kalite kabulü, kısmi serbest bırakma, tedarikçi iadesi, tasfiye ve gider düzeltmesi mutabıktır",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const planner=await user("a","planning","r56-planner@a.test");
  const accountant=await user("a","accounting","r56-accountant@a.test");
  const foreign=await user("b","admin","r56-foreign@b.test");
  const {createPurchaseOrderImpl,approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl}=await import("../src/lib/purchase.server.js");
  const {requestQualitySplit,decideQualitySplit}=await import("../src/lib/quality-split.server.js");
  const {transferHeldStock}=await import("../src/lib/operations.server.js");
  const {releaseStockHold}=await import("../src/lib/stock-hold.server.js");
  const {returnPurchaseInvoiceImpl}=await import("../src/lib/purchase-return.server.js");
  const {requestStockDisposal,decideStockDisposal,correctStockDisposalExpense}=await import("../src/lib/stock-disposal.server.js");
  const {stockLotsRaw}=await import("../src/lib/stock.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {order,invoice,warehouse}=await write(async store=>{
    const supplier=await store.entities.Party.create({code:"QUALITY-SUP",legal_name:"Kalite tedarikçisi",party_type:"supplier",is_active:true});
    const order=await createPurchaseOrderImpl(store,{party_id:supplier.id,lines:[{product_id:product.id,qty:100,unit_cost:20}]});
    await approvePurchaseOrderImpl(store,order.id);
    await receivePurchaseOrderImpl(store,order.id,[{line_index:0,qty:100,quality_required:true}],admin);
    await invoicePurchaseOrderImpl(store,order.id);
    const [invoice]=await store.entities.PurchaseInvoice.filter({order_id:order.id});
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    return {order,invoice,warehouse};
  });
  const [pending]=await read(store=>store.entities.StockHold.filter({purchase_order_id:order.id}));
  const balance=()=>read(async store=>{
    const lots=await stockLotsRaw(store,{product_id:product.id},{availability:true});
    return [lots.reduce((sum,row)=>sum+row.qtyM,0n),lots.filter(row=>row.held).reduce((sum,row)=>sum+row.qtyM,0n)];
  });
  assert.deepEqual(await balance(),[120000n,100000n]);
  const input={hold_id:pending.id,warehouse_id:warehouse.id,accepted:70,quarantined:20,rejected:10,reason:"Kalite muayene sonucu"};
  const request=data=>write(store=>requestQualitySplit(store,planner,data),planner);
  await assert.rejects(request({...input,rejected:9}),/uyuşmuyor/);
  await assert.rejects(write(store=>releaseStockHold(store,planner,{id:pending.id,reason:"Doğrudan bırakma"})),/miktar bazlı/);
  const draft=await request(input);
  await assert.rejects(request(input),/UNIQUE/);
  const approve=(draft,actor=admin)=>write(store=>decideQualitySplit(store,actor,{id:draft.id,decision:"approve",reason:"Bağımsız kalite onayı"}),actor);
  await assert.rejects(approve(draft,planner),/bağımsız/);
  await assert.rejects(approve(draft,foreign),/bulunamadı/);
  const attempts=await Promise.allSettled([approve(draft),approve(draft)]);
  assert.equal(attempts.filter(result=>result.status==="fulfilled").length,1);
  const split=attempts.find(result=>result.status==="fulfilled").value;
  assert.deepEqual(split.children.map(row=>[row.qty,row.total_cost]),[[70,1400],[20,400],[10,200]]);
  assert.deepEqual(await balance(),[120000n,30000n]);
  const [quarantine,rejected]=await Promise.all(split.children.slice(1).map(child=>read(async store=>
    (await store.entities.StockHold.filter({product_id:product.id,lot_no:child.lot_no}))[0])));
  const rework=await write(store=>store.entities.Warehouse.create({code:"RW-KLT",name:"Yeniden işleme deposu",kind:"main",is_active:true}));
  await write(store=>transferHeldStock(store,planner,{id:quarantine.id,from_id:warehouse.id,to_id:rework.id,
    qty:2,reference:"KLT-YENIDEN-ISLE",reason:"Kontrollü yeniden işleme transferi"}),planner);
  assert.deepEqual(await balance(),[120000n,30000n]);
  assert.equal((await read(store=>stockLotsRaw(store,{warehouse_id:rework.id},{availability:true})))[0].held,true);
  await approve(await request({...input,hold_id:quarantine.id,accepted:5,quarantined:0,rejected:0}));
  assert.deepEqual(await balance(),[120000n,25000n]);
  const returnInput={id:invoice.id,line_index:0,qty:4,reference:"RET-KALITE-4",quality_lot_no:rejected.lot_no};
  await assert.rejects(write(store=>returnPurchaseInvoiceImpl(store,{...returnInput,quality_lot_no:quarantine.lot_no})),/ret lotu/);
  const returned=await write(store=>returnPurchaseInvoiceImpl(store,returnInput));
  const [returnRecord]=await read(store=>store.entities.PurchaseReturn.filter({doc_no:returned.doc_no}));
  assert.equal(returnRecord.stock_cost,80);
  assert.deepEqual(await balance(),[116000n,21000n]);
  const disposal=await write(store=>requestStockDisposal(store,planner,{hold_id:rejected.id,warehouse_id:warehouse.id,
    qty:6,movement_type:"expiry_destroy",expense_code:"689",reason:"Kalan ret miktarı imha"}),planner);
  const done=await write(store=>decideStockDisposal(store,admin,{id:disposal.id,decision:"approve",reason:"Fiziksel imha doğrulandı"}));
  assert.equal(done.total_cost,120);
  assert.deepEqual(await balance(),[110000n,15000n]);
  await write(store=>correctStockDisposalExpense(store,accountant,{id:done.id,expense_code:"770",reason:"İmha gideri düzeltmesi"}),accountant);
  assert.deepEqual(await balance(),[110000n,15000n]);
  const day=istanbulToday();
  const ledger=(await read(store=>mizanImpl(store,day,day))).rows;
  assert.equal(ledger.find(row=>row.code==="153").balance,2200);
  assert.equal(ledger.find(row=>row.code==="689").balance,0);
  assert.equal(ledger.find(row=>row.code==="770").balance,120);
});

test("POS oturumu 400 nakit 600 kart satışı, kısmi iade ve sayım farkını stok ve yevmiyeyle mutabıklaştırır",async t=>{
  const {write,read,user,party,product,admin}=await setup(t);
  const cashier=await user("a","sales","r57-pos@a.test");
  const outsider=await user("b","admin","r57-foreign@b.test");
  const {openPosSession,checkoutPos,refundPosSale,closePosSession,posSessionDesk,posChannelTotals}=await import("../src/lib/pos-session.server.js");
  const {createReturnImpl}=await import("../src/lib/sales-docs.server.js");
  const {stockLotsRaw,istanbulToday}=await import("../src/lib/stock.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const [cash]=await read(store=>store.entities.CashAccount.filter({kind:"cash"}));
  await write(store=>store.entities.Product.update(product.id,{selling_price:100,vat_rate:0}));
  const open=()=>write(store=>openPosSession(store,cashier,{cash_account_id:cash.id,opening_cash:100}),cashier);
  const attempts=await Promise.allSettled([open(),open()]);
  assert.equal(attempts.filter(row=>row.status==="fulfilled").length,1);
  const session=attempts.find(row=>row.status==="fulfilled").value;
  const input={session_id:session.id,party_id:party.id,lines:[{product_id:product.id,qty:10,expected_price:100}],cash:400,card:600};
  await assert.rejects(write(store=>checkoutPos(store,admin,input)),/açık kasa/);
  await assert.rejects(write(store=>checkoutPos(store,outsider,input),outsider),/bulunamadı/);
  await assert.rejects(write(store=>checkoutPos(store,cashier,{...input,card:500}),cashier),/Ödeme toplamı/);
  assert.deepEqual(await read(store=>store.entities.SalesOrder.filter()),[]);
  const receipt=await write(store=>checkoutPos(store,cashier,input),cashier);
  const sale=await read(store=>store.entities.PosSale.get(receipt.id));
  assert.deepEqual(sale.tenders.map(row=>[row.method,row.amount]),[["cash",400],["card",600]]);
  assert.equal((await read(store=>store.entities.SalesInvoice.get(sale.invoice_id))).paid_amount,1000);
  assert.deepEqual((await read(store=>posSessionDesk(store,cashier),cashier)).sales,[]);
  const originalReturn={invoice_id:sale.invoice_id,lines:[{product_id:product.id,invoice_line_index:0,qty:1}]};
  await assert.rejects(write(store=>createReturnImpl(store,originalReturn)),/kasa iade ekranından/);
  const refund={session_id:session.id,sale_id:sale.id,invoice_line_index:0,qty:1,method:"cash",reason:"Sentetik POS nakit iadesi"};
  await assert.rejects(write(store=>refundPosSale(store,admin,{...refund,qty:5})),/ödeme yönteminin kalanını/);
  assert.deepEqual(await read(store=>store.entities.SalesReturn.filter()),[]);
  assert.equal((await write(store=>refundPosSale(store,admin,refund))).amount,100);
  const close=(reason)=>write(store=>closePosSession(store,cashier,{session_id:session.id,counted_cash:395,reason}),cashier);
  await assert.rejects(close(),/gerekçe/);
  const closed=await close("Sentetik sayım farkı");
  assert.deepEqual([closed.cash_sales,closed.card_sales,closed.cash_refunds,closed.expected_cash,closed.counted_cash,closed.cash_variance],
    [400,600,100,400,395,-5]);
  await assert.rejects(write(store=>checkoutPos(store,cashier,input),cashier),/açık kasa/);
  const lots=await read(store=>stockLotsRaw(store,{product_id:product.id}));
  assert.equal(lots.reduce((sum,row)=>sum+row.qtyM,0n),11000n);
  const ledger=(await read(store=>mizanImpl(store,istanbulToday(),istanbulToday()))).rows;
  assert.equal(ledger.find(row=>row.code==="120").balance,0);
  assert.equal(ledger.find(row=>row.code==="153").balance,220);
  assert.equal(ledger.find(row=>row.code==="621").balance,180);
  assert.deepEqual((await read(store=>store.entities.CashMovement.filter())).map(row=>[row.direction,row.amount]).sort((a,b)=>a[1]-b[1]),
    [["out",100],["in",400],["in",600]]);

  const period={from:istanbulToday(),to:istanbulToday()};
  assert.deepEqual(await read(store=>posChannelTotals(store,period)),{
    invoices:1,returns:1,sales_net:1000,returned_net:100,net_revenue:900,net_cost:180,margin:720,
  });
  const later=await write(store=>openPosSession(store,cashier,{cash_account_id:cash.id,opening_cash:500}),cashier);
  const newRefund={...refund,session_id:later.id,qty:2,method:"mixed",cash:50,card:150};
  await assert.rejects(write(store=>refundPosSale(store,admin,{...newRefund,card:100})),/dağılımı/);
  assert.equal((await write(store=>refundPosSale(store,admin,newRefund))).amount,200);
  assert.equal((await read(store=>store.entities.PosSession.get(session.id))).counted_cash,395);
  const cancellation={sale_id:sale.id,session_id:later.id,cancel:true,reason:"Kalan POS satışı iptal edildi"};
  const cancels=await Promise.allSettled([1,2].map(()=>write(store=>refundPosSale(store,admin,cancellation))));
  assert.equal(cancels.filter(result=>result.status==="fulfilled").length,1);
  assert.equal(cancels.find(result=>result.status==="fulfilled").value.amount,700);
  const reconciled=await write(store=>closePosSession(store,cashier,{session_id:later.id,counted_cash:200}),cashier);
  assert.deepEqual([reconciled.cash_refunds,reconciled.card_refunds,reconciled.expected_cash,reconciled.cash_variance],[300,600,200,0]);
  assert.deepEqual(await read(store=>posChannelTotals(store,period)),{
    invoices:1,returns:3,sales_net:1000,returned_net:1000,net_revenue:0,net_cost:0,margin:0,
  });
  assert.equal((await read(store=>stockLotsRaw(store,{product_id:product.id}))).reduce((sum,row)=>sum+row.qtyM,0n),20000n);

});

test("Onaylı satın alma talebi tek RFQ ve sipariş üzerinden bütçe, kalite, fatura ve ödemeye bağlanır",async t=>{
  const {write,read,user,product,admin,bank}=await setup(t);
  const buyer=await user("a","procurement","r59-buyer@a.test");
  const foreign=await user("b","admin","r59-foreign@b.test");
  const {startPurchaseRequest,reviewPurchaseRequest,requestToRFQ,addRFQBid,rfqAction}=await import("../src/lib/supplier-rfq.server.js");
  const {approvePurchaseOrderImpl,receivePurchaseOrderImpl,invoicePurchaseOrderImpl,payPurchaseInvoiceImpl}=await import("../src/lib/purchase.server.js");
  const {requestQualitySplit,decideQualitySplit}=await import("../src/lib/quality-split.server.js");
  const {saveBudgetDimension,submitBudget,reviewBudget,budgetReport}=await import("../src/lib/budget.server.js");
  const {istanbulToday,stockLotsRaw}=await import("../src/lib/stock.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const day=istanbulToday(),month=day.slice(0,7);
  const {center,vendor,alternative}=await write(async store=>{
    const department=await saveBudgetDimension(store,{kind:"department",code:"R59",name:"Satın alma"});
    const center=await saveBudgetDimension(store,{kind:"center",code:"R59-M",name:"Stok bütçesi",department_id:department.id});
    const vendor=await store.entities.Party.create({code:"R59-V1",legal_name:"Tedarikçi A",party_type:"supplier",is_active:true});
    const alternative=await store.entities.Party.create({code:"R59-V2",legal_name:"Tedarikçi B",party_type:"supplier",is_active:true});
    return {center,vendor,alternative};
  });
  await write(async store=>{
    const budget=await submitBudget(store,buyer,{month,center_id:center.id,account_code:"153",amount:"150",reason:"Alım bütçesi",base_revision:0});
    await reviewBudget(store,admin,{id:budget.id,approve:true});
  });
  const request=await write(store=>startPurchaseRequest(store,buyer,{title:"Kalite kontrollü stok ihtiyacı",
    required_date:day,budget_center_id:center.id,lines:[{product_id:product.id,qty:5}]}),buyer);
  await assert.rejects(write(store=>requestToRFQ(store,buyer,{id:request.id,revision:1}),buyer),/onaylı talep/);
  const approve={id:request.id,revision:1,decision:"approve",reason:"Belgelendirilmiş ihtiyaç"};
  await assert.rejects(write(store=>reviewPurchaseRequest(store,buyer,approve),buyer),/yetkisi/);
  await assert.rejects(write(store=>reviewPurchaseRequest(store,foreign,approve),foreign),/bulunamadı/);
  const approved=await write(store=>reviewPurchaseRequest(store,admin,approve));
  const outcomes=await Promise.allSettled([1,2].map(()=>write(store=>requestToRFQ(store,buyer,
    {id:approved.id,revision:approved.revision}),buyer)));
  assert.equal(outcomes.filter(row=>row.status==="fulfilled").length,1);
  let rfq=outcomes.find(row=>row.status==="fulfilled").value;
  for (const [supplier,cost] of [[vendor,20],[alternative,22]]) {
    rfq=await write(store=>addRFQBid(store,buyer,{id:rfq.id,revision:rfq.revision,party_id:supplier.id,
      reference:supplier.code,valid_until:day,promised_date:day,prices:[{product_id:product.id,unit_cost:cost}]}),buyer);
  }
  const awarded=await write(store=>rfqAction(store,admin,{id:rfq.id,revision:rfq.revision,action:"award",
    bid_no:1,reason:"Düşük fiyat ve uygun termin"}));
  const order=await read(store=>store.entities.PurchaseOrder.get(awarded.order_id));
  assert.deepEqual([order.purchase_request_id,order.party_id,order.total_net],[request.id,vendor.id,100]);
  await write(store=>approvePurchaseOrderImpl(store,order.id));
  assert.equal((await read(store=>budgetReport(store,month))).totals.reserved,100);
  await write(store=>receivePurchaseOrderImpl(store,order.id,[{line_index:0,qty:5,quality_required:true}],admin));
  const [hold]=await read(store=>store.entities.StockHold.filter({purchase_order_id:order.id}));
  const [receipt]=await read(store=>store.entities.StockMovement.filter({doc_no:order.doc_no,doc_type:"purchase_order"}));
  const quality=await write(store=>requestQualitySplit(store,buyer,{hold_id:hold.id,warehouse_id:receipt.warehouse_id,
    accepted:5,quarantined:0,rejected:0,reason:"Teslim kalite kontrolü"}),buyer);
  const accepted=await write(store=>decideQualitySplit(store,admin,{id:quality.id,decision:"approve",reason:"Bağımsız mal kabul onayı"}));
  assert.equal((await read(store=>stockLotsRaw(store,{lot_no:accepted.accepted_lot},{availability:true})))[0].held,false);
  await write(store=>invoicePurchaseOrderImpl(store,order.id,{receipt_batch:1}));
  const [invoice]=await read(store=>store.entities.PurchaseInvoice.filter({order_id:order.id}));
  await write(store=>payPurchaseInvoiceImpl(store,{id:invoice.id,amount:invoice.total_gross,cash_account_id:bank.id}));
  const budget=(await read(store=>budgetReport(store,month))).totals;
  assert.deepEqual([budget.reserved,budget.actual],[0,100]);
  assert.equal((await read(store=>store.entities.PurchaseInvoice.get(invoice.id))).paid_amount,invoice.total_gross);
  const ledger=(await read(store=>mizanImpl(store,day,day))).rows;
  assert.equal(ledger.find(row=>row.code==="320").balance,0);
});

test("Çok kalemli teklif sözleşmesi tek sipariş üretir ve bağımsız fiyat revizyonu eski siparişi korur",async t=>{
  const {write,read,user,product,admin,bank}=await setup(t);
  const buyer=await user("a","procurement","r60-buyer@a.test");
  const approver=await user("a","admin","r60-approver@a.test");
  const outsider=await user("b","admin","r60-foreign@b.test");
  const {startPurchaseRequest,reviewPurchaseRequest,requestToRFQ,addRFQBid,rfqAction}=await import("../src/lib/supplier-rfq.server.js");
  const purchase=await import("../src/lib/purchase.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const {requestQualitySplit,decideQualitySplit}=await import("../src/lib/quality-split.server.js");
  const {returnPurchaseInvoiceImpl}=await import("../src/lib/purchase-return.server.js");
  const {saveBudgetDimension,submitBudget,reviewBudget,budgetReport}=await import("../src/lib/budget.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const day=istanbulToday(),valid=addDays(day,10),month=day.slice(0,7);
  const center=await write(async store=>{
    const department=await saveBudgetDimension(store,{kind:"department",code:"R60",name:"Satın alma"});
    const center=await saveBudgetDimension(store,{kind:"center",code:"R60-M",name:"Sözleşme bütçesi",department_id:department.id});
    const budget=await submitBudget(store,buyer,{month,center_id:center.id,account_code:"153",amount:"100",reason:"Tedarik bütçesi",base_revision:0});
    await reviewBudget(store,admin,{id:budget.id,approve:true});
    return center;
  });
  const {vendor,other}=await write(async store=>({
    vendor:await store.entities.Party.create({code:"R60-V",legal_name:"Sözleşmeli tedarikçi",party_type:"supplier",is_active:true}),
    other:await store.entities.Product.create({code:"R60-P",name:"Sözleşme kalemi",is_active:true,vat_rate:20}),
  }));
  const lines=[{product_id:product.id,qty:3},{product_id:other.id,qty:2}];
  const request=await write(store=>startPurchaseRequest(store,buyer,{title:"Çok kalemli teklif",required_date:day,budget_center_id:center.id,lines}),buyer);
  const approved=await write(store=>reviewPurchaseRequest(store,admin,{id:request.id,revision:1,
    decision:"approve",reason:"Bağımsız talep onayı"}));
  const rfq=await write(store=>requestToRFQ(store,buyer,{id:request.id,revision:approved.revision}),buyer);
  const offer=await write(store=>addRFQBid(store,buyer,{id:rfq.id,revision:rfq.revision,
    party_id:vendor.id,reference:"R60-T",valid_until:valid,promised_date:day,
    prices:[{product_id:product.id,unit_cost:20},{product_id:other.id,unit_cost:10}]}),buyer);
  const alternate=await write(store=>store.entities.Party.create({code:"R60-ALT",legal_name:"Alternatif tedarikçi",party_type:"supplier",is_active:true}));
  const comparison=await write(store=>addRFQBid(store,buyer,{id:offer.id,revision:offer.revision,
    party_id:alternate.id,reference:"R60-ALT",valid_until:valid,promised_date:day,
    prices:[{product_id:product.id,unit_cost:22},{product_id:other.id,unit_cost:12}]}),buyer);
  const selected=await write(store=>rfqAction(store,admin,{id:offer.id,revision:comparison.revision,action:"contract",
    bid_no:1,reason:"Kalem bazlı teyitli teklif",payment_term_days:15}));
  assert.equal(selected.status,"contract_pending");
  assert.deepEqual(await read(store=>store.entities.PurchaseOrder.filter()),[]);
  const contractInput={id:selected.contract_id,reason:"Bağımsız sözleşme kararı"};
  await assert.rejects(write(store=>purchase.approvePurchaseContract(store,admin,contractInput)),/Başka kullanıcı/);
  await assert.rejects(write(store=>purchase.approvePurchaseContract(store,outsider,contractInput),outsider),/bulunamadı/);
  await write(store=>purchase.approvePurchaseContract(store,approver,contractInput),approver);
  const convert=()=>write(store=>purchase.orderFromPurchaseContract(store,{id:selected.contract_id}),buyer);
  await write(store=>store.entities.Product.update(other.id,{unit:"koli"}));
  await assert.rejects(convert(),/birimi veya vergi/);
  assert.deepEqual(await read(store=>store.entities.PurchaseOrder.filter()),[]);
  await write(store=>store.entities.Product.update(other.id,{unit:other.unit??"—"}));
  const attempts=await Promise.allSettled([convert(),convert()]);
  assert.equal(attempts.filter(row=>row.status==="fulfilled").length,1);
  const ordered=attempts.find(row=>row.status==="fulfilled").value;
  assert.deepEqual([ordered.purchase_request_id,ordered.rfq_id,ordered.total_net,ordered.contract_payment_term_days],[request.id,rfq.id,80,15]);
  assert.equal((await read(store=>store.entities.SupplierRFQ.get(rfq.id))).order_id,ordered.id);
  await write(store=>purchase.approvePurchaseOrderImpl(store,ordered.id));
  assert.equal((await read(store=>budgetReport(store,month))).totals.reserved,80);
  await write(store=>purchase.receivePurchaseOrderImpl(store,ordered.id,[{line_index:0,qty:3,quality_required:true}],admin));
  const [hold]=await read(store=>store.entities.StockHold.filter({purchase_order_id:ordered.id}));
  const [receipt]=await read(store=>store.entities.StockMovement.filter({doc_no:ordered.doc_no,doc_type:"purchase_order"}));
  const quality=await write(store=>requestQualitySplit(store,buyer,{hold_id:hold.id,warehouse_id:receipt.warehouse_id,
    accepted:2,quarantined:0,rejected:1,reason:"Sözleşmeli teslim kalite kararı"}),buyer);
  const accepted=await write(store=>decideQualitySplit(store,admin,{id:quality.id,decision:"approve",reason:"Bağımsız kalite onayı"}));
  await write(store=>purchase.invoicePurchaseOrderImpl(store,ordered.id,{receipt_batch:1}));
  const [firstInvoice]=await read(store=>store.entities.PurchaseInvoice.filter({order_id:ordered.id}));
  await write(store=>returnPurchaseInvoiceImpl(store,{id:firstInvoice.id,line_index:0,qty:1,
    quality_lot_no:accepted.rejected_lot,reference:"R60-RET"}));
  await write(store=>purchase.payPurchaseInvoiceImpl(store,{id:firstInvoice.id,amount:48,cash_account_id:bank.id}));
  await write(store=>purchase.receivePurchaseOrderImpl(store,ordered.id,[{line_index:1,qty:2}]));
  await write(store=>purchase.invoicePurchaseOrderImpl(store,ordered.id,{receipt_batch:2}));
  const [lastInvoice]=await read(store=>store.entities.PurchaseInvoice.filter({order_id:ordered.id,receipt_batch:2}));
  await write(store=>purchase.payPurchaseInvoiceImpl(store,{id:lastInvoice.id,amount:24,cash_account_id:bank.id}));
  const budgetTotals=(await read(store=>budgetReport(store,month))).totals;
  assert.deepEqual([budgetTotals.actual,budgetTotals.reserved],[60,0]);
  const ledger=await read(store=>mizanImpl(store,day,day));
  assert.equal(ledger.rows.find(row=>row.code==="320").balance,0);
  assert.equal(ledger.total_debit,ledger.total_credit);
  const positions=await read(store=>store.entities.StockMovement.filter());
  const quantity=id=>positions.filter(row=>row.product_id===id).reduce((sum,row)=>sum+row.qty,0);
  assert.deepEqual([quantity(product.id),quantity(other.id)],[22,2]);
  const terms=await write(store=>purchase.createPurchaseContract(store,buyer,{party_id:vendor.id,valid_from:day,valid_to:valid,
    lead_days:0,payment_term_days:20,lines:[
      {product_id:product.id,unit_cost:20,min_qty:1,max_qty:8},
      {product_id:other.id,unit_cost:10,min_qty:1,max_qty:3},
    ]}),buyer);
  await write(store=>purchase.approvePurchaseContract(store,admin,{id:terms.id,reason:"Fiyatlar onaylandı"}));
  const order=(requested=lines)=>write(store=>purchase.orderFromPurchaseContract(store,{id:terms.id,lines:requested}),buyer);
  const old=await order();
  const change={id:terms.id,revision:1,prices:[{product_id:product.id,unit_cost:25}],reason:"Yenilenen üretim maliyeti"};
  await write(store=>purchase.proposePurchaseContractPrices(store,buyer,change),buyer);
  const approval={id:terms.id,revision:2,decision:"approve",reason:"Yetkili revizyon onayı"};
  await assert.rejects(write(store=>purchase.decidePurchaseContractPrices(store,buyer,approval),buyer),/bağımsız/);
  await write(store=>purchase.decidePurchaseContractPrices(store,admin,{...approval,decision:"reject"}));
  await write(store=>purchase.proposePurchaseContractPrices(store,buyer,change),buyer);
  await assert.rejects(write(store=>purchase.decidePurchaseContractPrices(store,admin,approval)),/Güncel fiyat/);
  await write(store=>purchase.decidePurchaseContractPrices(store,admin,{...approval,revision:3}));
  await write(store=>purchase.approvePurchaseOrderImpl(store,old.id));
  const current=await order([{product_id:product.id,qty:3},{product_id:other.id,qty:1}]);
  assert.deepEqual([old.contract_price_revision,old.total_net,current.contract_price_revision,current.total_net],[1,80,3,85]);
  await assert.rejects(order([{product_id:other.id,qty:1}]),/kalan miktarı/);
  assert.deepEqual((await read(store=>purchase.listPurchaseContracts(store))).find(row=>row.id===terms.id).lines.map(row=>row.remaining_qty),[2,0]);
  await write(store=>purchase.cancelPurchaseOrderImpl(store,current.id));
  assert.deepEqual((await read(store=>purchase.listPurchaseContracts(store))).find(row=>row.id===terms.id).lines.map(row=>row.remaining_qty),[5,1]);
});

test("E-belge listesinde son kayıt, tam numara, ETTN ve şirket kapsamı 100.000 taslakta korunur",async t=>{
  const {read,write}=await setup(t);
  const {electronicDocumentPage}=await import("../src/lib/etransform.server.js");
  await write(async(_store,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    let previous=0;
    for(const count of [501,5001,100000]){
      for(let index=previous+1;index<=count;index++){
        const key=String(index).padStart(6,"0");
        insert.run("a","EDocument",key,"2026-12-01","2026-12-01",JSON.stringify({
          uuid:"ETTN-"+key,[index%2?"invoice_no":"delivery_note_no"]:"DOC-"+key,xml:"<sentetik/>",
        }));
      }
      const page=electronicDocumentPage(db,"a",{offset:count-1,search:""});
      assert.equal(page.total,count);
      assert.equal(page.rows.at(-1).id,String(count).padStart(6,"0"));
      assert.equal("xml" in page.rows[0],false);
      previous=count;
    }
  });
  const search=(company,term)=>read((_store,db)=>electronicDocumentPage(db,company,{offset:0,search:term}));
  for(const term of ["doc-100000","ettn-100000","DOC-000501"]){
    assert.equal((await search("a",term)).total,1);
    assert.equal((await search("b",term)).total,0);
  }
});

test("Çalışma alanının ilk sürümü 5.001 kayıt sonrasında da rol ve şirket kapsamında yayınlanır",async t=>{
  const {admin,write}=await setup(t);
  const {workspaceVersions}=await import("../src/lib/workspace.server.js");
  await write(async(_store,db)=>{
    for(let i=0;i<5001;i++) saveWorkspace(db,admin,{role:"sales",paths:[]});
    const page=input=>workspaceVersions(db,admin,{role:"sales",...input});
    assert.deepEqual(page({offset:5000}).versions.map(row=>row.version),[1]);
    assert.equal(page({}).total,5001);
    publishWorkspace(db,admin,{role:"sales",version:1});
    assert.equal(page({version:1}).versions[0].published,true);
    assert.equal(page({role:"procurement"}).total,0);
    assert.equal(workspaceVersions(db,{company_id:"b"},{role:"sales"}).total,0);
  });
});

test("Ticari belge seçicileri tüm ürün ve carilere şirket, yön ve fiyat kapsamıyla erişir",async t=>{
  const {write}=await setup(t);
  const {tradePickerPage}=await import("../src/lib/trade-picker.server.js");
  await write(async(_store,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5001;i++){
      const code="R63-"+String(i).padStart(6,"0");
      insert.run("a","Product",code,"2026-01-01","2026-01-01",JSON.stringify({code,name:"Ürün "+code,selling_price:37,purchase_price:19,is_active:true}));
      insert.run("a","Party",code,"2026-01-01","2026-01-01",JSON.stringify({code,legal_name:"Cari "+code,party_type:i%2?"supplier":"customer",is_active:true}));
    }
    const lookup=(entity,purchase,args={},company="a")=>tradePickerPage(db,company,purchase,{entity,offset:0,search:"",...args});
    const code="R63-005001";
    assert.equal(lookup("Product",false,{offset:5000}).rows.at(-1).code,code);
    assert.equal(lookup("Product",true,{search:code,exactCode:true}).rows[0].price,19);
    assert.equal(lookup("Product",false,{search:"ürün "+code}).rows[0].price,37);
    assert.equal(lookup("Party",true,{search:code}).total,1);
    assert.equal(lookup("Party",false,{search:code}).total,0);
    assert.equal(lookup("Product",false,{search:code},"b").total,0);
  });
});

test("Mizan ve muavin son hesabın türünü ve tüm fiş satırlarını korur; pano toplamları sayfadan bağımsızdır",async t=>{
  const {write,read}=await setup(t);
  const {ensureCodes,postJournal,mizanImpl,ledgerImpl}=await import("../src/lib/accounting.server.js");
  const {dashboardImpl}=await import("../src/lib/finance.server.js");
  const {tradePickerPage}=await import("../src/lib/trade-picker.server.js");
  const day="2026-12-01";
  const accounts=Array.from({length:501},(_,i)=>({code:"9"+String(i).padStart(4,"0"),name:"Kabul hesabı "+i,type:"expense"}));
  await write(async store=>{
    await ensureCodes(store,accounts);
    await ensureCodes(store,accounts);
    await postJournal(store,{entry_date:day,source:"manual",description:"Çok hesaplı fiş",
      lines:[...accounts.map(a=>({account_code:a.code,debit:1})),{account_code:"100",credit:501}]});
    for(let i=0;i<13;i++){
      const p=await store.entities.Product.create({name:"Uyarı "+i,is_active:true,min_stock:3});
      await store.entities.StockMovement.create({product_id:p.id,product_name:p.name,warehouse_id:"test",lot_no:"LOT-"+i,
        expiry_date:day,qty:1});
    }
  });
  const trial=await read(store=>mizanImpl(store,day,day));
  assert.equal(trial.rows.find(row=>row.code==="90500").type,"expense");
  assert.equal(trial.total_credit,trial.total_debit);
  assert.equal((await read(store=>ledgerImpl(store,"90500",day,day))).balance,1);
  assert.equal((await read((_store,db)=>tradePickerPage(db,"a",false,{entity:"Account",search:"90500",offset:0,exactCode:true}))).total,1);
  const first=await read(store=>dashboardImpl(store));
  const last=await read(store=>dashboardImpl(store,{criticalPage:2,expiryPage:2}));
  assert.deepEqual([first.critical_count,first.expiring_count,last.critical_count,last.expiring_count],[13,13,13,13]);
  assert.deepEqual([first.critical.length,first.expiring.length,last.critical.length,last.expiring.length],[6,6,1,1]);
  assert(!first.expiring.some(row=>row.lot_no===last.expiring[0].lot_no));
});

test("Kapasite seçicisi 5.001 serbest emrin tamamını şirket kapsamında sayfalar",async t=>{
  const {write}=await setup(t);
  const {tradePickerPage}=await import("../src/lib/trade-picker.server.js");
  await write(async(_store,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=0;i<=5001;i++){
      const code="WO-"+String(i).padStart(5,"0");
      insert.run("a","WorkOrder",code,"2026-12-01","2026-12-01",JSON.stringify({doc_no:code,
        product_name:"Kabul mamulü",status:i?"released":"done"}));
    }
    const read=(company,args={})=>tradePickerPage(db,company,false,{entity:"WorkOrder",offset:0,search:"",...args});
    assert.equal(read("a",{offset:5000}).rows[0].code,"WO-05001");
    assert.equal(read("a",{search:"WO-05001",exactCode:true}).total,1);
    assert.equal(read("a",{search:"WO-00000",exactCode:true}).total,0);
    assert.equal(read("b").total,0);
  });
});

test("Üretim yeniden işlemede 3 reddin 2 adedi kurtarılır, kalan fire ve 151 bağımsız onayla kapanır",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const op=await user("a","operator","r66@a.test");
  const ops=await import("../src/lib/operations.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const day=istanbulToday();
  const job=await write(async store=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    const fg=await store.entities.Product.create({code:"R66",name:"Yeniden işlenen mamul",is_active:true});
    const bom=await ops.createBom(store,{product_id:fg.id,revision:"R66",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const row=await ops.planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:op.id,qty:10,due_date:day,quality_required:true},admin);
    await ops.issueWorkMaterialsToWip(store,admin,{order_no:row.doc_no,reason:"Parti sarfı"});
    await ops.workAction(store,{id:row.id,action:"start"},op);
    return ops.completeProductionBatch(store,op,{id:row.id,qty:7,rejected_qty:3,expected_completed:0,quality_note:"Onarım gerekli"});
  });
  const review=(row,decision,actor=admin)=>write(store=>ops.reviewWorkQuality(store,{id:job.id,decision,
    expected_submission_id:row.quality_submission.id,reason:"Yüzey düzeltmesi",loss_type:"abnormal",expense_code:"689"},actor),actor);
  const waiting=await review(job,"rework");
  await assert.rejects(review(waiting,"approve"),/sonucu bekleniyor/);
  const result=(qty,actor=op)=>write(store=>ops.reportBatchRework(store,actor,{id:job.id,
    submission_id:waiting.quality_submission.id,recovered_qty:qty,reason:"Yüzey düzeltildi"}),actor);
  await assert.rejects(result(4),/miktar/);
  await assert.rejects(result(2,admin),/Atanmış/);
  const attempts=await Promise.allSettled([result(2),result(2)]);
  assert.equal(attempts.filter(r=>r.status==="fulfilled").length,1);
  const submitted=attempts.find(r=>r.status==="fulfilled").value;
  await assert.rejects(review(job,"approve"),/değişti/);
  await assert.rejects(review(submitted,"approve",op),/kendi/);
  assert.deepEqual(await read(store=>store.entities.StockMovement.filter({doc_no:job.doc_no,movement_type:"production_receipt"})),[]);
  const done=await review(submitted,"approve");
  assert.deepEqual([done.status,done.accepted_qty,done.rejected_qty,done.remaining_wip,done.finished_cost,done.scrap_cost],
    ["completed",9,1,0,180,20]);
  assert.equal(done.quality_review.submission.rework_history[0].performed_by,op.id);
  assert.equal((await read(store=>productionCostOverview(store,{from:day,to:day},day,true))).rows[0].status,"Mutabık");
  const whole=await write(async store=>{
    const row=await ops.planWork(store,{bom_id:job.bom_id,warehouse_id:job.warehouse_id,operator_id:op.id,qty:4,due_date:day,quality_required:true},admin);
    await ops.workAction(store,{id:row.id,action:"start"},op);
    return ops.workAction(store,{id:row.id,action:"complete",accepted_qty:2,rejected_qty:2,quality_note:"Kontrol"},op);
  });
  const route=await write(store=>ops.reviewWorkQuality(store,{id:whole.id,decision:"rework",
    expected_submission_id:whole.quality_submission.id,reason:"Yeniden ölç"},admin));
  const corrected=await write(store=>ops.reportBatchRework(store,op,{id:whole.id,submission_id:route.quality_submission.id,
    recovered_qty:2,reason:"Ölçüm ve işleme tamamlandı"}),op);
  const approved=await write(store=>ops.reviewWorkQuality(store,{id:whole.id,decision:"approve",expected_submission_id:corrected.quality_submission.id},admin));
  assert.deepEqual([approved.status,approved.accepted_qty,approved.rejected_qty],["completed",4,0]);
});

test("100 adetlik kalite emrinde 40/35/25, ters kayıt ve yeniden işleme 151 ile mutabıktır",async t=>{
  const {write,read,user,product,admin}=await setup(t);
  const op=await user("a","operator","r66-partiler@a.test");
  const ops=await import("../src/lib/operations.server.js");
  const {istanbulToday,stockLotsRaw}=await import("../src/lib/stock.server.js");
  const {mizanImpl}=await import("../src/lib/accounting.server.js");
  const {productionCostOverview}=await import("../src/lib/production-cost.server.js");
  const day=istanbulToday();
  const job=await write(async store=>{
    const [warehouse]=await store.entities.Warehouse.filter({kind:"main"});
    await postStockImpl(store,admin,{product_id:product.id,warehouse_id:warehouse.id,qty:80,unit_cost:20,lot_no:"R66-100",movement_type:"goods_receipt"});
    const fg=await store.entities.Product.create({code:"R66-K",name:"Kaliteli mamul",is_active:true});
    const bom=await ops.createBom(store,{product_id:fg.id,revision:"R66-K",output_qty:1,lines:[{product_id:product.id,qty:1}]});
    const row=await ops.planWork(store,{bom_id:bom.id,warehouse_id:warehouse.id,operator_id:op.id,qty:100,due_date:day,quality_required:true},admin);
    await ops.workAction(store,{id:row.id,action:"start"},op);
    return row;
  });
  const stage=(qty,before)=>write(store=>ops.issueWorkMaterialsToWip(store,admin,{order_no:job.doc_no,reason:"Kısmi sarf",qty,expected_staged:before}));
  const submit=(qty,rejected,before)=>write(store=>ops.completeProductionBatch(store,op,{id:job.id,qty,rejected_qty:rejected,
    expected_completed:before,quality_note:"Kalite kontrolü"}),op);
  const review=(row,decision)=>write(store=>ops.reviewWorkQuality(store,{id:job.id,decision,reason:"Kalite kararı",expected_submission_id:row.quality_submission.id},admin));
  const reconcile=async (qty,wip)=>{
    const lots=await read(store=>stockLotsRaw(store,{product_id:job.product_id}));
    assert.equal(lots.reduce((sum,row)=>sum+row.qtyM,0n),BigInt(qty)*1000n);
    assert.equal((await read(store=>mizanImpl(store,day,day))).rows.find(row=>row.code==="151").balance,wip);
  };
  await stage(45,0);await reconcile(0,900);
  await review(await submit(40,0,0),"approve");await reconcile(40,100);
  await write(store=>ops.reverseLatestProductionBatch(store,admin,{order_no:job.doc_no,number:1,reason:"Partiyi yeniden doğrula"}));await reconcile(0,900);
  await review(await submit(40,0,0),"approve");await reconcile(40,100);
  await stage(30,45);await reconcile(40,700);
  const work=await review(await submit(30,5,40),"rework");
  const fixed=await write(store=>ops.reportBatchRework(store,op,{id:job.id,submission_id:work.quality_submission.id,
    recovered_qty:5,reason:"Beş parça yeniden işlendi"}),op);
  await reconcile(40,700);
  await review(fixed,"approve");await reconcile(75,0);
  await stage(25,75);await reconcile(75,500);
  const final=await review(await submit(25,0,75),"approve");await reconcile(100,0);
  assert.deepEqual([final.status,final.total_material_cost,final.finished_cost],["completed",2000,2000]);
  assert.equal((await read(store=>productionCostOverview(store,{from:day,to:day},day,true))).rows[0].status,"Mutabık");
});

test("Bayi geçmişinde son sipariş, numara ve bağlı kullanıcı kapsamı 5.001 kayıtta korunur",async t=>{
  const {write,admin,party}=await setup(t);
  const {dealerOrderPage}=await import("../src/lib/commercial.server.js");
  await write(async(_store,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5001;i++){
      const no="R67-"+String(i).padStart(6,"0");
      insert.run("a","SalesOrder",no,"2026-01-01","2026-01-01",JSON.stringify({doc_no:no,party_id:party.id,created_by_user_id:admin.id,total_gross:12,status:"approved"}));
    }
    const args={offset:5000,search:""};
    assert.equal(dealerOrderPage(db,admin,party.id,args).rows[0].doc_no,"R67-005001");
    assert.equal(dealerOrderPage(db,{...admin,company_id:"b"},party.id,args).total,0);
    assert.equal(dealerOrderPage(db,{...admin,id:"other"},party.id,args).total,0);
    assert.equal(dealerOrderPage(db,admin,"other",args).total,0);
  });
});

test("İade faturası sayfaları 5.001 uygun kaydı kapsar ve şirket dışını göstermez",async t=>{
  const {write}=await setup(t);
  const {returnInvoicePage}=await import("../src/lib/sales-docs.server.js");
  await write(async(_store,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5004;i++){
      const doc_no="R68-"+String(i).padStart(5,"0");
      insert.run("a","SalesInvoice",doc_no,"2026-01-01","2026-01-01",JSON.stringify({
        doc_no,status:"posted",currency:i===5002?"USD":undefined,pos_session_id:i===5003?"POS":undefined,
        invoice_mode:i===5004?"project_service":undefined,billing_party:{tax_number:"private"},
        lines:[{qty:1},{product_id:"p",qty:1,unit_price:10}],
      }));
    }
    const last=returnInvoicePage(db,"a",{offset:5000,number:""});
    assert.equal(last.total,5001);
    assert.equal(last.rows[0].doc_no,"R68-05001");
    assert.equal(last.rows[0].lines[1].product_id,"p");
    assert(!("billing_party" in last.rows[0]));
    assert.equal(returnInvoicePage(db,"a",{offset:0,number:"R68-05001"}).total,1);
    assert.equal(returnInvoicePage(db,"b",{offset:0,number:"R68-05001"}).total,0);
  });
});

test("Toplama siparişi ve emri 5.001 kayıtta son sayfaya ulaşır",async t=>{
  const {write}=await setup(t);
  const {pickingPage}=await import("../src/lib/picking.server.js");
  await write(async(_store,db)=>{
    const put=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let index=1;index<=5001;index++){
      const id=String(index).padStart(5,"0");
      put.run("a","SalesOrder",id,"2026-01-01","2026-01-01",JSON.stringify({doc_no:id,status:"approved"}));
      put.run("a","PickBatch",id,"2026-01-01","2026-01-01",JSON.stringify({order_no:id,status:"dispatched",lines:[]}));
    }
    put.run("a","SalesOrder","cancel","2026-01-01","2026-01-01",'{"doc_no":"cancel","status":"cancelled"}');
    for(const kind of ["orders","batches"]){
      const page=pickingPage(db,"a",kind,{offset:5000,number:""});
      assert.deepEqual([page.total,page.rows[0].id],[5001,"05001"]);
      assert.equal(pickingPage(db,"a",kind,{offset:0,number:"05001"}).total,1);
      assert.equal(pickingPage(db,"b",kind,{offset:0,number:"05001"}).total,0);
    }
  });
});

test("CRM fırsat sayfalaması 5.001 kaydı kullanıcı ve şirket kapsamıyla sunar",async t=>{
  const {write,admin}=await setup(t);
  const {readOpportunityGrid}=await import("../src/lib/purchase-grid.server.js");
  await write(async(_store,db)=>{
    const put=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5002;i++){
      const id=String(i).padStart(5,"0");
      put.run("a","Opportunity",id,"2026-01-01","2026-01-01",JSON.stringify({name:"İzmir "+id,owner_id:i===5002?"other":"sales",estimated_amount:i}));
    }
    const criteria={offset:5000,limit:50,search:"",filterKey:"",filterValue:"",sortKey:"estimated_amount",descending:false};
    const seller={...admin,role:"sales",id:"sales"};
    const page=readOpportunityGrid(db,seller,criteria);
    assert.deepEqual([page.total,page.rows[0].id],[5001,"05001"]);
    assert.equal(readOpportunityGrid(db,admin,criteria).total,5002);
    assert.equal(readOpportunityGrid(db,{...seller,company_id:"b"},criteria).total,0);
    assert.equal(readOpportunityGrid(db,seller,{...criteria,search:"izmir 05001"}).total,1);
    assert.equal(readOpportunityGrid(db,seller,{...criteria,search:"05002"}).total,0);
  });
});

test("Ürün hareketlerinin son sayfası 5.001 kayıtta toplam bakiyeyi korur",async t=>{
  const {write,product}=await setup(t);
  const {productMovementPage}=await import("../src/lib/product-trade.server.js");
  await write(async(_store,db)=>{
    const put=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5000;i++)put.run("a","StockMovement","R71-"+String(i).padStart(5,"0"),"2020-01-01","2020-01-01",
      JSON.stringify({product_id:product.id,movement_date:"2020-01-01",qty:.001}));
    const first=productMovementPage(db,"a",product.id,0),last=productMovementPage(db,"a",product.id,5000);
    assert.deepEqual([first.movementCount,first.movementBalance,last.movementBalance,last.movements.length,last.movements[0].id],[5001,25,25,1,"R71-05000"]);
    assert.equal(productMovementPage(db,"b",product.id,0).movementCount,0);
  });
});

test("Kasa araması 5.001 hareketin sonuncusunu bulur, bakiye ve şirket kapsamı korunur",async t=>{
  const {write,bank}=await setup(t);
  const {readCashMovementGrid}=await import("../src/lib/purchase-grid.server.js");
  const {cashOverviewImpl}=await import("../src/lib/cash.server.js");
  await write(async(store,db)=>{
    const put=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let index=1;index<=5001;index++){
      const doc_no="R72-"+String(index).padStart(5,"0");
      put.run("a","CashMovement",doc_no,"2020-01-01","2020-01-01",JSON.stringify({
        doc_no,account_id:bank.id,direction:"in",amount:.01,movement_date:"2020-01-01"}));
    }
    const args={offset:5000,limit:50,search:"",filterKey:"",filterValue:"",sortKey:"doc_no",descending:false};
    assert.equal(readCashMovementGrid(db,"a",args).rows[0].doc_no,"R72-05001");
    assert.equal(readCashMovementGrid(db,"a",{...args,search:"R72-05001"}).total,1);
    assert.equal(readCashMovementGrid(db,"b",args).total,0);
    const summary=await cashOverviewImpl(store);
    assert.equal(summary.movementCount,5001);
    assert.equal(summary.accounts.find(row=>row.id===bank.id).balance,50.01);
  });
});

test("Pazaryeri geçmişi 5.001 kayıtta referans arar ve şirket kapsamını korur",async t=>{
  const {write}=await setup(t);
  const {readMarketplaceGrid}=await import("../src/lib/purchase-grid.server.js");
  await write(async(_store,db)=>{
    const put=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5001;i++){
      const external_ref="R73-"+String(i).padStart(5,"0");
      put.run("a","MarketplaceOrder",external_ref,"2020-01-01","2020-01-01",JSON.stringify({external_ref,channel:"demo"}));
    }
    const args={offset:5000,limit:50,search:"",filterKey:"",filterValue:"",sortKey:"external_ref",descending:false};
    assert.equal(readMarketplaceGrid(db,"a",args).rows[0].external_ref,"R73-05001");
    assert.equal(readMarketplaceGrid(db,"a",{...args,search:"R73-05001"}).total,1);
    assert.equal(readMarketplaceGrid(db,"b",args).total,0);
  });
});

test("Ana veri seçicileri türü ve üst tanımı sayfalama öncesi uygular",async t=>{
  const {write}=await setup(t);
  const {definitionOptions}=await import("../src/lib/master-data.server.js");
  await write(async(_store,db)=>{
    const put=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5002;i++){
      const code="R74-"+String(i).padStart(5,"0");
      put.run("a","CatalogDefinition",code,"2020-01-01","2020-01-01",JSON.stringify({
        code,name:"Tanım "+i,kind:i===5002?"brand":"subcategory",parent_id:i===5001?"other":"parent",is_active:true}));
    }
    const input={kind:"subcategory",offset:4950,search:"",parent:"parent"};
    assert.equal(definitionOptions(db,"a",input).rows.at(-1).code,"R74-05000");
    assert.equal(definitionOptions(db,"b",input).rows.length,0);
    assert.equal(definitionOptions(db,"a",{kind:"brand",offset:0,search:"05002"}).rows[0].code,"R74-05002");
  });
});

test("İki lotlu sevkiyatın kısmi ve kalan iadesi kaynak lot miktarlarını kesin netler",async t=>{
  const {write,read,admin,party,product}=await setup(t);
  const [warehouse]=await read(store=>store.entities.Warehouse.filter({kind:"main"}));
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl}=await import("../src/lib/sales-docs.server.js");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  await write(store=>postStockImpl(store,admin,{warehouse_id:warehouse.id,product_id:product.id,
    lot_no:"Z-R75",qty:10,unit_cost:20,movement_type:"goods_receipt"}));
  const order=await write(store=>createOrderImpl(store,admin,{party_id:party.id,
    lines:[{product_id:product.id,qty:25,unit_price:50,discount_rate:0}]}));
  const invoice=await write(store=>invoiceOrderImpl(store,order.id));
  const issue=await read(store=>store.entities.StockMovement.filter({doc_no:invoice.doc_no,movement_type:"sale_issue"}));
  assert.equal(issue.length,2);
  const [small,large]=issue.sort((a,b)=>b.qty-a.qty);
  const give=(qty,lots)=>write(store=>createReturnImpl(store,{invoice_id:invoice.id,lines:[{product_id:product.id,qty,lots}]}));
  const net=async lot=>(await read(store=>lotRecall(store,{product_id:product.id,lot}))).shipments[0].net_qty;
  await assert.rejects(give(1-small.qty,[{lot:small.lot_no,qty:1-small.qty}]),/kaynak lotun/i);
  const partial=await give(2,[{lot:small.lot_no,qty:2}]);
  assert.deepEqual([await net(small.lot_no),await net(large.lot_no)],[-small.qty-2,-large.qty]);
  const full=await give(23);
  const moves=await read(store=>store.entities.StockMovement.filter({doc_no:full.doc_no}));
  assert.deepEqual(moves.map(row=>row.qty).sort((a,b)=>a-b),[-small.qty-2,-large.qty]);
  assert.deepEqual([await net(small.lot_no),await net(large.lot_no)],[0,0]);
  assert.equal((await read(store=>store.entities.StockMovement.filter({doc_no:partial.doc_no})))[0].source_issue_id,small.id);
});

test("İade deposundan kontrolle açılan lotun yeniden sevki geri çağırmada bir kez sayılır",async t=>{
  const {write,read,admin,party,second,product}=await setup(t);
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {createReturnImpl,deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const {warehouseTransfer}=await import("../src/lib/operations.server.js");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const sale=(party,qty)=>write(store=>createOrderImpl(store,admin,{party_id:party.id,lines:[{product_id:product.id,qty,unit_price:50,discount_rate:0}]}));
  const order=await sale(party,20);
  const invoice=await write(store=>invoiceOrderImpl(store,order.id));
  const ret=await write(store=>createReturnImpl(store,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:5}]}));
  const [move]=await read(store=>store.entities.StockMovement.filter({doc_no:ret.doc_no}));
  const [main]=await read(store=>store.entities.Warehouse.filter({kind:"main"}));
  await assert.rejects(sale(second,1),/Yetersiz stok/);
  const input={product_id:product.id,from_id:move.warehouse_id,to_id:main.id,lot_no:move.lot_no,qty:5,reference:"R76-IADE"};
  await assert.rejects(write(store=>warehouseTransfer(store,input)),/kontrol gerekçesi/);
  await write(store=>warehouseTransfer(store,{...input,release_reason:"Fiziki kontrol tamamlandı"}));
  const replay=await sale(second,3);
  await write(store=>deliverOrderImpl(store,replay.id));
  await write(store=>invoiceOrderImpl(store,replay.id));
  const result=await read(store=>lotRecall(store,{product_id:product.id,lot:"L"},true));
  assert.deepEqual(result.shipments.map(row=>row.net_qty).sort((a,b)=>a-b),[3,15]);
  const [total]=result.quantities;
  assert.deepEqual([total.shipped,total.returned_verified,total.net_verified,total.physical],[23,5,18,2]);
  assert.equal(new Set(result.movements.map(row=>row.id)).size,result.movements.length);
});

test("Lot bölme ve karışım stok ve maliyeti korur, geri çağırma karışık sevki belirsiz gösterir",async t=>{
  const {write,read,admin,product,party}=await setup(t);
  const {repackLots}=await import("../src/lib/lot-repack.server.js");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const [warehouse]=await read(store=>store.entities.Warehouse.filter({kind:"main"}));
  const base={product_id:product.id,warehouse_id:warehouse.id,reason:"Depo lot düzenlemesi"};
  const repack=(sources,targets)=>write(store=>repackLots(store,admin,{...base,sources,targets}));
  const part=(lot,qty)=>({lot,qty});
  await assert.rejects(repack([part("L",20)],[part("A",9),part("B",10)]),/eşit/);
  const split=await repack([part("L",20)],[part("A",9),part("B",11)]);
  const joined=await repack([part("A",9),part("B",11)],[part("M",20)]);
  for(const doc of [split,joined]){
    const moves=await read(store=>store.entities.StockMovement.filter({doc_no:doc.doc_no}));
    assert.equal(moves.reduce((sum,row)=>sum+row.qty,0),0);
    assert.equal(moves.reduce((sum,row)=>sum+row.total_cost,0),0);
  }
  const order=await write(store=>createOrderImpl(store,admin,{party_id:party.id,
    lines:[{product_id:product.id,qty:8,unit_price:50,discount_rate:0}]}));
  await write(store=>invoiceOrderImpl(store,order.id));
  const result=await read(store=>lotRecall(store,{product_id:product.id,lot:"A"},true));
  assert.deepEqual(result.shipments.map(row=>[row.lot,row.net_qty,row.quantity_status]),[["M",null,"Kaynak lot karışık"]]);
  assert.equal(result.quantities[0].unresolved_shipped,8);
  const back=await read(store=>lotRecall(store,{product_id:product.id,lot:"M",direction:"backward"}));
  assert(back.movements.some(row=>row.lot==="L"));
  assert.equal(new Set(back.movements.map(row=>row.id)).size,back.movements.length);
});

test("Seri gruplamada seri zinciri kopmaz ve yeni lot yalnız seçili seriyi izler",async t=>{
  const {write,read,admin,party}=await setup(t);
  const {regroupSerials}=await import("../src/lib/lot-repack.server.js");
  const {lotRecall}=await import("../src/lib/lot-recall.server.js");
  const {createOrderImpl,invoiceOrderImpl}=await import("../src/lib/sales.server.js");
  const [warehouse]=await read(store=>store.entities.Warehouse.filter({kind:"main"}));
  const product=await write(store=>store.entities.Product.create({code:"R78",name:"Seri ürün",is_active:true,serial_required:true}));
  for(const serial_no of ["R78-A","R78-B"])await write(store=>postStockImpl(store,admin,{
    product_id:product.id,warehouse_id:warehouse.id,qty:1,unit_cost:10,
    lot_no:"R78-ESKI",serial_no,movement_type:"goods_receipt"}));
  const saved=await write(store=>regroupSerials(store,admin,{product_id:product.id,warehouse_id:warehouse.id,
    serials:["R78-A"],target:"R78-YENI",reason:"Paket ayrımı"}));
  const moves=await read(store=>store.entities.StockMovement.filter({doc_no:saved.doc_no}));
  assert.deepEqual(moves.map(row=>row.serial_sequence).sort(),[2,3]);
  assert.equal(moves.reduce((sum,row)=>sum+row.total_cost,0),0);
  const sale=await write(store=>createOrderImpl(store,admin,{party_id:party.id,
    lines:[{product_id:product.id,qty:2,unit_price:50,discount_rate:0}]}));
  await write(store=>invoiceOrderImpl(store,sale.id));
  const report=await read(store=>lotRecall(store,{product_id:product.id,lot:"R78-YENI"}));
  assert.deepEqual(report.shipments.map(row=>[row.serial,row.net_qty]),[["R78-A",1]]);
});

test("Bütçeli gider iadesi kasa ve yevmiyeyi bir kez tersler, kullanılabilir bütçeyi geri getirir",async t=>{
  const {write,read,user,bank,admin}=await setup(t);
  const finance=await user("a","finance","r79-fin@a.test");
  const executive=await user("a","executive","r79-exec@a.test");
  const budget=await import("../src/lib/budget.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const {createExpenseImpl,expenseApprovalAction,reverseExpense,cashOverviewImpl}=await import("../src/lib/cash.server.js");
  const date=istanbulToday(),month=date.slice(0,7);
  const center=await write(async store=>{
    const department=await budget.saveBudgetDimension(store,{kind:"department",code:"R79",name:"İşletme"});
    const center=await budget.saveBudgetDimension(store,{kind:"center",code:"R79",name:"Gider",department_id:department.id});
    const revision=await budget.submitBudget(store,finance,{month,center_id:center.id,account_code:"770",amount:"100",base_revision:0,reason:"Aylık gider bütçesi"});
    await budget.reviewBudget(store,executive,{id:revision.id,approve:true});
    return center;
  });
  const expense=await write(store=>createExpenseImpl(store,{cash_account_id:bank.id,center_id:center.id,
    amount:45,expense_date:date,category:"other",description:"R79 gideri",approval_mode:"request"},finance),finance);
  const totals=async()=>{const row=(await read(store=>budget.budgetReport(store,month))).rows.find(row=>row.center_id===center.id);
    return [row.reserved,row.actual,row.available];};
  assert.deepEqual(await totals(),[45,0,55]);
  await write(store=>expenseApprovalAction(store,executive,{id:expense.id,action:"approve",reason:"Bağımsız onay"}),executive);
  await write(store=>expenseApprovalAction(store,finance,{id:expense.id,action:"post"}),finance);
  assert.deepEqual(await totals(),[0,45,55]);
  const reverse=()=>write(store=>reverseExpense(store,finance,{id:expense.id,date,reference:"R79-REF",reason:"İade hesabımıza ulaştı"}),finance);
  await write(store=>budget.setBudgetPeriod(store,admin,{month,locked:true,base_version:0,reason:"Kilitli bütçe dönemi"}));
  await assert.rejects(reverse(),/kilitli/);
  await write(store=>budget.setBudgetPeriod(store,admin,{month,locked:false,base_version:1,reason:"Dönem yeniden açık"}));
  const attempts=await Promise.allSettled([reverse(),reverse()]);
  assert.equal(attempts.filter(row=>row.status==="fulfilled").length,1);
  assert.deepEqual(await totals(),[0,0,100]);
  const cash=await read(store=>cashOverviewImpl(store));
  assert.deepEqual(cash.movements.filter(row=>row.ref_no===expense.doc_no).map(row=>row.direction).sort(),["in","out"]);
  assert.equal(cash.accounts.find(row=>row.id===bank.id).balance,0);
});

test("Manuel kasa ve yevmiye giderleri aynı kullanılabilir bütçeyi tüketir",async t=>{
  const {write,read,user,admin,bank}=await setup(t);
  const reviewer=await user("a","executive","r80-review@a.test");
  const budget=await import("../src/lib/budget.server.js");
  const {recordManualCash}=await import("../src/lib/cash.server.js");
  const {createManualJournalImpl}=await import("../src/lib/accounting.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const date=istanbulToday(),month=date.slice(0,7);
  const center=await write(async store=>{
    const department=await budget.saveBudgetDimension(store,{kind:"department",code:"R80",name:"İşletme"});
    const center=await budget.saveBudgetDimension(store,{kind:"center",code:"R80",name:"Gider",department_id:department.id});
    const revision=await budget.submitBudget(store,admin,{month,center_id:center.id,account_code:"770",amount:"100",base_revision:0,reason:"Aylık bütçe"});
    await budget.reviewBudget(store,reviewer,{id:revision.id,approve:true});
    await budget.setExpenseBudgetPolicy(store,admin,{enabled:true,base_version:0,reason:"Gider kontrolünü etkinleştir"});
    return center;
  });
  const cash=amount=>write(store=>recordManualCash(store,{account_id:bank.id,center_id:center.id,direction:"out",
    amount,movement_date:date,counter_code:"770",description:"Manuel kasa gideri"}));
  const journal=(amount,center_id=center.id)=>write(store=>createManualJournalImpl(store,{entry_date:date,description:"Manuel yevmiye gideri",
    lines:[{account_code:"770",debit:amount,center_id},{account_code:"770",debit:amount,center_id},{account_code:"320",credit:amount*2}]}));
  await assert.rejects(journal(1,null),/Masraf merkezi seçin/);
  await cash(45);
  await assert.rejects(journal(30),/bütçeyi aşıyor/);
  const orders=await Promise.allSettled([journal(25),cash(50)]);
  assert.equal(orders.filter(row=>row.status==="fulfilled").length,1);
  const report=await read(store=>budget.budgetReport(store,month));
  assert.deepEqual(report.rows.filter(row=>row.center_id===center.id).map(row=>[row.actual,row.available]),[[95,5]]);
  assert.equal(report.details.filter(row=>row.center_id===center.id).reduce((sum,row)=>sum+row.amount,0),95);
});

test("Kısmi giderleşme rezervasyonu azaltır, kalan iptal yalnız açık bakiyeyi serbest bırakır",async t=>{
  const {write,read,user,admin,bank}=await setup(t);
  const reviewer=await user("a","executive","r81-review@a.test");
  const budget=await import("../src/lib/budget.server.js");
  const {createExpenseImpl,expenseApprovalAction}=await import("../src/lib/cash.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const day=istanbulToday(),month=day.slice(0,7);
  const center=await write(async store=>{
    const department=await budget.saveBudgetDimension(store,{kind:"department",code:"R81",name:"İşletme"});
    const center=await budget.saveBudgetDimension(store,{kind:"center",code:"R81",name:"Gider",department_id:department.id});
    const rev=await budget.submitBudget(store,admin,{month,center_id:center.id,account_code:"770",amount:"100",base_revision:0,reason:"Aylık bütçe"});
    await budget.reviewBudget(store,reviewer,{id:rev.id,approve:true});
    return center;
  });
  const request=await write(store=>createExpenseImpl(store,{cash_account_id:bank.id,center_id:center.id,amount:80,
    category:"other",description:"Kısmi gerçekleşme",approval_mode:"request",expense_date:day},admin));
  await write(store=>expenseApprovalAction(store,reviewer,{id:request.id,action:"approve",reason:"Bağımsız onay"}),reviewer);
  const post=(amount,expected_remaining)=>write(store=>expenseApprovalAction(store,admin,{id:request.id,action:"post",amount,expected_remaining}));
  const results=await Promise.allSettled([post(30,80),post(30,80)]);
  assert.equal(results.filter(row=>row.status==="fulfilled").length,1);
  await assert.rejects(post(60,50),/aşıyor/);
  await post(20,50);
  const totals=async()=>{const row=(await read(store=>budget.budgetReport(store,month))).rows.find(row=>row.center_id===center.id);
    return [row.actual,row.reserved,row.available];};
  assert.deepEqual(await totals(),[50,30,20]);
  await write(store=>expenseApprovalAction(store,admin,{id:request.id,action:"cancel",reason:"Açık bakiye iptal"}));
  assert.deepEqual(await totals(),[50,0,50]);
  const children=await read(store=>store.entities.Expense.filter({request_id:request.id}));
  assert.deepEqual(children.map(row=>row.amount).sort((a,b)=>a-b),[20,30]);
  const receipts=await read(store=>store.entities.CashMovement.filter({source:"expense",source_id:{$in:children.map(row=>row.id)}}));
  assert.equal(receipts.length,2);
});

test("Gelir hedefi bağımsız onaylanır ve net yevmiye tutarı gider bütçesine karışmaz",async t=>{
  const {write,read,admin,user}=await setup(t);
  const executive=await user("a","executive","r82-exec@a.test");
  const outsider=await user("b","executive","r82-out@b.test");
  const {submitRevenueBudget,revenueBudgetReport,reviewBudget,budgetReport}=await import("../src/lib/budget.server.js");
  const {postJournal}=await import("../src/lib/accounting.server.js");
  const month="2026-12",date=month+"-01";
  const revision=await write(store=>submitRevenueBudget(store,admin,{month,account_code:"600",
    amount:"100",base_revision:0,reason:"Satış hedefi"}));
  await assert.rejects(write(store=>reviewBudget(store,admin,{id:revision.id,approve:true})),/Kendi/);
  await write(store=>reviewBudget(store,executive,{id:revision.id,approve:true}),executive);
  await write(async store=>{
    await postJournal(store,{entry_date:date,description:"Satış",lines:[{account_code:"120",debit:120},{account_code:"600",credit:120}]});
    await postJournal(store,{entry_date:date,description:"İade",lines:[{account_code:"610",debit:25},{account_code:"120",credit:25}]});
  });
  const result=await read(store=>revenueBudgetReport(store,month));
  assert.deepEqual([result.target,result.actual,result.variance],[100,95,-5]);
  assert.equal((await read(store=>revenueBudgetReport(store,month),outsider)).actual,0);
  const expense=await read(store=>budgetReport(store,month));
  assert.equal(expense.totals.budget,0);
  assert.equal(expense.revisions.length,0);
});

test("Yıllık gelir özeti aylık neti ve yalnız son onaylı hedefleri toplar",async t=>{
  const {write,read,admin,user}=await setup(t);
  const reviewer=await user("a","executive","r83-exec@a.test");
  const {submitRevenueBudget,annualBudgetReport,reviewBudget}=await import("../src/lib/budget.server.js");
  const {postJournal}=await import("../src/lib/accounting.server.js");
  async function target(month,amount,base_revision,approved){
    const result=await write(store=>submitRevenueBudget(store,admin,{month,account_code:"600",amount,base_revision,reason:"Yıllık hedef planı"}));
    if(approved)await write(store=>reviewBudget(store,reviewer,{id:result.id,approve:true}),reviewer);
  }
  await target("2026-01","100",0,true);
  await target("2026-01","120",1,true);
  await target("2026-01","150",2,false);
  await target("2026-02","200",0,true);
  for(const [entry_date,amount] of [["2026-01-10",90],["2026-02-10",210],["2027-01-10",999]]){
    await write(store=>postJournal(store,{entry_date,description:"Gelir kaydı",lines:[{account_code:"120",debit:amount},{account_code:"600",credit:amount}]}));
  }
  const annual=await read(store=>annualBudgetReport(store,"2026"));
  assert.deepEqual(annual.rows.slice(0,2).map(row=>[row.revenue_target,row.revenue_actual,row.revenue_variance]),[[120,90,-30],[200,210,10]]);
  assert.deepEqual([annual.revenueTotals.revenue_target,annual.revenueTotals.revenue_actual,annual.revenueTotals.revenue_variance],[320,300,-20]);
  assert.equal(annual.rows[0].pending_revisions,1);
  assert.equal(annual.totals.budget,0);
});

test("R84 aylık nakit köprüsü yıl geçişini ve bütçe ayrımını korur", async()=>{
  const {monthlyCashBridge}=await import("../src/lib/cash-budget-bridge.js");
  const plan={ready:true,rows:[
    {date:"2026-12-30",incoming:100,outgoing:40,net:60,balance:160},
    {date:"2026-12-31",incoming:20,outgoing:50,net:-30,balance:130},
    {date:"2027-01-01",incoming:200,outgoing:80,net:120,balance:250}
  ]};
  const reports=[
    {rows:[{month:"2026-12",revenue_target:500,
      revenue_actual:350,budget:300,actual:210}]},
    {rows:[{month:"2027-01",revenue_target:700,
      revenue_actual:0,budget:400,actual:0}]}
  ];
  const result=monthlyCashBridge(plan,reports);
  assert.equal(result.length,2);
  assert.deepEqual(result.map(r=>[
    r.opening,r.incoming,r.outgoing,r.net,r.closing
  ]),[[100,120,90,30,130],[130,200,80,120,250]]);
  assert.equal(result[0].revenue_target,500);
  assert.equal(result[0].revenue_actual,350);
  assert.equal(result[0].expense_budget,300);
  assert.equal(result[1].revenue_target,700);
  assert.equal(result[1].from,"2027-01-01");
  assert.equal(result[1].to,"2027-01-01");
  assert.equal(monthlyCashBridge(plan,[])[0].revenue_target,null);
  assert.deepEqual(monthlyCashBridge({ready:false}),[]);
});

test("R84 nakit köprüsü mükerrer tarih ve tutarsız devri reddeder",async()=>{
  const {monthlyCashBridge}=await import("../src/lib/cash-budget-bridge.js");
  const row={date:"2026-12-01",incoming:10.15,
    outgoing:2.10,net:8.05,balance:108.05};
  assert.equal(monthlyCashBridge({ready:true,rows:[row]})[0].opening,100);
  assert.throws(()=>monthlyCashBridge({
    ready:true,rows:[row,row]
  }),/mükerrer/);
  assert.throws(()=>monthlyCashBridge({
    ready:true,rows:[{...row,net:9}]
  }),/mutabakat/);
  assert.throws(()=>monthlyCashBridge({
    ready:true,rows:[row,{...row,date:"2026-12-02",balance:999}]
  }),/devir/);
});

test("R85 nakit bütçesi bağımsız onay, revizyon, dönem kilidi ve gider ayrımı",async t=>{
  const {write,read,admin,user}=await setup(t);
  const b=await import("../src/lib/budget.server.js");
  const reviewer=await user("a","executive","r85-review@a.test");
  const outsider=await user("b","executive","r85-other@b.test");
  const month="2020-01";

  const submit=(code,amount,base_revision)=>write(store=>
    b.submitCashBudget(store,admin,{
      month,account_code:code,amount,base_revision,
      reason:"Sentetik nakit bütçesi"
    }));

  const incoming=await submit("cash_in","1000",0);

  await assert.rejects(write(store=>b.reviewBudget(store,admin,{
    id:incoming.id,approve:true,reason:"Kendi onayı"
  })),/Kendi/);

  await assert.rejects(write(store=>b.setBudgetPeriod(store,admin,{
    month,locked:true,base_version:0,reason:"Dönemi kilitle"
  })),/Onay bekleyen/);

  await write(store=>b.reviewBudget(store,reviewer,{
    id:incoming.id,approve:true,reason:"Bağımsız onay"
  }),reviewer);

  const outgoing=await submit("cash_out","600",0);

  await write(store=>b.reviewBudget(store,reviewer,{
    id:outgoing.id,approve:true,reason:"Bağımsız onay"
  }),reviewer);

  const pending=await submit("cash_in","1200",1);

  let report=await read(store=>b.cashBudgetReport(store,month));
  assert.equal(report.net.cash_target_in,1000);
  assert.equal(report.net.cash_target_out,600);
  assert.equal(report.net.cash_target_net,400);

  await assert.rejects(submit("cash_in","1300",1),/geçmişi/);

  await write(store=>b.reviewBudget(store,reviewer,{
    id:pending.id,approve:false,reason:"Revizyon reddedildi"
  }),reviewer);

  await write(store=>b.setBudgetPeriod(store,admin,{
    month,locked:true,base_version:0,reason:"Dönemi kilitle"
  }));

  await assert.rejects(submit("cash_in","1400",2),/kilitli/);

  report=await read(store=>b.cashBudgetReport(store,month));
  assert.equal(report.net.cash_target_in,1000);
  assert.equal(report.period.locked,true);

  const expense=await read(store=>b.budgetReport(store,month));
  assert.equal(expense.revisions.some(r=>r.center_id==="company_cash"),false);

  const other=await read(store=>b.cashBudgetReport(store,month),outsider);
  assert.equal(other.net.cash_target_in,null);

  const annual=await read(store=>b.annualBudgetReport(store,"2020"));
  assert.equal(annual.rows.length,12);
  assert.equal(annual.cashTotals.cash_target_in,1000);
  assert.equal(annual.cashCoverage.cash_target_in,1);
  assert.equal(annual.rows[0].cash_target_out,600);
});

test("R86 TL nakit gerçekleşmesi, kuruş mutabakatı ve bütçe sapmaları",async t=>{
  const {write,read,admin,user,bank}=await setup(t);
  const b=await import("../src/lib/budget.server.js");
  const reviewer=await user("a","executive","r86-review@a.test");
  const month="2020-02";

  for(const [code,amount] of [["cash_in","1000"],["cash_out","600"]]){
    const revision=await write(store=>b.submitCashBudget(store,admin,{
      month,account_code:code,amount,base_revision:0,
      reason:"Sentetik dönem hedefi"
    }));
    await write(store=>b.reviewBudget(store,reviewer,{
      id:revision.id,approve:true,reason:"Bağımsız karar"
    }),reviewer);
  }

  await write(async store=>{
    for(const [direction,amount,doc_no] of [
      ["in",700.10,"R86-IN"],
      ["out",400.05,"R86-OUT"],
      ["in",50.15,"R86-REF"]
    ]){
      await store.entities.CashMovement.create({
        account_id:bank.id,direction,amount,doc_no,
        movement_date:"2020-02-10",source:"r86_fixture"
      });
    }
  });

  const report=await read(store=>b.cashBudgetReport(store,month));
  assert.equal(report.net.cash_actual_in,750.25);
  assert.equal(report.net.cash_actual_out,400.05);
  assert.equal(report.net.cash_actual_net,350.20);
  assert.equal(report.net.cash_variance_in,-249.75);
  assert.equal(report.net.cash_variance_out,199.95);
  assert.equal(report.net.cash_variance_net,-49.80);

  const annual=await read(store=>b.annualBudgetReport(store,"2020"));
  assert.equal(annual.rows[1].cash_actual_net,350.20);
  assert.equal(annual.cashTotals.cash_actual_net,350.20);
  const restricted=await read(store=>b.cashBudgetReport(store,month,undefined,false));
  assert.equal(restricted.actualsVisible,false);
  assert.equal(restricted.net.cash_target_in,1000);
  assert.equal(restricted.net.cash_target_out,600);
  assert.equal(restricted.net.cash_actual_in,null);
  assert.equal(restricted.net.cash_actual_out,null);
  assert.equal(restricted.net.cash_variance_net,null);
  assert.equal(restricted.issues,null);
  assert.equal(restricted.excluded,null);
  const restrictedYear=await read(store=>b.annualBudgetReport(store,"2020",false));
  assert.equal(restrictedYear.cashActualsVisible,false);
  assert.equal(restrictedYear.rows[1].cash_target_in,1000);
  assert.equal(restrictedYear.rows[1].cash_actual_in,null);
  assert.equal(restrictedYear.cashTotals.cash_actual_net,null);
  assert.equal(restrictedYear.cashCoverage.cash_actual_in,0);
  assert.equal(restrictedYear.cashIssues,null);
  assert.equal(restrictedYear.cashExcluded,null);
});

test("R86 geçersiz nakit bütçesi girdisi ve tutarsız hareket reddi",async t=>{
  const {write,read,admin,bank}=await setup(t);
  const b=await import("../src/lib/budget.server.js");
  const input={month:"2020-03",account_code:"cash_in",
    amount:"-100",base_revision:0,reason:"Geçersiz hedef"};

  await assert.rejects(write(store=>
    b.submitCashBudget(store,admin,input)),/Geçersiz/);

  await write(store=>store.entities.CashMovement.create({
    account_id:bank.id,direction:"out",amount:-1,
    movement_date:"2020-03-01",doc_no:"R86-BAD"
  }));

  const report=await read(store=>b.cashBudgetReport(store,"2020-03"));
  assert.ok(report.issues>0);
  assert.equal(report.net.cash_actual_out,null);
});


test("R88 virman: iki hareket tek fiş, bakiye, dış nakit ayrımı, tekrar ve dönem kilidi",async t=>{
  const {write,read,admin,bank,user}=await setup(t);
  const {postCashTransfer}=await import("../src/lib/cash-transfer.server.js");
  const {cashBudgetReport,setBudgetPeriod}=await import("../src/lib/budget.server.js");
  const {recordManualCash,cashOverviewImpl}=await import("../src/lib/cash.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const date=istanbulToday(),month=date.slice(0,7);
  const [cash]=await read(sr=>sr.entities.CashAccount.filter({kind:"cash"}));
  await write(sr=>recordManualCash(sr,{account_id:bank.id,direction:"in",amount:100.25,
    movement_date:date,counter_code:"120",description:"Sentetik tahsilat"}));
  const input={from_id:bank.id,to_id:cash.id,movement_date:date,amount:40.15,
    reference:"R88-REF",description:"Sentetik virman"};
  const run=()=>write(sr=>postCashTransfer(sr,input));
  const results=await Promise.allSettled([run(),run()]);
  assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
  const saved=results.find(r=>r.status==="fulfilled").value;
  const overview=await read(sr=>cashOverviewImpl(sr));
  assert.equal(overview.accounts.find(a=>a.id===bank.id).balance,60.10);
  assert.equal(overview.accounts.find(a=>a.id===cash.id).balance,40.15);
  const moves=await read(sr=>sr.entities.CashMovement.filter({source:"cash_transfer",source_id:saved.source_id}));
  assert.equal(moves.length,2);
  const journals=await read(sr=>sr.entities.JournalEntry.filter({source:"cash_transfer",source_id:saved.source_id}));
  assert.equal(journals.length,1);
  assert.deepEqual([journals[0].total_debit,journals[0].total_credit],[40.15,40.15]);
  const report=await read(sr=>cashBudgetReport(sr,month));
  assert.deepEqual([report.net.cash_actual_in,report.net.cash_actual_out,report.net.cash_actual_net,report.net.cash_transfer_volume],[100.25,0,100.25,40.15]);
  await assert.rejects(write(sr=>postCashTransfer(sr,{...input,amount:100,reference:"R88-OVER"})),/yetersiz/);
  const outsider=await user("b","admin","r88-outsider@b.test");
  await assert.rejects(write(sr=>postCashTransfer(sr,{...input,reference:"R88-OTHER"}),outsider),/bulunamadı/);
  await write(sr=>setBudgetPeriod(sr,admin,{month,locked:true,base_version:0,reason:"Virman dönem kilidi"}));
  await assert.rejects(write(sr=>postCashTransfer(sr,{...input,reference:"R88-LOCK"})),/kilitli/);
  assert.equal((await read(sr=>sr.entities.CashMovement.filter({source:"cash_transfer"}))).length,2);
  await write(sr=>sr.entities.CashMovement.update(moves[0].id,{amount:40.16}));
  const broken=await read(sr=>cashBudgetReport(sr,month));
  assert.ok(broken.issues>0);
  assert.equal(broken.net.cash_actual_in,null);
  assert.equal(broken.net.cash_transfer_volume,null);
});

test("R88 banka ekstresi aynı kasa hareketini ikinci kez tüketemez",async t=>{
  const {write,read,bank}=await setup(t);
  const {recordManualCash}=await import("../src/lib/cash.server.js");
  const {reconcileStatementLine}=await import("../src/lib/reports.server.js");
  const movement=await write(sr=>recordManualCash(sr,{account_id:bank.id,direction:"in",
    amount:20,movement_date:today,counter_code:"120",description:"Ekstre testi"}));
  const [first,second]=await write(async sr=>{
    const create=external_key=>sr.entities.BankStatementLine.create({account_id:bank.id,
      date:today,direction:"in",amount:20,external_key,currency:"TRY"});
    return [await create("R88-BANK-A"),await create("R88-BANK-B")];
  });
  const results=await Promise.allSettled([first,second].map(row=>
    write(sr=>reconcileStatementLine(sr,{id:row.id,movement_id:movement.id}))));
  assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
  assert.equal((await read(sr=>sr.entities.BankStatementLine.filter({movement_id:movement.id}))).length,1);
});


test("R89 kasa mizan fark raporu hareketleri ve ekstre bağlantısını salt okunur karşılaştırır",async t=>{
  const {write,read,bank,user}=await setup(t);
  const {cashLedgerReconciliation}=await import("../src/lib/cash-reconcile.server.js");
  const {recordManualCash}=await import("../src/lib/cash.server.js");
  const {postJournal}=await import("../src/lib/accounting.server.js");
  const {reconcileStatementLine}=await import("../src/lib/reports.server.js");
  const {istanbulToday}=await import("../src/lib/stock.server.js");
  const date=istanbulToday();
  const movement=await write(sr=>recordManualCash(sr,{account_id:bank.id,direction:"in",amount:100.15,
    movement_date:date,counter_code:"120",description:"R89 tahsilat"}));
  const [first,second]=await write(async sr=>{
    const create=external_key=>sr.entities.BankStatementLine.create({account_id:bank.id,date,direction:"in",
      amount:100.15,external_key,currency:"TRY"});
    return [await create("R89-1"),await create("R89-2")];
  });
  await write(sr=>reconcileStatementLine(sr,{id:first.id,movement_id:movement.id}));
  const report=()=>read(sr=>cashLedgerReconciliation(sr,date));
  let result=await report();
  const balance=d=>d.rows.find(r=>r.code===bank.gl_code);
  const bankRow=d=>d.bankRows.find(r=>r.id===bank.id);
  assert.deepEqual([balance(result).cashBalance,balance(result).ledgerBalance,balance(result).difference],[100.15,100.15,0]);
  assert.deepEqual([bankRow(result).matched,bankRow(result).pending,bankRow(result).invalid],[1,1,0]);
  await write(sr=>postJournal(sr,{entry_date:date,description:"R89 alt kayıt dışı fiş",
    lines:[{account_code:bank.gl_code,debit:10,credit:0},{account_code:"120",debit:0,credit:10}]}));
  result=await report();
  assert.equal(balance(result).difference,-10);
  // The existing SQLite index must reject the duplicate even if application checks are bypassed.
  await assert.rejects(write(sr=>sr.entities.BankStatementLine.update(second.id,{movement_id:movement.id})),/UNIQUE.*bank_matched_once/);
  result=await report();
  assert.deepEqual([bankRow(result).matched,bankRow(result).pending,bankRow(result).invalid],[1,1,0]);
  assert.equal((await read(sr=>sr.entities.BankStatementLine.get(second.id))).movement_id??null,null);
  // An incorrect amount can still be detected by the read-only diagnostic.
  await write(sr=>sr.entities.BankStatementLine.update(first.id,{amount:100.16}));
  result=await report();
  assert.deepEqual([bankRow(result).matched,bankRow(result).pending,bankRow(result).invalid],[0,1,1]);
  assert.equal(balance(result).difference,-10);
  const other=await user("b","admin","r89-other@b.test");
  const isolated=await read(sr=>cashLedgerReconciliation(sr,date),other);
  assert.equal(isolated.rows.find(r=>r.code===bank.gl_code)?.cashBalance??0,0);
  assert.ok(isolated.bankRows.every(r=>r.rows===0));
});


test("R90 gerçek virman geri dönüşü asıl kaydı korur, tek ters fiş ve net dış nakit",async t=>{
  const {write,read,admin,bank,user}=await setup(t);
  const {postCashTransfer,reverseCashTransfer}=await import("../src/lib/cash-transfer.server.js");
  const {cashBudgetReport,setBudgetPeriod}=await import("../src/lib/budget.server.js");
  const {recordManualCash,cashOverviewImpl}=await import("../src/lib/cash.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const date=istanbulToday(),month=date.slice(0,7);
  const [cash]=await read(sr=>sr.entities.CashAccount.filter({kind:"cash"}));
  await write(sr=>recordManualCash(sr,{account_id:bank.id,direction:"in",amount:200.25,
    movement_date:date,counter_code:"120",description:"R90 tahsilat"}));
  const original=await write(sr=>postCashTransfer(sr,{from_id:bank.id,to_id:cash.id,movement_date:date,
    amount:75.15,reference:"R90-ASIL",description:"Sentetik virman"}));
  const before=await read(sr=>sr.entities.CashMovement.filter({source_id:original.source_id}));
  const input={original_reference:"R90-ASIL",movement_date:date,reference:"R90-TERS",description:"Gerçekleşen geri dönüş"};
  await assert.rejects(write(sr=>reverseCashTransfer(sr,{...input,movement_date:addDays(date,-1)})),/önce/);
  const other=await user("b","admin","r90-other@b.test");
  await assert.rejects(write(sr=>reverseCashTransfer(sr,input),other),/bulunamadı/);
  await write(sr=>setBudgetPeriod(sr,admin,{month,locked:true,base_version:0,reason:"R90 dönem kilidi"}));
  await assert.rejects(write(sr=>reverseCashTransfer(sr,input)),/kilitli/);
  await write(sr=>setBudgetPeriod(sr,admin,{month,locked:false,base_version:1,reason:"R90 dönem açılışı"}));
  const results=await Promise.allSettled([write(sr=>reverseCashTransfer(sr,input)),
    write(sr=>reverseCashTransfer(sr,{...input,reference:"R90-TEKRAR"}))]);
  assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
  const saved=results.find(r=>r.status==="fulfilled").value;
  const moves=await read(sr=>sr.entities.CashMovement.filter({source_id:saved.source_id}));
  assert.equal(moves.length,2);
  assert.ok(moves.every(r=>r.reversal_of===original.source_id));
  assert.deepEqual(await read(sr=>sr.entities.CashMovement.filter({source_id:original.source_id})),before);
  const overview=await read(sr=>cashOverviewImpl(sr));
  assert.equal(overview.accounts.find(a=>a.id===bank.id).balance,200.25);
  assert.equal(overview.accounts.find(a=>a.id===cash.id).balance,0);
  const report=await read(sr=>cashBudgetReport(sr,month));
  assert.deepEqual([report.net.cash_actual_in,report.net.cash_actual_out,report.net.cash_transfer_volume],[200.25,0,150.30]);
  await assert.rejects(write(sr=>reverseCashTransfer(sr,{...input,original_reference:moves[0].external_reference,reference:"R90-INVALID"})),/terslenmiş|ters kayıt/);
  await write(sr=>sr.entities.CashMovement.update(moves[0].id,{reversal_of:"missing"}));
  assert.equal((await read(sr=>cashBudgetReport(sr,month))).net.cash_actual_in,null);
});


test("R91 banka dönem bakiyesi, satır sayısı, tam bağlantı ve kapanış farkı",async t=>{
  const {write,read,bank,user}=await setup(t);
  const {bankPeriodReconciliation}=await import("../src/lib/bank-period.server.js");
  const {recordManualCash}=await import("../src/lib/cash.server.js");
  const {addStatementLine,reconcileStatementLine}=await import("../src/lib/reports.server.js");
  const {istanbulToday,addDays}=await import("../src/lib/stock.server.js");
  const date=istanbulToday(),before=addDays(date,-1);
  await write(sr=>recordManualCash(sr,{account_id:bank.id,direction:"in",amount:80,
    movement_date:before,counter_code:"120",description:"R91 önceki gün"}));
  const movement=await write(sr=>recordManualCash(sr,{account_id:bank.id,direction:"in",amount:20.15,
    movement_date:date,counter_code:"120",description:"R91 günlük hareket"}));
  const line={account_id:bank.id,date,direction:"in",amount:20.15,external_key:"R91-LINE",currency:"TRY"};
  const statement=await write(sr=>addStatementLine(sr,line));
  await assert.rejects(write(sr=>addStatementLine(sr,line)),/daha önce/);
  await write(sr=>reconcileStatementLine(sr,{id:statement.id,movement_id:movement.id}));
  const input={account_id:bank.id,from:date,to:date,reference:"R91-BELGE",opening:80,closing:100.15,expected_count:1};
  const result=await read(sr=>bankPeriodReconciliation(sr,input));
  assert.equal(result.numericallyEqual,true);
  assert.deepEqual([result.cashOpening,result.cashClosing,result.statementDifference,result.closingDifference],[80,100.15,0,0]);
  const difference=await read(sr=>bankPeriodReconciliation(sr,{...input,closing:101.15,expected_count:2}));
  assert.equal(difference.numericallyEqual,false);
  assert.equal(difference.closingDifference,-1);
  assert.ok(difference.issues.some(r=>r.kind.includes("satır sayısı")));
  const other=await user("b","admin","r91-other@b.test");
  await assert.rejects(read(sr=>bankPeriodReconciliation(sr,input),other),/bulunamadı/);
  await write(sr=>sr.entities.BankStatementLine.update(statement.id,{date:before}));
  const broken=await read(sr=>bankPeriodReconciliation(sr,input));
  assert.equal(broken.numericallyEqual,false);
  assert.equal(broken.matched,0);
});

test('URN-002 ürün temsilcisi: kayıt, tür, şirket kapsamı ve pasifleştirme',async t=>{
  const {product,write,read,user}=await setup(t);
  const {saveDefinition,saveCatalogMaster,enrichMasterRows}=await import('../src/lib/master-data.server.js');
  const def=(sr,kind,code)=>saveDefinition(sr,{kind,code,name:code,parent_id:'',is_active:true});
  const rep=await write(sr=>def(sr,'representative','URNREP'));
  const brand=await write(sr=>def(sr,'brand','URNBRAND'));
  await write(sr=>saveCatalogMaster(sr,'Product',{representative_id:rep.id},product.id));
  const [row]=await read(async sr=>enrichMasterRows(sr,'Product',[await sr.entities.Product.get(product.id)]));
  assert.equal(row.representative_id,rep.id);
  assert.equal(row.representative_name,'URNREP');
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{representative_id:brand.id},product.id)),/Tanım türü/);
  const foreign=await user('b','admin','urn-rep@b.test');
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{code:'URN-F',name:'Sentetik ürün',representative_id:rep.id},undefined),foreign),/bulunamadı/);
  await assert.rejects(write(sr=>saveDefinition(sr,{...rep,is_active:false},rep.id)),/pasifleştirilemez/);
  await write(sr=>saveCatalogMaster(sr,'Product',{representative_id:''},product.id));
  assert.equal((await read(sr=>sr.entities.Product.get(product.id))).representative_id,'');
  await write(sr=>saveDefinition(sr,{...rep,is_active:false},rep.id));
});


test('Panorama ana kart kısa ad: kayıt, temizleme ve şirket kapsamı', async t=>{
  const {product,party,write,read,user}=await setup(t);
  const {saveCatalogMaster}=await import('../src/lib/master-data.server.js');
  await write(async sr=>{
    await saveCatalogMaster(sr,'Product',{short_name:'Ürün kısa'},product.id);
    await saveCatalogMaster(sr,'Party',{short_name:'Cari kısa'},party.id);
  });
  assert.equal((await read(sr=>sr.entities.Product.get(product.id))).short_name,'Ürün kısa');
  assert.equal((await read(sr=>sr.entities.Party.get(party.id))).short_name,'Cari kısa');
  const foreign=await user('b','admin','short-name@b.test');
  await assert.rejects(write(sr=>saveCatalogMaster(sr,'Product',{short_name:'Yanlış'},product.id),foreign),/bulunamadı/);
  await write(sr=>saveCatalogMaster(sr,'Party',{short_name:''},party.id));
  assert.equal((await read(sr=>sr.entities.Party.get(party.id))).short_name,'');
});


test("Panorama satış listesi: tüm sayfalar, rol maskesi, şirket ve CSV kapsamı",async t=>{
  const {admin,party,user,write,read}=await setup(t);
  const sales=await user("a","sales","grid-sales@a.test");
  const other=await user("b","admin","grid-other@b.test");
  const warehouse=await user("a","warehouse","grid-warehouse@a.test");
  const {readSalesGrid,salesExportBatches}=await import("../src/lib/purchase-grid.server.js");
  const {salesCsvStream}=await import("../src/lib/purchase-csv.server.js");
  const make=(sr,doc_no,owner,amount)=>sr.entities.SalesOrder.create({doc_no,party_id:party.id,party_name:"İşletme",status:"approved",order_date:"2026-12-02",total_gross:amount,created_by_user_id:owner,lines:[{unit_cost:99}]});
  await write(async sr=>{for(let i=0;i<55;i++)await make(sr,"GRID-"+i,sales.id,i);await make(sr,"GRID-ADMIN",admin.id,100);await sr.entities.DeliveryNote.create({doc_no:"GRID-IRS",status:"delivered",order_no:"GIZLI",lines:[{unit_cost:99}]});});
  await write(sr=>make(sr,"GRID-OTHER",other.id,999),other);
  const criteria={entity:"SalesOrder",search:"GRID",filterKey:"",filterValue:"",sortKey:"total_gross",descending:true,limit:25,offset:0};
  const query=(actor,extra={})=>read((_,db)=>readSalesGrid(db,actor,{...criteria,...extra}),actor);
  const p=await query(sales);assert.equal(p.total,55);assert.equal(p.rows.length,25);assert.equal(p.rows[0].total_gross,54);assert(!("lines" in p.rows[0]));
  assert.equal((await query(sales,{offset:50})).rows.length,5);
  assert.equal((await query(admin)).total,56);assert.equal((await query(other)).total,1);
  await assert.rejects(query(sales,{sortKey:"invoice_no"}),/sütun/);
  await assert.rejects(query(warehouse),/yetkiniz/);
  const dispatch=await query(warehouse,{entity:"DeliveryNote",sortKey:"doc_no"});assert.equal(dispatch.total,1);assert(!("lines" in dispatch.rows[0]));assert(!("order_no" in dispatch.rows[0]));
  await read(async(_,db)=>{
    const next=salesExportBatches(db,sales,criteria);const rows=[...next(25),...next(25),...next(25)];assert.equal(rows.length,55);assert(!rows.some(r=>r.doc_no==="GRID-ADMIN"||r.doc_no==="GRID-OTHER"));
    assert.throws(()=>salesCsvStream(db,sales,criteria,[{key:"invoice_no",label:"Fatura"}],()=>{}),/sütun/);
    let closed=0;let output="";for await(const chunk of salesCsvStream(db,sales,criteria,[{key:"doc_no",label:"Belge"}],()=>closed++))output+=Buffer.from(chunk).toString("utf8");
    assert.equal(output.split("\r\n").length,56);assert.equal(closed,1);assert(!output.includes("GRID-ADMIN"));
  },sales);
});


test("Panorama ilişkili kayıtlar: gerçek ID, kısmi sevk, tahsilat, şirket ve rol sınırı",async t=>{
  const {admin,party,product,user,write,read}=await setup(t);
  const sales=await user("a","sales","relations-sales@a.test");
  const outsider=await user("b","admin","relations-other@b.test");
  const {relatedRecordPage}=await import("../src/lib/related-records.server.js");
  const {order,second,notes,invoice,collection}=await write(async sr=>{
    const order=await sr.entities.SalesOrder.create({doc_no:"REL-ORDER",party_id:party.id,created_by_user_id:sales.id,lines:[{product_id:product.id,qty:5,unit_cost:7}]});
    const second=await sr.entities.SalesOrder.create({doc_no:"REL-OTHER",party_id:party.id,created_by_user_id:admin.id,lines:[]});
    const notes=[];
    for(let i=0;i<2;i++)notes.push(await sr.entities.DeliveryNote.create({doc_no:"REL-D-"+i,order_id:order.id,party_id:party.id,lines:[{product_id:product.id,qty:i+1}]}));
    const invoice=await sr.entities.SalesInvoice.create({doc_no:"REL-I",party_id:party.id,order_id:order.id,delivery_note_id:notes[0].id,delivery_note_ids:notes.map(n=>n.id),billing_party:{tax_number:"private"},lines:[{product_id:product.id,qty:3,unit_cost:7}]});
    const collection=await sr.entities.Collection.create({doc_no:"REL-C",party_id:party.id,allocations:[{invoice_id:invoice.id,invoice_no:invoice.doc_no,amount:12}]});
    await sr.entities.JournalEntry.create({doc_no:"REL-J",source:"collection",source_id:collection.id});
    await sr.entities.CashMovement.create({doc_no:"REL-CASH",source:"collection",source_id:collection.id});
    return {order,second,notes,invoice,collection};
  });
  await write(sr=>sr.entities.DeliveryNote.create({doc_no:"REL-FOREIGN",order_id:order.id,party_id:party.id}),outsider);
  const page=(entity,id,target,actor=admin,offset=0)=>read((_,db)=>relatedRecordPage(db,actor,{entity,id,target,offset,limit:1}),actor);
  assert.equal((await page("SalesOrder",order.id,"DeliveryNote")).total,2);
  assert.equal((await page("SalesOrder",order.id,"DeliveryNote",admin,1)).rows.length,1);
  assert.equal((await page("DeliveryNote",notes[1].id,"SalesInvoice")).rows[0].id,invoice.id);
  const linked=(await page("SalesInvoice",invoice.id,"Collection")).rows[0];
  assert.equal(linked.id,collection.id);assert.equal(linked.allocations[0].amount,12);
  assert.equal((await page("Collection",collection.id,"JournalEntry")).total,1);
  assert.equal((await page("Collection",collection.id,"CashMovement")).total,1);
  assert.equal((await page("Product",product.id,"SalesInvoice")).rows[0].id,invoice.id);
  const owned=await page("Party",party.id,"SalesOrder",sales);assert.equal(owned.total,1);assert.equal(owned.rows[0].id,order.id);assert(!("lines" in owned.rows[0]));
  assert.equal((await page("SalesOrder",second.id,"SalesInvoice")).total,0);
  await assert.rejects(page("SalesOrder",second.id,"SalesInvoice",sales),/yetkiniz/);
  await assert.rejects(page("SalesOrder",second.id,"SalesInvoice",outsider),/bulunamadı/);
  await assert.rejects(page("Party",party.id,"SalesInvoice",sales),/yetkiniz/);
  await assert.rejects(page("Party",party.id,"SalesOrder",outsider),/bulunamadı/);
  const invoiceRow=(await page("Collection",collection.id,"SalesInvoice")).rows[0];assert(!("billing_party" in invoiceRow));assert(!("unit_cost" in invoiceRow.lines[0]));
});

test("Panorama cari mali sekmeleri: tek cari kapsamı ve yaşlandırma mutabakatı",async t=>{
  const {party,user,write,read}=await setup(t);
  const {customerReceivables,receivablesOverview}=await import("../src/lib/receivables.server.js");
  const another=await write(sr=>sr.entities.Party.create({code:"RISK-OTHER",legal_name:"Diğer müşteri",party_type:"customer",is_active:true}));
  await write(async sr=>{
    await sr.entities.Party.update(party.id,{credit_limit:500});
    await sr.entities.SalesInvoice.create({party_id:party.id,doc_no:"RISK-1",status:"posted",invoice_date:"2026-10-01",due_date:"2026-11-20",total_gross:120,paid_amount:30,returned_amount:20,refunded_amount:5});
    await sr.entities.SalesInvoice.create({party_id:party.id,doc_no:"RISK-2",status:"posted",invoice_date:"2026-11-01",due_date:"invalid",total_gross:30});
    await sr.entities.SalesInvoice.create({party_id:another.id,doc_no:"RISK-PRIVATE",status:"posted",total_gross:900});
    await sr.entities.SalesOrder.create({party_id:party.id,status:"approved",total_gross:100});
  });
  const day="2026-12-06";
  const scoped=await read(sr=>customerReceivables(sr,party.id,day));
  const overview=await read(sr=>receivablesOverview(sr,day));
  assert.deepEqual(scoped.summary,overview.rows.find(r=>r.id===party.id));
  assert.equal(scoped.summary.open,105);assert.equal(scoped.summary.risk,205);assert.equal(scoped.summary.available,295);
  assert.equal(scoped.details.length,2);assert(scoped.details.every(r=>r.party_id===party.id));
  assert.equal(scoped.aging.reduce((n,r)=>n+r.open,0),105);
  assert.deepEqual(scoped.aging.find(r=>r.bucket==="d30"),{bucket:"d30",count:1,debit:125,credit:50,open:75});
  assert.equal(scoped.aging.find(r=>r.bucket==="unknown").open,30);
  assert.equal(scoped.issues.length,1);
  const other=await user("b","admin","risk-scope@b.test");
  await assert.rejects(read(sr=>customerReceivables(sr,party.id,day),other),/bulunamadı/);
});

test("Panorama kart içi ekstre: vade belirsizliği ve güncel alacak yaşlandırması uyumu",async t=>{
  const {party,write,read}=await setup(t);
  const {statementImpl}=await import("../src/lib/statement.server.js");
  const {customerReceivables}=await import("../src/lib/receivables.server.js");
  await write(async sr=>{
    await sr.entities.SalesInvoice.create({party_id:party.id,doc_no:"STAT-UNKNOWN",status:"posted",invoice_date:"2026-01-01",due_date:"invalid",total_gross:125,paid_amount:25});
    await sr.entities.SalesInvoice.create({party_id:party.id,doc_no:"STAT-MISSING",status:"posted",invoice_date:"2026-01-01",total_gross:50});
  });
  const s=await read(sr=>statementImpl(sr,{party_id:party.id,from:"2000-01-01",to:"2099-01-01"}));
  const r=await read(sr=>customerReceivables(sr,party.id,s.risk.date));
  assert.equal(s.aging.unknown,150);assert.equal(s.aging.total,150);
  assert.equal(s.aging.unknown,r.summary.unknown);assert.equal(s.aging.total,r.summary.open);
  assert.equal(s.closing,s.opening+s.totals.debit-s.totals.credit);
});


test("Panorama cari standart iskonto: gerçek sipariş, açık seçim ve fiyat kuralı önceliği",async t=>{
  const {party,product,admin,write,read}=await setup(t);
  const {saveCatalogMaster}=await import("../src/lib/master-data.server.js");
  const {createOrderImpl}=await import("../src/lib/sales.server.js");
  await write(sr=>saveCatalogMaster(sr,"Party",{default_discount_rate:10,default_currency:"EUR",default_payment_method:"bank_transfer"},party.id));
  const saved=await read(sr=>sr.entities.Party.get(party.id));
  assert.equal(saved.default_currency,"EUR");assert.equal(saved.default_payment_method,"bank_transfer");
  const base={party_id:party.id,lines:[{product_id:product.id,qty:1,unit_price:50}]};
  const first=await write(sr=>createOrderImpl(sr,admin,base));
  assert.equal(first.lines[0].discount_rate,10);assert.equal(first.total_gross,54);
  const second=await write(sr=>createOrderImpl(sr,admin,{...base,lines:[{...base.lines[0],discount_rate:0}]}));
  assert.equal(second.total_gross,60);
  await assert.rejects(write(sr=>createOrderImpl(sr,admin,{...base,lines:[{...base.lines[0],price_rule_id:product.id}]})),/iskonto/);
  await assert.rejects(write(sr=>saveCatalogMaster(sr,"Party",{default_discount_rate:31},party.id)),/iskonto/);
  assert.equal((await read(sr=>sr.entities.Party.get(party.id))).default_discount_rate,10);
});


test("Panorama müşteri adresi: tek varsayılan, sahiplik, pasifleştirme ve tarihsel snapshot",async t=>{
  const {party,second,product,admin,user,write,read}=await setup(t);
  const {saveCustomerDirectory,deliveryOptions,resolveDeliveryAddress}=await import("../src/lib/customer-directory.server.js");
  const {createOrderImpl}=await import("../src/lib/sales.server.js");
  const {deliverOrderImpl}=await import("../src/lib/sales-docs.server.js");
  const save=(party_id,data,id)=>write(sr=>saveCustomerDirectory(sr,{party_id,kind:"address",id,data}));
  const a=await save(party.id,{label:"Merkez",address:"Adres A",is_active:true,is_default:true});
  const b=await save(party.id,{label:"Şube",address:"Adres B",is_active:true,is_default:true});
  assert.equal((await read(sr=>deliveryOptions(sr,party.id))).filter(r=>r.is_default).length,1);
  await assert.rejects(save(second.id,{label:"Yanlış",address:"Yanlış",is_active:true},a.id),/bulunamadı/);
  const o=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,delivery_address_id:b.id,lines:[{product_id:product.id,qty:1,unit_price:50,discount_rate:0}]}));
  assert.equal(o.delivery_address_snapshot.address,"Adres B");
  await save(party.id,{label:"Şube",address:"Yeni adres",is_active:false,is_default:true},b.id);
  assert.equal((await read(sr=>sr.entities.PartyAddress.get(b.id))).is_default,false);
  assert.equal((await read(sr=>sr.entities.SalesOrder.get(o.id))).delivery_address_snapshot.address,"Adres B");
  await assert.rejects(read(sr=>resolveDeliveryAddress(sr,party,b.id)),/etkin değil/);
  const foreign=await user("b","admin","directory-other@b.test");
  await assert.rejects(read(sr=>deliveryOptions(sr,party.id),foreign),/bulunamadı/);
  const result=await write(sr=>deliverOrderImpl(sr,o.id));
  const notes=await read(sr=>sr.entities.DeliveryNote.filter({order_id:o.id}));
  assert.equal(notes[0].delivery_address_snapshot.address,"Adres B");assert(result);
  const {invoiceDelivery}=await import("../src/lib/dispatch-invoice.server.js");
  const invoice=await write(sr=>invoiceDelivery(sr,notes[0].id));
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(invoice.id))).delivery_address_snapshot.address,"Adres B");
  const contact=(name)=>write(sr=>saveCustomerDirectory(sr,{party_id:party.id,kind:"contact",data:{full_name:name,is_active:true,is_primary:true}}));
  const c1=await contact("Birinci");await contact("İkinci");
  assert.equal((await read(sr=>sr.entities.PartyContact.get(c1.id))).is_primary,false);
});


test("Panorama alternatif birim: gerçek store kısmi sevk, fatura, iade, tahsilat ve yevmiye",async t=>{
 const {party,product,admin,write,read}=await setup(t);
 const {saveProductTrade}=await import("../src/lib/product-trade.server.js");
 const {createOrderImpl}=await import("../src/lib/sales.server.js");
 const {deliverOrderImpl,createReturnImpl}=await import("../src/lib/sales-docs.server.js");
 const {invoiceDelivery}=await import("../src/lib/dispatch-invoice.server.js");
 const {createCollectionImpl}=await import("../src/lib/finance.server.js");
 const unit=await write(sr=>saveProductTrade(sr,"unit",product.id,{unit:"paket",factor:6,is_active:true}));
 const order=await write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,unit_id:unit.id,unit_factor:6,qty:2,unit_price:300,discount_rate:0}]}));
 assert.equal(order.status,"approved");assert.equal(order.lines[0].qty,12);assert.equal(order.total_gross,720);
 await assert.rejects(write(sr=>createOrderImpl(sr,admin,{party_id:party.id,lines:[{product_id:product.id,unit_id:unit.id,unit_factor:7,qty:1,unit_price:300,discount_rate:0}]})),/katsayısı değişti/);
 const first=await write(sr=>deliverOrderImpl(sr,order.id,[{line_index:0,qty:5}]));
 assert.equal(first.lines[0].qty,5);assert.equal(first.lines[0].sales_unit_snapshot.factor,6);
 const a=await write(sr=>invoiceDelivery(sr,first.id));
 const second=await write(sr=>deliverOrderImpl(sr,order.id));
 const b=await write(sr=>invoiceDelivery(sr,second.id));
 const invoices=await read(sr=>sr.entities.SalesInvoice.filter({order_id:order.id}));
 assert.equal(invoices.length,2);assert.equal(invoices.reduce((s,r)=>s+r.total_gross,0),720);
 assert.equal(invoices.find(r=>r.id===a.id).lines[0].qty,5);
 assert.equal(invoices.find(r=>r.id===b.id).lines[0].qty,7);
 assert.equal((await read(sr=>sr.entities.SalesOrder.get(order.id))).status,"invoiced");
 const ret=await write(sr=>createReturnImpl(sr,{invoice_id:a.id,lines:[{product_id:product.id,qty:2}]}));
 assert.equal(ret.total_gross,120);assert.equal(ret.lines[0].sales_unit_snapshot.order_qty,2);
 const collection=await write(sr=>createCollectionImpl(sr,{party_id:party.id,method:"cash",amount:60,allocations:[{invoice_id:a.id,amount:60}]}));
 assert.equal(collection.unallocated,0);
 const inv=await read(sr=>sr.entities.SalesInvoice.get(a.id));
 assert.equal(inv.total_gross-inv.returned_amount-inv.paid_amount,120);
 const stock=await read(sr=>sr.entities.StockMovement.filter({product_id:product.id}));
 assert.equal(stock.filter(m=>m.movement_type==="sale_issue").reduce((sum,m)=>sum+m.qty,0),-12);
 assert.equal(stock.filter(m=>m.movement_type==="customer_return_in").reduce((sum,m)=>sum+m.qty,0),2);
 const journal=await read(sr=>sr.entities.JournalEntry.filter({source_id:{$in:[a.id,b.id,ret.id,collection.id]}}));
 assert.equal(journal.length,4);assert(journal.every(j=>j.total_debit===j.total_credit));
});

test("Panorama cari TL tahsilat izni: reddedilen kayıt mali hareket üretmez",async t=>{
 const {party,write,read}=await setup(t);
 const {createCollectionImpl}=await import("../src/lib/finance.server.js");
 await write(sr=>sr.entities.Party.update(party.id,{allow_tl_cash:false,allow_tl_card:false}));
 const before=await read(async sr=>({collections:(await sr.entities.Collection.filter()).length,cash:(await sr.entities.CashMovement.filter()).length,journal:(await sr.entities.JournalEntry.filter()).length}));
 await assert.rejects(write(sr=>createCollectionImpl(sr,{party_id:party.id,amount:10,method:"cash"})),/izinli değil/);
 await assert.rejects(write(sr=>createCollectionImpl(sr,{party_id:party.id,amount:10,method:"card"})),/izinli değil/);
 const after=await read(async sr=>({collections:(await sr.entities.Collection.filter()).length,cash:(await sr.entities.CashMovement.filter()).length,journal:(await sr.entities.JournalEntry.filter()).length}));
 assert.deepEqual(after,before);
 const allowed=await write(sr=>createCollectionImpl(sr,{party_id:party.id,amount:10,method:"bank_transfer"}));
 assert.equal(allowed.unallocated,10);assert.equal(allowed.method,"bank_transfer");
});


test("teslimat kanıtı imza ve GPS verisini değiştirilemez şirket kapsamlı kayda bağlar",async t=>{
  const {write,read,user}=await setup(t);
  const {confirmDeliveryImpl}=await import("../src/lib/sales-docs.server.js");
  const note=await write(sr=>sr.entities.DeliveryNote.create({doc_no:"IRS-KANIT-1",status:"delivered",delivery_result:"in_transit"}));
  const evidence={signer_name:"Teslim Alan",signature_strokes:[[{x:0.1,y:0.8},{x:0.35,y:0.4},{x:0.6,y:0.7},{x:0.9,y:0.2}]],latitude:37.871,longitude:32.484,accuracy_m:18};
  const partial=await write(sr=>confirmDeliveryImpl(sr,note.id,{result:"partial",recipient_name:"Teslim Alan",reason:"Bir koli eksik",evidence},{id:"driver-user"}));
  const first=await read(sr=>sr.entities.DeliveryEvidence.filter({delivery_note_id:note.id}));
  assert.equal(first.length,1);
  assert.deepEqual([first[0].evidence_type,first[0].signer_name,first[0].latitude,first[0].longitude,first[0].accuracy_m,first[0].actor_id],["signature_and_location","Teslim Alan",37.871,32.484,18,"driver-user"]);
  assert.match(first[0].signature_sha256,/^[a-f0-9]{64}$/);
  assert.equal(partial.delivery_history[0].evidence_id,first[0].id);
  const second=await write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{latitude:37.872,longitude:32.485,accuracy_m:12}},{id:"driver-user"}));
  const all=await read(sr=>sr.entities.DeliveryEvidence.filter({delivery_note_id:note.id}));
  assert.equal(all.length,2);
  assert.equal(all.find(row=>row.id===first[0].id).signature_sha256,first[0].signature_sha256);
  const secondEvidence=all.find(row=>row.id===second.delivery_history[1].evidence_id);
  assert.ok(secondEvidence);
  assert.equal(secondEvidence.evidence_type,"location");
  await assert.rejects(write(sr=>sr.entities.DeliveryEvidence.update(first[0].id,{signer_name:"Değiştirildi"})),/değiştirilemez/);
  await assert.rejects(write(sr=>sr.entities.DeliveryEvidence.delete(first[0].id)),/değiştirilemez/);
  const other=await user("b","admin","other-company@b.test");
  assert.equal((await read(sr=>sr.entities.DeliveryEvidence.filter({delivery_note_id:note.id}),other)).length,0);
  await assert.rejects(write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{latitude:91,longitude:32,accuracy_m:10}},{id:"driver-user"})),/yeniden teyit edilemez/);
});

test("teslimat kanıtında imza koordinatları ve GPS doğruluğu güvenli sınırlar içinde olmalıdır",async t=>{
  const {write,read}=await setup(t);
  const {confirmDeliveryImpl}=await import("../src/lib/sales-docs.server.js");
  const note=await write(sr=>sr.entities.DeliveryNote.create({doc_no:"IRS-KANIT-2",status:"delivered",delivery_result:"in_transit"}));
  await assert.rejects(write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{latitude:37,accuracy_m:10}},{id:"driver-user"})),/GPS koordinatları/);
  await assert.rejects(write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{latitude:37,longitude:32,accuracy_m:1001}},{id:"driver-user"})),/GPS doğruluğu/);
  await assert.rejects(write(sr=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{signer_name:"Teslim Alan",signature_strokes:[[{x:1.2,y:0.5},{x:0.2,y:0.5}]]}},{id:"driver-user"})),/İmza koordinatları/);
  assert.equal((await read(sr=>sr.entities.DeliveryEvidence.filter({delivery_note_id:note.id}))).length,0);
});


test("teslimat fotoğrafı şirket kapsamlı BLOB deposunda doğrulanmış içerik özetiyle saklanır",async t=>{
  const {admin,write,read,user}=await setup(t);
  const {confirmDeliveryImpl}=await import("../src/lib/sales-docs.server.js");
  const {readDeliveryEvidencePhoto}=await import("../src/lib/delivery-proof.js");
  const note=await write(sr=>sr.entities.DeliveryNote.create({doc_no:"IRS-FOTO-1",status:"delivered",delivery_result:"in_transit"}));
  const png="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jv7sAAAAASUVORK5CYII=";
  const result=await write((sr,db)=>confirmDeliveryImpl(sr,note.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{photo_data_url:png,photo_file_name:"teslim.png"}},admin,db));
  const [evidence]=await read(sr=>sr.entities.DeliveryEvidence.filter({delivery_note_id:note.id}));
  assert.equal(evidence.evidence_type,"photo");
  assert.equal(evidence.delivery_doc_no,"IRS-FOTO-1");
  assert.equal(result.delivery_history[0].evidence_id,evidence.id);
  const stored=await read((sr,db)=>readDeliveryEvidencePhoto(db,"a",evidence.photo_file_id));
  assert.equal(stored.data_url,png);
  assert.equal(stored.file_name,"teslim.png");
  assert.equal(stored.mime_type,"image/png");
  assert.match(stored.sha256,/^[a-f0-9]{64}$/);
  const other=await user("b","admin","photo-other@b.test");
  await assert.rejects(read((sr,db)=>readDeliveryEvidencePhoto(db,other.company_id,evidence.photo_file_id),other),/bulunamadı/);
  const badNote=await write(sr=>sr.entities.DeliveryNote.create({doc_no:"IRS-FOTO-2",status:"delivered",delivery_result:"in_transit"}));
  await assert.rejects(write((sr,db)=>confirmDeliveryImpl(sr,badNote.id,{result:"delivered",recipient_name:"Teslim Alan",evidence:{photo_data_url:"data:image/png;base64,AAAA"}},admin,db)),/içeriği bildirilen/);
  assert.equal((await read(sr=>sr.entities.DeliveryEvidence.filter({delivery_note_id:badNote.id}))).length,0);
});
