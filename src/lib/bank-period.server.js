import {fmt,scaled} from "./money.server.js";
import {istanbulToday} from "./stock.server.js";
import {validCashDate,positiveCashCents,tlCashAccount} from "./cash-transfer-check.js";

const signed=(direction,amount)=>direction==="in"?amount:-amount;
const exact=value=>{
  if(typeof value!=="number"||!Number.isFinite(value)||fmt(scaled(value,2))!==value)
    throw new Error("Geçersiz bakiye tutarı.");
  return scaled(value,2);
};

// Read-only comparison with user-transcribed bank statement totals, not bank certification.
export async function bankPeriodReconciliation(store,input){
  const {account_id,from,to,expected_count}=input;
  if(!validCashDate(from)||!validCashDate(to)||from>to||to>istanbulToday()||
    !Number.isSafeInteger(expected_count)||expected_count<0)
    throw new Error("Ekstre dönemi veya satır sayısı geçersiz.");
  const statementOpening=exact(input.opening),statementClosing=exact(input.closing);
  const reference=typeof input.reference==="string"?input.reference.trim():"";
  if(reference.length<2||reference.length>100)throw new Error("Ekstre belge referansı gerekli.");
  const [account,foreign,movements,allStatements]=await Promise.all([
    store.entities.CashAccount.get(account_id),store.entities.ForeignMovement.filter({account_id}),
    store.entities.CashMovement.filter({account_id}),store.entities.BankStatementLine.filter()
  ]);
  if(account.kind!=="bank"||!tlCashAccount(account,new Set(foreign.map(r=>r.account_id))))
    throw new Error("Etkin ve yalnız TL hareketli banka hesabı gerekli.");
  let opening=exact(account.opening_balance??0),cashNet=0n,statementNet=0n;
  const inPeriod=date=>date>=from&&date<=to;
  const cashById=new Map(),consumed=new Map(),refs=new Map(),issues=[];
  const issue=(kind,reference)=>issues.push({kind,reference:String(reference??"—")});
  for(const m of movements){
    try{
      if(!validCashDate(m.movement_date)||!["in","out"].includes(m.direction))
        throw new Error("Geçersiz hareket.");
      if(m.movement_date>to)continue;
      const value=positiveCashCents(m.amount);
      if(m.movement_date<from)opening+=signed(m.direction,value);
      else {cashNet+=signed(m.direction,value);cashById.set(m.id,m);}
    }catch{issue("Geçersiz alt kayıt hareketi",m.doc_no);}
  }
  for(const l of allStatements){
    if(l.movement_id)consumed.set(l.movement_id,(consumed.get(l.movement_id)??0)+1);
    if(l.account_id===account_id&&l.external_key)refs.set(l.external_key,(refs.get(l.external_key)??0)+1);
  }
  let statementCount=0,matched=0;
  const matchedIds=new Set();
  for(const l of allStatements){
    if(l.account_id!==account_id)continue;
    if(!validCashDate(l.date)){issue("Geçersiz ekstre tarihi",l.external_key);continue;}
    if(!inPeriod(l.date))continue;
    statementCount++;
    try{
      if(!["in","out"].includes(l.direction)||(l.currency??"TRY")!=="TRY")throw new Error("Geçersiz ekstre yönü veya para birimi.");
      statementNet+=signed(l.direction,positiveCashCents(l.amount));
      if(!l.external_key||refs.get(l.external_key)!==1){issue("Eksik veya mükerrer ekstre referansı",l.external_key);continue;}
      if(!l.movement_id){issue("Eşleşmemiş ekstre satırı",l.external_key);continue;}
      const m=cashById.get(l.movement_id);
      if(!m||consumed.get(l.movement_id)!==1||m.direction!==l.direction||
        positiveCashCents(m.amount)!==positiveCashCents(l.amount)){
        issue("Geçersiz veya dönem dışı hareket bağlantısı",l.external_key);continue;
      }
      if(m.movement_date!==l.date){issue("Ekstre ve hareket tarihi farklı",l.external_key);continue;}
      matched++;matchedIds.add(m.id);
    }catch{issue("Geçersiz ekstre satırı",l.external_key);}
  }
  for(const m of cashById.values())if(!matchedIds.has(m.id))issue("Dönem alt kaydı eşleşmemiş",m.doc_no);
  if(statementCount!==expected_count)issue("Banka belgesi satır sayısı farklı",reference);
  const calculatedClosing=statementOpening+statementNet,cashClosing=opening+cashNet;
  const openingDifference=opening-statementOpening;
  const statementDifference=calculatedClosing-statementClosing;
  const closingDifference=cashClosing-statementClosing;
  return {account:account.name,reference,from,to,expected_count,statementCount,matched,movementCount:cashById.size,
    statementOpening:fmt(statementOpening),statementClosing:fmt(statementClosing),statementNet:fmt(statementNet),
    calculatedClosing:fmt(calculatedClosing),cashOpening:fmt(opening),cashNet:fmt(cashNet),cashClosing:fmt(cashClosing),
    openingDifference:fmt(openingDifference),statementDifference:fmt(statementDifference),closingDifference:fmt(closingDifference),
    issues,numericallyEqual:issues.length===0&&openingDifference===0n&&statementDifference===0n&&closingDifference===0n};
}
