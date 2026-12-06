const linked={ProductAttributeDefinition:[],CatalogDefinition:[],OrganizationUnit:[],Product:["ProductUnit","ProductBarcode","ProductPrice","ProductAlternative","ProductSupplier","ProductComposition","ProductAttributeValue","BillOfMaterials"],Party:["PartyAddress","PartyContact","ProductPrice","ProductSupplier","RepresentativePlan"]};
const fields={
 ProductAttributeDefinition:["code","name","value_type","options_text","is_active"],
 ProductAttributeValue:["product_id","definition_id","value_type","value_text","value_number","value_boolean","value_reference_id","is_active"],
 CatalogDefinition:["kind","code","name","parent_id","is_active"],
 OrganizationUnit:["kind","tracking_no","code","name","legal_name","parent_id","bank_id","city","district","country","special_code","is_active","revision","application_area","group_code","extra_group_code","level_group1","level_group2","management_hierarchy1","management_hierarchy2","task_mail_result"],
 Product:["product_level1_id","product_level2_id","tracking_no","distributor_id","oem_code","external_code","center_code","special_code","application_area","gtip","master_change_batch_id","code","name","short_name","unit","category_id","subcategory_id","product_group_id","brand_id","manufacturer_id","extra_product_group_id","responsible_id","representative_id","barcode","manufacturer_code","description","purchase_price","selling_price","vat_rate","serial_required","min_stock","safety_stock","max_stock","shelf_life_days","is_active","width_mm","length_mm","height_mm","gross_weight_g","net_weight_g","content_ml","packaging_type"],
 ProductUnit:["product_id","unit","factor","is_active","width_mm","length_mm","height_mm","gross_weight_g","net_weight_g","content_ml","packaging_type"],
 ProductBarcode:["product_id","barcode","unit_id","is_active"],
 ProductPrice:["product_id","name","party_id","unit_id","currency","valid_from","valid_to","min_qty","unit_price","discount_rate","is_active"],
 ProductAlternative:["product_id","alternative_id","is_active","note"],
 ProductComposition:["product_id","component_id","kind","qty","is_active"],
 ProductSupplier:["product_id","party_id","supplier_code","unit","lead_days","is_active"],
 BillOfMaterials:["product_id","revision","output_qty","lines"],
 Party:["master_change_batch_id","code","legal_name","short_name","party_type","is_active","payment_term_days","credit_limit","default_currency","default_payment_method","allow_tl_cash","allow_tl_bank_transfer","allow_tl_card","default_discount_rate","party_group_id","segment_id","chain_id","representative_id","region_id"],
 PartyAddress:["party_id","label","address_type","country","city","district","is_default","is_active"],
 PartyContact:["party_id","title","is_primary","is_active"],
 RepresentativePlan:["party_id","representative_id","valid_from","valid_to","is_active"],
};
const privateFields={
 OrganizationUnit:["contact_name","address","address2","postal_code","phone","phone2","phone3","fax","fax2","fax3","email","email2","email3","website","tax_office","tax_number","description"],
 Party:["tax_number","tax_office","billing_address","shipping_address","phone","email","contact_name","contact_person","tckn","vkn"],
 PartyAddress:["address","neighborhood","postal_code"],
 PartyContact:["full_name","phone","email"],
};
function parse(raw){
  if(typeof raw!=="string")return {};
  try{const value=JSON.parse(raw);return value&&typeof value==="object"&&!Array.isArray(value)?value:{};}catch{return {};}
}
function publicValue(key,value){
  if(key==="lines"&&Array.isArray(value))return value.map(line=>({product_id:line?.product_id??null,qty:line?.qty??null,component_bom_id:line?.component_bom_id??null}));
  return value==null||["string","number","boolean"].includes(typeof value)?value??null:"[yapısal değer]";
}
function changesFor(row){
  const before=parse(row.before_json),after=parse(row.after_json);
  const changes=[];
  for(const key of fields[row.entity]??[]){
    const a=publicValue(key,before[key]),b=publicValue(key,after[key]);
    if(JSON.stringify(a)!==JSON.stringify(b))changes.push({field:key,before:a,after:b});
  }
  for(const key of privateFields[row.entity]??[]){
    if(JSON.stringify(before[key])!==JSON.stringify(after[key]))changes.push({field:key,masked:true});
  }
  return changes;
}
export function cardAuditPage(db,company,{entity,record_id,before,action="all"}){
  if(!Object.hasOwn(linked,entity))throw new Error("Kart türü geçersiz.");
  if(!["all","create","update","delete"].includes(action))throw new Error("İşlem türü geçersiz.");
  if(before!==undefined&&(!/^\d{1,19}$/.test(before)||BigInt(before)>9223372036854775807n))throw new Error("Sayfa anahtarı geçersiz.");
  const related=linked[entity],key=entity==="Product"?"product_id":"party_id";
  const extract=(column,field)=>"CASE WHEN json_valid(a."+column+") THEN json_extract(a."+column+",'$."+field+"') ELSE NULL END";
  const matches=[extract("before_json",key)+"=?",extract("after_json",key)+"=?"];
  const args=[company,entity,record_id,...related,record_id,record_id];
  if(entity==="Product"){
    matches.push("(a.entity IN ('ProductAlternative','ProductComposition') AND ("+extract("before_json","alternative_id")+"=? OR "+extract("after_json","alternative_id")+"=?))");
    args.push(record_id,record_id);
    matches.push("(a.entity='ProductComposition' AND ("+extract("before_json","component_id")+"=? OR "+extract("after_json","component_id")+"=?))");args.push(record_id,record_id);
  }
  const clauses=["a.company_id=?","((a.entity=? AND a.record_id=?) OR (a.entity IN ("+related.map(()=>"?").join(",")+") AND ("+matches.join(" OR ")+")))"];
  if(before!==undefined){clauses.push("a.id < CAST(? AS INTEGER)");args.push(before);}
  if(action!=="all"){clauses.push("a.action=?");args.push(action);}
  const size=50;
  const rows=db.prepare("SELECT CAST(a.id AS TEXT) AS id,a.actor_id,u.full_name AS actor_name,a.entity,a.record_id,a.action,a.created_date,a.before_json,a.after_json FROM audit_log a LEFT JOIN users u ON u.id=a.actor_id AND u.company_id=a.company_id WHERE "+clauses.join(" AND ")+" ORDER BY a.id DESC LIMIT ?").all(...args,size+1);
  const more=rows.length>size;
  if(more)rows.pop();
  return {rows:rows.map(row=>{
    const after=parse(row.after_json),reason=after.master_change_batch_id&&after.master_change_batch_id!==parse(row.before_json).master_change_batch_id?after.master_change_reason??null:typeof after.reason==="string"?after.reason:null;
    return {id:row.id,actor_id:row.actor_id,actor_name:row.actor_name,entity:row.entity,record_id:row.record_id,action:row.action,created_date:row.created_date,changes:changesFor(row),reason};
  }),next:more?rows.at(-1).id:null};
}
