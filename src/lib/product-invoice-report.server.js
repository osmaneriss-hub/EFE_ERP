import {registerPeriodStockFunctions} from "./product-period-report.server.js";
import {fmt,divRound} from "./money.server.js";

const qty=source=>"CASE WHEN json_type("+source+",'$.qty') IN ('integer','real') THEN efe_period_milli(json_extract("+source+",'$.qty')) END";
const amount=(source,key)=>{const path="'$."+key+"'";return "CASE WHEN json_type("+source+","+path+") IN ('integer','real') THEN efe_period_cents(json_extract("+source+","+path+")) END";};
const between=date=>"efe_period_date("+date+")=1 AND "+date+" BETWEEN ? AND ?";
const snap="json_type(i.data,'$.representative_snapshot')='object'";
const repId="CASE WHEN "+snap+" THEN coalesce(json_extract(i.data,'$.representative_snapshot.representative_id'),'__unassigned__') ELSE '__legacy__' END";
const repName="CASE WHEN "+snap+" THEN coalesce(json_extract(i.data,'$.representative_snapshot.representative_name'),'Temsilci adı kaydedilmemiş') ELSE 'Eski / doğrulanmamış belge' END";
const repStatus="CASE WHEN "+snap+" THEN CASE WHEN json_extract(i.data,'$.representative_snapshot.representative_id') IS NULL THEN 'Temsilci atanmamış' ELSE 'Belge anı kayıtlı' END ELSE 'Eski / doğrulanmamış belge' END";
function eventSelect(source,type,date,sign,condition,missingDate="0"){
 return "SELECT doc_id||':"+type+":'||line_index id,created_date,updated_date,'"+type+"' event_type,doc_id,doc_no,source_doc_no,"+
 date+" event_date,party_id,party_name,delivery_city,delivery_district,representative_id,representative_name,representative_status,invoice_type,document_status,currency,product_id,product_name,"+
 "qty_m,net_c,vat_c,gross_c,cost_c,"+sign+" event_sign,"+missingDate+" missing_event_date,missing_source FROM "+source+" WHERE "+condition;
}
function buildEvents(user,from,to){
 const salesInvoice="sales_invoice_lines AS (SELECT i.id doc_id,CAST(j.key AS TEXT) line_index,i.created_date,i.updated_date,"+
 "json_extract(i.data,'$.doc_no') doc_no,json_extract(i.data,'$.doc_no') source_doc_no,json_extract(i.data,'$.invoice_date') invoice_date,"+
 "json_extract(i.data,'$.cancel_date') cancel_date,json_extract(i.data,'$.status') status,json_extract(i.data,'$.invoice_type') invoice_type,json_extract(i.data,'$.status') document_status,json_extract(i.data,'$.party_id') party_id,"+
 "json_extract(i.data,'$.party_name') party_name,json_extract(i.data,'$.delivery_address_snapshot.city') delivery_city,json_extract(i.data,'$.delivery_address_snapshot.district') delivery_district,"+repId+" representative_id,"+repName+" representative_name,"+repStatus+" representative_status,"+
 "coalesce(json_extract(i.data,'$.currency'),'TRY') currency,json_extract(j.value,'$.product_id') product_id,json_extract(j.value,'$.product_name') product_name,"+
 qty("j.value")+" qty_m,"+amount("j.value","line_net")+" net_c,"+amount("j.value","line_vat")+" vat_c,"+
 amount("j.value","line_gross")+" gross_c,"+amount("j.value","line_cost_total")+" cost_c,0 missing_source "+
 "FROM records i JOIN json_each(i.data,'$.lines') j WHERE i.company_id=? AND i.entity='SalesInvoice' "+
 "AND json_extract(i.data,'$.status') IN ('posted','cancelled') AND j.type='object')";
 const salesReturn="sales_return_lines AS (SELECT r.id doc_id,CAST(j.key AS TEXT) line_index,r.created_date,r.updated_date,"+
 "json_extract(r.data,'$.doc_no') doc_no,coalesce(json_extract(r.data,'$.invoice_no'),json_extract(i.data,'$.doc_no')) source_doc_no,"+
 "json_extract(r.data,'$.return_date') return_date,json_extract(r.data,'$.reversal_date') reversal_date,json_extract(r.data,'$.status') status,json_extract(i.data,'$.invoice_type') invoice_type,json_extract(r.data,'$.status') document_status,"+
 "json_extract(r.data,'$.party_id') party_id,json_extract(r.data,'$.party_name') party_name,json_extract(i.data,'$.delivery_address_snapshot.city') delivery_city,json_extract(i.data,'$.delivery_address_snapshot.district') delivery_district,"+
 "CASE WHEN i.id IS NULL THEN '__legacy__' ELSE "+repId+" END representative_id,"+
 "CASE WHEN i.id IS NULL THEN 'Eski / doğrulanmamış belge' ELSE "+repName+" END representative_name,"+
 "CASE WHEN i.id IS NULL THEN 'Kaynak fatura yok' ELSE "+repStatus+" END representative_status,"+
 "coalesce(json_extract(i.data,'$.currency'),'TRY') currency,json_extract(j.value,'$.product_id') product_id,json_extract(j.value,'$.product_name') product_name,"+
 qty("j.value")+" qty_m,"+amount("j.value","line_net")+" net_c,"+amount("j.value","line_vat")+" vat_c,"+
 amount("j.value","line_gross")+" gross_c,"+amount("j.value","line_cost_total")+" cost_c,CASE WHEN i.id IS NULL THEN 1 ELSE 0 END missing_source "+
 "FROM records r LEFT JOIN records i ON i.company_id=r.company_id AND i.entity='SalesInvoice' AND i.id=json_extract(r.data,'$.invoice_id') "+
 "JOIN json_each(r.data,'$.lines') j WHERE r.company_id=? AND r.entity='SalesReturn' "+
 "AND json_extract(r.data,'$.status') IN ('posted','reversed') AND j.type='object')";
 const purchaseInvoice="purchase_invoice_lines AS (SELECT i.id doc_id,CAST(j.key AS TEXT) line_index,i.created_date,i.updated_date,"+
 "json_extract(i.data,'$.doc_no') doc_no,json_extract(i.data,'$.doc_no') source_doc_no,json_extract(i.data,'$.invoice_date') invoice_date,"+
 "json_extract(i.data,'$.status') status,json_extract(i.data,'$.invoice_type') invoice_type,json_extract(i.data,'$.status') document_status,json_extract(i.data,'$.party_id') party_id,json_extract(i.data,'$.party_name') party_name,NULL delivery_city,NULL delivery_district,"+
 "'__not_applicable__' representative_id,'Uygulanmaz' representative_name,'Uygulanmaz' representative_status,coalesce(json_extract(i.data,'$.currency'),'TRY') currency,"+
 "json_extract(j.value,'$.product_id') product_id,json_extract(j.value,'$.product_name') product_name,"+qty("j.value")+" qty_m,"+
 amount("j.value","line_net")+" net_c,"+amount("j.value","line_vat")+" vat_c,"+amount("j.value","line_gross")+" gross_c,NULL cost_c,0 missing_source "+
 "FROM records i JOIN json_each(i.data,'$.lines') j WHERE i.company_id=? AND i.entity='PurchaseInvoice' "+
 "AND json_extract(i.data,'$.status')='posted' AND j.type='object')";
 const pLine="json_extract(i.data,'$.lines[' || CAST(json_extract(r.data,'$.line_index') AS TEXT) || ']')";
 const purchaseReturn="purchase_return_lines AS (SELECT r.id doc_id,coalesce(CAST(json_extract(r.data,'$.line_index') AS TEXT),'0') line_index,r.created_date,r.updated_date,"+
 "json_extract(r.data,'$.doc_no') doc_no,coalesce(json_extract(r.data,'$.invoice_no'),json_extract(i.data,'$.doc_no')) source_doc_no,"+
 "json_extract(r.data,'$.return_date') return_date,json_extract(r.data,'$.status') status,json_extract(i.data,'$.invoice_type') invoice_type,json_extract(r.data,'$.status') document_status,json_extract(r.data,'$.party_id') party_id,json_extract(r.data,'$.party_name') party_name,NULL delivery_city,NULL delivery_district,"+
 "'__not_applicable__' representative_id,'Uygulanmaz' representative_name,'Uygulanmaz' representative_status,coalesce(json_extract(i.data,'$.currency'),'TRY') currency,"+
 "json_extract("+pLine+",'$.product_id') product_id,json_extract("+pLine+",'$.product_name') product_name,"+qty("r.data")+" qty_m,"+
 amount("r.data","total_net")+" net_c,"+amount("r.data","total_vat")+" vat_c,"+amount("r.data","total_gross")+" gross_c,NULL cost_c,"+
 "CASE WHEN i.id IS NULL OR json_extract("+pLine+",'$.product_id') IS NULL THEN 1 ELSE 0 END missing_source "+
 "FROM records r LEFT JOIN records i ON i.company_id=r.company_id AND i.entity='PurchaseInvoice' AND i.id=json_extract(r.data,'$.invoice_id') "+
 "WHERE r.company_id=? AND r.entity='PurchaseReturn' AND json_extract(r.data,'$.status')='posted')";
 const issue="SELECT doc_id||':sales_cancel_date_missing:'||line_index id,created_date,updated_date,'sales_cancel_date_missing' event_type,"+
 "doc_id,doc_no,source_doc_no,invoice_date event_date,party_id,party_name,delivery_city,delivery_district,representative_id,representative_name,representative_status,invoice_type,document_status,currency,"+
 "product_id,product_name,NULL qty_m,NULL net_c,NULL vat_c,NULL gross_c,NULL cost_c,0 event_sign,1 missing_event_date,0 missing_source "+
 "FROM sales_invoice_lines WHERE status='cancelled' AND efe_period_date(cancel_date)=0 AND "+between("invoice_date");
 const events=[
  eventSelect("sales_invoice_lines","sale","invoice_date",1,between("invoice_date")+" AND (status='posted' OR (status='cancelled' AND efe_period_date(cancel_date)=1))"),
  eventSelect("sales_invoice_lines","sales_cancel","cancel_date",-1,"status='cancelled' AND "+between("cancel_date")),
  issue,
  eventSelect("sales_return_lines","sales_return","return_date",-1,between("return_date"),"CASE WHEN status='reversed' AND efe_period_date(reversal_date)=0 THEN 1 ELSE 0 END"),
  eventSelect("sales_return_lines","sales_return_reversal","reversal_date",1,"status='reversed' AND "+between("reversal_date")),
  eventSelect("purchase_invoice_lines","purchase","invoice_date",1,between("invoice_date")),
  eventSelect("purchase_return_lines","purchase_return","return_date",-1,between("return_date"))
 ].join(" UNION ALL ");
 const cte="WITH "+salesInvoice+","+salesReturn+","+purchaseInvoice+","+purchaseReturn+",events AS ("+events+")";
 return {cte,params:[user.company_id,user.company_id,user.company_id,user.company_id,from,to,from,to,from,to,from,to,from,to,from,to,from,to]};
}
const salesKinds="('sale','sales_return','sales_return_reversal','sales_cancel')";
const salesRows="('sale','sales_return','sales_return_reversal','sales_cancel','sales_cancel_date_missing')";
const sum=(condition,expression)=>"sum(CASE WHEN "+condition+" THEN "+expression+" ELSE 0 END)";
const count=condition=>sum(condition,"1");
function aggregates(alias,withPurchases){
 const s=alias+".event_type";
 const sales= s+" IN "+salesKinds;
 const purchase=s+" IN ('purchase','purchase_return')";
 const cols=[
  sum(s+"='sale'","coalesce("+alias+".qty_m,0)")+" sales_qty_m",
  sum(s+"='sales_return'","coalesce("+alias+".qty_m,0)")+" sales_return_qty_m",
  sum(s+"='sales_return_reversal'","coalesce("+alias+".qty_m,0)")+" sales_return_reversal_qty_m",
  sum(s+"='sales_cancel'","coalesce("+alias+".qty_m,0)")+" sales_cancel_qty_m",
  sum(sales,"coalesce("+alias+".qty_m,0)*"+alias+".event_sign")+" net_sales_qty_m",
  sum(s+"='sale'","coalesce("+alias+".net_c,0)")+" sales_net_c",
  sum(s+"='sales_return'","coalesce("+alias+".net_c,0)")+" sales_return_net_c",
  sum(s+"='sales_return_reversal'","coalesce("+alias+".net_c,0)")+" sales_return_reversal_net_c",
  sum(s+"='sales_cancel'","coalesce("+alias+".net_c,0)")+" sales_cancel_net_c",
  sum(sales,"coalesce("+alias+".net_c,0)*"+alias+".event_sign")+" net_sales_net_c",
  sum(s+"='sale'","coalesce("+alias+".cost_c,0)")+" sales_cost_c",
  sum(s+"='sales_return'","coalesce("+alias+".cost_c,0)")+" sales_return_cost_c",
  sum(s+"='sales_return_reversal'","coalesce("+alias+".cost_c,0)")+" sales_return_reversal_cost_c",
  sum(s+"='sales_cancel'","coalesce("+alias+".cost_c,0)")+" sales_cancel_cost_c",
  sum(sales,"coalesce("+alias+".cost_c,0)*"+alias+".event_sign")+" net_sales_cost_c",
  count(s+"='sale'")+" sales_invoice_lines",
  count(s+"='sales_return'")+" sales_return_lines",
  count(s+"='sales_return_reversal'")+" sales_return_reversal_lines",
  count(s+"='sales_cancel'")+" sales_cancel_lines",
  count(sales+" AND "+alias+".net_c IS NULL")+" missing_sales_amount_count",
  count(sales+" AND "+alias+".qty_m IS NULL")+" missing_sales_qty_count",
  count(sales+" AND "+alias+".cost_c IS NULL")+" missing_sales_cost_count",
  count(alias+".missing_event_date>0")+" missing_event_date_count",
  count(alias+".missing_source>0")+" missing_source_count"
 ];
 if(withPurchases)cols.push(
  sum(s+"='purchase'","coalesce("+alias+".qty_m,0)")+" purchase_qty_m",
  sum(s+"='purchase_return'","coalesce("+alias+".qty_m,0)")+" purchase_return_qty_m",
  sum(purchase,"coalesce("+alias+".qty_m,0)*"+alias+".event_sign")+" net_purchase_qty_m",
  sum(s+"='purchase'","coalesce("+alias+".net_c,0)")+" purchase_net_c",
  sum(s+"='purchase_return'","coalesce("+alias+".net_c,0)")+" purchase_return_net_c",
  sum(purchase,"coalesce("+alias+".net_c,0)*"+alias+".event_sign")+" net_purchase_net_c",
  count(purchase+" AND "+alias+".net_c IS NULL")+" missing_purchase_amount_count",
  count(purchase+" AND "+alias+".qty_m IS NULL")+" missing_purchase_qty_count",
  count(s+"='purchase'")+" purchase_invoice_lines",
  count(s+"='purchase_return'")+" purchase_return_lines"
 );
 if(!withPurchases)cols.push("0 missing_purchase_amount_count","0 missing_purchase_qty_count");
 return cols.join(",");
}
const money=(alias,col,missing)=>"CASE WHEN "+missing+">0 THEN NULL ELSE efe_period_money(coalesce("+alias+"."+col+",0)) END";
const quantity=(alias,col,missing)=>"CASE WHEN "+missing+">0 THEN NULL ELSE efe_period_qty(coalesce("+alias+"."+col+",0)) END";
function status(alias){
 return "CASE WHEN coalesce("+alias+".missing_event_date_count,0)>0 THEN 'Tarih belirsiz / mutabakat gerekli' "+
 "WHEN coalesce("+alias+".missing_source_count,0)>0 THEN 'Kaynak fatura eksik' "+
 "WHEN coalesce("+alias+".missing_sales_cost_count,0)>0 THEN 'Satış maliyeti eksik' "+
 "WHEN coalesce("+alias+".missing_sales_amount_count,0)+coalesce("+alias+".missing_purchase_amount_count,0)>0 THEN 'Belge tutarı eksik' "+
 "WHEN coalesce("+alias+".missing_sales_qty_count,0)+coalesce("+alias+".missing_purchase_qty_count,0)>0 THEN 'Belge miktarı eksik' ELSE 'Kayıtlı hareketler' END";
}
function productSummary(){
 const nSales="coalesce(a.missing_sales_amount_count,0)+coalesce(a.missing_event_date_count,0)";
 const nCost="coalesce(a.missing_sales_cost_count,0)+coalesce(a.missing_event_date_count,0)";
 const nQty="coalesce(a.missing_sales_qty_count,0)+coalesce(a.missing_event_date_count,0)";
 const nPurchase="coalesce(a.missing_purchase_amount_count,0)";
 const nPurchaseQty="coalesce(a.missing_purchase_qty_count,0)";
 const profitMissing="("+nSales+")+("+nCost+")";
 return "SELECT ? period_from,? period_to,p.id,p.created_date,p.updated_date,json_extract(p.data,'$.code') code,"+
 "json_extract(p.data,'$.name') name,json_extract(p.data,'$.unit') unit,"+
 "(SELECT json_extract(d.data,'$.name') FROM records d WHERE d.company_id=p.company_id AND d.entity='CatalogDefinition' AND d.id=json_extract(p.data,'$.category_id') AND json_extract(d.data,'$.kind')='category') category_name,"+
 "(SELECT json_extract(d.data,'$.name') FROM records d WHERE d.company_id=p.company_id AND d.entity='CatalogDefinition' AND d.id=json_extract(p.data,'$.brand_id') AND json_extract(d.data,'$.kind')='brand') brand_name,"+
 "json_extract(p.data,'$.is_active') is_active,"+
 quantity("a","sales_qty_m","coalesce(a.missing_sales_qty_count,0)")+" sales_qty,"+
 quantity("a","sales_return_qty_m","coalesce(a.missing_sales_qty_count,0)")+" sales_return_qty,"+
 quantity("a","sales_return_reversal_qty_m","coalesce(a.missing_sales_qty_count,0)")+" sales_return_reversal_qty,"+
 quantity("a","sales_cancel_qty_m","coalesce(a.missing_sales_qty_count,0)")+" sales_cancel_qty,"+
 quantity("a","net_sales_qty_m",nQty)+" net_sales_qty,"+
 money("a","sales_net_c","coalesce(a.missing_sales_amount_count,0)")+" sales_net,"+
 money("a","sales_return_net_c","coalesce(a.missing_sales_amount_count,0)")+" sales_return_net,"+
 money("a","sales_return_reversal_net_c","coalesce(a.missing_sales_amount_count,0)")+" sales_return_reversal_net,"+
 money("a","sales_cancel_net_c","coalesce(a.missing_sales_amount_count,0)")+" sales_cancel_net,"+
 money("a","net_sales_net_c",nSales)+" net_sales_net,"+
 money("a","sales_cost_c","coalesce(a.missing_sales_cost_count,0)")+" sales_cost,"+
 money("a","sales_return_cost_c","coalesce(a.missing_sales_cost_count,0)")+" sales_return_cost,"+
 money("a","sales_return_reversal_cost_c","coalesce(a.missing_sales_cost_count,0)")+" sales_return_reversal_cost,"+
 money("a","sales_cancel_cost_c","coalesce(a.missing_sales_cost_count,0)")+" sales_cancel_cost,"+
 money("a","net_sales_cost_c",nCost)+" net_sales_cost,"+
 "CASE WHEN "+profitMissing+">0 THEN NULL ELSE efe_period_money(coalesce(a.net_sales_net_c,0)-coalesce(a.net_sales_cost_c,0)) END gross_profit,"+
 "CASE WHEN "+profitMissing+">0 THEN NULL ELSE efe_invoice_margin(coalesce(a.net_sales_net_c,0),coalesce(a.net_sales_cost_c,0)) END margin_pct,"+
 quantity("a","purchase_qty_m","coalesce(a.missing_purchase_qty_count,0)")+" purchase_qty,"+
 quantity("a","purchase_return_qty_m","coalesce(a.missing_purchase_qty_count,0)")+" purchase_return_qty,"+
 quantity("a","net_purchase_qty_m",nPurchaseQty)+" net_purchase_qty,"+
 money("a","purchase_net_c","coalesce(a.missing_purchase_amount_count,0)")+" purchase_net,"+
 money("a","purchase_return_net_c","coalesce(a.missing_purchase_amount_count,0)")+" purchase_return_net,"+
 money("a","net_purchase_net_c",nPurchase)+" net_purchase_net,"+
 "coalesce(a.sales_invoice_lines,0) sales_invoice_lines,coalesce(a.sales_return_lines,0) sales_return_lines,"+
 "coalesce(a.sales_return_reversal_lines,0) sales_return_reversal_lines,coalesce(a.sales_cancel_lines,0) sales_cancel_lines,"+
 "coalesce(a.purchase_invoice_lines,0) purchase_invoice_lines,coalesce(a.purchase_return_lines,0) purchase_return_lines,"+
 "coalesce(a.missing_sales_cost_count,0) missing_cost_count,"+
 "coalesce(a.missing_sales_amount_count,0)+coalesce(a.missing_purchase_amount_count,0) missing_amount_count,"+
 "coalesce(a.missing_sales_qty_count,0)+coalesce(a.missing_purchase_qty_count,0) missing_qty_count,"+
 "coalesce(a.missing_event_date_count,0) missing_event_date_count,coalesce(a.missing_source_count,0) missing_source_count,"+
 status("a")+" data_status,p.data raw FROM records p LEFT JOIN (SELECT product_id,"+aggregates("e",true)+
 " FROM events e GROUP BY product_id) a ON a.product_id=p.id WHERE p.company_id=? AND p.entity='Product'";
}
function reportEventSource(user,filters={}){
 const active=Object.entries(filters).filter(([,value])=>typeof value==="string"&&value.trim());
 if(!active.length)return {sql:"SELECT ev.* FROM events ev",params:[]};
 const where=[],params=[user.company_id,user.company_id];
 const contains=(expression,value)=>{where.push("instr(efe_master_fold(coalesce("+expression+",'')),efe_master_fold(?))>0");params.push(value.trim());};
 const exact=(expression,value)=>{where.push(expression+"=?");params.push(value);};
 const exactFold=(expression,value)=>{where.push("efe_master_fold(coalesce("+expression+",''))=efe_master_fold(?)");params.push(value.trim());};
 const definition=(alias,field,kind,value)=>{
  where.push("EXISTS (SELECT 1 FROM records d WHERE d.company_id="+alias+".company_id AND d.entity='CatalogDefinition' AND d.id=json_extract("+alias+".data,'$."+field+"') AND json_extract(d.data,'$.kind')='"+kind+"' AND (instr(efe_master_fold(coalesce(json_extract(d.data,'$.code'),'')),efe_master_fold(?))>0 OR instr(efe_master_fold(coalesce(json_extract(d.data,'$.name'),'')),efe_master_fold(?))>0))");
  params.push(value.trim(),value.trim());
 };
 const f=filters;
 if(f.party_code)exactFold("json_extract(fc.data,'$.code')",f.party_code);
 if(f.party_type)exact("json_extract(fc.data,'$.party_type')",f.party_type);
 for(const [key,field,kind] of [["party_group","party_group_id","party_group"],["segment","segment_id","segment"],["chain","chain_id","chain"],["region","region_id","region"]])if(f[key])definition("fc",field,kind,f[key]);
 if(f.representative){
  where.push("(instr(efe_master_fold(coalesce(ev.representative_name,'')),efe_master_fold(?))>0 OR EXISTS (SELECT 1 FROM records d WHERE d.company_id=fp.company_id AND d.entity='CatalogDefinition' AND d.id=ev.representative_id AND json_extract(d.data,'$.kind')='representative' AND (instr(efe_master_fold(coalesce(json_extract(d.data,'$.code'),'')),efe_master_fold(?))>0 OR instr(efe_master_fold(coalesce(json_extract(d.data,'$.name'),'')),efe_master_fold(?))>0)))");
  params.push(f.representative.trim(),f.representative.trim(),f.representative.trim());
 }
 if(f.product_code)exactFold("json_extract(fp.data,'$.code')",f.product_code);
 if(f.product_type)exact("json_extract(fp.data,'$.product_type')",f.product_type);
 for(const [key,field,kind] of [["category","category_id","category"],["subcategory","subcategory_id","subcategory"],["product_group","product_group_id","product_group"],["brand","brand_id","brand"],["manufacturer","manufacturer_id","manufacturer"]])if(f[key])definition("fp",field,kind,f[key]);
 if(f.distributor){
  where.push("EXISTS (SELECT 1 FROM records d WHERE d.company_id=fp.company_id AND d.entity='OrganizationUnit' AND d.id=json_extract(fp.data,'$.distributor_id') AND json_extract(d.data,'$.kind')='distributor' AND (instr(efe_master_fold(coalesce(json_extract(d.data,'$.code'),'')),efe_master_fold(?))>0 OR instr(efe_master_fold(coalesce(json_extract(d.data,'$.name'),'')),efe_master_fold(?))>0))");
  params.push(f.distributor.trim(),f.distributor.trim());
 }
 if(f.delivery_city)contains("ev.delivery_city",f.delivery_city);
 if(f.delivery_district)contains("ev.delivery_district",f.delivery_district);
 if(f.warehouse){
  where.push("EXISTS (SELECT 1 FROM records inv JOIN records sm ON sm.company_id=inv.company_id AND sm.entity='StockMovement' AND json_extract(sm.data,'$.product_id')=ev.product_id JOIN records wh ON wh.company_id=sm.company_id AND wh.entity='Warehouse' AND wh.id=json_extract(sm.data,'$.warehouse_id') WHERE inv.company_id=fp.company_id AND inv.entity='SalesInvoice' AND json_extract(inv.data,'$.doc_no')=ev.source_doc_no AND ( (json_extract(sm.data,'$.doc_type')='sales_invoice' AND json_extract(sm.data,'$.doc_no')=json_extract(inv.data,'$.doc_no')) OR (json_extract(sm.data,'$.doc_type')='delivery_note' AND json_extract(sm.data,'$.doc_no') IN (SELECT json_extract(dn.data,'$.doc_no') FROM records dn WHERE dn.company_id=inv.company_id AND dn.entity='DeliveryNote' AND (dn.id=json_extract(inv.data,'$.delivery_note_id') OR dn.id IN (SELECT value FROM json_each(inv.data,'$.delivery_note_ids'))))) ) AND (instr(efe_master_fold(coalesce(json_extract(wh.data,'$.code'),'')),efe_master_fold(?))>0 OR instr(efe_master_fold(coalesce(json_extract(wh.data,'$.name'),'')),efe_master_fold(?))>0))");
  params.push(f.warehouse.trim(),f.warehouse.trim());
 }
 for(const [key,fields] of Object.entries({
  vehicle:["vehicle_plate_snapshot","vehicle_code_snapshot"],
  driver:["driver_name_snapshot","driver_code_snapshot"],
  route:["route_code_snapshot","route_name_snapshot"],
 })){
  if(!f[key])continue;
  const matches=fields.map(field=>"instr(efe_master_fold(coalesce(json_extract(dn.data,'$."+field+"'),'')),efe_master_fold(?))>0");
  where.push("EXISTS (SELECT 1 FROM records inv JOIN records dn ON dn.company_id=inv.company_id AND dn.entity='DeliveryNote' AND (dn.id=json_extract(inv.data,'$.delivery_note_id') OR dn.id IN (SELECT value FROM json_each(inv.data,'$.delivery_note_ids'))) WHERE inv.company_id=fp.company_id AND inv.entity='SalesInvoice' AND json_extract(inv.data,'$.doc_no')=ev.source_doc_no AND ("+matches.join(" OR ")+"))");
  params.push(...fields.map(()=>f[key].trim()));
 }
 if(f.payment_method){
  where.push("EXISTS (SELECT 1 FROM records inv JOIN records co ON co.company_id=inv.company_id AND co.entity='Collection' AND json_extract(co.data,'$.status')='posted' JOIN json_each(co.data,'$.allocations') al WHERE inv.company_id=fp.company_id AND inv.entity='SalesInvoice' AND json_extract(inv.data,'$.doc_no')=ev.source_doc_no AND (json_extract(al.value,'$.invoice_id')=inv.id OR (json_extract(al.value,'$.invoice_id') IS NULL AND json_extract(al.value,'$.invoice_no')=json_extract(inv.data,'$.doc_no'))) AND json_extract(co.data,'$.method')=?)");
  params.push(f.payment_method);
 }
 if(f.event_type)exact("ev.event_type",f.event_type);
 if(f.document_status)exact("ev.document_status",f.document_status);
 if(f.invoice_type)contains("ev.invoice_type",f.invoice_type);
 if(f.doc_no)contains("ev.doc_no",f.doc_no);
 if(f.source_doc_no)contains("ev.source_doc_no",f.source_doc_no);
 return {sql:"SELECT ev.* FROM events ev LEFT JOIN records fc ON fc.company_id=? AND fc.entity='Party' AND fc.id=ev.party_id LEFT JOIN records fp ON fp.company_id=? AND fp.entity='Product' AND fp.id=ev.product_id WHERE "+where.join(" AND "),params};
}

function groupedReport(entity,granularity="month",grouping="detail",eventSource="SELECT ev.* FROM events ev"){
 const byPeriod=entity==="ProductSalesPeriodReport";
 const byParty=entity==="ProductPartyPerformanceReport";
 const periodKey="CASE WHEN e.missing_event_date>0 OR efe_period_date(e.event_date)=0 THEN '__undated__' ELSE substr(e.event_date,1,"+(granularity==="day"?10:7)+") END";
 let grouped;
 if(byPeriod){
  const dimensions={
   detail:{party:true,representative:true,product:true},
   product:{party:false,representative:false,product:true},
   customer:{party:true,representative:false,product:false},
   representative:{party:false,representative:true,product:false},
   customer_product:{party:true,representative:false,product:true},
   representative_product:{party:false,representative:true,product:true},
   customer_representative:{party:true,representative:true,product:false},
  }[grouping];
  if(!dimensions)throw Error("Satış raporu gruplaması geçersiz.");
  const groupParts=[periodKey];
  if(dimensions.party)groupParts.push("coalesce(e.party_id,'__missing_party__')");
  if(dimensions.representative)groupParts.push("coalesce(e.representative_id,'__legacy__')");
  if(dimensions.product)groupParts.push("coalesce(e.product_id,'__missing_product__')");
  const key=groupParts.join("||':'||");
  grouped="SELECT "+key+" id,"+periodKey+" period_key,max(e.created_date) created_date,max(e.updated_date) updated_date,"+
   (dimensions.party?"max(e.party_id)":"NULL")+" party_id,"+(dimensions.party?"max(e.party_name)":"'Tüm cariler'")+" party_name,"+
   (dimensions.representative?"max(e.representative_id)":"'__all_representatives__'")+" representative_id,"+
   (dimensions.representative?"max(e.representative_name)":"'Tüm temsilciler'")+" representative_name,"+
   (dimensions.representative?"max(e.representative_status)":"'Toplu temsilci grubu'")+" representative_status,"+
   (dimensions.product?"e.product_id":"NULL")+" product_id,"+(dimensions.product?"max(e.product_name)":"'Tüm ürünler'")+" product_name,"+
   aggregates("e",false)+" FROM ("+eventSource+") e WHERE e.event_type IN "+salesRows+" AND e.product_id IS NOT NULL GROUP BY "+groupParts.join(",");
 }else{
  const key=byParty?"coalesce(e.party_id,'__missing_party__')||':'||coalesce(e.product_id,'__missing_product__')":"coalesce(e.representative_id,'__legacy__')||':'||coalesce(e.product_id,'__missing_product__')";
  const groupBy=byParty?"e.party_id,e.product_id":"e.representative_id,e.product_id";
  grouped="SELECT "+key+" id,max(e.created_date) created_date,max(e.updated_date) updated_date,e.product_id,max(e.product_name) product_name,"+
   "max(e.party_id) party_id,max(e.party_name) party_name,max(e.representative_id) representative_id,"+
   "max(e.representative_name) representative_name,max(e.representative_status) representative_status,"+
   aggregates("e",false)+(byParty?",count(distinct e.representative_id) representative_history_count":",count(distinct e.party_id) customer_count")+
   " FROM ("+eventSource+") e WHERE e.event_type IN "+salesRows+" AND e.product_id IS NOT NULL GROUP BY "+groupBy;
 }
 const nSales="coalesce(g.missing_sales_amount_count,0)+coalesce(g.missing_event_date_count,0)";
 const nCost="coalesce(g.missing_sales_cost_count,0)+coalesce(g.missing_event_date_count,0)";
 const nQty="coalesce(g.missing_sales_qty_count,0)+coalesce(g.missing_event_date_count,0)";
 const profitMissing="("+nSales+")+("+nCost+")";
 return "SELECT ? period_from,? period_to,"+(byPeriod?"g.period_key,":"")+"g.id,g.created_date,g.updated_date,g.party_id,json_extract(c.data,'$.code') party_code,g.party_name,"+
 "g.representative_id,g.representative_name,json_extract(rep.data,'$.code') representative_code,g.representative_status,"+
 "g.product_id,json_extract(p.data,'$.code') product_code,coalesce(json_extract(p.data,'$.name'),g.product_name) product_name,json_extract(p.data,'$.unit') unit,"+
 quantity("g","sales_qty_m","coalesce(g.missing_sales_qty_count,0)")+" sales_qty,"+
 quantity("g","sales_return_qty_m","coalesce(g.missing_sales_qty_count,0)")+" sales_return_qty,"+
 quantity("g","sales_return_reversal_qty_m","coalesce(g.missing_sales_qty_count,0)")+" sales_return_reversal_qty,"+
 quantity("g","sales_cancel_qty_m","coalesce(g.missing_sales_qty_count,0)")+" sales_cancel_qty,"+
 quantity("g","net_sales_qty_m",nQty)+" net_sales_qty,"+
 money("g","sales_net_c","coalesce(g.missing_sales_amount_count,0)")+" sales_net,"+
 money("g","sales_return_net_c","coalesce(g.missing_sales_amount_count,0)")+" sales_return_net,"+
 money("g","sales_return_reversal_net_c","coalesce(g.missing_sales_amount_count,0)")+" sales_return_reversal_net,"+
 money("g","sales_cancel_net_c","coalesce(g.missing_sales_amount_count,0)")+" sales_cancel_net,"+
 money("g","net_sales_net_c",nSales)+" net_sales_net,"+
 money("g","sales_cost_c","coalesce(g.missing_sales_cost_count,0)")+" sales_cost,"+
 money("g","sales_return_cost_c","coalesce(g.missing_sales_cost_count,0)")+" sales_return_cost,"+
 money("g","sales_return_reversal_cost_c","coalesce(g.missing_sales_cost_count,0)")+" sales_return_reversal_cost,"+
 money("g","sales_cancel_cost_c","coalesce(g.missing_sales_cost_count,0)")+" sales_cancel_cost,"+
 money("g","net_sales_cost_c",nCost)+" net_sales_cost,"+
 "CASE WHEN "+profitMissing+">0 THEN NULL ELSE efe_period_money(coalesce(g.net_sales_net_c,0)-coalesce(g.net_sales_cost_c,0)) END gross_profit,"+
 "CASE WHEN "+profitMissing+">0 THEN NULL ELSE efe_invoice_margin(coalesce(g.net_sales_net_c,0),coalesce(g.net_sales_cost_c,0)) END margin_pct,"+
 "coalesce(g.sales_invoice_lines,0) sales_invoice_lines,coalesce(g.sales_return_lines,0) sales_return_lines,"+
 "coalesce(g.sales_return_reversal_lines,0) sales_return_reversal_lines,coalesce(g.sales_cancel_lines,0) sales_cancel_lines,"+
 "coalesce(g.missing_sales_cost_count,0) missing_cost_count,coalesce(g.missing_sales_amount_count,0) missing_amount_count,"+
 "coalesce(g.missing_sales_qty_count,0) missing_qty_count,coalesce(g.missing_event_date_count,0) missing_event_date_count,"+
 "coalesce(g.missing_source_count,0) missing_source_count,"+status("g")+" data_status"+
 (byParty?",coalesce(g.representative_history_count,0) representative_history_count":byPeriod?"":",coalesce(g.customer_count,0) customer_count")+
 ",'{}' raw FROM ("+grouped+") g LEFT JOIN records p ON p.company_id=? AND p.entity='Product' AND p.id=g.product_id "+
 "LEFT JOIN records c ON c.company_id=? AND c.entity='Party' AND c.id=g.party_id "+
 "LEFT JOIN records rep ON rep.company_id=? AND rep.entity='CatalogDefinition' AND rep.id=g.representative_id AND json_extract(rep.data,'$.kind')='representative'";
}
export function invoiceReportSource(db,user,{entity,report_from:from,report_to:to,report_granularity="month",report_group="detail",report_filters={}}){
 registerPeriodStockFunctions(db);
 db.function("efe_invoice_margin",{deterministic:true,useBigIntArguments:true},(net,cost)=>net===null||cost===null||net<=0n?null:fmt(divRound((net-cost)*10000n,net),2));
 const built=buildEvents(user,from,to),baseParams=[...built.params,from,to];
 if(entity==="ProductInvoiceLineReport"){
  return {params:[...baseParams,user.company_id,user.company_id,user.company_id],sql:built.cte+
   " SELECT ? period_from,? period_to,e.id,e.created_date,e.updated_date,e.event_date,"+
   "CASE e.event_type WHEN 'sale' THEN 'Satış faturası' WHEN 'sales_cancel' THEN 'Satış fatura iptali' WHEN 'sales_cancel_date_missing' THEN 'İptal tarihi eksik' "+
   "WHEN 'sales_return' THEN 'Satış iadesi' WHEN 'sales_return_reversal' THEN 'Satış iade ters kaydı' WHEN 'purchase' THEN 'Alış faturası' ELSE 'Alış iadesi' END event_kind,"+
   "e.event_type,e.doc_no,e.source_doc_no,e.party_id,json_extract(c.data,'$.code') party_code,e.party_name,e.representative_id,e.representative_name,"+
   "json_extract(rep.data,'$.code') representative_code,e.representative_status,e.currency,e.product_id,json_extract(p.data,'$.code') product_code,"+
   "coalesce(json_extract(p.data,'$.name'),e.product_name) product_name,json_extract(p.data,'$.unit') current_unit,"+
   "CASE WHEN e.qty_m IS NULL THEN NULL ELSE efe_period_qty(e.qty_m*e.event_sign) END qty,"+
   "CASE WHEN e.net_c IS NULL THEN NULL ELSE efe_period_money(e.net_c*e.event_sign) END line_net,"+
   "CASE WHEN e.vat_c IS NULL THEN NULL ELSE efe_period_money(e.vat_c*e.event_sign) END line_vat,"+
   "CASE WHEN e.gross_c IS NULL THEN NULL ELSE efe_period_money(e.gross_c*e.event_sign) END line_gross,"+
   "CASE WHEN e.cost_c IS NULL OR e.event_type NOT IN "+salesKinds+" THEN NULL ELSE efe_period_money(e.cost_c*e.event_sign) END sales_cost,"+
   "CASE WHEN e.net_c IS NULL OR e.cost_c IS NULL OR e.event_type NOT IN "+salesKinds+" THEN NULL ELSE efe_period_money((e.net_c-e.cost_c)*e.event_sign) END gross_profit,"+
   "CASE WHEN e.net_c IS NULL OR e.cost_c IS NULL OR e.event_type NOT IN "+salesKinds+" THEN NULL ELSE efe_invoice_margin(abs(e.net_c*e.event_sign),abs(e.cost_c*e.event_sign)) END margin_pct,"+
   "e.missing_event_date missing_event_date,e.missing_source missing_source,"+
   "CASE WHEN e.missing_event_date>0 THEN 'Tarih belirsiz' WHEN e.missing_source>0 THEN 'Kaynak fatura yok' "+
   "WHEN e.event_type IN "+salesKinds+" AND e.cost_c IS NULL THEN 'Maliyet eksik' WHEN e.net_c IS NULL AND e.event_type<>'sales_cancel_date_missing' THEN 'Tutar eksik' ELSE 'Kayıtlı' END data_status,'{}' raw "+
   "FROM events e LEFT JOIN records p ON p.company_id=? AND p.entity='Product' AND p.id=e.product_id "+
   "LEFT JOIN records c ON c.company_id=? AND c.entity='Party' AND c.id=e.party_id "+
   "LEFT JOIN records rep ON rep.company_id=? AND rep.entity='CatalogDefinition' AND rep.id=e.representative_id AND json_extract(rep.data,'$.kind')='representative'"};
 }
 if(entity==="ProductPartyPerformanceReport"||entity==="ProductRepresentativePerformanceReport"||entity==="ProductSalesPeriodReport"){
  const filtered=entity==="ProductSalesPeriodReport"?reportEventSource(user,report_filters):{sql:"SELECT ev.* FROM events ev",params:[]};
  return {params:[...built.params,from,to,...filtered.params,user.company_id,user.company_id,user.company_id],sql:built.cte+" "+groupedReport(entity,report_granularity,report_group,filtered.sql)};
 }
 return {params:[...baseParams,user.company_id],sql:built.cte+" "+productSummary()};
}
