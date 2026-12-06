import {permits} from "./permissions.js";
import {assignmentKinds} from "./catalog-groups.js";
import {masterGroupMemberIds} from "./master-grid.server.js";

export async function applyListClassification(db,store,user,{criteria,selection,field,definition_id,reason},saveCard){
 if(!permits(user,"system:admin"))throw Error("Ana veri yönetim yetkisi gerekli.");
 const entity=criteria?.entity,kinds=assignmentKinds[entity];
 if(!Object.hasOwn(assignmentKinds,entity)||!Object.hasOwn(kinds,field))throw Error("Toplu değişiklik alanı geçersiz.");
 if(typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240)throw Error("İşlem gerekçesi 5–240 karakter olmalı.");
 if(!Array.isArray(selection)||selection.length<1||selection.length>100||selection.some(r=>!r||typeof r.id!=="string"||typeof r.updated_date!=="string"||!r.updated_date))throw Error("1–100 sürümlü kart seçin.");
 const ids=selection.map(r=>r.id);
 if(new Set(ids).size!==ids.length)throw Error("Mükerrer kart seçimi.");
 const def=await store.entities.CatalogDefinition.get(definition_id);
 if(def.kind!==kinds[field]||def.is_active!==true)throw Error("Etkin ve uygun türde ana veri seçin.");
 const matched=masterGroupMemberIds(db,user,criteria,ids);
 if(matched.length!==ids.length)throw Error("Liste kapsamı değişti; listeyi yenileyin.");
 const before=[];
 for(const item of selection){
  const row=await store.entities[entity].get(item.id);
  if(row.updated_date!==item.updated_date)throw Error("Seçili kart değişti; listeyi yenileyin.");
  if(row[field]!==definition_id)before.push({id:item.id,old:row[field]??null});
 }
 if(!before.length)throw Error("Seçilen kartların tamamında tanım zaten kayıtlı.");
 const batch=await store.entities.CatalogBulkChange.create({source:"list",target_entity:entity,field,definition_id,reason:reason.trim(),changes:before,actor_id:user.id});
 for(const {id} of before)await saveCard(store,entity,{[field]:definition_id,master_change_batch_id:batch.id,master_change_reason:reason.trim()},id);
 return {id:batch.id,changed:before.length};
}
