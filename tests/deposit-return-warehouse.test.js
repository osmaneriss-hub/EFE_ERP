import test from "node:test";
import assert from "node:assert/strict";
import {draftDueDate,draftTermDays} from "../src/lib/deposit-draft-dates.js";
import {returnWarehouseProducts} from "../src/lib/deposit-return-warehouse.server.js";
const user={role:"admin",company_id:"a"};
const product=id=>({id,code:id,name:id,unit:"adet",product_type:"Depozito",is_active:true});
function fixture(){
 const products=[product("a"),product("b"),{...product("s"),serial_required:true},{...product("n"),product_type:"Normal"},{...product("p"),is_active:false}];
 const moves=[...[ ["a",5],["a",-2],["b",-1],["s",1.5],["n",9],["p",8] ].map(([product_id,qty])=>({warehouse_id:"w",product_id,qty})),{warehouse_id:"other",product_id:"a",qty:99}];
 const warehouse={id:"w",kind:"returns",is_active:true};
 const store={entities:{Warehouse:{get:async()=>warehouse},Product:{filter:async()=>products},StockMovement:{filter:async q=>moves.filter(m=>m.warehouse_id===q.warehouse_id)}}};
 return {store,products,moves,warehouse};
}
test("due date round trip, leap year and invalid dates",()=>{
 assert.equal(draftTermDays("2026-12-06","2027-01-05"),30);assert.equal(draftDueDate("2024-02-28",1),"2024-02-29");assert.equal(draftTermDays("2024-02-28","2024-03-01"),2);
 for(const due of ["2026-02-30","2026-12-05","2040-01-01",""])assert.throws(()=>draftTermDays("2026-12-06",due));
});
test("return warehouse selects positive active deposit balance, no price or invented record type",async()=>{
 const {store}=fixture();const r=await returnWarehouseProducts(store,user,{warehouse_id:"w"});
 assert.deepEqual(r.rows.map(x=>[x.product_id,x.qty,x.unit_price,x.record_type]),[["a",3,null,""]]);assert.deepEqual(r.warnings.map(x=>x.product_id),["b","s"]);
 const again=await returnWarehouseProducts(store,user,{warehouse_id:"w",existing_product_ids:["a"],line_count:1});assert.equal(again.rows.length,0);assert.equal(again.skipped_existing,1);
});
test("wrong warehouse, role, corrupted quantity and capacity fail closed",async()=>{
 const {store,warehouse,moves}=fixture();await assert.rejects(returnWarehouseProducts(store,user,{warehouse_id:"w",line_count:200}),/200/);
 await assert.rejects(returnWarehouseProducts(store,{...user,role:"sales"},{warehouse_id:"w"}),/Yetki/);
 warehouse.kind="main";await assert.rejects(returnWarehouseProducts(store,user,{warehouse_id:"w"}),/iade deposu/);warehouse.kind="returns";
 moves.push({warehouse_id:"w",product_id:"a",qty:0.0001});await assert.rejects(returnWarehouseProducts(store,user,{warehouse_id:"w"}),/mutabakat/);
});
