import { budgetReport } from "./budget.server.js";
import { explainLocalFacts } from "./ai.server.js";

export async function analyzeBudgetWithAi(store,month,explain=explainLocalFacts) {
  const {totals,rows}=await budgetReport(store,month);
  const facts={onayli_butce_tl:totals.budget,butceli_gerceklesen_tl:totals.covered,
    butcesiz_gerceklesen_tl:totals.outside,rezervasyon_tl:totals.reserved,
    kullanilabilir_tl:totals.available,asimi_olan_satir:rows.filter(row=>row.available<0).length};
  try {return {month,facts,comment:await explain("budget",facts)};}
  catch {return {month,facts,comment:null,status:"Yerel model yorumu alınamadı."};}
}
