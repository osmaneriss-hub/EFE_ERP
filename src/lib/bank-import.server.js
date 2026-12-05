import { addStatementLine } from "./reports.server.js";
import { fmt,scaled } from "./money.server.js";

const columns="referans;tarih;yön;tutar;açıklama";
export async function importBankStatement(sr,account_id,text) {
  const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(l=>l.trim());
  const header=lines.shift()?.trim().toLocaleLowerCase("tr");
  const currencyColumn=header===columns+";döviz";
  if((header!==columns&&!currencyColumn) || !lines.length || lines.length>500) {
    throw new Error("Başlık ve en fazla 500 veri satırı gerekli: "+columns);
  }
  let inserted=0, skipped=0;
  for(const [index,line] of lines.entries()) {
    const [external_key,date,direction,rawAmount,description="",currency="TRY"] = line.split(";").map(v=>v.trim());
    const bad=()=>new Error((index+2)+". satırın referans, tarih, yön veya tutarı geçersiz.");
    if(line.split(";").length!==(currencyColumn?6:5) || !["TRY","USD","EUR","GBP"].includes(currency) || !external_key || external_key.length>80 || description.length>200 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) || !["in","out"].includes(direction) || !/^\d{1,9}([,.]\d{1,2})?$/.test(rawAmount)) throw bad();
    const time=new Date(date+"T00:00:00Z");
    if(!Number.isFinite(time.valueOf()) || time.toISOString().slice(0,10)!==date) throw bad();
    const value=scaled(rawAmount.replace(",","."),2);
    if(value<=0n) throw bad();
    const amount=fmt(value);
    const [prior]=await sr.entities.BankStatementLine.filter({account_id,external_key},{limit:1});
    if(prior) {
      if((prior.currency??"TRY")!==currency || prior.date!==date || prior.direction!==direction || scaled(prior.amount,2)!==value || (prior.description??"")!==description) {
        throw new Error("Aynı ekstre referansı farklı veriyle kullanılmış: "+external_key);
      }
      skipped++;
      continue;
    }
    await addStatementLine(sr,{account_id,external_key,date,direction,amount,description,currency});
    inserted++;
  }
  return {inserted,skipped};
}
