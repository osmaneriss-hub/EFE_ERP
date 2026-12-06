import {registerPeriodStockFunctions} from "./product-period-report.server.js";
import {scaled,fmt,divRound} from "./money.server.js";

export function invoiceReportSource(db,user,{entity,report_from:from,report_to:to}){
 registerPeriodStockFunctions(db);
 db.function("efe_invoice_margin",{deterministic:true,useBigIntArguments:true},(net,cost)=>net===null||cost===null||net<=0n?null:fmt(divRound((net-cost)*10000n,net),2));
 // Existing currencyLine stores line_net/vat/gross in TRY; foreign_* is the original currency.
 // Current posted documents only: returns and cancellations are not reconstructed as events here.
 const d=k=>"json_extract(i.data,'$."+k+"')";
 const l=k=>"json_extract(j.value,'$."+k+"')";
 const num=k=>"CASE WHEN json_type(j.value,'$."+k+"') IN ('integer','real') THEN efe_period_cents("+l(k)+") END";
 const qty="CASE WHEN json_type(j.value,'$.qty') IN ('integer','real') THEN efe_period_milli("+l("qty")+") END";
 const lines=`SELECT i.id||':'||j.key id,i.created_date,i.updated_date,i.entity kind,
 ${d("invoice_date")} invoice_date,${d("doc_no")} doc_no,${d("party_name")} party_name,
 coalesce(${d("currency")},'TRY') currency,${l("product_id")} product_id,${l("product_name")} product_name,
 CASE WHEN i.entity='SalesInvoice' THEN ${d("representative_snapshot.representative_name")} END representative_name,
 CASE WHEN i.entity<>'SalesInvoice' THEN 'Uygulanmaz' WHEN ${d("representative_snapshot.captured_on")} IS NULL THEN 'Belge anı bilinmiyor' WHEN ${d("representative_snapshot.representative_id")} IS NULL THEN 'Atanmamış' ELSE 'Belge anı kayıtlı' END representative_status,
 ${qty} qty_m,${num("line_net")} net_c,${num("line_vat")} vat_c,${num("line_gross")} gross_c,
 CASE WHEN i.entity='SalesInvoice' THEN ${num("line_cost_total")} END cost_c
 FROM records i JOIN json_each(i.data,'$.lines') j
 WHERE i.company_id=? AND i.entity IN ('SalesInvoice','PurchaseInvoice') AND ${d("status")}='posted'
 AND efe_period_date(${d("invoice_date")})=1 AND ${d("invoice_date")} BETWEEN ? AND ?
 AND j.type='object'`;
 const money=col=>"CASE WHEN "+col+" IS NULL THEN NULL ELSE efe_period_money("+col+") END";
 const units=col=>"CASE WHEN "+col+" IS NULL THEN NULL ELSE efe_period_qty("+col+") END";
 if(entity==="ProductInvoiceLineReport"){
  return {params:[from,to,user.company_id,from,to,user.company_id],sql:`SELECT x.id,x.created_date,x.updated_date,? period_from,? period_to,
 x.invoice_date,CASE x.kind WHEN 'SalesInvoice' THEN 'Satış' ELSE 'Alış' END invoice_kind,x.doc_no,
 json_extract(p.data,'$.code') product_code,x.product_name,json_extract(p.data,'$.unit') current_unit,x.party_name,x.representative_name,x.representative_status,x.currency,
 ${units("x.qty_m")} qty,${money("x.net_c")} line_net,${money("x.vat_c")} line_vat,${money("x.gross_c")} line_gross,${money("x.cost_c")} sales_cost,
 ${money("x.net_c-x.cost_c")} gross_profit,efe_invoice_margin(x.net_c,x.cost_c) margin_pct,'{}' raw
 FROM (${lines}) x LEFT JOIN records p ON p.company_id=? AND p.entity='Product' AND p.id=x.product_id`};
 }
 const sums=`SELECT product_id,
 sum(CASE WHEN kind='SalesInvoice' THEN coalesce(qty_m,0) ELSE 0 END) sales_m,
 sum(CASE WHEN kind='PurchaseInvoice' THEN coalesce(qty_m,0) ELSE 0 END) purchase_m,
 sum(CASE WHEN kind='SalesInvoice' THEN coalesce(net_c,0) ELSE 0 END) sales_c,
 sum(CASE WHEN kind='PurchaseInvoice' THEN coalesce(net_c,0) ELSE 0 END) purchase_c,
 sum(coalesce(cost_c,0)) cost_c,
 sum(kind='SalesInvoice') sales_n,sum(kind='PurchaseInvoice') purchase_n,
 sum(kind='SalesInvoice' AND cost_c IS NULL) missing_cost,
 sum(kind='SalesInvoice' AND net_c IS NULL) missing_sales,
 sum(kind='PurchaseInvoice' AND net_c IS NULL) missing_purchase,
 sum(kind='SalesInvoice' AND qty_m IS NULL) missing_sales_qty,
 sum(kind='PurchaseInvoice' AND qty_m IS NULL) missing_purchase_qty
 FROM (${lines}) GROUP BY product_id`;
 const total=(col,missing,format)=>"CASE WHEN coalesce(a."+missing+",0)>0 THEN NULL ELSE "+format+"(coalesce(a."+col+",0)) END";
 const master=k=>"json_extract(p.data,'$."+k+"')";
 const lookup=(key,kind)=>`(SELECT json_extract(d.data,'$.name') FROM records d WHERE d.company_id=p.company_id AND d.entity='CatalogDefinition' AND d.id=${master(key)} AND json_extract(d.data,'$.kind')='${kind}')`;
 const profit="CASE WHEN coalesce(a.missing_sales,0)>0 OR coalesce(a.missing_cost,0)>0 THEN NULL ELSE coalesce(a.sales_c,0)-coalesce(a.cost_c,0) END";
 return {params:[from,to,user.company_id,from,to,user.company_id],sql:`SELECT p.id,p.created_date,p.updated_date,? period_from,? period_to,
 ${master("code")} code,${master("name")} name,${master("unit")} unit,${lookup("category_id","category")} category_name,${lookup("brand_id","brand")} brand_name,${master("is_active")} is_active,
 ${total("sales_m","missing_sales_qty","efe_period_qty")} sales_qty,${total("purchase_m","missing_purchase_qty","efe_period_qty")} purchase_qty,
 ${total("sales_c","missing_sales","efe_period_money")} sales_net,${total("purchase_c","missing_purchase","efe_period_money")} purchase_net,
 ${total("cost_c","missing_cost","efe_period_money")} sales_cost,${money("("+profit+")")} gross_profit,
 CASE WHEN coalesce(a.missing_sales,0)>0 OR coalesce(a.missing_cost,0)>0 THEN NULL ELSE efe_invoice_margin(coalesce(a.sales_c,0),coalesce(a.cost_c,0)) END margin_pct,
 coalesce(a.sales_n,0) sales_lines,coalesce(a.purchase_n,0) purchase_lines,coalesce(a.missing_cost,0) missing_sales_cost,
 coalesce(a.missing_sales,0)+coalesce(a.missing_purchase,0) missing_amount_count,coalesce(a.missing_sales_qty,0)+coalesce(a.missing_purchase_qty,0) missing_qty_count,
 CASE WHEN coalesce(a.missing_cost,0)+coalesce(a.missing_sales,0)+coalesce(a.missing_purchase,0)+coalesce(a.missing_sales_qty,0)+coalesce(a.missing_purchase_qty,0)>0 THEN 'Eksik belge alanı' ELSE 'Kayıtlı fatura kalemleri' END data_status,
 p.data raw FROM records p LEFT JOIN (${sums}) a ON a.product_id=p.id WHERE p.company_id=? AND p.entity='Product'`};
}
