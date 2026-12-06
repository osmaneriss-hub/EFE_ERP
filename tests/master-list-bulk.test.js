import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {applyListClassification} from "../src/lib/master-list-bulk.server.js";
const user={id:"u",company_id:"a",role:"admin"};
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT,created_date TEXT,updated_date TEXT);");
 const rows=[{id:"p",code:"P",name:"Çay",updated_date:"v1",is_active:true},{id:"q",code:"Q",name:"Su",updated_date:"v2",is_active:true}];
 const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
 for(const row of rows)insert.run("a","Product",row.id,JSON.stringify(row),"v1",row.updated_date);
 insert.run("b","Product","foreign",JSON.stringify(rows[0]),"v1","v1");
 const batches=[];
 const store={entities:{CatalogDefinition:{get:async()=>({kind:"manufacturer",is_active:true})},Product:{get:async id=>({...rows.find(r=>r.id===id)})},CatalogBulkChange:{create:async data=>{batches.push(data);return {id:"batch"};}}}};
 const save=async(s,entity,patch,id)=>Object.assign(rows.find(r=>r.id===id),patch);
 return {db,store,rows,batches,save};
}
const request={criteria:{entity:"Product",search:"çay"},selection:[{id:"p",updated_date:"v1"}],field:"manufacturer_id",definition_id:"d",reason:"Yeni üretici"};
test("direct list classification verifies filter and version before batch",async t=>{
 const {db,store,batches,save}=setup(t);
 for(const selection of [[{id:"q",updated_date:"v2"}],[{id:"foreign",updated_date:"v1"}],[{id:"p",updated_date:"stale"}],[request.selection[0],request.selection[0]]])
  await assert.rejects(applyListClassification(db,store,user,{...request,selection},save));
 await assert.rejects(applyListClassification(db,store,{...user,role:"sales"},request,save),/yetkisi/);
 await assert.rejects(applyListClassification(db,store,user,{...request,field:"brand_id"},save),/uygun türde/);
 assert.equal(batches.length,0);
});
test("direct list batch changes only selected cards with audit reason",async t=>{
 const {db,store,rows,batches,save}=setup(t);
 const r=await applyListClassification(db,store,user,request,save);
 assert.deepEqual(r,{id:"batch",changed:1});
 assert.equal(rows[0].manufacturer_id,"d");
 assert.equal(rows[1].manufacturer_id,undefined);
 assert.deepEqual(batches[0].changes,[{id:"p",old:null}]);
 assert.equal(batches[0].source,"list");
 assert.equal(rows[0].master_change_batch_id,"batch");
 assert.equal(rows[0].master_change_reason,request.reason);
 await assert.rejects(applyListClassification(db,store,user,request,save),/zaten/);
 assert.equal(batches.length,1);
});
