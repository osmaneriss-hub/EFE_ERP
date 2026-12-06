import {assignmentKinds,validateGroupFilters} from "./catalog-groups.js";
import {readMasterGrid,masterGroupMemberIds} from "./master-grid.server.js";
export async function saveDynamicGroup(store,{id,entity,code,name,is_active,filters}){
 if(!Object.hasOwn(assignmentKinds,entity))throw Error("Grup kart türü geçersiz.");
 if(typeof code!=="string"||!code.trim()||code.trim().length>40||typeof name!=="string"||!name.trim()||name.trim().length>120||typeof is_active!=="boolean")throw Error("Grup kodu, adı veya durumu geçersiz.");
 const data={target_entity:entity,code:code.trim(),name:name.trim(),is_active,filters:validateGroupFilters(entity,filters)};
 const c=store.entities.CatalogDynamicGroup,old=id?await c.get(id):null;
 if(old&&old.target_entity!==entity)throw Error("Grup kart türü değiştirilemez.");
 if((await c.filter({target_entity:entity,code:data.code})).some(r=>r.id!==id))throw Error("Grup kodu zaten kullanılıyor.");
 return id?c.update(id,data):c.create(data);
}
export async function dynamicGroupPage(db,store,user,{id,offset=0}){
 const group=await store.entities.CatalogDynamicGroup.get(id);
 if(!Object.hasOwn(assignmentKinds,group.target_entity))throw Error("Grup türü geçersiz.");
 const result=readMasterGrid(db,user,{entity:group.target_entity,filters:validateGroupFilters(group.target_entity,group.filters),offset,limit:50,sortKey:"code"});
 return {...result,rows:result.rows.map(r=>({id:r.id,code:r.code,name:r.name??r.legal_name,is_active:r.is_active})),group_id:id};
}
export async function applyGroupClassification(db,store,user,{group_id,ids,field,definition_id,reason},saveCard){
 const group=await store.entities.CatalogDynamicGroup.get(group_id);
 if(!group.is_active)throw Error("Etkin dinamik grup gerekli.");
 const entity=group.target_entity,kinds=assignmentKinds[entity];
 if(!kinds||!Object.hasOwn(kinds,field))throw Error("Toplu değişiklik alanı geçersiz.");
 if(typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240)throw Error("İşlem gerekçesi 5–240 karakter olmalı.");
 const def=await store.entities.CatalogDefinition.get(definition_id);
 if(def.kind!==kinds[field]||def.is_active!==true)throw Error("Etkin ve uygun türde ana veri seçin.");
 const filters=validateGroupFilters(entity,group.filters);
 const matched=masterGroupMemberIds(db,user,{entity,filters},ids);
 if(matched.length!==ids.length)throw Error("Grup üyeliği değişti; listeyi yenileyin.");
 const before=[];
 for(const id of ids){const row=await store.entities[entity].get(id);if(row[field]!==definition_id)before.push({id,old:row[field]??null});}
 if(!before.length)throw Error("Seçilen kartların tamamında tanım zaten kayıtlı.");
 const batch=await store.entities.CatalogBulkChange.create({group_id,target_entity:entity,field,definition_id,reason:reason.trim(),changes:before,actor_id:user.id});
 for(const {id} of before)await saveCard(store,entity,{[field]:definition_id,master_change_batch_id:batch.id,master_change_reason:reason.trim()},id);
 return {id:batch.id,changed:before.length};
}
