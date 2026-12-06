import test from "node:test";
import assert from "node:assert/strict";
import {saveCustomerDirectory,deliveryOptions,resolveDeliveryAddress} from "../src/lib/customer-directory.server.js";
function fixture(){
 const party={id:"p",is_active:true,party_type:"customer",billing_address:"Fatura aslı"};
 const rows=[{id:"legacy",party_id:"p",label:"Eski",address:"Eski adres",is_active:true,is_default:true},{id:"foreign",party_id:"q",label:"Diğer",address:"Diğer adres",is_active:true}];
 const store={entities:{Party:{get:async id=>{if(id!=="p")throw Error("Kayıt bulunamadı.");return party;}},PartyAddress:{get:async id=>({...rows.find(r=>r.id===id)}),filter:async where=>rows.filter(r=>Object.entries(where).every(([k,v])=>r[k]===v)),create:async data=>{const r={...data,id:"r"+rows.length};rows.push(r);return {...r};},update:async(id,patch)=>{const r=rows.find(r=>r.id===id);Object.assign(r,patch);return {...r};}}}};
 return {party,store,save:(data,id)=>saveCustomerDirectory(store,{party_id:"p",kind:"address",id,data})};
}
test("billing and other types excluded from delivery; legacy remains",async()=>{
 const {party,store,save}=fixture();
 const row=await save({label:"Fatura",address:"Yeni fatura",address_type:"billing",is_active:true,is_default:true});
 assert.equal(row.is_default,false);
 assert.deepEqual((await deliveryOptions(store,"p")).map(r=>r.id),["legacy"]);
 await assert.rejects(resolveDeliveryAddress(store,party,row.id),/Teslimat adresi/);
 await assert.rejects(resolveDeliveryAddress(store,party,"foreign"),/Teslimat adresi/);
 assert.equal((await resolveDeliveryAddress(store,party)).id,"legacy");
});
test("delivery type transitions clear default without modifying earlier snapshot",async()=>{
 const {party,store,save}=fixture();
 const newRow=await save({label:"Sevk",address:"Yeni adres",address_type:"delivery",neighborhood:"Örnek",is_active:true,is_default:true});
 const snapshot=await resolveDeliveryAddress(store,party);
 assert.equal(snapshot.neighborhood,"Örnek");assert.equal(snapshot.id,newRow.id);
 await save({address_type:"other"},newRow.id);
 assert.equal((await resolveDeliveryAddress(store,party)).address,"Fatura aslı");
 assert.equal(snapshot.address,"Yeni adres");
 await assert.rejects(save({address_type:"invalid"},newRow.id),/Geçersiz/);
});
