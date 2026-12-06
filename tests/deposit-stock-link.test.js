import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {companyStore} from "../src/lib/database.server.js";
import {depositStockEvidence,linkDepositStock} from "../src/lib/deposit-stock-link.server.js";
const admin={company_id:"a",id:"admin",role:"admin"},today="2026-12-06";
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,created_date TEXT,updated_date TEXT,data TEXT,PRIMARY KEY(company_id,entity,id)); CREATE TABLE audit_log(company_id TEXT,actor_id TEXT,entity TEXT,record_id TEXT,action TEXT,before_json TEXT,after_json TEXT,created_date TEXT); CREATE TABLE closed_periods(company_id TEXT,from_date TEXT,to_date TEXT);");
 for(const name of ["049_deposit_custody.sql","050_deposit_custody_reversal.sql","051_deposit_stock_link.sql"])db.exec(readFileSync(new URL("../migrations/"+name,import.meta.url),"utf8"));
 const add=(entity,id,data,company="a")=>db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run(company,entity,id,today,today,JSON.stringify(data));
 const invoice={party_id:"p",doc_no:"I",status:"posted",lines:[{product_id:"p1",qty:2,composition_snapshot:{version:1,entries:[{kind:"deposit",component_id:"b",unit:"adet",active:true}]}},{product_id:"b",qty:4,composition_snapshot:{version:1,base_unit:"adet",entries:[]}}]};
 add("SalesInvoice","i",invoice);add("Warehouse","w",{name:"Depo"});add("WarehouseLocation","l",{warehouse_id:"w",code:"R1"});add("WarehouseLocation","other",{warehouse_id:"other"});
 const m={party_id:"p",invoice_id:"i",invoice_no:"I",line_index:0,component_id:"b",unit:"adet",kind:"issue",qty:4};
 add("DepositCustody","c",{...m,request_id:"original-00000001"});add("DepositCustody","d",{...m,request_id:"original-00000002"});
 const stock={doc_type:"sales_invoice",doc_no:"I",movement_type:"sale_issue",product_id:"b",invoice_line_index:1,warehouse_id:"w",location_id:"l",lot_no:"LOT",qty:-4,movement_date:today};
 add("StockMovement","s",stock);
 for(const [id,patch] of [["wrongline",{invoice_line_index:0}],["wrongqty",{qty:-3}],["wrongdoc",{doc_type:"delivery_note"}],["wrongloc",{location_id:"other"}],["serial",{serial_no:"S"}]])add("StockMovement",id,{...stock,...patch});
 add("StockMovement","foreign",stock,"b");
 const store=companyStore(db,admin,{writable:true});
 const input={party_id:"p",movement_id:"c",stock_id:"s",reason:"Fiili belge kontrolü",request_id:"request-00000001"};
 return {db,store,add,invoice,m,input};
}
test("direct exact stock evidence links once, with audit, without stock or accounting writes",async t=>{
 const {db,store,input}=setup(t);
 assert.deepEqual((await depositStockEvidence(store,admin,"p","c")).candidates.map(s=>s.stock_id),["s"]);
 db.exec("BEGIN IMMEDIATE");const a=await linkDepositStock(store,admin,input,today);assert.equal((await linkDepositStock(store,admin,input,today)).id,a.id);db.exec("COMMIT");
 assert.equal(a.warehouse_id,"w");assert.equal(a.location_code,"R1");
 assert.equal((await depositStockEvidence(store,admin,"p","d")).candidates.length,0);
 await assert.rejects(linkDepositStock(store,admin,{...input,movement_id:"d",request_id:"request-00000002"},today),/stok çıkışı/);
 assert.equal(db.prepare("SELECT count(*) n FROM records WHERE company_id='a' AND entity='StockMovement'").get().n,6);
 assert.equal(db.prepare("SELECT count(*) n FROM audit_log WHERE entity='DepositStockLink'").get().n,1);
 assert.equal(db.prepare("SELECT count(*) n FROM records WHERE entity IN ('JournalEntry','CashMovement')").get().n,0);
});
test("ambiguous invoice, wrong party, role, reversed custody and rollback are rejected or preserved",async t=>{
 const {db,store,add,invoice,m,input}=setup(t);
 await assert.rejects(linkDepositStock(store,{...admin,role:"sales"},input,today),/Yetki/);
 await assert.rejects(linkDepositStock(store,admin,{...input,party_id:"q"},today),/cariye/);
 await assert.rejects(linkDepositStock(store,admin,{...input,stock_id:"foreign"},today),/stok çıkışı/);
 db.exec("BEGIN IMMEDIATE");await linkDepositStock(store,admin,input,today);db.exec("ROLLBACK");
 assert.equal((await store.entities.DepositStockLink.filter()).length,0);
 add("SalesInvoice","duplicate",{...invoice,party_id:"q",status:"cancelled"});
 assert.equal((await depositStockEvidence(store,admin,"p","c")).candidates.length,0);
 await assert.rejects(linkDepositStock(store,admin,input,today),/stok çıkışı/);
 await store.entities.SalesInvoice.delete("duplicate");
 add("DepositCustody","rev",{...m,kind:"reverse_issue",reversal_of:"c",request_id:"original-00000003"});
 await assert.rejects(linkDepositStock(store,admin,input,today),/düzeltilmiş/);
});
test("immutable link remains historical after custody reversal, unique constraints protect both sides",async t=>{
 const {db,store,add,m,input}=setup(t);const link=await linkDepositStock(store,admin,input,today);
 add("DepositCustody","rev",{...m,kind:"reverse_issue",reversal_of:"c",request_id:"original-00000003"});
 const report=await depositStockEvidence(store,admin,"p","c");assert.equal(report.reversed,true);assert.equal(report.link.id,link.id);
 await assert.rejects(store.entities.DepositStockLink.update(link.id,{qty:1}),/değiştirilemez/);
 await assert.rejects(store.entities.DepositStockLink.delete(link.id),/silinemez/);
 assert.throws(()=>add("DepositStockLink","duplicate",{...link,custody_id:"d",request_id:"request-00000002"}),/UNIQUE/);
 assert.throws(()=>add("DepositStockLink","duplicate",{...link,stock_id:"another",request_id:"request-00000002"}),/UNIQUE/);
});
