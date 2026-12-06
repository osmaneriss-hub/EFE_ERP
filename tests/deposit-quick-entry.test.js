import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {resolveDepositEntries} from "../src/lib/deposit-quick-entry.server.js";
const user={role:"admin",company_id:"a"};
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT,PRIMARY KEY(company_id,entity,id))");
 const add=(entity,id,data,company="a")=>db.prepare("INSERT INTO records VALUES(?,?,?,?)").run(company,entity,id,JSON.stringify(data));
 const p={code:"001",barcode:"000123",name:"Şişe",unit:"adet",product_type:"Depozito",is_active:true};
 add("Product","p",p);add("Product","q",{...p,code:"002",barcode:"222",product_type:"Normal"});add("Product","foreign",p,"b");
 add("ProductUnit","u",{product_id:"p",unit:"koli",factor:6,is_active:true});add("ProductBarcode","b",{product_id:"p",barcode:"000456",unit_id:"u",is_active:true});
 const resolve=(mode,text,line_count=0)=>resolveDepositEntries(db,user,{mode,text,line_count});
 return {db,add,resolve,p};
}
test("exact product code preserves leading zeros and supports explicit decimal quantity",t=>{
 const {resolve}=setup(t);const r=resolve("code","001\t2,5\n001");assert.deepEqual(r.errors,[]);assert.deepEqual(r.rows.map(x=>[x.product_id,x.qty,x.base_qty,x.unit_price,x.record_type]),[["p",2.5,2.5,null,""],["p",1,1,null,""]]);assert.equal(resolve("code","1").errors.length,1);
});
test("alternate barcode preserves selected unit and base quantity",t=>{
 const {resolve}=setup(t);const r=resolve("barcode","000123\n000456\t2");assert.deepEqual(r.errors,[]);assert.deepEqual(r.rows.map(x=>[x.unit_id,x.unit,x.unit_factor,x.base_qty]),[["","adet",1,1],["u","koli",6,12]]);
});
test("ambiguous codes, nondeposit products and invalid rows reject whole batch",t=>{
 const {resolve,add,p}=setup(t);const bad=resolve("code","001\n002\nmissing\n001\t1.0001");assert.deepEqual(bad.rows,[]);assert.deepEqual(bad.errors.map(e=>e.line),[2,3,4]);add("Product","dup",{...p,product_type:"Normal"});assert.match(resolve("barcode","000123").errors[0].reason,/birden fazla/);add("ProductBarcode","collision",{product_id:"p",barcode:"000456",unit_id:"",is_active:true});assert.match(resolve("barcode","000456").errors[0].reason,/birden fazla/);
});
test("inactive and foreign alternative units, serial fractions, role and row limits fail closed",t=>{
 const {db,resolve,add,p}=setup(t);add("ProductBarcode","bad",{product_id:"p",barcode:"BAD",unit_id:"foreign-u",is_active:true});add("ProductUnit","foreign-u",{product_id:"p",unit:"koli",factor:4,is_active:true},"b");assert.equal(resolve("barcode","BAD").errors.length,1);add("Product","serial",{...p,code:"SER",barcode:"SER",serial_required:true});assert.equal(resolve("code","SER\t0.5").errors.length,1);assert.throws(()=>resolve("code","001",200),/200/);assert.throws(()=>resolveDepositEntries(db,{...user,role:"sales"},{mode:"code",text:"001"}),/Yetki/);
});
