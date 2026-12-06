import {scaled,fmt} from "./money.server.js";

export function validReportDate(v){
 return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
}
export function registerPeriodStockFunctions(db){
 db.function("efe_period_date",{deterministic:true},v=>validReportDate(v)?1:0);
 db.function("efe_period_milli",{deterministic:true},v=>{if(typeof v!=="number"||!Number.isFinite(v))throw Error("Stok miktarı geçersiz.");return scaled(v,3);});
 db.function("efe_period_cents",{deterministic:true},v=>{if(typeof v!=="number"||!Number.isFinite(v))throw Error("Stok maliyeti geçersiz.");return scaled(v,2);});
 db.function("efe_period_qty",{deterministic:true,useBigIntArguments:true},v=>fmt(v??0n,3));
 db.function("efe_period_money",{deterministic:true,useBigIntArguments:true},v=>fmt(v??0n,2));
}
// Values are signed recorded ledger amounts, not current master purchase prices.
// Unknown dates are counted, excluded from the period sums, and prevent complete cost balances.
const day="json_extract(s.data,'$.movement_date')";
const qty="json_extract(s.data,'$.qty')";
const cost="json_extract(s.data,'$.total_cost')";
const valid="efe_period_date("+day+")=1";
const opening=valid+" AND "+day+"<d.start_day";
const period=valid+" AND "+day+">=d.start_day AND "+day+"<=d.end_day";
const through=valid+" AND "+day+"<=d.end_day";
const sum=(cond,expr)=>"sum(CASE WHEN "+cond+" THEN "+expr+" ELSE 0 END)";
const units="efe_period_milli("+qty+")";
const cents="efe_period_cents("+cost+")";
export const periodStockJoin=" LEFT JOIN (SELECT json_extract(s.data,'$.product_id') product_id,"+[
 sum(opening,units)+" opening_m",
 sum(period+" AND "+qty+">0",units)+" in_m",
 sum(period+" AND "+qty+"<0",units)+" out_m",
 sum(through,units)+" closing_m",
 sum(opening+" AND "+cost+" IS NOT NULL",cents)+" opening_c",
 sum(period+" AND "+cost+" IS NOT NULL",cents)+" period_c",
 sum(through+" AND "+cost+" IS NOT NULL",cents)+" closing_c",
 sum(opening+" AND "+cost+" IS NULL","1")+" opening_missing",
 sum(period+" AND "+cost+" IS NULL","1")+" period_missing",
 sum(through+" AND "+cost+" IS NULL","1")+" missing",
 sum("NOT ("+valid+")","1")+" undated",
 sum(period,"1")+" period_n"
].join(",")+" FROM records s CROSS JOIN (SELECT ? start_day,? end_day) d WHERE s.company_id=? AND s.entity='StockMovement' GROUP BY json_extract(s.data,'$.product_id')) m ON m.product_id=r.id";
export function periodStockProjection(stock){
 const amount=(col,missing,unknown=true)=>"CASE WHEN coalesce(m."+missing+",0)>0"+(unknown?" OR coalesce(m.undated,0)>0":"")+" THEN NULL ELSE efe_period_money(coalesce(m."+col+",0)) END";
 return {
  period_from:"?",period_to:"?",category_name:stock.category_name,brand_name:stock.brand_name,
  opening_qty:"efe_period_qty(coalesce(m.opening_m,0))",incoming_qty:"efe_period_qty(coalesce(m.in_m,0))",
  outgoing_qty:"efe_period_qty(-coalesce(m.out_m,0))",closing_qty:"efe_period_qty(coalesce(m.closing_m,0))",
  opening_cost:amount("opening_c","opening_missing"),period_cost_delta:amount("period_c","period_missing"),closing_cost:amount("closing_c","missing"),
  missing_cost_count:"coalesce(m.missing,0)",undated_count:"coalesce(m.undated,0)",period_movement_count:"coalesce(m.period_n,0)",
  data_status:"CASE WHEN coalesce(m.undated,0)>0 THEN 'Tarihi belirsiz hareket' WHEN coalesce(m.missing,0)>0 THEN 'Eksik maliyet' WHEN coalesce(m.closing_m,0)<0 OR coalesce(m.closing_c,0)<0 THEN 'Negatif bakiye / incele' ELSE 'Kayıtlı tutarlar' END"
 };
}
