import test from "node:test";
import assert from "node:assert/strict";
import {saveProductAlternative,productLinks} from "../src/lib/product-links.server.js";
function fixture(){
 const data={Product:[{id:"a",code:"A",name:"A",unit:"adet",is_active:true},{id:"b",code:"B",name:"B",unit:"adet",is_active:true},{id:"c",code:"C",name:"C",unit:"kg",is_active:true}],ProductAlternative:[],BillOfMaterials:[{id:"bom",product_id:"a",revision:"R1",output_qty:2,lines:[{product_id:"b",qty:3}]}],PurchaseInvoice:[{id:"i",status:"posted",party_id:"s",invoice_date:"2026-12-01",doc_no:"I1",lines:[{product_id:"a"},{product_id:"a"}]},{id:"x",status:"cancelled",party_id:"s",lines:[{product_id:"a"}]}],Party:[{id:"s",legal_name:"Tedarikçi",is_active:true}]};
 const store={entities:new Proxy({}, {get:(_,key)=>({get:async id=>{const r=data[key].find(row=>row.id===id);if(!r)throw Error("Kayıt bulunamadı.");return {...r};},filter:async(where={})=>data[key].filter(row=>Object.entries(where).every(([k,v])=>row[k]===v)),create:async row=>{const result={...row,id:"link"+data[key].length};data[key].push(result);return result;},update:async(id,patch)=>{const row=data[key].find(r=>r.id===id);Object.assign(row,patch);return row;}})})};
 return {store,data};
}
test("directional alternative and duplicate/self/unit validation",async()=>{
 const {store}=fixture(),base={product_id:"a",alternative_id:"b",is_active:true};
 await saveProductAlternative(store,base);
 await assert.rejects(saveProductAlternative(store,base),/zaten/);
 await assert.rejects(saveProductAlternative(store,{...base,alternative_id:"a"}),/kendisine/);
 await assert.rejects(saveProductAlternative(store,{...base,alternative_id:"c"}),/birimde/);
 await assert.rejects(saveProductAlternative(store,{...base,alternative_id:"foreign"}),/bulunamadı/);
 assert.equal((await productLinks(store,"b",async()=>[])).alternatives.length,0);
});
test("inactive alternatives are visible but not usable",async()=>{
 const {store,data}=fixture();
 const row=await saveProductAlternative(store,{product_id:"a",alternative_id:"b",is_active:true});
 data.Product[1].is_active=false;
 assert.equal((await productLinks(store,"a",async()=>[])).alternatives[0].usable,false);
 await saveProductAlternative(store,{...row,is_active:false});
 assert.equal((await productLinks(store,"a",async()=>[])).alternatives[0].is_active,false);
});
test("recipe and contract only selected product; invoice counted once",async()=>{
 const {store}=fixture();
 const result=await productLinks(store,"a",async()=>[{id:"pc",doc_no:"PC1",party_id:"s",lines:[{product_id:"a",remaining_qty:5},{product_id:"b",remaining_qty:99}]}]);
 assert.equal(result.boms[0].lines[0].name,"B");assert.equal(result.boms[0].output_qty,2);
 assert.equal(result.supplierContracts.length,1);assert.equal(result.supplierContracts[0].remaining_qty,5);
 assert.equal(result.suppliers.length,1);assert.equal(result.suppliers[0].count,1);
});
