import {invoiceReportSource} from "./product-invoice-report.server.js";
import {periodStockJoin,periodStockProjection,registerPeriodStockFunctions,validReportDate} from "./product-period-report.server.js";
import {productTypes} from "./product-types.js";
import {productDefinitionKinds,productDefinitionFields} from "./product-definition-model.js";
import {masterGridScope,definitionNames} from "./master-grid.js";
import {validateGroupFilters} from "./catalog-groups.js";
const fold=value=>String(value??"").normalize("NFC").toLocaleLowerCase("tr-TR");
function query(db,user,criteria){
 const {entity,search="",filterKey="",filterValue="",sortKey="",descending=false}=criteria;
 const scope=masterGridScope(user,entity);
 const {fields,admin,activeOnly}=scope;
 for(const key of [filterKey,sortKey])if(key&&!Object.hasOwn(fields,key))throw Error("Ana veri sütunu yetkisi veya türü geçersiz.");
 db.function("efe_master_fold",{deterministic:true},fold);
 const quote=key=>'"'+key+'"';
 // Lookup aliases are fixed in code and restricted to the same company.
 const child=["ProductBarcode","ProductUnit","ProductPrice","ProductAlternative","ProductComposition","ProductAttributeValue"].includes(entity);
 const linked=(table,ref,field,extra="")=>`(SELECT json_extract(d.data,'$.${field}') FROM records d WHERE d.company_id=r.company_id AND d.entity='${table}' AND d.id=json_extract(r.data,'$.${ref}')${extra})`;
 const unitLink=ref=>`CASE WHEN coalesce(json_extract(r.data,'$.${ref}'),'')='' THEN ${linked("Product","product_id","unit")} ELSE ${linked("ProductUnit",ref,"unit"," AND json_extract(d.data,'$.product_id')=json_extract(r.data,'$.product_id')")} END`;
 const childProjection={attribute_code:linked("ProductAttributeDefinition","definition_id","code"),attribute_name:linked("ProductAttributeDefinition","definition_id","name"),reference_name:linked("Product","value_reference_id","name"),product_code:linked("Product","product_id","code"),product_name:linked("Product","product_id","name"),unit_name:unitLink("unit_id"),contained_name:`CASE WHEN json_extract(r.data,'$.contained_count') IS NULL THEN NULL ELSE ${unitLink("contained_unit_id")} END`,party_name:`CASE WHEN coalesce(json_extract(r.data,'$.party_id'),'')='' THEN 'Genel' ELSE ${linked("Party","party_id","legal_name")} END`,alternative_code:linked("Product","alternative_id","code"),alternative_name:linked("Product","alternative_id","name"),alternative_unit:linked("Product","alternative_id","unit"),component_code:linked("Product","component_id","code"),component_name:linked("Product","component_id","name"),component_unit:linked("Product","component_id","unit")};
 const stockReport=entity==="ProductStockReport",movementReport=entity==="ProductMovementReport",periodReport=entity==="ProductPeriodReport";
 const sourceEntity=stockReport||periodReport?"Product":movementReport?"StockMovement":entity;
 const physical="coalesce(m.qty_m,0)/1000.0";
 const stockProjection={physical_qty:physical,movement_count:"coalesce(m.n,0)",last_movement_date:"m.last_date",category_name:linked("CatalogDefinition","category_id","name"," AND json_extract(d.data,'$.kind')='category'"),brand_name:linked("CatalogDefinition","brand_id","name"," AND json_extract(d.data,'$.kind')='brand'"),stock_status:`CASE WHEN ${physical}<0 THEN 'Negatif' WHEN ${physical}=0 THEN 'Sıfır' WHEN json_extract(r.data,'$.min_stock')>0 AND ${physical}<json_extract(r.data,'$.min_stock') THEN 'Minimum altı' WHEN json_extract(r.data,'$.max_stock')>0 AND ${physical}>json_extract(r.data,'$.max_stock') THEN 'Maksimum üstü' ELSE 'Normal' END`};
 const movementProjection={product_code:linked("Product","product_id","code"),current_product_name:linked("Product","product_id","name"),current_unit:linked("Product","product_id","unit")};
 const periodProjection=periodStockProjection(stockProjection);
 if(periodReport)registerPeriodStockFunctions(db);
 const logisticsProjection=entity==="Vehicle"?{
  distributor_name:linked("OrganizationUnit","distributor_id","name"," AND json_extract(d.data,'$.kind')='distributor'"),
  default_driver_name:linked("Driver","default_driver_id","full_name"),
  warehouse_name:linked("Warehouse","warehouse_id","name"),
 }:entity==="Driver"?{
  distributor_name:linked("OrganizationUnit","distributor_id","name"," AND json_extract(d.data,'$.kind')='distributor'"),
 }:entity==="DistributionRoute"?{
  distributor_name:linked("OrganizationUnit","distributor_id","name"," AND json_extract(d.data,'$.kind')='distributor'"),
  region_name:linked("CatalogDefinition","region_id","name"," AND json_extract(d.data,'$.kind')='region'"),
  default_vehicle_plate:linked("Vehicle","default_vehicle_id","plate"),
  default_driver_name:linked("Driver","default_driver_id","full_name"),
  weekdays_text:"json_extract(r.data,'$.weekdays')",
  stop_count:"CASE WHEN EXISTS (SELECT 1 FROM records rs WHERE rs.company_id=r.company_id AND rs.entity='DistributionRouteStop' AND json_extract(rs.data,'$.route_id')=r.id AND json_extract(rs.data,'$.is_active')=1) THEN (SELECT count(*) FROM records rs WHERE rs.company_id=r.company_id AND rs.entity='DistributionRouteStop' AND json_extract(rs.data,'$.route_id')=r.id AND json_extract(rs.data,'$.is_active')=1) ELSE json_array_length(coalesce(json_extract(r.data,'$.stops'),'[]')) END",
 }:entity==="DistributionRouteStop"?{
  route_code:linked("DistributionRoute","route_id","code"),
  route_name:linked("DistributionRoute","route_id","name"),
  party_code:linked("Party","party_id","code"),
  party_name:linked("Party","party_id","legal_name"),
  address_label:"json_extract(r.data,'$.address_snapshot.label')",
  address_city:"json_extract(r.data,'$.address_snapshot.city')",
  address_district:"json_extract(r.data,'$.address_snapshot.district')",
 }: {};
 const projection=Object.keys(fields).map(key=>{
  const link=definitionNames[entity]?.[key];
  const value=periodReport&&Object.hasOwn(periodProjection,key)?periodProjection[key]:stockReport&&Object.hasOwn(stockProjection,key)?stockProjection[key]:movementReport&&Object.hasOwn(movementProjection,key)?movementProjection[key]:child&&Object.hasOwn(childProjection,key)?childProjection[key]:Object.hasOwn(logisticsProjection,key)?logisticsProjection[key]:entity==="Product"&&key==="distributor_name"?`(SELECT json_extract(d.data,'$.name') FROM records d WHERE d.company_id=r.company_id AND d.entity='OrganizationUnit' AND json_extract(d.data,'$.kind')='distributor' AND d.id=json_extract(r.data,'$.distributor_id'))`:link?`(SELECT json_extract(d.data,'$.name') FROM records d WHERE d.company_id=r.company_id AND d.entity='CatalogDefinition' AND d.id=json_extract(r.data,'$.${link}'))`:`json_extract(r.data,'$.${key}')`;
  return value+" AS "+quote(key);
 });
 const invoiceReport=["ProductInvoiceSummaryReport","ProductInvoiceLineReport","ProductPartyPerformanceReport","ProductRepresentativePerformanceReport","ProductSalesPeriodReport"].includes(entity);
 const fixed=[],fixedParams=[];
 if((periodReport||invoiceReport)&&(!criteria.report_from||!criteria.report_to))throw Error("Dönem raporu için iki tarih gerekli.");
 if(criteria.report_granularity!==undefined&&(entity!=="ProductSalesPeriodReport"||!["day","month"].includes(criteria.report_granularity)))throw Error("Satış raporu periyodu geçersiz.");
 if(criteria.report_group!==undefined&&(entity!=="ProductSalesPeriodReport"||!["detail","product","customer","representative","customer_product","representative_product","customer_representative"].includes(criteria.report_group)))throw Error("Satış raporu gruplaması geçersiz.");
 if(criteria.report_filters!==undefined&&entity!=="ProductSalesPeriodReport")throw Error("Satış raporu filtre kapsamı geçersiz.");
 if(criteria.report_from!==undefined||criteria.report_to!==undefined){
  if(!(movementReport||periodReport||invoiceReport)||!admin)throw Error("Rapor tarih kapsamı geçersiz.");
  const from=criteria.report_from,to=criteria.report_to;
  if((from!==undefined&&!validReportDate(from))||(to!==undefined&&!validReportDate(to))||(from&&to&&from>to))throw Error("Rapor tarih aralığı geçersiz.");
  if(movementReport&&from){fixed.push("json_extract(r.data,'$.movement_date')>=?");fixedParams.push(from);}
  if(movementReport&&to){fixed.push("json_extract(r.data,'$.movement_date')<=?");fixedParams.push(to);}
 }
 if(criteria.product_type_scope!==undefined){
  if(entity!=="Product"||!admin||!productTypes.includes(criteria.product_type_scope))throw Error("Ürün tipi kapsamı geçersiz.");
  fixed.push("json_extract(r.data,'$.product_type')=?");fixedParams.push(criteria.product_type_scope);
 }
 if(criteria.definition_kind){if(entity!=="CatalogDefinition"||!admin||!Object.hasOwn(productDefinitionKinds,criteria.definition_kind))throw Error("Ürün tanım kapsamı geçersiz.");fixed.push("json_extract(r.data,'$.kind')=?");fixedParams.push(criteria.definition_kind);}
 if(criteria.product_definition_id){
  if(entity!=="Product"||!admin)throw Error("Ürün tanım kapsamı geçersiz.");
  const def=db.prepare("SELECT json_extract(data,'$.kind') kind FROM records WHERE company_id=? AND entity='CatalogDefinition' AND id=?").get(user.company_id,criteria.product_definition_id);
  if(!def||!Object.hasOwn(productDefinitionFields,def.kind))throw Error("Ürün tanımı bulunamadı.");
  fixed.push("json_extract(r.data,'$."+productDefinitionFields[def.kind]+"')=?");fixedParams.push(criteria.product_definition_id);
 }
 const join=periodReport?periodStockJoin:stockReport?" LEFT JOIN (SELECT json_extract(data,'$.product_id') product_id,sum(CAST(round(coalesce(json_extract(data,'$.qty'),0)*1000) AS INTEGER)) qty_m,count(*) n,max(json_extract(data,'$.movement_date')) last_date FROM records WHERE company_id=? AND entity='StockMovement' GROUP BY json_extract(data,'$.product_id')) m ON m.product_id=r.id":"";
 const invoiceSource=invoiceReport?invoiceReportSource(db,user,criteria):null;
 const base=invoiceSource?invoiceSource.sql:`SELECT r.id,r.created_date,r.updated_date,${projection.join(",")}${admin?",r.data AS raw":""} FROM records r${join} WHERE r.company_id=? AND r.entity=?${activeOnly?" AND json_extract(r.data,'$.is_active')=1":""}${fixed.length?" AND "+fixed.join(" AND "):""}`;
 const where=[],params=invoiceSource?invoiceSource.params:[...(periodReport?[criteria.report_from,criteria.report_to,criteria.report_from,criteria.report_to,user.company_id]:stockReport?[user.company_id]:[]),user.company_id,sourceEntity,...fixedParams];
 const term=fold(search.trim()),filter=fold(filterValue.trim());
 const expressions=key=>fields[key]==="boolean"?[`efe_master_fold(${quote(key)})`,`CASE ${quote(key)} WHEN 1 THEN 'evet' WHEN 0 THEN 'hayır' ELSE '' END`]:[`efe_master_fold(${quote(key)})`];
 if(term){const terms=Object.keys(fields).flatMap(expressions);where.push("("+terms.map(c=>"instr("+c+",?)>0").join(" OR ")+")");params.push(...terms.map(()=>term));}
 if(filterKey&&filter){const terms=expressions(filterKey);where.push("("+terms.map(c=>c+"=?").join(" OR ")+")");params.push(...terms.map(()=>filter));}
 for(const {field,operator,value} of validateGroupFilters(entity,criteria.filters??[],fields,{allowEmpty:true})){
  if(operator==="gte"||operator==="lte"){const col=quote(field);where.push(`(typeof(${col}) IN ('integer','real') AND ${col}${operator==="gte"?">=":"<="}?)`);params.push(Number(value));}
  else {const terms=expressions(field);where.push("("+terms.map(c=>operator==="contains"?"instr("+c+",?)>0":c+"=?").join(" OR ")+")");params.push(...terms.map(()=>fold(value)));}
 }
 const source=" FROM ("+base+")"+(where.length?" WHERE "+where.join(" AND "):"");
 const order=sortKey?`${quote(sortKey)} IS NULL ASC,${fields[sortKey]==="text"?"efe_master_fold("+quote(sortKey)+")":quote(sortKey)} ${descending?"DESC":"ASC"},id ASC`:"created_date DESC,id ASC";
 const unpack=(row,exporting=false)=>{
  const values=Object.fromEntries(Object.entries(fields).map(([key,type])=>[key,type==="boolean"&&row[key]!=null?Boolean(row[key]):row[key]]));
  return exporting?values:{...(admin?JSON.parse(row.raw):{}),...values,id:row.id,created_date:row.created_date,updated_date:row.updated_date};
 };
 return {source,params,order,unpack};
}
export function readMasterGrid(db,user,criteria){
 const q=query(db,user,criteria),limit=criteria.limit,offset=criteria.offset;
 if(!Number.isInteger(limit)||limit<1||limit>500||!Number.isSafeInteger(offset)||offset<0)throw Error("Sayfa geçersiz.");
 const total=db.prepare("SELECT count(*) AS total"+q.source).get(...q.params).total;
 const start=Math.min(offset,Math.max(0,Math.ceil(total/limit)-1)*limit);
 const rows=db.prepare("SELECT *"+q.source+" ORDER BY "+q.order+" LIMIT ? OFFSET ?").all(...q.params,limit,start).map(row=>q.unpack(row));
 return {rows,total,offset:start};
}
export function masterExportBatches(db,user,criteria){
 const q=query(db,user,criteria),statement=db.prepare("SELECT *"+q.source+" ORDER BY "+q.order+" LIMIT ? OFFSET ?");
 let offset=0;
 return count=>{
  if(!Number.isInteger(count)||count<1||count>2048)throw Error("CSV parçası geçersiz.");
  const rows=statement.all(...q.params,count,offset);
  offset+=rows.length;
  return rows.map(row=>q.unpack(row,true));
 };
}

export function masterGroupMemberIds(db,user,criteria,ids){
 const q=query(db,user,criteria);
 if(!Array.isArray(ids)||!ids.length||ids.length>100||new Set(ids).size!==ids.length)throw Error("1–100 benzersiz kart seçin.");
 return db.prepare("SELECT id FROM (SELECT id"+q.source+") WHERE id IN ("+ids.map(()=>"?").join(",")+")").all(...q.params,...ids).map(r=>r.id);
}
