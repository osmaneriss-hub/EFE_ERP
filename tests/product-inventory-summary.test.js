import test from "node:test";
import assert from "node:assert/strict";
import {summarizeProductInventory} from "../src/lib/product-inventory-summary.js";
const warehouses=[{id:"main",name:"Merkez",kind:"main",is_active:true},{id:"return",name:"İade",kind:"returns",is_active:true},{id:"closed",name:"Pasif",kind:"main",is_active:false}];
const lot=(qtyM,extra={})=>({product_id:"p",warehouse_id:"main",location_id:"r1",location_code:"R1",qtyM,...extra});
const make=(lots,orders=[])=>summarizeProductInventory({productId:"p",lots,warehouses,orders,today:"2026-12-06"});
test("physical, held, expired and eligible stock are distinct",()=>{
 const r=make([lot(5000n),lot(2000n,{held:true,expiry_date:"2026-01-01"}),lot(3000n,{expiry_date:"2026-12-05"}),lot(1000n,{warehouse_id:"return"}),lot(4000n,{warehouse_id:"closed"})]);
 assert.deepEqual(r.totals,{physical:15,held:2,expired:3,eligible:5,negative:0,reserved:0,free:5});
});
test("partial shipment reservation only once at product level",()=>{
 const r=make([lot(9000n),lot(4000n,{location_id:"r2",location_code:"R2"})],[{status:"partially_delivered",lines:[{product_id:"p",qty:6,delivered_qty:2}]},{status:"pending_approval",lines:[{product_id:"p",qty:2}]},{status:"cancelled",lines:[{product_id:"p",qty:100}]}]);
 assert.equal(r.rows.length,2);assert.equal(r.totals.reserved,6);assert.equal(r.totals.free,7);assert(r.rows.every(row=>!("reserved" in row)));
});
test("negative lots and shortage remain visible",()=>{
 const r=make([lot(-2000n),lot(1000n)],[{status:"approved",lines:[{product_id:"p",qty:4}]}]);
 assert.equal(r.totals.negative,-2);assert.equal(r.totals.physical,-1);assert.equal(r.totals.free,-3);
});
test("expiry boundary, foreign product and missing warehouse",()=>{
 const r=make([lot(1250n,{expiry_date:"2026-12-06"}),lot(8000n,{product_id:"other"}),lot(1000n,{warehouse_id:"missing"})]);
 assert.equal(r.totals.physical,2.25);assert.equal(r.totals.eligible,1.25);
});
