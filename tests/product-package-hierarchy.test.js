import test from "node:test";
import assert from "node:assert/strict";
import {normalizePackageHierarchy as normalize} from "../src/lib/product-package-hierarchy.js";
const row=(id,unit,factor,extra={})=>({id,product_id:"p",unit,factor,is_active:true,...extra});
const pack=row("pack","paket",6,{contained_unit_id:"",contained_count:6});
const box=row("box","koli",24,{contained_unit_id:"pack",contained_count:4});
const pallet=row("pallet","palet",480,{contained_unit_id:"box",contained_count:20});
const units=[pack,box,pallet];
test("package case pallet hierarchy reconciles exact base conversion",()=>{
 assert.deepEqual(normalize({contained_unit_id:"box",contained_count:20},null,units,row("new","palet",480)),{contained_unit_id:"box",contained_count:20});
 assert.throws(()=>normalize({contained_unit_id:"box",contained_count:19},null,units,row("new","palet",480)),/uyuşmuyor/);
 assert.deepEqual(normalize({},null,units,row("new","set",2)),{contained_unit_id:"",contained_count:null});
});
test("cross-product inactive and cyclic links are rejected",()=>{
 assert.throws(()=>normalize({contained_unit_id:"foreign",contained_count:2},null,[row("foreign","koli",24,{product_id:"q"})],row("new","palet",48)),/iç birim/);
 assert.throws(()=>normalize({contained_unit_id:"pack",contained_count:4},null,[{...pack,is_active:false}],box),/iç birim/);
 assert.throws(()=>normalize({contained_unit_id:"box",contained_count:1},box,units,box),/döngü/);
 const a=row("a","a",1,{contained_unit_id:"b",contained_count:1}),b=row("b","b",1,{contained_unit_id:"a",contained_count:1});
 assert.throws(()=>normalize({},a,[a,b],a),/döngü/);
});
test("active parent protects child identity and factor while physical edits preserve link",()=>{
 assert.throws(()=>normalize({},pack,units,{...pack,factor:7}),/üst ambalaj/);
 assert.throws(()=>normalize({},pack,units,{...pack,is_active:false}),/üst ambalaj/);
 assert.deepEqual(normalize({width_mm:100},box,units,box),{contained_unit_id:"pack",contained_count:4});
 assert.deepEqual(normalize({contained_unit_id:"",contained_count:""},pallet,units,pallet),{contained_unit_id:"",contained_count:null});
 assert.throws(()=>normalize({contained_unit_id:"box",contained_count:1.5},null,units,pallet),/tam sayı/);
});
