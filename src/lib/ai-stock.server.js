import { explainLocalFacts } from "./ai.server.js";
import { replenishmentOverview } from "./replenishment.server.js";
import { stockAgeReport } from "./stock-age.server.js";
import { istanbulToday } from "./stock.server.js";

export async function analyzeStockWithAi(store, topic, explain = explainLocalFacts) {
  const date=istanbulToday();
  let facts;
  if (topic==="critical") {
    const {rows,issues}=await replenishmentOverview(store,{},date);
    facts={products:rows.filter(row=>row.active==="Etkin").length,needed_now:rows.filter(row=>row.needNow>0).length,
      needed_after_open_orders:rows.filter(row=>row.needAfter>0).length,products_with_holds:rows.filter(row=>row.held>0).length,
      data_warnings:issues.length};
  } else if (topic==="idle") {
    const {rows}=await stockAgeReport(store,{as_of:date,idle_days:90},date);
    facts={positions:rows.length,idle_positions:rows.filter(row=>row.idle===true).length,
      unknown_positions:rows.filter(row=>row.idle==null||row.unknown_qty>0).length,idle_threshold_days:90};
  } else throw new Error("Stok analizi türü geçersiz.");
  try {
    return {date,topic,facts,comment:await explain(topic,facts)};
  } catch {
    return {date,topic,facts,comment:null,status:"Yerel model yorumu şu anda alınamadı."};
  }
}
