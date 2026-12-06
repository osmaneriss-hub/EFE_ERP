import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {saveDynamicGroup,dynamicGroupPage,applyGroupClassification} from "../src/lib/catalog-groups.server.js";
const user={id:"u",company_id:"a",role:"admin"};
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT,created_date TEXT,updated_date TEXT);");
 const data={Product:[{id:"p",code:"P1",name:"İçecek",selling_price:25,is_active:true},{id:"q",code:"P2",name:"İçecek",selling_price:5,is_active:true}],CatalogDefinition:[{id:"d",kind:"manufacturer",is_active:true}],CatalogDynamicGroup:[],CatalogBulkChange:[]};
 const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
 for(const row of data.Product)insert.run("a","Product",row.id,JSON.stringify(row),"2026","2026");
 insert.run("b","Product","foreign",JSON.stringify(data.Product[0]),"2026","2026");
 const store={entities:new Proxy({}, {get:(_,key)=>({get:async id=>{const r=data[key].find(x=>x.id===id);if(!r)throw Error("Kayıt bulunamadı.");return {...r};},filter:async where=>data[key].filter(x=>Object.entries(where).every(([k,v])=>x[k]===v)),create:async row=>{const r={...row,id:key+data[key].length};data[key].push(r);return {...r};},update:async(id,patch)=>{const r=data[key].find(x=>x.id===id);Object.assign(r,patch);return {...r};}})})};
 return {db,store,data};
}
const base={entity:"Product",code:"G1",name:"İçecekler",is_active:true,filters:[{field:"name",operator:"contains",value:"içecek"},{field:"selling_price",operator:"gte",value:"20"}]};
test("dynamic group combines conditions, scopes company and validates rules",async t=>{
 const {db,store}=setup(t);const g=await saveDynamicGroup(store,base);
 const page=await dynamicGroupPage(db,store,user,{id:g.id});
 assert.equal(page.total,1);assert.equal(page.rows[0].id,"p");
 await assert.rejects(saveDynamicGroup(store,base),/zaten/);
 await assert.rejects(saveDynamicGroup(store,{...base,code:"G2",filters:[{field:"secret",operator:"eq",value:"x"}]}),/Geçersiz/);
 await assert.rejects(saveDynamicGroup(store,{...base,code:"G2",filters:[{field:"selling_price",operator:"gte",value:"NaN"}]}),/Sayısal/);
});
test("bulk rejects changed membership and wrong type before write, records selected changes",async t=>{
 const {db,store,data}=setup(t);const g=await saveDynamicGroup(store,base);
 const change={group_id:g.id,ids:["p"],field:"manufacturer_id",definition_id:"d",reason:"Üretici sınıflandırması"};
 const save=async(s,entity,patch,id)=>s.entities[entity].update(id,patch);
 await assert.rejects(applyGroupClassification(db,store,user,{...change,ids:["p","q"]},save),/üyeliği değişti/);
 await assert.rejects(applyGroupClassification(db,store,user,{...change,field:"brand_id"},save),/uygun türde/);
 assert.equal(data.CatalogBulkChange.length,0);
 const result=await applyGroupClassification(db,store,user,change,save);
 assert.equal(result.changed,1);assert.equal(data.Product[0].manufacturer_id,"d");assert.equal(data.Product[1].manufacturer_id,undefined);
 assert.equal(data.CatalogBulkChange[0].reason,change.reason);
});
