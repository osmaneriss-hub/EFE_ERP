import test from "node:test";
import assert from "node:assert/strict";
import {normalizeColumnLayout,moveGridColumn,resolveColumnLayout,ACTION_COLUMN_WIDTH} from "../src/lib/grid-column-layout.js";
import {normalizeGridView,parseGridViews,gridCsv} from "../src/lib/grid-tools.js";
const cols=[{key:"code",label:"Kod"},{key:"name",label:"Ürün"},{key:"price",label:"Fiyat"}];
test("layout restricts stored keys, widths and pinned budget",()=>{
 const v=normalizeColumnLayout(cols,{order:["private","price","price"],widths:{code:1,name:900,price:"120",private:100},pins:["private","name","code","price"]});
 assert.deepEqual(v.order,["price","code","name"]);
 assert.deepEqual(v.widths,{code:88,name:360,price:144});
 assert.deepEqual(v.pins,["price","code"]);
});
test("move, hide and pinned offsets preserve column and CSV order",()=>{
 let v=moveGridColumn(cols,{},"price","code");
 assert.deepEqual(v.order,["price","code","name"]);
 v=normalizeColumnLayout(cols,{...v,pins:["code","name"]});
 const grid=resolveColumnLayout(cols,v,[]);
 assert.deepEqual(grid.columns.map(c=>c.key),["code","name","price"]);
 assert.deepEqual(grid.offsets,{code:0,name:144});
 assert.equal(grid.totalWidth,ACTION_COLUMN_WIDTH+528);
 assert.equal(gridCsv(grid.columns,[{code:"A",name:"Çay",price:10}]),'"Kod";"Ürün";"Fiyat"\r\n"A";"Çay";10');
 const hidden=resolveColumnLayout(cols,v,["code"]);
 assert.deepEqual(hidden.columns.map(c=>c.key),["name","price"]);
 assert.deepEqual(hidden.offsets,{name:0});
 assert.equal(hidden.totalWidth,ACTION_COLUMN_WIDTH+384);
});
test("named views restore layout and strip newly forbidden columns",()=>{
 const fields={code:"text",name:"text",price:"number"};
 const v=normalizeGridView({columnLayout:{order:["price","code"],pins:["price"],widths:{price:200}},hidden:["name"]},cols,fields);
 const raw=JSON.stringify([{name:"Satış",view:v}]);
 assert.deepEqual(parseGridViews(raw,cols,fields)[0].view,v);
 const allowed=cols.slice(0,2);
 const restored=parseGridViews(raw,allowed,{code:"text",name:"text"})[0].view;
 assert.deepEqual(restored.columnLayout.order,["code","name"]);
 assert.deepEqual(restored.columnLayout.pins,[]);
 assert(!Object.hasOwn(restored.columnLayout.widths,"price"));
 assert.equal(Object.hasOwn(normalizeGridView({},cols),"columnLayout"),false);
});
