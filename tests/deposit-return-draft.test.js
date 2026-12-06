import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {saveDepositReturnDraft,cancelDepositReturnDraft,listDepositReturnDrafts,draftDueDate} from "../src/lib/deposit-return-draft.server.js";
const user={role:"admin",company_id:"a",id:"u"};
const input={party_id:"p",warehouse_id:"w",representative_id:"r",return_date:"2026-12-06",payment_term_days:30,movement_type:"Depozito iade",payment_type:"open_account",lines:[{product_id:"b",qty:2,record_type:"DI"}]};
function fixture(){
 const data={Party:[{id:"p",party_type:"customer",is_active:true,legal_name:"Müşteri"}],Warehouse:[{id:"w",name:"Depo"}],CatalogDefinition:[{id:"r",kind:"representative",is_active:true,name:"Temsilci"}],Product:[{id:"b",product_type:"Depozito",is_active:true,code:"B",name:"Şişe",unit:"adet"},{id:"n",product_type:"Normal",is_active:true}],DepositReturnDraft:[]};
 const entities=Object.fromEntries(Object.entries(data).map(([key,rows])=>{const get=async id=>{const r=rows.find(r=>r.id===id);if(!r)throw Error("Kayıt bulunamadı");return r;};return [key,{get,filter:async()=>rows,create:async d=>{const r={...d,id:String(rows.length+1)};rows.push(r);return r;},update:async(id,d)=>{const r=await get(id);Object.assign(r,d);return r;}}];}));return {store:{entities},data};
}
test("independent draft saves canonical references and due date, edits and cancellation use revision",async()=>{
 const {store,data}=fixture();const a=await saveDepositReturnDraft(store,user,input);
 assert.equal(a.doc_no,"DIT-0000001");assert.equal(a.due_date,"2027-01-05");assert.equal(a.lines[0].product_name,"Şişe");assert.equal(a.status,"draft");assert.equal(Object.hasOwn(a,"invoice_id"),false);
 const next=await saveDepositReturnDraft(store,user,{...input,id:a.id,revision:1,description:"Düzenlendi"});assert.equal(next.revision,2);
 await assert.rejects(saveDepositReturnDraft(store,user,{...input,id:a.id,revision:1}),/değişmiş/);
 await cancelDepositReturnDraft(store,user,{id:a.id,revision:2,reason:"Yanlış giriş"});assert.equal(a.status,"cancelled");
 await assert.rejects(saveDepositReturnDraft(store,user,{...input,id:a.id,revision:3}),/iptal/);
 assert.equal((await saveDepositReturnDraft(store,user,input)).doc_no,"DIT-0000002");assert.equal(data.DepositReturnDraft.length,2);
});
test("rejects invalid references, normal products, quantity, type and permissions",async()=>{
 const {store}=fixture();for(const patch of [{party_id:"foreign"},{representative_id:"foreign"},{return_date:"2026-02-30"},{payment_term_days:-1},{lines:[{product_id:"n",qty:1,record_type:"DI"}]},{lines:[{product_id:"b",qty:1.0001,record_type:"DI"}]},{lines:[{product_id:"b",qty:1,record_type:"U"}]}])await assert.rejects(saveDepositReturnDraft(store,user,{...input,...patch}));
 await assert.rejects(saveDepositReturnDraft(store,{...user,role:"sales"},input),/Yetki/);
 assert.equal(draftDueDate("2024-02-28",1),"2024-02-29");
});
test("draft list can reach every filtered record",async()=>{
 const {store}=fixture();for(let i=0;i<121;i++)await saveDepositReturnDraft(store,user,input);
 const pages=await Promise.all([0,50,100].map(offset=>listDepositReturnDrafts(store,user,{search:"müşteri",offset})));
 assert.deepEqual(pages.map(p=>p.rows.length),[50,50,21]);assert.equal(new Set(pages.flatMap(p=>p.rows.map(r=>r.id))).size,121);
});
test("SQLite draft numbers are unique per company and drafts cannot be deleted",()=>{
 const db=new DatabaseSync(":memory:");try{db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT)");db.exec(readFileSync(new URL("../migrations/053_deposit_return_draft.sql",import.meta.url),"utf8"));
 const add=(company,id)=>db.prepare("INSERT INTO records VALUES(?,?,?,?)").run(company,"DepositReturnDraft",id,JSON.stringify({doc_no:"DIT-0000001"}));add("a","1");assert.throws(()=>add("a","2"),/UNIQUE/);add("b","2");assert.throws(()=>db.exec("DELETE FROM records"),/silinemez/);
 }finally{db.close();}
});
