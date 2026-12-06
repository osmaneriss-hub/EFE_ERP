import test from "node:test";
import assert from "node:assert/strict";
import {draftLineAmounts,draftTotals} from "../src/lib/deposit-draft-amounts.js";
import {saveDepositReturnDraft} from "../src/lib/deposit-return-draft.server.js";
const p={id:"p",unit:"adet",vat_rate:20,product_type:"Depozito",is_active:true};
const u={id:"u",product_id:"p",unit:"koli",factor:6,is_active:true};
const row={qty:2,unit_id:"u",unit_factor:6,unit_price:100,discount_rate:10};
test("selected unit price and base quantity are independent; amounts reconcile in kuruş",()=>{
 const a=draftLineAmounts(row,p,u);
 assert.deepEqual([a.qty,a.base_qty,a.line_before_discount,a.line_discount,a.line_net,a.line_vat,a.line_total],[2,12,200,20,180,36,216]);
 const b=draftLineAmounts({qty:0.333,unit_price:10.01,discount_rate:7.25},p,null);
 const totals=draftTotals([a,b]);assert.equal(totals.complete,true);assert.equal(Math.round((totals.line_before_discount-totals.line_discount+totals.line_vat)*100),Math.round(totals.line_total*100));
});
test("unknown price remains null and blocks a complete total, explicit zero stays zero",()=>{
 const a=draftLineAmounts({qty:1},p,null),b=draftLineAmounts({qty:1,unit_price:0},p,null);
 assert.equal(a.line_total,null);assert.equal(b.line_total,0);assert.equal(draftTotals([a,b]).line_total,null);assert.equal(draftTotals([b]).line_total,0);
});
test("stale or foreign units, invalid precision and serial quantities fail closed",()=>{
 for(const [r,prod,unit] of [[{...row,unit_factor:7},p,u],[row,p,{...u,product_id:"q"}],[row,p,{...u,is_active:false}],[{...row,unit_price:1.001},p,u],[{...row,discount_rate:101},p,u],[row,{...p,vat_rate:undefined},u],[{qty:0.5},{...p,serial_required:true},null],[{qty:0.001,unit_id:"u",unit_factor:0.001},p,{...u,factor:0.001}]])assert.throws(()=>draftLineAmounts(r,prod,unit));
});
test("preview does not write, save recomputes rather than trusting client totals",async()=>{
 let saved=null;
 const entities={Party:{get:async()=>({id:"c",is_active:true,party_type:"customer"})},Warehouse:{get:async()=>({id:"w"})},CatalogDefinition:{filter:async()=>[],get:async()=>({id:"r",kind:"representative",is_active:true})},Product:{get:async()=>p},ProductUnit:{get:async()=>u},DepositReturnDraft:{filter:async()=>[],create:async d=>(saved=d)}};
 const input={party_id:"c",warehouse_id:"w",representative_id:"r",return_date:"2026-12-06",payment_term_days:0,movement_type:"İade",payment_type:"open_account",lines:[{...row,product_id:"p",record_type:"DI",line_total:999}],totals:{line_total:999}};
 const user={role:"admin",company_id:"a"},store={entities};
 const preview=await saveDepositReturnDraft(store,user,input,{preview:true});assert.equal(saved,null);assert.equal(preview.totals.line_total,216);
 await saveDepositReturnDraft(store,user,input);assert.equal(saved.totals.line_total,216);assert.equal(saved.lines[0].base_qty,12);
});
