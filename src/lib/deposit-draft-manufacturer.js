export function shippingDate(value){
 if(value==null||value==="")return "";
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(Date.parse(value)).toISOString().slice(0,10)!==value)throw Error("Sevk tarihi geçersiz.");
 return value;
}
export function matchesManufacturer(product,id){return !id||product.manufacturer_id===id;}
export async function manufacturerSnapshot(store,id){
 if(!id)return {manufacturer_id:"",manufacturer_code:"",manufacturer_name:""};
 const row=await store.entities.CatalogDefinition.get(id);
 if(row.kind!=="manufacturer"||row.is_active!==true)throw Error("Etkin üretici gerekli.");
 return {manufacturer_id:row.id,manufacturer_code:row.code,manufacturer_name:row.name};
}
export function assertSqlManufacturer(db,company,id){
 if(!id)return;
 const row=db.prepare("SELECT id FROM records WHERE company_id=? AND entity='CatalogDefinition' AND id=? AND json_extract(data,'$.kind')='manufacturer' AND json_extract(data,'$.is_active')=1").get(company,id);
 if(!row)throw Error("Etkin üretici gerekli.");
}
