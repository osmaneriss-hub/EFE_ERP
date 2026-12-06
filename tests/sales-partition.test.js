import test from "node:test";
import assert from "node:assert/strict";
import {cumulativePortion} from "../src/lib/sales-partition.js";
import {convertSalesUnit} from "../src/lib/sales-unit.server.js";
import {lineAmounts} from "../src/lib/money.server.js";
test("partial shipment cents conserve original total across all partitions",()=>{
 for(let original=1n;original<=20n;original++){
  for(let cents=0n;cents<=41n;cents++){
   let sum=0n;
   for(let before=0n;before<original;before++)sum+=cumulativePortion(cents,before,1n,original);
   assert.equal(sum,cents);
  }
 }
 assert.deepEqual([0n,1n,2n].map(i=>cumulativePortion(10n,i,1n,3n)),[3n,4n,3n]);
});
test("alternative sales unit and partial invoice amounts reconcile",()=>{
 const p={id:"p",unit:"adet",vat_rate:20,is_active:true};
 const u={id:"u",product_id:"p",unit:"paket",factor:6,is_active:true};
 const base=convertSalesUnit({product_id:"p",unit_id:"u",unit_factor:6,qty:2,unit_price:300,discount_rate:0},p,u,"TRY");
 const a=lineAmounts({...base,vat_rate:p.vat_rate});
 assert.equal(base.qty,12);assert.equal(a.gross,72000n);
 const portions=[a.net,a.vat].map(c=>[cumulativePortion(c,0n,5000n,12000n),cumulativePortion(c,5000n,7000n,12000n)]);
 assert.deepEqual(portions,[[25000n,35000n],[5000n,7000n]]);
 assert.equal(cumulativePortion(30000n,0n,2000n,5000n),12000n);
});
test("previous actual amounts are considered and invalid partitions rejected",()=>{
 assert.equal(cumulativePortion(10n,1n,2n,3n,4n),6n);
 assert.throws(()=>cumulativePortion(10n,2n,2n,3n),/tutarsız/);
 assert.throws(()=>cumulativePortion(10n,0n,0n,3n),/tutarsız/);
 assert.throws(()=>cumulativePortion(10n,1n,1n,3n,8n),/uyumsuz/);
 assert.throws(()=>cumulativePortion(10n,1n,1n,3n,11n),/mutabakat/);
});
