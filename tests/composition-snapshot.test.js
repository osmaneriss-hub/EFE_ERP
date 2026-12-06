import test from "node:test";
import assert from "node:assert/strict";
import {captureComposition,inheritComposition,publicComposition} from "../src/lib/composition-snapshot.server.js";
const parent={id:"p",unit:"adet"};
function fixture(){
 const rows=[{id:"r",product_id:"p",component_id:"b",kind:"deposit",qty:2,is_active:true,reason:"private"},{id:"s",product_id:"p",component_id:"c",kind:"bundle",qty:1.5,is_active:true},{id:"x",product_id:"p",component_id:"c",kind:"deposit",qty:4,is_active:false},{id:"y",product_id:"other",component_id:"c",kind:"bundle",qty:4,is_active:true}];
 const products={b:{id:"b",code:"B",name:"Şişe",unit:"adet",is_active:true},c:{id:"c",code:"C",name:"Kutu",unit:"kg",is_active:false}};
 const store={entities:{ProductComposition:{filter:async q=>{assert.deepEqual(q,{product_id:"p",is_active:true});return rows;}},Product:{get:async id=>products[id]}}};
 return {rows,products,store};
}
test("capture stores direct ratios and status without amounts or reasons",async()=>{
 const {store}=fixture();const {composition_snapshot:s}=await captureComposition(store,parent);
 assert.deepEqual(s.entries.map(e=>[e.relation_id,e.qty_per_base,e.active]),[["s",1.5,false],["r",2,true]]);
 assert.equal(s.base_unit,"adet");
 assert(!Object.hasOwn(s.entries[1],"reason"));
 const p=publicComposition(s);
 assert(!Object.hasOwn(p.entries[1],"component_id"));
 assert(!Object.hasOwn(p.entries[1],"relation_id"));
});
test("quote order shipment and return inherit unchanged ratios, legacy remains unknown",async()=>{
 const {store,rows,products}=fixture();const quote=await captureComposition(store,parent);
 rows[0].qty=9;products.b.name="Yeni";
 const order={qty:10,...inheritComposition(quote)},shipment={qty:4,...inheritComposition(order)},invoice={qty:4,...inheritComposition(shipment)},returned={qty:1,...inheritComposition(invoice)};
 assert.deepEqual(returned.composition_snapshot,quote.composition_snapshot);
 assert.equal(returned.composition_snapshot.entries[1].qty_per_base,2);
 assert.equal(returned.composition_snapshot.entries[1].name,"Şişe");
 assert.notEqual(returned.composition_snapshot,quote.composition_snapshot);
 assert.deepEqual(inheritComposition({qty:2}),{});
});
test("empty snapshot is explicit; invalid definition is rejected",async()=>{
 const {store,rows}=fixture();rows.splice(0,rows.length);
 assert.deepEqual(await captureComposition(store,parent),{composition_snapshot:{version:1,base_unit:"adet",entries:[]}});
 rows.push({id:"r",product_id:"p",component_id:"b",kind:"deposit",qty:.0001,is_active:true});
 await assert.rejects(captureComposition(store,parent),/geçersiz/);
});
