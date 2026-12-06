import test from "node:test";
import assert from "node:assert/strict";
import {saveProductTrade,previewProductPrice} from "../src/lib/product-trade.server.js";
import {packageVolumeLitres} from "../src/lib/product-physical.js";
function setup(){
 const data={Product:[{id:"p",unit:"adet",is_active:true,vat_rate:20}],ProductUnit:[],ProductBarcode:[],ProductPrice:[]};
 const store={entities:new Proxy({}, {get:(_,key)=>({get:async id=>{const r=data[key].find(x=>x.id===id);if(!r)throw Error("Kayıt bulunamadı.");return {...r};},filter:async(where={})=>data[key].filter(x=>Object.entries(where).every(([k,v])=>x[k]===v)),create:async row=>{const r={id:"r"+data[key].length,...row};data[key].push(r);return {...r};},update:async(id,patch)=>{const row=data[key].find(x=>x.id===id);Object.assign(row,patch);return {...row};}})})};
 const save=(row,id)=>saveProductTrade(store,"unit","p",row,id);
 return {store,data,save};
}
test("five alternative units and independent physical measurements",async()=>{
 const {store,save}=setup();
 const entries=[["paket",6],["koli",24],["palet",480],["tepsi",12],["set",2]];
 const rows=[];
 for(const [unit,factor] of entries)rows.push(await save({unit,factor,is_active:true,width_mm:100,length_mm:200,height_mm:300,gross_weight_g:900,net_weight_g:800}));
 assert.equal(rows.length,5);
 assert.equal(packageVolumeLitres(rows[0]),6);
 const preview=await previewProductPrice(store,"p",{unit_id:rows[1].id,party_id:"",qty:2,currency:"TRY",date:"2026-12-06"});
 assert.equal(preview.base_qty,48);
 assert.equal(preview.price,null);
});
test("linked unit physical edit preserves barcode and factor guard",async()=>{
 const {data,save}=setup(),base={unit:"koli",factor:24,is_active:true};
 const row=await save({...base,gross_weight_g:900,net_weight_g:800,width_mm:100});
 data.ProductBarcode.push({id:"b",unit_id:row.id,is_active:true});
 const changed=await save({...base,width_mm:"",gross_weight_g:950},row.id);
 assert.equal(changed.width_mm,null);
 assert.equal(changed.net_weight_g,800);
 assert.equal(changed.factor,24);
 assert.equal(data.ProductBarcode[0].unit_id,row.id);
 await assert.rejects(save({...base,factor:25},row.id),/kullanılan birim/);
 await assert.rejects(save({...base,gross_weight_g:700},row.id),/brüt/);
 assert.equal(data.ProductUnit[0].gross_weight_g,950);
});
