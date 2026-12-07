import test from "node:test";
import {inflateRawSync} from "node:zlib";
import {productSalesDetailWorkbook,productSalesGroupedWorkbook} from "../src/lib/product-sales-xlsx.server.js";
import {saveAttributeDefinition,saveAttributeValue,productAttributePage} from "../src/lib/product-attributes.server.js";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {inTransaction,inSnapshot,companyStore} from "../src/lib/database.server.js";
import {saveCatalogMaster,saveDefinition} from "../src/lib/master-data.server.js";
import {readMasterGrid,masterExportBatches} from "../src/lib/master-grid.server.js";
import {cardAuditPage} from "../src/lib/card-audit.server.js";
import {saveDynamicGroup,dynamicGroupPage} from "../src/lib/catalog-groups.server.js";
const a={company_id:"a",role:"admin"},b={company_id:"b",role:"admin"};
async function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),"efe-product-def-")),path=join(dir,"fixture.sqlite");t.after(()=>rmSync(dir,{recursive:true,force:true}));
 await inTransaction(db=>{for(const c of ["a","b"])db.prepare("INSERT INTO companies VALUES(?,?)").run(c,c);},path);
 const write=(fn,u=a)=>inTransaction(db=>fn(companyStore(db,u,{writable:true}),db),path);
 const def=(kind,code,parent_id="",u=a)=>write(s=>saveDefinition(s,{kind,code,name:code+" adı",parent_id,is_active:true}),u);
 const product=(code,patch={},u=a)=>write(s=>saveCatalogMaster(s,"Product",{code,name:code+" ürün",unit:"adet",vat_rate:20,is_active:true,...patch}),u);
 return {write,def,product,read:fn=>inSnapshot(fn,path)};
}
const criteria={search:"",filterKey:"",filterValue:"",sortKey:"code",descending:false,offset:0,limit:50};
function unzipLocalEntries(buffer){
 const files={};let offset=0;
 while(offset+30<=buffer.length&&buffer.readUInt32LE(offset)===0x04034b50){
  const method=buffer.readUInt16LE(offset+8),compressedSize=buffer.readUInt32LE(offset+18),nameLength=buffer.readUInt16LE(offset+26),extraLength=buffer.readUInt16LE(offset+28);
  const name=buffer.subarray(offset+30,offset+30+nameLength).toString("utf8"),start=offset+30+nameLength+extraLength;
  const packed=buffer.subarray(start,start+compressedSize);
  files[name]=(method===8?inflateRawSync(packed):packed).toString("utf8");
  offset=start+compressedSize;
 }
 return files;
}

test("level groups enforce parent type, company, duplicate code and linked product protection",async t=>{
 const {write,def,product}=await fixture(t);
 const x=await def("product_level1","L1"),y=await def("product_level1","L2"),foreign=await def("product_level1","FX","",b);
 const child=await def("product_level2","C1",x.id);
 await assert.rejects(def("product_level2","BAD",foreign.id),/bulunamadı/);
 await assert.rejects(def("product_level2","BAD",child.id),/üst kategori/);
 await assert.rejects(def("product_level1","l1"),/zaten/);
 await assert.rejects(product("BAD",{product_level1_id:y.id,product_level2_id:child.id}),/uyuşmuyor/);
 const p=await product("P",{product_level1_id:x.id,product_level2_id:child.id});
 await assert.rejects(write(s=>saveDefinition(s,{...child,parent_id:y.id},child.id)),/değiştirilemez/);
 await assert.rejects(write(s=>saveDefinition(s,{...child,is_active:false},child.id)),/pasifleştirilemez/);
 await write(s=>saveCatalogMaster(s,"Product",{product_level1_id:"",product_level2_id:""},p.id));
 assert.equal((await write(s=>saveDefinition(s,{...child,is_active:false},child.id))).is_active,false);
});
test("definition tabs and related product list share exact company and export scope",async t=>{
 const {def,product,read}=await fixture(t);
 const brand=await def("brand","B"),category=await def("category","C"),foreign=await def("brand","F","",b);
 const p=await product("P",{brand_id:brand.id});await product("Q",{category_id:category.id});await product("FX",{brand_id:foreign.id},b);
 await read(db=>{
  const c={...criteria,entity:"CatalogDefinition",definition_kind:"brand"};
  assert.deepEqual(readMasterGrid(db,a,c).rows.map(r=>r.id),[brand.id]);assert.equal(masterExportBatches(db,a,c)(2048).length,1);
  const q={...criteria,entity:"Product",product_definition_id:brand.id};
  assert.deepEqual(readMasterGrid(db,a,q).rows.map(r=>r.id),[p.id]);assert.equal(masterExportBatches(db,a,q)(2048).length,1);
  assert.throws(()=>readMasterGrid(db,a,{...q,product_definition_id:foreign.id}),/bulunamadı/);
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},q),/kapsam/);
  assert.throws(()=>readMasterGrid(db,a,{...c,definition_kind:"bank_definition"}),/kapsam/);
  assert.equal(cardAuditPage(db,"a",{entity:"CatalogDefinition",record_id:brand.id}).rows.length,1);
 });
});
test("level names support existing dynamic group query without changing other product fields",async t=>{
 const {write,def,product,read}=await fixture(t);
 const l=await def("product_level1","L1"),c=await def("product_level2","C1",l.id);
 const p=await product("P",{product_level1_id:l.id,product_level2_id:c.id});await product("Q",{product_level1_id:l.id});
 const group=await write(s=>saveDynamicGroup(s,{entity:"Product",code:"D",name:"Dinamik",is_active:true,filters:[{field:"product_level2_name",operator:"eq",value:c.name}]}));
 await read(async db=>{const page=await dynamicGroupPage(db,companyStore(db,a),a,{id:group.id});assert.equal(page.total,1);assert.equal(page.rows[0].id,p.id);});
});

test("typed product workspaces pin exact type across paging and CSV, independently of mutable filters",async t=>{
 const {product,read}=await fixture(t);
 const x=await product("S1",{product_type:"Hizmet"}),y=await product("S2",{product_type:"Hizmet",is_active:false});
 await product("N",{product_type:"Normal"});await product("F",{product_type:"Hizmet"},b);
 await read(db=>{
  const c={...criteria,entity:"Product",product_type_scope:"Hizmet",limit:1};
  const first=readMasterGrid(db,a,c),second=readMasterGrid(db,a,{...c,offset:1});
  assert.equal(first.total,2);assert.equal(first.rows[0].id,x.id);assert.equal(second.rows[0].id,y.id);
  assert.deepEqual(masterExportBatches(db,a,c)(2048).map(r=>r.code),["S1","S2"]);
  assert.equal(readMasterGrid(db,a,{...c,filters:[{field:"product_type",operator:"eq",value:"Normal"}]}).total,0);
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},c),/kapsam/);
  assert.throws(()=>readMasterGrid(db,a,{...c,product_type_scope:"bad"}),/kapsam/);
  assert.throws(()=>readMasterGrid(db,a,{...c,entity:"Party"}),/kapsam/);
 });
});

test("company-wide product relation grids expose exact linked records and export without foreign names",async t=>{
 const {product,write,read}=await fixture(t);
 const x=await product("P"),y=await product("Q"),foreign=await product("SECRET",{},b);
 const unit=await write(s=>s.entities.ProductUnit.create({product_id:x.id,unit:"koli",factor:6,is_active:true}));
 await write(s=>s.entities.ProductBarcode.create({product_id:x.id,unit_id:unit.id,barcode:"1234",is_active:true}));
 await write(s=>s.entities.ProductBarcode.create({product_id:x.id,unit_id:"",barcode:"5678",is_active:false}));
 await write(s=>s.entities.ProductBarcode.create({product_id:foreign.id,unit_id:"",barcode:"9999",is_active:true}),b);
 await write(s=>s.entities.ProductPrice.create({product_id:x.id,unit_id:unit.id,party_id:"",name:"GENEL",currency:"TRY",unit_price:20,min_qty:1,discount_rate:0,valid_from:"2026-01-01",valid_to:"2026-12-31",is_active:true}));
 await write(s=>s.entities.ProductAlternative.create({product_id:x.id,alternative_id:y.id,is_active:true,note:"Muadil"}));
 await write(s=>s.entities.ProductComposition.create({product_id:x.id,component_id:y.id,kind:"bundle",qty:2,is_active:true,reason:"Sentetik ilişki"}));
 await read(db=>{
  const c={...criteria,entity:"ProductBarcode",sortKey:"barcode",limit:1};
  const first=readMasterGrid(db,a,c);assert.equal(first.total,2);assert.equal(first.rows[0].product_code,"P");assert.equal(first.rows[0].unit_name,"koli");
  const second=readMasterGrid(db,a,{...c,offset:1});assert.equal(second.rows[0].unit_name,"adet");assert.equal(second.rows[0].is_active,false);
  const exp=masterExportBatches(db,a,{...c,search:"1234"})(2048);assert.equal(exp.length,1);assert.equal(exp[0].barcode,"1234");assert.equal(exp[0].product_id,undefined);
  const lookup=(entity,sortKey)=>readMasterGrid(db,a,{...criteria,entity,sortKey}).rows[0];
  assert.equal(lookup("ProductUnit","unit").factor,6);
  assert.equal(lookup("ProductPrice","name").party_name,"Genel");
  assert.equal(lookup("ProductAlternative","alternative_code").alternative_code,"Q");
  assert.equal(lookup("ProductComposition","component_code").component_unit,"adet");
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},c),/yetkisi/);
  assert.throws(()=>masterExportBatches(db,{...a,role:"accounting"},c),/yetkisi/);
  assert.throws(()=>readMasterGrid(db,a,{...c,sortKey:"product_id"}),/sütunu/);
  assert.equal(readMasterGrid(db,b,c).rows[0].product_code,"SECRET");
 });
});

test("typed product attributes persist, reject invalid types and preserve audit history",async t=>{
 const {product,write,read}=await fixture(t);
 const p=await product("A"),ref=await product("B"),foreign=await product("F",{},b);
 const def=(code,value_type,options_text="")=>write(s=>saveAttributeDefinition(s,a,{code,name:code,value_type,options_text,is_active:true,reason:"Sentetik tanım"}));
 const d=await def("DATE","date"),n=await def("NUM","number"),c=await def("CHOICE","choice","Kırmızı\nMavi"),r=await def("REF","reference"),flag=await def("FLAG","boolean"),txt=await def("TEXT","text");
 const value=(definition,value,is_active=true)=>write(s=>saveAttributeValue(s,a,{product_id:p.id,definition_id:definition.id,value,is_active,reason:"Sentetik değer"}));
 await assert.rejects(def("date","date"),/zaten/);
 await assert.rejects(value(d,"2026-02-30"),/Tarih/);await value(d,"2026-02-28");
 await assert.rejects(value(n,"12"),/Sayısal/);await value(n,12.5);
 await assert.rejects(value(c,"Yeşil"),/seçenek/);await value(c,"Mavi");
 await assert.rejects(value(r,foreign.id),/bulunamadı/);await value(r,ref.id);
 await value(flag,false);await value(txt,"  örnek  ");
 await assert.rejects(write(s=>saveAttributeDefinition(s,a,{...c,options_text:"Mavi",reason:"Seçenek değişimi"})),/değiştirilemez/);
 const changed=await value(n,15);assert.equal(changed.value_number,15);await value(n,undefined,false);
 await read(async db=>{
  const page=await productAttributePage(db,companyStore(db,a),a,{product_id:p.id});assert.equal(page.total,6);assert.equal(page.rows.find(x=>x.code==="NUM").current.is_active,false);
  assert.equal(page.rows.find(x=>x.code==="FLAG").current.value_boolean,false);assert.equal(page.rows.find(x=>x.code==="TEXT").current.value_text,"örnek");
  const q={...criteria,entity:"ProductAttributeValue",sortKey:"attribute_code",filters:[{field:"value_number",operator:"gte",value:"14"}]};assert.equal(readMasterGrid(db,a,q).total,1);assert.equal(masterExportBatches(db,a,q)(2048)[0].value_number,15);
  assert.equal(readMasterGrid(db,b,{...criteria,entity:"ProductAttributeValue",sortKey:"attribute_code"}).total,0);
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},q),/yetkisi/);
  assert.ok(cardAuditPage(db,"a",{entity:"Product",record_id:p.id}).rows.some(x=>x.entity==="ProductAttributeValue"&&x.changes.some(c=>c.field==="value_number")));
  assert.equal(db.prepare("PRAGMA user_version").get().user_version,55);
 });
});

test("stock and movement reports share scoped filters and full export with signed physical ledger",async t=>{
 const {product,write,read}=await fixture(t);
 const p=await product("P",{min_stock:5,max_stock:20,safety_stock:3}),q=await product("Q",{is_active:false}),foreign=await product("F",{},b);
 const movement=(store,product,day,qty,doc_no)=>store.entities.StockMovement.create({product_id:product.id,product_name:product.name,warehouse_id:"warehouse",warehouse_name:"Ana depo",lot_no:"LOT",movement_date:day,movement_type:qty>0?"goods_receipt":"sale_issue",qty,doc_no,unit_cost:2,total_cost:qty*2});
 await write(s=>movement(s,p,"2026-12-01",10.125,"G1"));
 await write(s=>movement(s,p,"2026-12-02",-6.125,"S1"));
 await write(s=>movement(s,foreign,"2026-12-02",999,"SECRET"),b);
 await read(db=>{
  const c={...criteria,entity:"ProductStockReport",limit:1};
  const first=readMasterGrid(db,a,c);assert.equal(first.total,2);assert.equal(first.rows[0].id,p.id);assert.equal(first.rows[0].physical_qty,4);assert.equal(first.rows[0].stock_status,"Minimum altı");assert.equal(first.rows[0].movement_count,2);assert.equal(first.rows[0].last_movement_date,"2026-12-02");
  const second=readMasterGrid(db,a,{...c,offset:1});assert.equal(second.rows[0].id,q.id);assert.equal(second.rows[0].physical_qty,0);assert.equal(second.rows[0].stock_status,"Sıfır");
  assert.deepEqual(masterExportBatches(db,a,c)(2048).map(x=>x.physical_qty),[4,0]);
  assert.equal(readMasterGrid(db,a,{...c,filters:[{field:"physical_qty",operator:"gte",value:"3"}]}).total,1);
  const m={...criteria,entity:"ProductMovementReport",sortKey:"movement_date",report_from:"2026-12-02",report_to:"2026-12-02"};
  const page=readMasterGrid(db,a,m);assert.equal(page.total,1);assert.equal(page.rows[0].qty,-6.125);assert.equal(page.rows[0].product_code,"P");assert.equal(page.rows[0].doc_no,"S1");
  assert.equal(masterExportBatches(db,a,m)(2048)[0].doc_no,"S1");
  assert.equal(page.rows[0].product_id,p.id);
  const all={...criteria,entity:"ProductMovementReport",sortKey:"movement_date"};
  for(const [scope,expected] of [[all,["G1","S1"]],[{...all,report_from:"2026-12-02"},["S1"]],[{...all,report_to:"2026-12-01"},["G1"]]]){
   assert.deepEqual(readMasterGrid(db,a,scope).rows.map(x=>x.doc_no),expected);
   assert.deepEqual(masterExportBatches(db,a,scope)(2048).map(x=>x.doc_no),expected);
  }
  assert.equal(readMasterGrid(db,b,m).rows[0].doc_no,"SECRET");
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},m),/yetkisi/);
  assert.throws(()=>readMasterGrid(db,a,{...m,report_from:"2026-12-03"}),/tarih/);
  assert.throws(()=>readMasterGrid(db,a,{...m,report_from:"2026-02-30"}),/tarih/);
  assert.throws(()=>masterExportBatches(db,a,{...c,report_from:"2026-12-01"}),/tarih/);
 });
});

test("period stock report reconciles signed quantities and recorded costs, flags missing history and exports same period",async t=>{
 const {product,write,read}=await fixture(t);
 const p=await product("P"),q=await product("Q"),u=await product("U"),z=await product("Z",{is_active:false}),foreign=await product("F",{},b);
 const movement=(store,product,day,qty,total_cost)=>store.entities.StockMovement.create({product_id:product.id,warehouse_id:"W",lot_no:"L",movement_date:day,movement_type:qty>0?"goods_receipt":"sale_issue",qty,...(total_cost===undefined?{}:{total_cost})});
 await write(s=>movement(s,p,"2026-11-30",10.125,20.25));
 await write(s=>movement(s,p,"2026-12-01",2.375,4.75));
 await write(s=>movement(s,p,"2026-12-02",-3.5,-7));
 await write(s=>movement(s,p,"2026-12-03",99,198));
 await write(s=>movement(s,q,"2026-11-30",5,10));
 await write(s=>movement(s,q,"2026-12-01",-1,undefined));
 await write(s=>movement(s,u,"",2,4));
 await write(s=>movement(s,foreign,"2026-12-01",999,999),b);
 await read(db=>{
  const c={...criteria,entity:"ProductPeriodReport",report_from:"2026-12-01",report_to:"2026-12-02"};
  const page=readMasterGrid(db,a,c);assert.equal(page.total,4);
  const row=page.rows.find(x=>x.id===p.id);assert.deepEqual([row.opening_qty,row.incoming_qty,row.outgoing_qty,row.closing_qty],[10.125,2.375,3.5,9]);
  assert.deepEqual([row.opening_cost,row.period_cost_delta,row.closing_cost],[20.25,-2.25,18]);assert.equal(row.period_movement_count,2);
  const missing=page.rows.find(x=>x.id===q.id);assert.equal(missing.opening_cost,10);assert.equal(missing.period_cost_delta,null);assert.equal(missing.closing_cost,null);assert.equal(missing.closing_qty,4);assert.equal(missing.missing_cost_count,1);
  const unknown=page.rows.find(x=>x.id===u.id);assert.equal(unknown.undated_count,1);assert.equal(unknown.closing_cost,null);
  const zero=page.rows.find(x=>x.id===z.id);assert.equal(zero.closing_qty,0);assert.equal(zero.closing_cost,0);
  const exp=masterExportBatches(db,a,{...c,filters:[{field:"closing_qty",operator:"gte",value:"8"}]})(2048);assert.equal(exp.length,1);assert.equal(exp[0].period_from,"2026-12-01");assert.equal(exp[0].period_to,"2026-12-02");assert.equal(exp[0].closing_cost,18);
  assert.equal(readMasterGrid(db,b,c).rows[0].closing_qty,999);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_to:undefined}),/tarih/);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_from:"2026-12-03"}),/tarih/);
  assert.throws(()=>readMasterGrid(db,{...a,role:"accounting"},c),/yetkisi/);
 });
});

test("invoice product reports preserve recorded TL, snapshot representative, explicit missing costs and posted scope",async t=>{
 const {product,write,read}=await fixture(t);
 const x=await product("P"),y=await product("Q"),foreign=await product("SECRET",{},b);
 const line=(p,qty,net,cost)=>({product_id:p.id,product_name:p.name,qty,line_net:net,line_vat:net*.2,line_gross:net*1.2,...(cost===undefined?{}:{line_cost_total:cost})});
 const invoice=(s,entity,doc_no,invoice_date,status,lines,patch={})=>s.entities[entity].create({doc_no,invoice_date,status,lines,party_name:"Belge cari",...patch});
 await write(s=>invoice(s,"SalesInvoice","S1","2026-12-01","posted",[line(x,2,100,60),line(y,1,50,undefined)],{currency:"USD",representative_snapshot:{representative_id:"r",representative_name:"Eski temsilci",captured_on:"2026-12-01"}}));
 await write(s=>invoice(s,"PurchaseInvoice","A1","2026-12-02","posted",[line(x,3,90)]));
 await write(s=>invoice(s,"SalesInvoice","S2","2026-12-02","cancelled",[line(x,100,5000,3000)],{cancel_date:"2026-12-02"}));
 await write(s=>invoice(s,"SalesInvoice","S3","2026-12-03","posted",[line(x,100,5000,3000)]));
 await write(s=>invoice(s,"SalesInvoice","F1","2026-12-01","posted",[line(foreign,999,999,1)]),b);
 await read(db=>{
  const c={...criteria,entity:"ProductInvoiceSummaryReport",report_from:"2026-12-01",report_to:"2026-12-02"};
  const page=readMasterGrid(db,a,c);assert.equal(page.total,2);
  const row=page.rows.find(r=>r.id===x.id);assert.deepEqual([row.sales_qty,row.purchase_qty,row.sales_net,row.purchase_net,row.sales_cost,row.gross_profit,row.margin_pct],[102,3,5100,90,3060,40,40]);
  assert.deepEqual([row.sales_cancel_qty,row.sales_cancel_net,row.sales_cancel_cost,row.net_sales_qty,row.net_sales_net,row.net_sales_cost],[100,5000,3000,2,100,60]);
  const unknown=page.rows.find(r=>r.id===y.id);assert.equal(unknown.sales_net,50);assert.equal(unknown.gross_profit,null);assert.equal(unknown.missing_cost_count,1);
  const details={...c,entity:"ProductInvoiceLineReport",sortKey:"doc_no"};
  assert.equal(readMasterGrid(db,a,details).total,5);assert(readMasterGrid(db,a,details).rows.some(x=>x.event_kind==="Satış fatura iptali"));
  const selected={...details,filters:[{field:"representative_name",operator:"eq",value:"Eski temsilci"},{field:"product_code",operator:"eq",value:"P"}]};
  const exp=masterExportBatches(db,a,selected)(2048);assert.equal(exp.length,1);assert.equal(exp[0].currency,"USD");assert.equal(exp[0].line_net,100);assert.equal(exp[0].gross_profit,40);
  assert.equal(readMasterGrid(db,b,details).rows[0].doc_no,"F1");
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},details),/yetkisi/);
  assert.throws(()=>readMasterGrid(db,a,{...details,report_to:undefined}),/tarih/);
 });
});

test("product reports reconcile sales invoices, returns, reversals, cancellations and purchase returns",async t=>{
 const {product,write,read}=await fixture(t);
 const party=await write(s=>s.entities.Party.create({code:"M1",legal_name:"Müşteri 1",party_type:"customer",is_active:true}));
 const supplier=await write(s=>s.entities.Party.create({code:"T1",legal_name:"Tedarikçi 1",party_type:"supplier",is_active:true}));
 const p=await product("P"),q=await product("Q"),r=await product("R"),n=await product("N");
 const sale=await write(s=>s.entities.SalesInvoice.create({doc_no:"S-1",invoice_date:"2026-12-01",due_date:"2026-12-31",status:"posted",party_id:party.id,party_name:party.legal_name,
  representative_snapshot:{representative_id:"rep-1",representative_name:"Temsilci A",captured_on:"2026-12-01"},
  lines:[{product_id:p.id,product_name:p.name,qty:2,line_net:100,line_vat:20,line_gross:120,line_cost_total:60,unit_cost:30}]}));
 await write(s=>s.entities.SalesReturn.create({doc_no:"SR-1",return_date:"2026-12-02",invoice_id:sale.id,invoice_no:sale.doc_no,party_id:party.id,party_name:party.legal_name,status:"posted",
  lines:[{invoice_line_index:0,product_id:p.id,product_name:p.name,qty:1,line_net:50,line_vat:10,line_gross:60,line_cost_total:30}],total_net:50,total_vat:10,total_gross:60}));
 await write(s=>s.entities.SalesReturn.create({doc_no:"SR-2",return_date:"2026-12-02",reversal_date:"2026-12-03",invoice_id:sale.id,invoice_no:sale.doc_no,party_id:party.id,party_name:party.legal_name,status:"reversed",
  lines:[{invoice_line_index:0,product_id:p.id,product_name:p.name,qty:.5,line_net:25,line_vat:5,line_gross:30,line_cost_total:15}],total_net:25,total_vat:5,total_gross:30}));
 await write(s=>s.entities.SalesInvoice.create({doc_no:"S-CANCEL",invoice_date:"2026-12-01",cancel_date:"2026-12-02",status:"cancelled",party_id:party.id,party_name:party.legal_name,
  representative_snapshot:{representative_id:"rep-1",representative_name:"Temsilci A",captured_on:"2026-12-01"},
  lines:[{product_id:q.id,product_name:q.name,qty:4,line_net:200,line_vat:40,line_gross:240,line_cost_total:120}]}));
 await write(s=>s.entities.SalesInvoice.create({doc_no:"S-UNKNOWN",invoice_date:"2026-12-01",due_date:"2026-12-31",status:"cancelled",party_id:party.id,party_name:party.legal_name,
  lines:[{product_id:r.id,product_name:r.name,qty:3,line_net:90,line_vat:18,line_gross:108,line_cost_total:45}]}));
 await write(s=>s.entities.SalesInvoice.create({doc_no:"S-NOCOST",invoice_date:"2026-12-01",due_date:"2026-12-31",status:"posted",party_id:party.id,party_name:party.legal_name,
  lines:[{product_id:n.id,product_name:n.name,qty:1,line_net:20,line_vat:4,line_gross:24,unit_cost:5}]}));
 const purchase=await write(s=>s.entities.PurchaseInvoice.create({doc_no:"A-1",invoice_date:"2026-12-01",due_date:"2026-12-31",status:"posted",party_id:supplier.id,party_name:supplier.legal_name,
  lines:[{product_id:p.id,product_name:p.name,qty:5,line_net:100,line_vat:20,line_gross:120}]}));
 await write(s=>s.entities.PurchaseReturn.create({doc_no:"AR-1",return_date:"2026-12-02",invoice_id:purchase.id,invoice_no:purchase.doc_no,party_id:supplier.id,party_name:supplier.legal_name,
  line_index:0,qty:1,total_net:20,total_vat:4,total_gross:24,stock_cost:20,status:"posted"}));
 const c={...criteria,entity:"ProductInvoiceSummaryReport",report_from:"2026-12-01",report_to:"2026-12-02"};
 await read(db=>{
  const rows=readMasterGrid(db,a,c).rows,pr=rows.find(x=>x.code==="P"),cancel=rows.find(x=>x.code==="Q"),unknown=rows.find(x=>x.code==="R"),noCost=rows.find(x=>x.code==="N");
  assert.deepEqual([pr.sales_qty,pr.sales_return_qty,pr.sales_return_reversal_qty,pr.net_sales_qty],[2,1.5,0,.5]);
  assert.deepEqual([pr.sales_net,pr.sales_return_net,pr.net_sales_net,pr.sales_cost,pr.sales_return_cost,pr.net_sales_cost,pr.gross_profit,pr.margin_pct],[100,75,25,60,45,15,10,40]);
  assert.deepEqual([pr.purchase_qty,pr.purchase_return_qty,pr.net_purchase_qty,pr.purchase_net,pr.purchase_return_net,pr.net_purchase_net],[5,1,4,100,20,80]);
  assert.deepEqual([cancel.sales_qty,cancel.sales_cancel_qty,cancel.net_sales_qty,cancel.net_sales_net],[4,4,0,0]);
  assert.equal(unknown.missing_event_date_count,1);assert.equal(unknown.net_sales_net,null);assert.match(unknown.data_status,/Tarih belirsiz/);
  assert.equal(noCost.gross_profit,null);assert.equal(noCost.missing_cost_count,1);
  const longer=readMasterGrid(db,a,{...c,report_to:"2026-12-03"}).rows.find(x=>x.code==="P");
  assert.deepEqual([longer.sales_return_reversal_qty,longer.net_sales_qty,longer.net_sales_net,longer.net_sales_cost,longer.gross_profit],[.5,1,50,30,20]);
  const lines=readMasterGrid(db,a,{...c,entity:"ProductInvoiceLineReport",sortKey:"event_date",descending:false,filters:[{field:"product_code",operator:"eq",value:"P"}]});
  assert.equal(lines.total,5);assert(lines.rows.some(x=>x.event_kind==="Satış iadesi"));assert(lines.rows.some(x=>x.event_kind==="Alış iadesi"));
  assert.equal(masterExportBatches(db,a,{...c,entity:"ProductInvoiceLineReport",sortKey:"event_date",filterKey:"product_code",filterValue:"P"})(2048).length,5);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_from:"2026-12-03"}),/tarih/);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_from:"2026-02-30"}),/tarih/);
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},c),/yetkisi/);
 });
});

test("customer and representative product reports preserve source assignment and company scope",async t=>{
 const {product,write,read}=await fixture(t);
 const party=await write(s=>s.entities.Party.create({code:"M2",legal_name:"Müşteri 2",party_type:"customer",is_active:true}));
 const p=await product("PX");
 const foreignParty=await write(s=>s.entities.Party.create({code:"FM2",legal_name:"Yabancı Müşteri",party_type:"customer",is_active:true}),b);
 const foreignProduct=await product("FX",{},b);
 await write(s=>s.entities.SalesInvoice.create({doc_no:"F-GROUP",invoice_date:"2026-12-01",due_date:"2026-12-31",status:"posted",party_id:foreignParty.id,party_name:foreignParty.legal_name,lines:[{product_id:foreignProduct.id,product_name:foreignProduct.name,qty:1,line_net:99,line_vat:19.8,line_gross:118.8,line_cost_total:50}]}),b);
 const invoice=await write(s=>s.entities.SalesInvoice.create({doc_no:"S-GROUP",invoice_date:"2026-12-01",due_date:"2026-12-31",status:"posted",party_id:party.id,party_name:party.legal_name,
  representative_snapshot:{representative_id:"rep-old",representative_name:"Eski Temsilci",captured_on:"2026-12-01"},
  lines:[{product_id:p.id,product_name:p.name,qty:3,line_net:90,line_vat:18,line_gross:108,line_cost_total:45}]}));
 await write(s=>s.entities.SalesReturn.create({doc_no:"SR-GROUP",return_date:"2026-12-02",invoice_id:invoice.id,invoice_no:invoice.doc_no,party_id:party.id,party_name:party.legal_name,status:"posted",
  lines:[{invoice_line_index:0,product_id:p.id,product_name:p.name,qty:1,line_net:30,line_vat:6,line_gross:36,line_cost_total:15}],total_net:30,total_vat:6,total_gross:36}));
 await write(s=>s.entities.SalesReturn.create({doc_no:"SR-LEGACY",return_date:"2026-12-02",invoice_id:"missing-source",invoice_no:"OLD-404",party_id:party.id,party_name:party.legal_name,status:"posted",
  lines:[{invoice_line_index:0,product_id:p.id,product_name:p.name,qty:.5,line_net:15,line_vat:3,line_gross:18,line_cost_total:7.5}],total_net:15,total_vat:3,total_gross:18}));
 const c={...criteria,report_from:"2026-12-01",report_to:"2026-12-02"};
 await read(db=>{
  const partyRows=readMasterGrid(db,a,{...c,entity:"ProductPartyPerformanceReport",sortKey:"party_code"});assert.equal(partyRows.total,1);
  const foreignRows=readMasterGrid(db,b,{...c,entity:"ProductPartyPerformanceReport",sortKey:"party_code"});assert.equal(foreignRows.total,1);assert.equal(foreignRows.rows[0].product_code,"FX");
  const pr=partyRows.rows[0];assert.equal(pr.party_code,"M2");assert.equal(pr.product_code,"PX");assert.equal(pr.net_sales_net,45);assert.equal(pr.gross_profit,22.5);assert.equal(pr.representative_history_count,2);assert.equal(pr.missing_source_count,1);
  const repRows=readMasterGrid(db,a,{...c,entity:"ProductRepresentativePerformanceReport",sortKey:"representative_name"});assert.equal(repRows.total,2);
  const old=repRows.rows.find(x=>x.representative_id==="rep-old");assert.equal(old.representative_name,"Eski Temsilci");assert.equal(old.net_sales_net,60);assert.equal(old.customer_count,1);
  const legacy=repRows.rows.find(x=>x.representative_id==="__legacy__");assert.equal(legacy.net_sales_net,-15);assert.equal(legacy.representative_status,"Kaynak fatura yok");
  const exported=masterExportBatches(db,a,{...c,entity:"ProductRepresentativePerformanceReport",sortKey:"representative_name",filters:[{field:"representative_name",operator:"eq",value:"Eski Temsilci"}]})(2048);
  assert.equal(exported.length,1);assert.equal(exported[0].net_sales_net,60);
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},{...c,entity:"ProductRepresentativePerformanceReport",sortKey:"representative_name"}),/yetkisi/);
 });
});


test("daily and monthly sales performance groups by event date and reconciles returns reversals cancellations and missing dates",async t=>{
 const {product,write,read}=await fixture(t);
 const party=await write(s=>s.entities.Party.create({code:"M-PER",legal_name:"Dönem müşterisi",party_type:"customer",is_active:true}));
 const party2=await write(s=>s.entities.Party.create({code:"M-PER2",legal_name:"İkinci dönem müşterisi",party_type:"customer",is_active:true}));
 const foreignParty=await write(s=>s.entities.Party.create({code:"M-FOREIGN",legal_name:"Yabancı müşteri",party_type:"customer",is_active:true}),b);
 const p=await product("PERIOD-P"),foreign=await product("FOREIGN-P",{},b);
 const rep={representative_id:"rep-period",representative_name:"Dönem temsilcisi",captured_on:"2026-12-01"};
 const line=(qty,net,cost)=>({product_id:p.id,product_name:p.name,qty,line_net:net,line_vat:net*.2,line_gross:net*1.2,line_cost_total:cost});
 const invoice=(s,doc,date,status,qty,net,cost,patch={})=>s.entities.SalesInvoice.create({doc_no:doc,invoice_date:date,status,party_id:party.id,party_name:party.legal_name,representative_snapshot:rep,lines:[line(qty,net,cost)],...patch});
 const category=await write(s=>s.entities.CatalogDefinition.create({code:"CAT-DRINK",name:"İçecek",kind:"category",is_active:true}));
 const brand=await write(s=>s.entities.CatalogDefinition.create({code:"BR-1",name:"Örnek Marka",kind:"brand",is_active:true}));
 const partyGroup=await write(s=>s.entities.CatalogDefinition.create({code:"GRP-1",name:"Perakende",kind:"party_group",is_active:true}));
 const region=await write(s=>s.entities.CatalogDefinition.create({code:"REG-1",name:"Konya",kind:"region",is_active:true}));
 const distributor=await write(s=>s.entities.OrganizationUnit.create({kind:"distributor",code:"DIST-1",name:"Konya Distribütörü",is_active:true}));
 const warehouse=await write(s=>s.entities.Warehouse.create({code:"WH-PER",name:"Merkez Depo",is_active:true}));
 const warehouse2=await write(s=>s.entities.Warehouse.create({code:"WH-ANK",name:"Ankara Depo",is_active:true}));
 const firstDelivery=await write(s=>s.entities.DeliveryNote.create({doc_no:"IRS-PER-1",status:"invoiced",vehicle_id:"vehicle-1",vehicle_code_snapshot:"AR-01",vehicle_plate_snapshot:"34 ABC 123",driver_id:"driver-1",driver_code_snapshot:"DRV-01",driver_name_snapshot:"Deneme Şoförü",route_id:"route-1",route_code_snapshot:"RUT-KNY",route_name_snapshot:"Konya Merkez"}));
 const secondDelivery=await write(s=>s.entities.DeliveryNote.create({doc_no:"IRS-PER-2",status:"invoiced",vehicle_id:"vehicle-2",vehicle_code_snapshot:"AR-02",vehicle_plate_snapshot:"06 XYZ 006",driver_id:"driver-2",driver_code_snapshot:"DRV-02",driver_name_snapshot:"Ankara Şoförü",route_id:"route-2",route_code_snapshot:"RUT-ANK",route_name_snapshot:"Ankara Merkez"}));
 await write(s=>s.entities.StockMovement.create({doc_type:"delivery_note",doc_no:"IRS-PER-1",movement_type:"sale_issue",warehouse_id:warehouse.id,product_id:p.id,qty:-10}));
 await write(s=>s.entities.StockMovement.create({doc_type:"delivery_note",doc_no:"IRS-PER-2",movement_type:"sale_issue",warehouse_id:warehouse2.id,product_id:p.id,qty:-5}));
 await write(s=>s.entities.Product.update(p.id,{product_type:"Hammadde",category_id:category.id,brand_id:brand.id,distributor_id:distributor.id}));
 await write(s=>s.entities.Party.update(party.id,{party_group_id:partyGroup.id,region_id:region.id}));
 const first=await write(s=>invoice(s,"PER-1","2026-12-01","posted",10,100,60,{invoice_type:"e_invoice",delivery_address_snapshot:{city:"Konya",district:"Selçuklu"},delivery_note_ids:[firstDelivery.id]}));
 const second=await write(s=>invoice(s,"PER-2","2026-12-02","posted",5,50,30,{delivery_address_snapshot:{city:"Ankara",district:"Çankaya"},delivery_note_ids:[secondDelivery.id]}));
 await write(s=>s.entities.Collection.create({doc_no:"TAH-PER-1",collection_date:"2026-12-03",party_id:party.id,party_name:party.legal_name,method:"bank_transfer",amount:100,allocations:[{invoice_id:first.id,invoice_no:first.doc_no,amount:100}],unallocated:0,status:"posted"}));
 await write(s=>s.entities.Collection.create({doc_no:"TAH-PER-2",collection_date:"2026-12-03",party_id:party.id,party_name:party.legal_name,method:"cash",amount:40,allocations:[{invoice_id:second.id,invoice_no:second.doc_no,amount:40}],unallocated:0,status:"posted"}));
 await write(s=>s.entities.Collection.create({doc_no:"TAH-CANCEL",collection_date:"2026-12-03",party_id:party.id,party_name:party.legal_name,method:"card",amount:100,allocations:[{invoice_id:first.id,invoice_no:first.doc_no,amount:100}],unallocated:0,status:"cancelled"}));
 await write(st=>st.entities.SalesInvoice.create({doc_no:"PER-3",invoice_date:"2026-12-02",status:"posted",party_id:party2.id,party_name:party2.legal_name,representative_snapshot:rep,lines:[{product_id:p.id,product_name:p.name,qty:3,line_net:30,line_vat:6,line_gross:36,line_cost_total:18}]}));
 await write(s=>s.entities.SalesReturn.create({doc_no:"PER-R1",return_date:"2026-12-02",invoice_id:second.id,invoice_no:second.doc_no,party_id:party.id,party_name:party.legal_name,status:"posted",lines:[{...line(1,10,6),invoice_line_index:0}]}));
 await write(s=>s.entities.SalesReturn.create({doc_no:"PER-R2",return_date:"2026-12-02",reversal_date:"2026-12-03",invoice_id:second.id,invoice_no:second.doc_no,party_id:party.id,party_name:party.legal_name,status:"reversed",lines:[{...line(1,10,6),invoice_line_index:0}]}));
 await write(s=>invoice(s,"PER-CANCEL","2026-12-01","cancelled",2,20,12,{cancel_date:"2026-12-03"}));
 await write(s=>invoice(s,"PER-UNKNOWN","2026-12-01","cancelled",1,10,6));
 const foreignDelivery=await write(s=>s.entities.DeliveryNote.create({doc_no:"IRS-FOREIGN",status:"invoiced",vehicle_plate_snapshot:"34 ABC 123",driver_name_snapshot:"Deneme Şoförü",route_code_snapshot:"RUT-KNY"}),b);
 await write(s=>s.entities.SalesInvoice.create({doc_no:"FOREIGN-PER",invoice_date:"2026-12-02",status:"posted",party_id:foreignParty.id,party_name:foreignParty.legal_name,representative_snapshot:rep,delivery_note_id:foreignDelivery.id,delivery_note_ids:[foreignDelivery.id],lines:[{product_id:foreign.id,product_name:foreign.name,qty:999,line_net:999,line_vat:0,line_gross:999,line_cost_total:1}]}),b);
 await write(s=>s.entities.Collection.create({doc_no:"TAH-FOREIGN",collection_date:"2026-12-03",party_id:foreignParty.id,party_name:foreignParty.legal_name,method:"card",amount:999,allocations:[{invoice_no:"FOREIGN-PER",amount:999}],unallocated:0,status:"posted"}),b);
 await read(db=>{
  const c={...criteria,entity:"ProductSalesPeriodReport",report_from:"2026-12-01",report_to:"2026-12-31",sortKey:"period_key"};
  const monthly=readMasterGrid(db,a,{...c,report_granularity:"month"});
  assert.equal(monthly.total,3);
  const dec=monthly.rows.find(x=>x.period_key==="2026-12"&&x.party_code==="M-PER");
  assert.deepEqual([dec.party_code,dec.representative_name,dec.product_code,dec.sales_qty,dec.sales_return_qty,dec.sales_return_reversal_qty,dec.sales_cancel_qty,dec.net_sales_qty,dec.net_sales_net,dec.net_sales_cost,dec.gross_profit,dec.margin_pct],["M-PER","Dönem temsilcisi","PERIOD-P",17,2,1,2,14,140,84,56,40]);
  const secondCustomer=monthly.rows.find(x=>x.period_key==="2026-12"&&x.party_code==="M-PER2");
  assert.deepEqual([secondCustomer.sales_qty,secondCustomer.net_sales_net,secondCustomer.gross_profit],[3,30,12]);
  const unknown=monthly.rows.find(x=>x.period_key==="__undated__");
  assert(unknown);assert.equal(unknown.missing_event_date_count,1);assert.equal(unknown.net_sales_net,null);assert.match(unknown.data_status,/Tarih belirsiz/);
  const daily=readMasterGrid(db,a,{...c,report_granularity:"day"});
  assert.equal(daily.total,5);
  const day1=daily.rows.find(x=>x.period_key==="2026-12-01");
  const day2=daily.rows.find(x=>x.period_key==="2026-12-02"&&x.party_code==="M-PER");
  const day2Second=daily.rows.find(x=>x.period_key==="2026-12-02"&&x.party_code==="M-PER2");
  const day3=daily.rows.find(x=>x.period_key==="2026-12-03");
  assert.deepEqual([day1.sales_qty,day1.net_sales_net,day1.gross_profit],[12,120,48]);
  assert.deepEqual([day2.sales_qty,day2.sales_return_qty,day2.net_sales_qty,day2.net_sales_net,day2.gross_profit],[5,2,3,30,12]);
  assert.deepEqual([day2Second.sales_qty,day2Second.net_sales_qty,day2Second.net_sales_net,day2Second.gross_profit],[3,3,30,12]);
  assert.deepEqual([day3.sales_return_reversal_qty,day3.sales_cancel_qty,day3.net_sales_qty,day3.net_sales_net,day3.gross_profit],[1,2,-1,-10,-4]);
  const exported=masterExportBatches(db,a,{...c,report_granularity:"day"})(2048);
  assert.equal(exported.length,5);assert.deepEqual(exported.map(x=>x.period_key),daily.rows.map(x=>x.period_key));
  assert.equal(readMasterGrid(db,b,{...c,report_granularity:"month"}).total,1);
  assert.equal(readMasterGrid(db,b,{...c,report_granularity:"month"}).rows[0].product_code,"FOREIGN-P");
  const byProduct=readMasterGrid(db,a,{...c,report_granularity:"month",report_group:"product",sortKey:"period_key"});
  assert.equal(byProduct.total,2);
  const productMonth=byProduct.rows.find(x=>x.period_key==="2026-12");
  assert.deepEqual([productMonth.party_name,productMonth.representative_name,productMonth.product_code,productMonth.sales_qty,productMonth.net_sales_net,productMonth.net_sales_cost,productMonth.gross_profit],["Tüm cariler","Tüm temsilciler","PERIOD-P",20,170,102,68]);
  const byCustomer=readMasterGrid(db,a,{...c,report_granularity:"month",report_group:"customer"});
  assert.equal(byCustomer.total,3);
  const customerMonth=byCustomer.rows.find(x=>x.period_key==="2026-12"&&x.party_code==="M-PER");
  assert.deepEqual([customerMonth.product_code,customerMonth.product_name,customerMonth.sales_qty,customerMonth.net_sales_net],[null,"Tüm ürünler",17,140]);
  const byRepProduct=readMasterGrid(db,a,{...c,report_granularity:"month",report_group:"representative_product"});
  const repMonth=byRepProduct.rows.find(x=>x.period_key==="2026-12");
  assert.deepEqual([repMonth.party_name,repMonth.representative_name,repMonth.product_code,repMonth.sales_qty,repMonth.net_sales_net],["Tüm cariler","Dönem temsilcisi","PERIOD-P",20,170]);
  const filtered=readMasterGrid(db,a,{...c,report_granularity:"month",report_filters:{party_code:"M-PER",party_type:"customer",party_group:"GRP-1",region:"Konya",representative:"Dönem temsilcisi",delivery_city:"Konya",delivery_district:"Selçuklu",product_code:"PERIOD-P",product_type:"Hammadde",category:"İçecek",brand:"BR-1",distributor:"DIST-1",event_type:"sale",document_status:"posted",invoice_type:"e_invoice",doc_no:"PER-1",source_doc_no:"PER-1"}});
  assert.equal(filtered.total,1);
  assert.deepEqual([filtered.rows[0].party_code,filtered.rows[0].product_code,filtered.rows[0].sales_qty,filtered.rows[0].net_sales_net],["M-PER","PERIOD-P",10,100]);
  const cityRows=readMasterGrid(db,a,{...c,report_filters:{delivery_city:"Ankara"}});
  assert.equal(cityRows.total,1);
  assert.deepEqual([cityRows.rows[0].sales_qty,cityRows.rows[0].sales_return_qty,cityRows.rows[0].sales_return_reversal_qty,cityRows.rows[0].net_sales_net],[5,2,1,40]);
  const districtRows=readMasterGrid(db,a,{...c,report_filters:{delivery_district:"Çankaya"}});
  assert.equal(districtRows.total,1);
  const warehouseRows=readMasterGrid(db,a,{...c,report_filters:{warehouse:"WH-PER"}});
  assert.equal(warehouseRows.total,1);
  assert.deepEqual([warehouseRows.rows[0].sales_qty,warehouseRows.rows[0].net_sales_net],[10,100]);
  const returnWarehouseRows=readMasterGrid(db,a,{...c,report_filters:{warehouse:"Ankara Depo"}});
  assert.equal(returnWarehouseRows.total,1);
  assert.deepEqual([returnWarehouseRows.rows[0].sales_qty,returnWarehouseRows.rows[0].sales_return_qty,returnWarehouseRows.rows[0].sales_return_reversal_qty,returnWarehouseRows.rows[0].net_sales_net],[5,2,1,40]);
  assert.equal(readMasterGrid(db,b,{...c,report_filters:{warehouse:"WH-PER"}}).total,0);
  const warehouseExport=masterExportBatches(db,a,{...c,report_filters:{warehouse:"WH-PER"}})(2048);
  assert.equal(warehouseExport.length,1);assert.equal(warehouseExport[0].net_sales_net,100);
  const vehicleRows=readMasterGrid(db,a,{...c,report_filters:{vehicle:"34 ABC 123"}});
  assert.equal(readMasterGrid(db,b,{...c,report_filters:{vehicle:"34 ABC 123"}}).total,1);
  assert.equal(vehicleRows.total,1);assert.deepEqual([vehicleRows.rows[0].sales_qty,vehicleRows.rows[0].net_sales_net],[10,100]);
  const driverRows=readMasterGrid(db,a,{...c,report_filters:{driver:"Deneme Şoförü"}});
  assert.equal(driverRows.total,1);assert.equal(driverRows.rows[0].net_sales_net,100);
  const routeRows=readMasterGrid(db,a,{...c,report_filters:{route:"RUT-KNY"}});
  assert.equal(routeRows.total,1);assert.equal(routeRows.rows[0].net_sales_net,100);
  const routeReturnRows=readMasterGrid(db,a,{...c,report_filters:{route:"RUT-ANK"}});
  assert.equal(routeReturnRows.total,1);assert.deepEqual([routeReturnRows.rows[0].sales_return_qty,routeReturnRows.rows[0].sales_return_reversal_qty,routeReturnRows.rows[0].net_sales_net],[2,1,40]);
  const transportExport=masterExportBatches(db,a,{...c,report_filters:{vehicle:"34 ABC 123"}})(2048);
  assert.equal(transportExport.length,1);assert.equal(transportExport[0].net_sales_net,100);
  const bankTransferRows=readMasterGrid(db,a,{...c,report_filters:{payment_method:"bank_transfer"}});
  assert.equal(bankTransferRows.total,1);
  assert.deepEqual([bankTransferRows.rows[0].sales_qty,bankTransferRows.rows[0].net_sales_net],[10,100]);
  const cashRows=readMasterGrid(db,a,{...c,report_filters:{payment_method:"cash"}});
  assert.equal(cashRows.total,1);
  assert.deepEqual([cashRows.rows[0].sales_qty,cashRows.rows[0].sales_return_qty,cashRows.rows[0].sales_return_reversal_qty,cashRows.rows[0].net_sales_net],[5,2,1,40]);
  assert.equal(readMasterGrid(db,a,{...c,report_filters:{payment_method:"card"}}).total,0);
  assert.equal(readMasterGrid(db,b,{...c,report_filters:{payment_method:"card"}}).total,1);
  const paymentExport=masterExportBatches(db,a,{...c,report_filters:{payment_method:"bank_transfer"}})(2048);
  assert.equal(paymentExport.length,1);assert.equal(paymentExport[0].net_sales_net,100);
  const cityExport=masterExportBatches(db,a,{...c,report_filters:{delivery_city:"Ankara"}})(2048);
  assert.equal(cityExport.length,1);assert.equal(cityExport[0].net_sales_net,40);
  const filteredBeforeGrouping=readMasterGrid(db,a,{...c,report_group:"product",report_filters:{party_code:"M-PER"}});
  const filteredPeriod=filteredBeforeGrouping.rows.find(x=>x.period_key==="2026-12");
  assert.deepEqual([filteredPeriod.party_name,filteredPeriod.sales_qty,filteredPeriod.net_sales_net],["Tüm cariler",17,140]);
  const workbook=productSalesGroupedWorkbook(db,a,{...c,report_group:"product",report_filters:{party_code:"M-PER",delivery_city:"Konya",delivery_district:"Selçuklu"}},[
   {key:"period_key",label:"Dönem"},{key:"party_name",label:"Cari"},{key:"product_code",label:"Ürün kodu"},
   {key:"sales_qty",label:"Satış miktarı"},{key:"net_sales_net",label:"Net satış TL"},{key:"gross_profit",label:"Brüt kâr TL"}
  ]);
  assert.equal(workbook.subarray(0,2).toString("ascii"),"PK");
  const workbookFiles=unzipLocalEntries(workbook);
  assert.match(workbookFiles["xl/workbook.xml"],/name="Detay"/);
  assert.match(workbookFiles["xl/workbook.xml"],/name="Gruplu"/);
  assert.match(workbookFiles["xl/worksheets/sheet2.xml"],/ALT TOPLAM/);
  assert.match(workbookFiles["xl/worksheets/sheet2.xml"],/<v>100<\/v>/);

  const detailWorkbook=productSalesDetailWorkbook(db,a,{...c,report_filters:{delivery_city:"Konya"}},[
   {key:"period_key",label:"Dönem"},{key:"party_name",label:"Cari"},{key:"product_code",label:"Ürün kodu"},
   {key:"sales_qty",label:"Satış miktarı"},{key:"net_sales_net",label:"Net satış TL"}
  ]);
  const detailFiles=unzipLocalEntries(detailWorkbook);
  assert.match(detailFiles["xl/workbook.xml"],/name="Detay"/);
  assert.doesNotMatch(detailFiles["xl/workbook.xml"],/name="Gruplu"/);
  assert.equal(detailFiles["xl/worksheets/sheet2.xml"],undefined);
  assert.throws(()=>readMasterGrid(db,a,{...c,sortKey:"code",report_filters:{party_code:"M-PER"},entity:"ProductInvoiceSummaryReport"}),/filtre kapsamı/);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_group:"invalid"}),/gruplaması/);
  assert.throws(()=>readMasterGrid(db,{...a,role:"sales"},{...c,report_granularity:"month"}),/yetkisi/);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_granularity:"week"}),/periyodu/);
  assert.throws(()=>readMasterGrid(db,a,{...c,report_granularity:"day",report_to:"2026-02-30"}),/tarih/);
 });
});
