import {masterGridFields} from "./master-grid.js";
export const assignmentKinds={Product:{brand_id:"brand",manufacturer_id:"manufacturer",extra_product_group_id:"extra_product_group",responsible_id:"responsible",representative_id:"representative"},Party:{party_group_id:"party_group",segment_id:"segment",chain_id:"chain",region_id:"region",representative_id:"representative"}};
export function validateGroupFilters(entity,filters,fields=masterGridFields[entity],{allowEmpty=false}={}){
 if(!fields||!Array.isArray(filters)||(!allowEmpty&&!filters.length)||filters.length>5)throw Error("1–5 grup koşulu gerekli.");
 return filters.map(rule=>{
  if(!rule||!Object.hasOwn(fields,rule.field)||!["eq","contains","gte","lte"].includes(rule.operator)||typeof rule.value!=="string"||!rule.value.trim()||rule.value.trim().length>150)throw Error("Geçersiz grup koşulu.");
  const value=rule.value.trim(),type=fields[rule.field];
  if(rule.operator==="contains"&&type!=="text")throw Error("İçerir yalnız metin alanlarında kullanılabilir.");
  if(["gte","lte"].includes(rule.operator)&&(type!=="number"||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)||!Number.isFinite(Number(value))))throw Error("Sayısal karşılaştırma değeri geçersiz.");
  return {field:rule.field,operator:rule.operator,value};
 });
}
