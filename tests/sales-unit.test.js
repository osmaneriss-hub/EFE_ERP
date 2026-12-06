import test from "node:test";
import assert from "node:assert/strict";
import {convertSalesUnit,normalizeSalesUnit,salesUnitOptions} from "../src/lib/sales-unit.server.js";
import {lineAmounts} from "../src/lib/money.server.js";
const product={id:"p",unit:"adet",is_active:true,vat_rate:20};
const unit={id:"u",product_id:"p",unit:"koli",factor:24,is_active:true};
const line={product_id:"p",unit_id:"u",unit_factor:24,qty:2,unit_price:120,discount_rate:10};
test("two boxes become 48 base units without changing money",()=>{
 const converted=convertSalesUnit(line,product,unit,"TRY");
 assert.equal(converted.qty,48);assert.equal(converted.unit_price,5);
 assert.deepEqual(lineAmounts({...converted,vat_rate:20}),lineAmounts({...line,vat_rate:20}));
 assert.deepEqual(converted.sales_unit_snapshot,{unit_id:"u",unit:"koli",base_unit:"adet",factor:24,order_qty:2,order_unit_price:120});
});
test("rounding and incompatible units are rejected",()=>{
 assert.throws(()=>convertSalesUnit({...line,unit_price:100},product,unit,"TRY"),/kayıpsız/);
 assert.throws(()=>convertSalesUnit({...line,qty:.001,unit_factor:.001},product,{...unit,factor:.001},"TRY"),/kayıpsız/);
 assert.throws(()=>convertSalesUnit(line,product,{...unit,product_id:"other"},"TRY"),/ürüne ait/);
 assert.throws(()=>convertSalesUnit(line,product,{...unit,is_active:false},"TRY"),/Etkin/);
 assert.throws(()=>convertSalesUnit(line,product,unit,"EUR"),/yalnız TL/);
 assert.throws(()=>convertSalesUnit(line,product,{...unit,factor:48},"TRY"),/katsayısı değişti/);
 assert.throws(()=>convertSalesUnit({...line,unit_factor:undefined},product,unit,"TRY"),/eksik/);
});
test("serial fraction rejected and base path unchanged",()=>{
 assert.throws(()=>convertSalesUnit({...line,qty:.1}, {...product,serial_required:true},unit,"TRY"),/tam sayı/);
 const base={product_id:"p",qty:2,unit_price:5,discount_rate:0};
 assert.equal(convertSalesUnit(base,product,null,"EUR"),base);
});
test("unit options are scoped and snapshot is independent",async()=>{
 const store={entities:{Product:{get:async()=>product},ProductUnit:{get:async()=>({...unit}),filter:async where=>{assert.deepEqual(where,{product_id:"p",is_active:true});return [unit];}}}};
 const result=await normalizeSalesUnit(store,line,product,"TRY");
 assert.equal(result.sales_unit_snapshot.factor,24);
 assert.deepEqual(await salesUnitOptions(store,"p"),{base_unit:"adet",units:[{id:"u",unit:"koli",factor:24}]});
});
