import test from "node:test";
import assert from "node:assert/strict";
import {depositDraftTrade,verifyDraftPrice} from "../src/lib/deposit-draft-trade.js";
import {saveDepositReturnDraft} from "../src/lib/deposit-return-draft.server.js";
const user={role:"admin",company_id:"a"};
const input={product_id:"p",party_id:"c",warehouse_id:"w",date:"2026-12-06",qty:2,unit_id:"u",unit_factor:6};
const price={id:"r1",name:"Müşteri fiyatı",unit_price:100,discount_rate:10};
function fixture(){
 const rows=[{product_id:"p",warehouse_id:"w",qty:20},{product_id:"p",warehouse_id:"w",qty:-3},{product_id:"p",warehouse_id:"w2",qty:100},{product_id:"other",warehouse_id:"w",qty:200}];
 const product={id:"p",unit:"adet",product_type:"Depozito",is_active:true,vat_rate:20};
 const entities={Product:{get:async()=>product},Party:{get:async()=>({id:"c",is_active:true,party_type:"customer"})},Warehouse:{get:async()=>({id:"w",is_active:true})},ProductUnit:{get:async()=>({id:"u",product_id:"p",unit:"koli",factor:6,is_active:true})},StockMovement:{filter:async where=>rows.filter(r=>Object.entries(where).every(([k,v])=>r[k]===v))},CatalogDefinition:{filter:async()=>[],get:async()=>({id:"rep",kind:"representative",is_active:true})},DepositReturnDraft:{filter:async()=>[],create:async d=>d}};
 const calls=[];const preview=async(store,args,date)=>{calls.push({args,date});return price;};return {store:{entities},calls,preview,product,rows};
}
test("warehouse balance is scoped, unit conversion and price criteria are explicit",async()=>{
 const {store,preview,calls}=fixture();const r=await depositDraftTrade(store,user,input,preview);
 assert.deepEqual([r.base_balance,r.unit_balance,r.rounded,r.unit],[17,2.833,true,"koli"]);
 assert.deepEqual(r.price,price);assert.deepEqual(calls,[{args:{product_id:"p",party_id:"c",currency:"TRY",qty:2,unit_id:"u"},date:input.date}]);
});
test("no price is null, negative physical balance is retained, role and unit checks fail closed",async()=>{
 const {store,rows,preview}=fixture();rows.push({product_id:"p",warehouse_id:"w",qty:-23});
 const r=await depositDraftTrade(store,user,input,async()=>null);assert.equal(r.base_balance,-6);assert.equal(r.unit_balance,-1);assert.equal(r.price,null);
 await assert.rejects(depositDraftTrade(store,{...user,role:"sales"},input,preview),/Yetki/);
 await assert.rejects(depositDraftTrade(store,user,{...input,unit_factor:7},preview),/katsayı/);
 rows.push({product_id:"p",warehouse_id:"w",qty:0.0001});await assert.rejects(depositDraftTrade(store,user,input,preview),/mutabakat/);
});
test("selected list price is verified and records provenance; stale or mismatched rule rejected",async()=>{
 const {store,preview}=fixture();const row={...input,price_rule_id:"r1",unit_price:100,discount_rate:10};
 assert.equal((await verifyDraftPrice(store,row,"c",input.date,preview)).price_snapshot.rule_id,"r1");
 assert.deepEqual(await verifyDraftPrice(store,{...row,price_rule_id:""},"c",input.date,preview),{});
 for(const patch of [{price_rule_id:"other"},{unit_price:90},{discount_rate:0}])await assert.rejects(verifyDraftPrice(store,{...row,...patch},"c",input.date,preview),/değişti/);
});
test("draft save and read-only preview both revalidate selected price and ignore supplied snapshot",async()=>{
 const {store,preview}=fixture();const row={...input,price_rule_id:"r1",unit_price:100,discount_rate:10,record_type:"DI",price_snapshot:{rule_id:"fake"}};
 const data={party_id:"c",warehouse_id:"w",representative_id:"rep",return_date:input.date,payment_term_days:0,movement_type:"İade",payment_type:"open_account",lines:[row]};
 for(const mode of [false,true]){
  const result=await saveDepositReturnDraft(store,user,data,{preview:mode,pricePreview:preview});assert.equal(result.lines[0].price_snapshot.rule_id,"r1");assert.equal(result.totals.line_total,216);
  await assert.rejects(saveDepositReturnDraft(store,user,{...data,lines:[{...row,unit_price:90}]},{preview:mode,pricePreview:preview}),/değişti/);
 }
});
