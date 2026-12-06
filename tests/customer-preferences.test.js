import test from "node:test";
import assert from "node:assert/strict";
import {customerPreferences,validateCustomerPreferences,resolveOrderDiscount} from "../src/lib/customer-preferences.js";
test("legacy customer defaults stay TRY cash zero",()=>{assert.deepEqual(customerPreferences({}),{currency:"TRY",method:"cash",discount:0});});
test("valid configured preferences",()=>{const p={default_currency:"EUR",default_payment_method:"bank_transfer",default_discount_rate:12.5};validateCustomerPreferences(p);assert.deepEqual(customerPreferences(p),{currency:"EUR",method:"bank_transfer",discount:12.5});});
test("invalid preferences rejected",()=>{for(const p of [{default_currency:"XXX"},{default_payment_method:"cheque"},{default_discount_rate:31},{default_discount_rate:-1},{default_discount_rate:"10"},{default_discount_rate:NaN}])assert.throws(()=>validateCustomerPreferences(p));});
test("manual zero and list discount take precedence",()=>{const p={default_discount_rate:10};assert.equal(resolveOrderDiscount({},p),10);assert.equal(resolveOrderDiscount({discount_rate:0},p),0);assert.equal(resolveOrderDiscount({price_rule_id:"rule",discount_rate:3},p),3);assert.throws(()=>resolveOrderDiscount({price_rule_id:"rule"},p),/iskonto/);});
