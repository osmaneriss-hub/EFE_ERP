import {scaled,fmt} from "./money.server.js";
export const transferSource="cash_transfer";
export const validCashDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
export function positiveCashCents(value){
  if(typeof value!=="number"||!Number.isFinite(value))throw new Error("Geçersiz nakit tutarı.");
  const amount=scaled(value,2);
  if(amount<=0n||fmt(amount)!==value)throw new Error("Geçersiz nakit tutarı.");
  return amount;
}
export function tlCashAccount(account,foreignIds){
  return Boolean(account&&["cash","bank"].includes(account.kind)&&account.is_active===true&&
    (account.currency??"TRY")==="TRY"&&!foreignIds.has(account.id));
}

// Exclude only explicit, complete and journal-matched internal transfers.
export function inspectCashTransfers(movements,journals,accounts,included,year,asOf){
  const groups=new Map(),bySource=new Map(),monthly=new Map();
  let issues=0;
  for(const row of movements){
    if(row.source!==transferSource)continue;
    const key=row.source_id||"missing:"+row.id;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  for(const journal of journals){
    if(journal.source!==transferSource)continue;
    if(!bySource.has(journal.source_id))bySource.set(journal.source_id,[]);
    bySource.get(journal.source_id).push(journal);
  }
  for(const [key,rows] of groups){
    if(!rows.some(r=>!validCashDate(r.movement_date)||r.movement_date.startsWith(year+"-")))continue;
    try{
      const [out]=rows.filter(r=>r.direction==="out");
      const [incoming]=rows.filter(r=>r.direction==="in");
      const docs=bySource.get(key)??[],journal=docs[0];
      if(rows.length!==2||!out||!incoming||!out.source_id||out.source_id!==incoming.source_id||
        out.account_id===incoming.account_id||!included.has(out.account_id)||!included.has(incoming.account_id)||
        out.movement_date!==incoming.movement_date||!validCashDate(out.movement_date)||out.movement_date>asOf||
        !out.external_reference||out.external_reference!==incoming.external_reference||
        docs.length!==1||journal.status!=="posted"||journal.entry_date!==out.movement_date||journal.lines?.length!==2)
        throw new Error("Virman bağlantısı eksik.");
      const amount=positiveCashCents(out.amount);
      const a=accounts.get(out.account_id),b=accounts.get(incoming.account_id);
      if(positiveCashCents(incoming.amount)!==amount||a.gl_code===b.gl_code||
        out.counter_code!==b.gl_code||incoming.counter_code!==a.gl_code||
        !journal.lines.some(l=>l.account_code===a.gl_code&&scaled(l.debit,2)===0n&&scaled(l.credit,2)===amount)||
        !journal.lines.some(l=>l.account_code===b.gl_code&&scaled(l.debit,2)===amount&&scaled(l.credit,2)===0n)||
        scaled(journal.total_debit,2)!==amount||scaled(journal.total_credit,2)!==amount)
        throw new Error("Virman tutarı mutabık değil.");
      const month=out.movement_date.slice(0,7);
      monthly.set(month,(monthly.get(month)??0n)+amount);
    }catch{issues++;}
  }
  for(const [key,docs] of bySource){
    if(!groups.has(key)&&docs.some(j=>!validCashDate(j.entry_date)||j.entry_date.startsWith(year+"-")))issues++;
  }
  return {monthly,issues};
}
