import test from "node:test";
import assert from "node:assert/strict";
import {normalizePhysical,packageVolumeLitres} from "../src/lib/product-physical.js";
test("physical clear and partial edit preserve meaning",()=>{
 assert.deepEqual(normalizePhysical({width_mm:"",net_weight_g:500},{gross_weight_g:600}),{width_mm:null,net_weight_g:500});
 assert.deepEqual(normalizePhysical({}),{});
});
test("physical validation and net gross relationship",()=>{
 for(const value of [-1,1.1,NaN,Infinity,"2",1000000001])assert.throws(()=>normalizePhysical({width_mm:value}));
 assert.throws(()=>normalizePhysical({net_weight_g:601},{gross_weight_g:600}),/brüt/);
 assert.throws(()=>normalizePhysical({gross_weight_g:400},{net_weight_g:500}),/brüt/);
});
test("volume litres from millimetres, missing dimensions unknown",()=>{
 assert.equal(packageVolumeLitres({width_mm:100,length_mm:200,height_mm:300}),6);
 assert.equal(packageVolumeLitres({width_mm:100,length_mm:200}),null);
});
