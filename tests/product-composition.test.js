import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {saveProductComposition,productComposition} from "../src/lib/product-composition.server.js";
function fixture(){
 const products=["a","b","c"].map(id=>({id,code:id,name:id,unit:"adet",is_active:true}));
 const rows=[];
 const get=(list,id)=>{const r=list.find(x=>x.id===id);if(!r)throw Error("Kayıt yok");return r;};
 const filter=(list,where={})=>list.filter(r=>Object.entries(where).every(([k,v])=>r[k]===v));
 const store={entities:{Product:{get:async id=>get(products,id),filter:async()=>products},ProductComposition:{get:async id=>get(rows,id),filter:async where=>filter(rows,where),create:async data=>{const r={id:"r"+rows.length,...data};rows.push(r);return r;},update:async(id,data)=>Object.assign(get(rows,id),data)}}};
 return {products,rows,store};
}
const request={product_id:"a",component_id:"b",kind:"deposit",qty:2,is_active:true,reason:"İlk tanım"};
test("composition saves and exposes forward and reverse identity",async()=>{
 const {store}=fixture();const r=await saveProductComposition(store,request);
 assert.equal((await productComposition(store,"a"))[0].direction,"out");
 assert.equal((await productComposition(store,"b"))[0].direction,"in");
 assert.equal((await saveProductComposition(store,{...request,id:r.id,qty:3,reason:"Adet değişti"})).qty,3);
 await assert.rejects(saveProductComposition(store,request),/zaten/);
 await assert.rejects(saveProductComposition(store,{...request,id:r.id,component_id:"c"}),/kimliği/);
});
test("cycles, invalid quantities and missing products are rejected",async()=>{
 const {store,products}=fixture();await saveProductComposition(store,request);
 await saveProductComposition(store,{...request,product_id:"b",component_id:"c",kind:"bundle"});
 await assert.rejects(saveProductComposition(store,{...request,product_id:"c",component_id:"a"}),/döngü/);
 await assert.rejects(saveProductComposition(store,{...request,component_id:"a"}),/Geçersiz/);
 await assert.rejects(saveProductComposition(store,{...request,component_id:"c",qty:1.5}),/tam sayı/);
 await assert.rejects(saveProductComposition(store,{...request,component_id:"foreign"}),/Kayıt yok/);
 products[2].is_active=false;
 await assert.rejects(saveProductComposition(store,{...request,component_id:"c"}),/Etkin/);
});
test("migration enforces unique company and relation pair",()=>{
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,data TEXT)");
  db.exec(readFileSync(new URL("../migrations/048_product_composition.sql",import.meta.url),"utf8"));
  const insert=db.prepare("INSERT INTO records VALUES(?,?,?)");
  insert.run("a","ProductComposition",JSON.stringify(request));
  assert.throws(()=>insert.run("a","ProductComposition",JSON.stringify(request)),/UNIQUE/);
  insert.run("b","ProductComposition",JSON.stringify(request));
  insert.run("a","ProductComposition",JSON.stringify({...request,kind:"bundle"}));
  assert.equal(db.prepare("SELECT count(*) n FROM records").get().n,3);
 }finally{db.close();}
});
