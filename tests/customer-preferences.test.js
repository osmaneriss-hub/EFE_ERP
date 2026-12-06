import test from "node:test";
import assert from "node:assert/strict";
import {customerPreferences,validateCustomerPreferences,resolveOrderDiscount,collectionPreference,validateCollectionPolicy,assertCollectionMethod} from "../src/lib/customer-preferences.js";
test("legacy customer defaults stay TRY cash zero",()=>{assert.deepEqual(customerPreferences({}),{currency:"TRY",method:"cash",discount:0});});
test("valid configured preferences",()=>{const p={default_currency:"EUR",default_payment_method:"bank_transfer",default_discount_rate:12.5};validateCustomerPreferences(p);assert.deepEqual(customerPreferences(p),{currency:"EUR",method:"bank_transfer",discount:12.5});});
test("invalid preferences rejected",()=>{for(const p of [{default_currency:"XXX"},{default_payment_method:"cheque"},{default_discount_rate:31},{default_discount_rate:-1},{default_discount_rate:"10"},{default_discount_rate:NaN}])assert.throws(()=>validateCustomerPreferences(p));});
test("manual zero and list discount take precedence",()=>{const p={default_discount_rate:10};assert.equal(resolveOrderDiscount({},p),10);assert.equal(resolveOrderDiscount({discount_rate:0},p),0);assert.equal(resolveOrderDiscount({price_rule_id:"rule",discount_rate:3},p),3);assert.throws(()=>resolveOrderDiscount({price_rule_id:"rule"},p),/iskonto/);});

test("legacy TL collection methods remain available",()=>{
 assert.deepEqual(collectionPreference({}),{allowed:["cash","bank_transfer","card"],method:"cash"});
 for(const method of ["cash","bank_transfer","card"])assert.doesNotThrow(()=>assertCollectionMethod({},method));
});
test("restricted default is rejected and unspecified default follows allowed list",()=>{
 const party={allow_tl_cash:false,allow_tl_bank_transfer:true,allow_tl_card:false};
 validateCollectionPolicy(party);
 assert.deepEqual(collectionPreference(party),{allowed:["bank_transfer"],method:"bank_transfer"});
 assert.throws(()=>validateCollectionPolicy({...party,default_payment_method:"cash"}),/izinli/);
 assert.throws(()=>validateCollectionPolicy({allow_tl_cash:"false"}),/doğru\/yanlış/);
 assert.throws(()=>assertCollectionMethod(party,"cash"),/izinli değil/);
 assert.doesNotThrow(()=>assertCollectionMethod(party,"bank_transfer"));
});
test("all TL tenders disabled, invalid method refused",()=>{
 const party={allow_tl_cash:false,allow_tl_bank_transfer:false,allow_tl_card:false,default_payment_method:""};
 validateCollectionPolicy(party);
 assert.deepEqual(collectionPreference(party),{allowed:[],method:null});
 for(const method of ["cash","bank_transfer","card","cheque"])assert.throws(()=>assertCollectionMethod(party,method),/izinli değil/);
 assert.throws(()=>assertCollectionMethod({},"cheque"),/izinli değil/);
});
