import test from "node:test";
import assert from "node:assert/strict";
import {saveProductSupplier,supplierSnapshot,listProductSuppliers} from "../src/lib/product-supplier.server.js";
function setup(){
 const product={id:"p",unit:"adet",is_active:true},party={id:"s",party_type:"supplier",legal_name:"Tedarikçi",is_active:true};
 const data={Product:[product,{...product,id:"q"}],Party:[party,{...party,id:"c",party_type:"customer"}],ProductSupplier:[]};
 const store={entities:new Proxy({}, {get:(_,key)=>({get:async id=>{const r=data[key].find(x=>x.id===id);if(!r)throw Error("Kayıt bulunamadı.");return {...r};},filter:async where=>data[key].filter(x=>Object.entries(where).every(([k,v])=>x[k]===v)),create:async row=>{const r={id:"r"+data[key].length,...row};data[key].push(r);return {...r};},update:async(id,patch)=>{const row=data[key].find(x=>x.id===id);Object.assign(row,patch);return {...row};}})})};
 return {store,product,party,base:{product_id:"p",party_id:"s",supplier_code:"ABC",lead_days:5,is_active:true}};
}
test("supplier code unique and customer excluded",async()=>{
 const {store,base}=setup();await saveProductSupplier(store,base);
 await assert.rejects(saveProductSupplier(store,base),/zaten/);
 await assert.rejects(saveProductSupplier(store,{...base,product_id:"q"}),/başka üründe/);
 await assert.rejects(saveProductSupplier(store,{...base,party_id:"c"}),/tedarikçi/);
 await assert.rejects(saveProductSupplier(store,{...base,party_id:"foreign"}),/bulunamadı/);
});
test("historical snapshot remains independent of master edit",async()=>{
 const {store,base,product,party}=setup();const row=await saveProductSupplier(store,base);
 const before=await supplierSnapshot(store,product,party);
 await saveProductSupplier(store,{...base,id:row.id,supplier_code:"NEW",lead_days:9});
 assert.equal(before.supplier_code,"ABC");assert.equal(before.lead_days,5);
 assert.equal((await supplierSnapshot(store,product,party)).supplier_code,"NEW");
});
test("inactive, unit mismatch and invalid lead time",async()=>{
 const {store,base,product,party}=setup();const row=await saveProductSupplier(store,base);
 assert.equal(await supplierSnapshot(store,{...product,unit:"kg"},party),null);
 await assert.rejects(saveProductSupplier(store,{...base,id:row.id,lead_days:366}),/Termin/);
 await saveProductSupplier(store,{...base,id:row.id,is_active:false});
 assert.equal(await supplierSnapshot(store,product,party),null);
 assert.equal((await listProductSuppliers(store,product.id))[0].usable,false);
});
