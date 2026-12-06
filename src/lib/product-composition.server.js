import {scaled,fmt} from "./money.server.js";

const kinds=["deposit","bundle"];
export async function saveProductComposition(store,{id,product_id,component_id,kind,qty,is_active,reason}){
  if(!kinds.includes(kind)||product_id===component_id)throw Error("Geçersiz ürün ilişkisi.");
  if(typeof qty!=="number"||!Number.isFinite(qty)||qty<0.001||qty>1000000||fmt(scaled(qty,3),3)!==qty)throw Error("Miktar pozitif ve en fazla üç ondalık basamaklı olmalı.");
  if(typeof is_active!=="boolean"||typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240)throw Error("Durum ve işlem gerekçesi gerekli.");
  const links=store.entities.ProductComposition;
  const [product,component,old,rows]=await Promise.all([store.entities.Product.get(product_id),store.entities.Product.get(component_id),id?links.get(id):null,links.filter()]);
  if(old&&(old.product_id!==product_id||old.component_id!==component_id||old.kind!==kind))throw Error("İlişki kimliği değiştirilemez.");
  if(rows.some(r=>r.id!==id&&r.product_id===product_id&&r.component_id===component_id&&r.kind===kind))throw Error("Ürün ilişkisi zaten kayıtlı.");
  if(is_active){
    if(product.is_active===false||component.is_active===false)throw Error("Etkin ürünler gerekli.");
    if((kind==="deposit"||component.serial_required)&&scaled(qty,3)%1000n!==0n)throw Error("Depozito veya seri takipli bileşen için tam sayı miktar gerekli.");
    const graph=new Map();
    for(const r of rows){
      if(r.id===id||!r.is_active)continue;
      if(!graph.has(r.product_id))graph.set(r.product_id,[]);
      graph.get(r.product_id).push(r.component_id);
    }
    const todo=[component_id],seen=new Set();
    while(todo.length){
      const next=todo.pop();
      if(next===product_id)throw Error("Ürün ilişkilerinde döngü olamaz.");
      if(seen.has(next))continue;
      seen.add(next);todo.push(...(graph.get(next)??[]));
    }
  }
  const data={product_id,component_id,kind,qty,is_active,reason:reason.trim()};
  return id?links.update(id,data):links.create(data);
}

export async function productComposition(store,productId){
  const product=await store.entities.Product.get(productId);
  const [outgoing,incoming,products]=await Promise.all([store.entities.ProductComposition.filter({product_id:productId}),store.entities.ProductComposition.filter({component_id:productId}),store.entities.Product.filter()]);
  const map=new Map(products.map(p=>[p.id,p]));
  const enrich=(r,direction)=>{
    const other=map.get(direction==="out"?r.component_id:r.product_id);
    return {...r,direction,code:other?.code??"",name:other?.name??"Kayıp ürün",unit:direction==="out"?(other?.unit??""):(product.unit??""),usable:r.is_active===true&&product.is_active!==false&&Boolean(other)&&other.is_active!==false};
  };
  return [...outgoing.map(r=>enrich(r,"out")),...incoming.map(r=>enrich(r,"in"))];
}
