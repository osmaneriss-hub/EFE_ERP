import {scaled,fmt} from "./money.server.js";

// Capture direct master-data relationships only. No component stock or financial posting.
export async function captureComposition(store,product){
 const rows=await store.entities.ProductComposition.filter({product_id:product.id,is_active:true});
 const entries=[];
 for(const row of rows){
  if(row.product_id!==product.id||row.is_active!==true)continue;
  if(!["deposit","bundle"].includes(row.kind)||row.component_id===product.id||typeof row.qty!=="number"||!Number.isFinite(row.qty)||row.qty<.001||row.qty>1000000||fmt(scaled(row.qty,3),3)!==row.qty)throw Error("Ürün bileşeni tanımı geçersiz.");
  const component=await store.entities.Product.get(row.component_id);
  entries.push({relation_id:row.id,component_id:component.id,code:component.code??"",name:component.name??"",unit:component.unit??"",kind:row.kind,qty_per_base:row.qty,active:component.is_active!==false});
 }
 entries.sort((a,b)=>a.kind.localeCompare(b.kind)||a.relation_id.localeCompare(b.relation_id));
 return {composition_snapshot:{version:1,base_unit:product.unit??"adet",entries}};
}

// A legacy line without evidence must remain unknown rather than acquire today's rules.
export function inheritComposition(line){
 if(!line?.composition_snapshot)return {};
 return {composition_snapshot:structuredClone(line.composition_snapshot)};
}
export function publicComposition(snapshot){
 if(snapshot?.version!==1||!Array.isArray(snapshot.entries))return undefined;
 return {version:1,base_unit:snapshot.base_unit,entries:snapshot.entries.map(({code,name,unit,kind,qty_per_base,active})=>({code,name,unit,kind,qty_per_base,active}))};
}
