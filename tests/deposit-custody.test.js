import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {companyStore} from "../src/lib/database.server.js";
import {recordDepositCustody,depositCustodyReport,reverseDepositCustody} from "../src/lib/deposit-custody.server.js";
const admin={company_id:"a",id:"admin",role:"admin"},today="2026-12-06";
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,created_date TEXT,updated_date TEXT,data TEXT,PRIMARY KEY(company_id,entity,id)); CREATE TABLE audit_log(company_id TEXT,actor_id TEXT,entity TEXT,record_id TEXT,action TEXT,before_json TEXT,after_json TEXT,created_date TEXT); CREATE TABLE closed_periods(company_id TEXT,from_date TEXT,to_date TEXT);");
 db.exec(readFileSync(new URL("../migrations/049_deposit_custody.sql",import.meta.url),"utf8"));
 db.exec(readFileSync(new URL("../migrations/050_deposit_custody_reversal.sql",import.meta.url),"utf8"));
 const add=(company,entity,id,data)=>db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)").run(company,entity,id,today,today,JSON.stringify(data));
 const snapshot={version:1,base_unit:"adet",entries:[{kind:"deposit",component_id:"b",qty_per_base:2,code:"B",name:"Şişe",unit:"adet",active:true}]};
 for(const company of ["a","b"]){add(company,"Party","p",{is_active:true,party_type:"customer"});add(company,"Product","b",{is_active:true,unit:"adet"});add(company,"SalesInvoice","i",{doc_no:"I",party_id:"p",status:"posted",lines:[{qty:5,composition_snapshot:snapshot},{qty:1}]});}
 add("a","Party","q",{is_active:true,party_type:"customer"});
 add("a","SalesInvoice","wrong",{party_id:"q",status:"posted",lines:[{qty:5,composition_snapshot:snapshot}]});
 add("b","SalesInvoice","foreign",{party_id:"p",status:"posted",lines:[{qty:5,composition_snapshot:snapshot}]});
 const store=companyStore(db,admin,{writable:true});
 const base={party_id:"p",invoice_id:"i",line_index:0,component_id:"b",kind:"issue",qty:4,reason:"Fiili teslim",request_id:"request-00000001"};
 const save=patch=>recordDepositCustody(store,admin,{...base,...patch},today);
 return {db,store,base,save,add,snapshot};
}
test("real company store persists physical issue and partial return with audit and no financial or stock posting",async t=>{
 const {db,store,save}=setup(t);
 db.exec("BEGIN IMMEDIATE");
 const a=await save({});assert.equal((await save({})).id,a.id);
 await save({kind:"return",qty:1,request_id:"request-00000002"});
 db.exec("COMMIT");
 const r=await depositCustodyReport(store,admin,"p");
 assert.equal(r.legacy,1);
 assert.deepEqual(r.sources.map(x=>[x.maximum,x.issued,x.returned,x.outstanding,x.available]),[[10,4,1,3,6]]);
 assert.equal(r.balances[0].outstanding,3);
 assert.equal(db.prepare("SELECT count(*) n FROM audit_log WHERE entity='DepositCustody'").get().n,2);
 assert.equal(db.prepare("SELECT count(*) n FROM records WHERE entity IN ('StockMovement','CashMovement','JournalEntry')").get().n,0);
 assert.equal((await depositCustodyReport(companyStore(db,{...admin,company_id:"b"}),{...admin,company_id:"b"},"p")).movements.length,0);
});
test("overissue, excess return, wrong scope, replay mismatch and read-only or role violations are rejected",async t=>{
 const {db,store,base,save}=setup(t);
 await save({});
 for(const [patch,re] of [[{qty:7,request_id:"request-00000002"},/sınırı/],[{kind:"return",qty:5,request_id:"request-00000003"},/aşıyor/],[{invoice_id:"wrong",request_id:"request-00000004"},/cariye/],[{invoice_id:"foreign",request_id:"request-00000005"},/bulunamadı/],[{qty:3},/anahtarı/],[{qty:1.5},/tam sayı/]])await assert.rejects(save(patch),re);
 await assert.rejects(recordDepositCustody(store,{...admin,role:"sales"},base,today),/Yetki/);
 await assert.rejects(recordDepositCustody(companyStore(db,admin),admin,{...base,request_id:"request-00000006"},today),/salt okunur/);
 assert.equal((await store.entities.DepositCustody.filter()).length,1);
});
test("cancelled source keeps balance, permits return but no further issue; explicit rollback removes movement and audit",async t=>{
 const {db,store,save}=setup(t);
 await save({});
 await store.entities.SalesInvoice.update("i",{status:"cancelled"});
 const r=await depositCustodyReport(store,admin,"p");assert.equal(r.sources[0].available,0);assert.equal(r.balances[0].outstanding,4);assert.equal(r.issues.length,1);
 await assert.rejects(save({request_id:"request-00000002"}),/sınırı/);
 db.exec("BEGIN IMMEDIATE");await save({kind:"return",qty:4,request_id:"request-00000003"});db.exec("ROLLBACK");
 assert.equal((await depositCustodyReport(store,admin,"p")).balances[0].outstanding,4);
 assert.equal(db.prepare("SELECT count(*) n FROM audit_log WHERE entity='DepositCustody'").get().n,1);
});
test("unique migration prevents duplicate request within company",async t=>{
 const {db,save}=setup(t);await save({});
 const data=db.prepare("SELECT data FROM records WHERE entity='DepositCustody'").get().data;
 const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
 assert.throws(()=>insert.run("a","DepositCustody","dup",today,today,data),/UNIQUE/);
 insert.run("b","DepositCustody","dup",today,today,data);
});

test("correction reverses a return then issue, retains originals and prevents repeated correction",async t=>{
 const {db,store,save}=setup(t);
 const a=await save({});
 const b=await save({kind:"return",qty:1,request_id:"request-00000002"});
 const correct=(id,req,patch={})=>reverseDepositCustody(store,admin,{party_id:"p",movement_id:id,request_id:req,reason:"Yanlış teyit",...patch},today);
 await assert.rejects(correct(a.id,"request-00000003"),/mutabakat/);
 const rev=await correct(b.id,"request-00000004");
 assert.equal(rev.kind,"reverse_return");assert.equal((await correct(b.id,"request-00000004")).id,rev.id);
 await assert.rejects(correct(b.id,"request-00000005"),/daha önce/);
 await assert.rejects(correct(rev.id,"request-00000006"),/asıl hareket/);
 await assert.rejects(correct(a.id,"request-00000004"),/anahtarı/);
 await correct(a.id,"request-00000007");
 const r=await depositCustodyReport(store,admin,"p");
 assert.deepEqual(r.sources.map(x=>[x.issued,x.returned,x.outstanding,x.available]),[[0,0,0,10]]);
 assert.equal(r.movements.length,4);
 assert.equal(r.movements.find(x=>x.id===b.id).reversed_by,rev.id);
 assert.equal((await store.entities.DepositCustody.get(a.id)).qty,4);
 assert.equal(db.prepare("SELECT count(*) n FROM audit_log WHERE entity='DepositCustody'").get().n,4);
});
test("correction uses original identity even after invoice cancellation, rollback and tenant checks",async t=>{
 const {db,store,save}=setup(t);const a=await save({});
 await store.entities.SalesInvoice.update("i",{status:"cancelled"});
 const input={party_id:"p",movement_id:a.id,reason:"Yanlış teyit",request_id:"request-00000002"};
 await assert.rejects(reverseDepositCustody(store,admin,{...input,party_id:"q"},today),/asıl hareket/);
 await assert.rejects(reverseDepositCustody(companyStore(db,{...admin,company_id:"b"},{writable:true}),{...admin,company_id:"b"},input,today),/bulunamadı/);
 await assert.rejects(reverseDepositCustody(store,{...admin,role:"sales"},input,today),/Yetki/);
 db.exec("BEGIN IMMEDIATE");await reverseDepositCustody(store,admin,input,today);db.exec("ROLLBACK");
 assert.equal((await depositCustodyReport(store,admin,"p")).balances[0].outstanding,4);
 await reverseDepositCustody(store,admin,input,today);
 assert.equal((await depositCustodyReport(store,admin,"p")).balances[0].outstanding,0);
});
test("migration makes original records immutable and reversal identity unique within company",async t=>{
 const {db,store,save}=setup(t);const a=await save({});
 await assert.rejects(store.entities.DepositCustody.update(a.id,{qty:2}),/değiştirilemez/);
 await assert.rejects(store.entities.DepositCustody.delete(a.id),/silinemez/);
 const rev=await reverseDepositCustody(store,admin,{party_id:"p",movement_id:a.id,reason:"Yanlış teyit",request_id:"request-00000002"},today);
 const data={...rev,request_id:"request-00000003"};
 const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
 assert.throws(()=>insert.run("a","DepositCustody","dup",today,today,JSON.stringify(data)),/UNIQUE/);
 assert.equal((await store.entities.DepositCustody.filter()).length,2);
});
