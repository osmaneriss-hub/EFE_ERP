import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {sharedRecordGridFields,booleanGridText} from "../src/lib/shared-record-grid.js";
import {readSalesGrid,salesExportBatches} from "../src/lib/purchase-grid.server.js";
import {salesGridScope} from "../src/lib/sales-grid.js";
import {normalizeGridView,parseGridViews} from "../src/lib/grid-tools.js";
import {customerDbsChoices} from "../src/lib/customer-bank.js";
const user={role:"admin",company_id:"a",id:"u"};
const criteria={entity:"Warehouse",search:"",filterKey:"",filterValue:"",sortKey:"",descending:false,limit:50,offset:0};
function dbFixture(){
 const db=new DatabaseSync(":memory:");
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,created_date TEXT,updated_date TEXT,data TEXT)");
 const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
 for(let i=0;i<2200;i++)insert.run("a","Warehouse","w"+i,"2026-01-01","2026-01-01",JSON.stringify({code:"W"+i,name:i===2199?"IŞIK":"Depo",kind:"main",is_active:i%2===0,private_field:"not exported"}));
 insert.run("b","Warehouse","foreign","2026-01-01","2026-01-01",JSON.stringify({code:"X",name:"IŞIK",is_active:true}));
 return db;
}
test("nine shared profiles are explicit and existing role scope remains enforced",()=>{
 assert.equal(Object.keys(sharedRecordGridFields).length,10);
 for(const entity of Object.keys(sharedRecordGridFields))assert.deepEqual(salesGridScope(user,entity).fields,sharedRecordGridFields[entity]);
 assert.throws(()=>salesGridScope({...user,role:"sales"},"JournalEntry"),/yetkiniz/);
 assert.throws(()=>salesGridScope({...user,role:"warehouse"},"Account"),/yetkiniz/);
 assert.equal(booleanGridText(1),"evet");assert.equal(booleanGridText(0),"hayır");
});
test("SQLite search, total, clamped page and role-safe full export",()=>{
 const db=dbFixture();try{
 const p=readSalesGrid(db,user,{...criteria,search:"ışık"});assert.equal(p.total,1);assert.equal(p.rows[0].id,"w2199");
 assert.equal(readSalesGrid(db,user,{...criteria,filterKey:"is_active",filterValue:"Evet"}).total,1100);
 const last=readSalesGrid(db,user,{...criteria,offset:100000});assert.equal(last.offset,2150);assert.equal(last.rows.length,50);
 assert.throws(()=>readSalesGrid(db,user,{...criteria,sortKey:"private_field"}),/sütun/);
 const next=salesExportBatches(db,user,criteria);const first=next(2048),second=next(2048);
 assert.equal(first.length+second.length,2200);assert.equal(next(2048).length,0);assert.equal(first[0].private_field,undefined);
 }finally{db.close();}
});
test("common saved views preserve column order without adding unsupported advanced filters",()=>{
 const cols=[{key:"name"},{key:"code"}];
 const view=normalizeGridView({columnLayout:{order:["code","private","name"],pins:["private","code"]},filters:[{field:"private",operator:"eq",value:"x"}]},cols,undefined,{layout:true});
 assert.deepEqual(view.columnLayout.order,["code","name"]);assert.deepEqual(view.columnLayout.pins,["code"]);assert.equal(view.filters,undefined);
 assert.deepEqual(parseGridViews(JSON.stringify([{name:"test",view}]),cols,undefined,{layout:true})[0].view,view);
 assert.equal(normalizeGridView({},cols,undefined,{layout:true}).columnLayout,null);
});
test("DBS guide excludes other customers, transfer assignments and stale bank bindings",async()=>{
 const rows=[{party_id:"p",method:"dbs",is_active:true,bank_id:"b",account_id:"a"},{party_id:"other",method:"dbs",is_active:true,bank_id:"b",account_id:"x"},{party_id:"p",method:"transfer",is_active:true,bank_id:"b",account_id:"t"},{party_id:"p",method:"dbs",is_active:true,bank_id:"old",account_id:"s"}];
 const store={entities:{Party:{get:async()=>({id:"p",is_active:true,party_type:"customer"})},CustomerBankAssignment:{filter:async()=>rows}}};
 const choices={banks:[{id:"b"},{id:"old"}],accounts:[{id:"a",bank_id:"b"},{id:"x",bank_id:"b"},{id:"t",bank_id:"b"},{id:"s",bank_id:"b"}]};
 assert.deepEqual(await customerDbsChoices(store,user,"p",choices),{banks:[{id:"b"}],accounts:[{id:"a",bank_id:"b"}]});
 assert.deepEqual(await customerDbsChoices(store,user,"",choices),{banks:[],accounts:[]});
});


test("compound filters use the same company scope and complete export as the list",async()=>{
 const db=dbFixture();try{
  const filters=[{field:"name",operator:"contains",value:"depo"},{field:"is_active",operator:"eq",value:"Evet"}];
  const query={...criteria,filters};
  assert.equal(readSalesGrid(db,user,query).total,1100);
  const next=salesExportBatches(db,user,query);
  assert.equal(next(2048).length,1100);assert.equal(next(2048).length,0);
  assert.throws(()=>readSalesGrid(db,user,{...criteria,filters:[{field:"private_field",operator:"eq",value:"x"}]}),/koşulu/);
  assert.throws(()=>readSalesGrid(db,user,{...criteria,filters:[{field:"is_active",operator:"gte",value:"0"}]}),/Sayısal/);
 }finally{db.close();}
});
test("numeric range, text, status, ownership and restricted fields apply to commercial documents",async()=>{
 const db=dbFixture();try{
  const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
  for(const [company,id,owner,gross,status] of [["a","one","u",150,"draft"],["a","two","u",250,"draft"],["a","other","someone",180,"draft"],["b","foreign","u",160,"draft"],["a","posted","u",160,"posted"]])insert.run(company,"SalesOrder",id,"2026-01-01","2026-01-01",JSON.stringify({doc_no:id,party_name:"IŞIK",created_by_user_id:owner,total_gross:gross,status,foreign_gross:999}));
  const c={...criteria,entity:"SalesOrder",filters:[{field:"party_name",operator:"contains",value:"ışık"},{field:"total_gross",operator:"gte",value:"100"},{field:"total_gross",operator:"lte",value:"200"},{field:"status",operator:"eq",value:"Taslak"}]};
  const actor={...user,role:"sales"};
  const p=readSalesGrid(db,actor,c);assert.equal(p.total,1);assert.equal(p.rows[0].id,"one");assert.equal(p.rows[0].foreign_gross,undefined);
  assert.equal(salesExportBatches(db,actor,c)(2048).length,1);
  assert.throws(()=>readSalesGrid(db,actor,{...c,filters:[{field:"foreign_gross",operator:"eq",value:"999"}]}),/koşulu/);
  assert.throws(()=>salesExportBatches(db,actor,{...c,filters:[{field:"foreign_gross",operator:"eq",value:"999"}]}),/koşulu/);
 }finally{db.close();}
});
test("document saved filter keeps conditions without forcing a default fixed layout",()=>{
 const columns=[{key:"doc_no"}],fields={doc_no:"text"};
 const v=normalizeGridView({filters:[{field:"doc_no",operator:"contains",value:"A"}]},columns,fields,{layout:true,defaultLayout:false});
 assert.equal(v.columnLayout,null);assert.equal(v.filters.length,1);
});
