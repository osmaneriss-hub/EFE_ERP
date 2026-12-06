import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {cardAuditPage} from "../src/lib/card-audit.server.js";
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE users(id TEXT,company_id TEXT,full_name TEXT);CREATE TABLE audit_log(id INTEGER PRIMARY KEY,company_id TEXT,actor_id TEXT,entity TEXT,record_id TEXT,action TEXT,before_json TEXT,after_json TEXT,created_date TEXT);CREATE INDEX audit_log_company_id_desc ON audit_log(company_id,id DESC);");
 db.prepare("INSERT INTO users VALUES(?,?,?)").run("u","A","Yönetici");
 db.prepare("INSERT INTO users VALUES(?,?,?)").run("foreign","B","Gizli kullanıcı");
 const add=(company,entity,record_id,before,after,action="update",actor="u")=>db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,before_json,after_json,created_date) VALUES(?,?,?,?,?,?,?,?)").run(company,actor,entity,record_id,action,before==null?null:JSON.stringify(before),after==null?null:JSON.stringify(after),"2026-12-06T10:00:00Z");
 return {db,add};
}
test("product and linked rows scoped, old values and deleted links",t=>{
 const {db,add}=setup(t);
 add("A","Product","p",{name:"Eski"},{name:"Yeni",secret:"HIDDEN"});
 add("A","ProductUnit","u1",{product_id:"p",factor:2},null,"delete");
 add("A","ProductAlternative","a1",null,{product_id:"q",alternative_id:"p",is_active:true},"create");
 add("B","Product","p",null,{name:"OTHER"},"create");
 add("A","ProductUnit","u2",null,{product_id:"q"},"create");
 const r=cardAuditPage(db,"A",{entity:"Product",record_id:"p"});
 assert.equal(r.rows.length,3);
 assert.equal(r.rows[0].entity,"ProductAlternative");assert.equal(r.rows[1].action,"delete");
 assert.deepEqual(r.rows[2].changes,[{field:"name",before:"Eski",after:"Yeni"}]);
 assert.equal(r.rows[2].actor_name,"Yönetici");assert(!JSON.stringify(r).includes("HIDDEN"));assert(!JSON.stringify(r).includes("OTHER"));
});
test("party private fields masked and actor name stays scoped",t=>{
 const {db,add}=setup(t);
 add("A","PartyContact","c",{party_id:"p",phone:"111",full_name:"Person A"},{party_id:"p",phone:"222",full_name:"Person B",title:"Müdür"},"update","foreign");
 const r=cardAuditPage(db,"A",{entity:"Party",record_id:"p"}).rows[0];
 assert.equal(r.actor_name,null);
 assert(r.changes.some(c=>c.field==="phone"&&c.masked));
 assert(r.changes.some(c=>c.field==="full_name"&&c.masked));
 assert(!JSON.stringify(r).includes("111"));assert(!JSON.stringify(r).includes("Person A"));assert(!JSON.stringify(r).includes("Gizli kullanıcı"));
 assert.deepEqual(r.changes.find(c=>c.field==="title"),{field:"title",before:null,after:"Müdür"});
});
test("cursor pages have no overlap and action filters apply",t=>{
 const {db,add}=setup(t);
 for(let i=0;i<111;i++)add("A","Product","p",{name:String(i)},{name:String(i+1)},i===110?"create":"update");
 const page=before=>cardAuditPage(db,"A",{entity:"Product",record_id:"p",before});
 const a=page(),b=page(a.next),c=page(b.next);
 assert.equal(a.rows.length,50);assert.equal(b.rows.length,50);assert.equal(c.rows.length,11);assert.equal(c.next,null);
 assert.equal(new Set([...a.rows,...b.rows,...c.rows].map(r=>r.id)).size,111);
 assert.equal(cardAuditPage(db,"A",{entity:"Product",record_id:"p",action:"create"}).rows.length,1);
 assert.throws(()=>cardAuditPage(db,"A",{entity:"Party",record_id:"p",before:"9223372036854775808"}),/Sayfa/);
 assert.throws(()=>cardAuditPage(db,"A",{entity:"User",record_id:"p"}),/Kart/);
});
