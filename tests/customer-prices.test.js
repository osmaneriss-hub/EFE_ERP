import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {customerPricePage,saveCustomerPrice,customerPriceUnits} from "../src/lib/customer-prices.server.js";
import {previewProductPrice} from "../src/lib/product-trade.server.js";
function setup(t){
 const db=new DatabaseSync(":memory:");t.after(()=>db.close());
 db.exec("CREATE TABLE records(company_id TEXT,entity TEXT,id TEXT,data TEXT);");
 const p={id:"p",code:"P1",name:"İçecek",unit:"adet",vat_rate:20,is_active:true};
 const party={id:"c",party_type:"customer",is_active:true};
 const data={Product:[p],Party:[party,{...party,id:"x"}],ProductUnit:[],ProductPrice:[]};
 const entities=new Proxy({}, {get:(_,key)=>({get:async id=>{const r=data[key].find(r=>r.id===id);if(!r)throw Error("Kayıt bulunamadı.");return {...r};},filter:async where=>data[key].filter(r=>Object.entries(where).every(([k,v])=>r[k]===v)),create:async row=>{const r={...row,id:"r"+data[key].length};data[key].push(r);return r;},update:async(id,patch)=>{const row=data[key].find(r=>r.id===id);Object.assign(row,patch);return {...row};}})});
 return {db,store:{entities},data,p,party,insert:(company,entity,id,row)=>db.prepare("INSERT INTO records VALUES(?,?,?,?)").run(company,entity,id,JSON.stringify(row))};
}
const price={name:"Liste",currency:"TRY",unit_id:"",valid_from:"2026-01-01",valid_to:"2027-01-01",min_qty:1,unit_price:20,discount_rate:5,is_active:true};
test("customer price edit uses real price engine, ownership and conflict",async t=>{
 const {store}=setup(t);
 const saved=await saveCustomerPrice(store,{party_id:"c",product_id:"p",data:price});
 const preview=await previewProductPrice(store,"p",{party_id:"c",qty:1,currency:"TRY",unit_id:"",date:"2026-12-06"});
 assert.equal(preview.price.id,saved.id);assert.equal(preview.price.unit_price,20);
 await assert.rejects(saveCustomerPrice(store,{party_id:"x",product_id:"p",id:saved.id,data:price}),/ait değil/);
 await assert.rejects(saveCustomerPrice(store,{party_id:"c",product_id:"p",data:price}),/çakışan/);
 assert.deepEqual(await customerPriceUnits(store,"p"),{name:"İçecek",code:"P1",base_unit:"adet",units:[]});
});
test("SQL customer price search and scope",async t=>{
 const {db,store,insert,p}=setup(t);
 insert("a","Product","p",p);
 insert("b","Product","p",{...p,name:"FOREIGN"});
 for(let i=0;i<51;i++)insert("a","ProductPrice","r"+i,{...price,party_id:"c",product_id:"p"});
 insert("a","ProductPrice","x",{...price,party_id:"x",product_id:"p"});
 insert("b","ProductPrice","b",{...price,party_id:"c",product_id:"p"});
 const result=await customerPricePage(db,store,"a",{party_id:"c",search:"içecek",offset:50});
 assert.equal(result.total,51);assert.equal(result.rows.length,1);assert.equal(result.rows[0].product_name,"İçecek");
 assert.equal((await customerPricePage(db,store,"a",{party_id:"c",search:"FOREIGN"})).total,0);
});
