import {scaled} from "./money.server.js";

// Each alternative unit still converts directly to the base unit. The optional
// hierarchy records what one package contains, without changing stock arithmetic.
export function normalizePackageHierarchy(data,old,units,row){
  const child=data.contained_unit_id===undefined?(old?.contained_unit_id??""):(data.contained_unit_id??"");
  const raw=data.contained_count===undefined?(old?.contained_count??null):data.contained_count;
  const count=raw===""||raw==null?null:raw;
  if(typeof child!=="string")throw Error("İç birim geçersiz.");
  if(count!==null&&(!Number.isSafeInteger(count)||count<1||count>1000000))throw Error("İç adet 1–1000000 arasında tam sayı olmalı.");
  if(child&&count===null)throw Error("İç birim için adet gerekli.");
  const id=old?.id;
  const byId=new Map(units.map(u=>[u.id,u]));
  if(id&&units.some(u=>u.id!==id&&u.is_active===true&&u.contained_unit_id===id)&&(!row.is_active||row.factor!==old.factor||row.unit!==old.unit))throw Error("Etkin üst ambalaj tarafından kullanılan birim değiştirilemez.");
  if(count!==null){
    const seen=new Set(id?[id]:[]);
    let next=child,factor=row.factor,n=count;
    while(true){
      if(next&&seen.has(next))throw Error("Ambalaj zincirinde döngü olamaz.");
      const inside=next?byId.get(next):null;
      if(next&&(!inside||inside.product_id!==row.product_id||(row.is_active&&inside.is_active!==true)))throw Error("Ürüne ait uygun iç birim gerekli.");
      if(scaled(factor,3)!==scaled(inside?.factor??1,3)*BigInt(n))throw Error("Ambalaj adedi ve temel çevrim katsayısı uyuşmuyor.");
      if(!inside)break;
      seen.add(next);
      next=inside.contained_unit_id??"";
      n=inside.contained_count??null;
      factor=inside.factor;
      if(n===null){if(next)throw Error("Eksik ambalaj zinciri.");break;}
      if(!Number.isSafeInteger(n)||n<1||n>1000000)throw Error("Geçersiz ambalaj zinciri.");
    }
  }
  return {contained_unit_id:child,contained_count:count};
}
