import {permits,recordPermissions} from "./permissions.js";
const text=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"text"]));
const number=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"number"]));
const flag=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"boolean"]));
export const masterGridFields={
 Product:{...text("code name short_name category_name subcategory_name product_group_name brand_name manufacturer_name extra_product_group_name product_level1_name product_level2_name responsible_name representative_name barcode unit product_type distributor_name oem_code external_code center_code special_code application_area gtip"),...number("tracking_no purchase_price selling_price vat_rate min_stock safety_stock max_stock shelf_life_days"),...flag("serial_required is_active")},
 Party:{...text("code legal_name short_name party_type party_group_name segment_name chain_name representative_name region_name"),...number("payment_term_days credit_limit"),...flag("is_active")},
 CatalogDefinition:{...text("kind code name parent_name"),...flag("is_active")},
};
const publicKeys={
 Product:["code","name","short_name","unit","product_type","selling_price","vat_rate","serial_required","is_active"],
 Party:["code","legal_name","short_name","party_type","payment_term_days","is_active"],
};
export const definitionNames={
 Product:{category_name:"category_id",subcategory_name:"subcategory_id",product_group_name:"product_group_id",brand_name:"brand_id",manufacturer_name:"manufacturer_id",extra_product_group_name:"extra_product_group_id",product_level1_name:"product_level1_id",product_level2_name:"product_level2_id",responsible_name:"responsible_id",representative_name:"representative_id"},
 Party:{party_group_name:"party_group_id",segment_name:"segment_id",chain_name:"chain_id",representative_name:"representative_id",region_name:"region_id"},
 CatalogDefinition:{parent_name:"parent_id"},
};
export function masterGridScope(user,entity){
 if(!Object.hasOwn(masterGridFields,entity)||!permits(user,...[recordPermissions[entity]].flat()))throw new Error("Ana veri erişim yetkisi gerekli.");
 const admin=permits(user,"system:admin"),financial=permits(user,"ledger:read","cash:read","purchase:read");
 const fields=masterGridFields[entity];
 return {fields:admin||financial?fields:Object.fromEntries(publicKeys[entity].map(k=>[k,fields[k]])),activeOnly:!admin&&!financial,admin};
}
