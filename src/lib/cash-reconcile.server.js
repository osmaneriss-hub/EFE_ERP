import {fmt,scaled} from "./money.server.js";
import {istanbulToday} from "./stock.server.js";
import {positiveCashCents,validCashDate} from "./cash-transfer-check.js";

const exact=value=>{
  if(typeof value!=="number"||!Number.isFinite(value))throw new Error("Geçersiz tutar.");
  const n=scaled(value,2);
  if(fmt(n)!==value)throw new Error("Geçersiz kuruş.");
  return n;
};

// A current-date diagnostic only: no implied statement balance, no repair writes.
export async function cashLedgerReconciliation(store,asOf=istanbulToday()){
  if(!validCashDate(asOf))throw new Error("Geçersiz rapor tarihi.");
  const [accounts,movements,foreign,journals,chart,statements]=await Promise.all([
    store.entities.CashAccount.filter(),store.entities.CashMovement.filter(),
    store.entities.ForeignMovement.filter(),store.entities.JournalEntry.filter({status:"posted"}),
    store.entities.Account.filter(),store.entities.BankStatementLine.filter()
  ]);
  const byAccount=new Map(accounts.map(a=>[a.id,a]));
  const byMovement=new Map(movements.map(m=>[m.id,m]));
  const foreignAccounts=new Set(foreign.map(m=>m.account_id));
  const foreignByMovement=new Map();
  for(const row of foreign){
    if(!foreignByMovement.has(row.cash_movement_id))foreignByMovement.set(row.cash_movement_id,[]);
    foreignByMovement.get(row.cash_movement_id).push(row);
  }
  const chartByCode=new Map(chart.map(a=>[a.code,a]));
  const groups=new Map();
  let orphanMovements=0,unmappedAccounts=0,invalidJournals=0;
  function group(code){
    if(!groups.has(code))groups.set(code,{code,accounts:0,opening:0n,cash:0n,ledger:0n,issues:0,foreign:false});
    return groups.get(code);
  }
  for(const a of accounts){
    if(!a.gl_code){unmappedAccounts++;continue;}
    const g=group(a.gl_code);
    g.accounts++;
    if((a.currency??"TRY")!=="TRY"||foreignAccounts.has(a.id))g.foreign=true;
    if(!chartByCode.has(a.gl_code))g.issues++;
    try{g.opening+=exact(a.opening_balance??0);}catch{g.issues++;}
  }
  for(const m of movements){
    const a=byAccount.get(m.account_id);
    if(!a||!a.gl_code){orphanMovements++;continue;}
    const g=group(a.gl_code);
    try{
      if(!validCashDate(m.movement_date)||m.movement_date>asOf||!["in","out"].includes(m.direction))throw new Error("Tarih veya yön.");
      g.cash+=(m.direction==="in"?1n:-1n)*positiveCashCents(m.amount);
    }catch{g.issues++;}
  }
  for(const j of journals){
    if(!validCashDate(j.entry_date)){invalidJournals++;continue;}
    if(j.entry_date>asOf)continue;
    if(!Array.isArray(j.lines)){invalidJournals++;continue;}
    for(const l of j.lines){
      const code=l.account_code;
      if(typeof code!=="string"){invalidJournals++;continue;}
      if(!groups.has(code)&&!/^(100|102|108)(\.|$)/.test(code))continue;
      const g=group(code);
      try{
        const d=exact(l.debit),c=exact(l.credit);
        if(d<0n||c<0n||(d>0n&&c>0n))throw new Error("Geçersiz yevmiye satırı.");
        g.ledger+=d-c;
      }catch{g.issues++;}
    }
  }
  const rows=[...groups.values()].sort((a,b)=>a.code.localeCompare(b.code)).map(g=>{
    const comparable=g.accounts>0&&!g.foreign&&g.issues===0&&!invalidJournals&&!orphanMovements&&!unmappedAccounts;
    const cashBalance=g.issues?null:fmt(g.opening+g.cash);
    const ledgerBalance=g.issues||invalidJournals?null:fmt(g.ledger);
    const difference=comparable?fmt(g.opening+g.cash-g.ledger):null;
    return {code:g.code,name:chartByCode.get(g.code)?.name??"Hesap planında yok",accounts:g.accounts,
      opening:g.issues?null:fmt(g.opening),cashBalance,ledgerBalance,difference,issues:g.issues,
      status:!g.accounts?"Alt hesap yok":g.foreign?"Döviz / değerleme incelemesi":!comparable?"Veri incelemesi":difference===0?"Eşit":"Fark var"};
  });
  // Bank statement rows are matched one-to-one; this is not a bank closing-balance proof.
  const consumed=new Map();
  for(const line of statements)if(line.movement_id)consumed.set(line.movement_id,(consumed.get(line.movement_id)??0)+1);
  const bankRows=new Map(accounts.filter(a=>a.kind==="bank").map(a=>[a.id,{id:a.id,code:a.code,name:a.name,rows:0,matched:0,pending:0,invalid:0,dateDifference:0,unmatchedMovements:0}]));
  let orphanStatements=0;
  for(const line of statements){
    const b=bankRows.get(line.account_id);
    if(!b){orphanStatements++;continue;}
    b.rows++;
    try{
      if(!validCashDate(line.date)||line.date>asOf||!["in","out"].includes(line.direction))throw new Error("Ekstre tarihi veya yönü.");
      const amount=positiveCashCents(line.amount);
      if(!line.movement_id){b.pending++;continue;}
      const m=byMovement.get(line.movement_id);
      const fx=foreignByMovement.get(line.movement_id)??[];
      if(!m||m.account_id!==line.account_id||m.direction!==line.direction||
        !validCashDate(m.movement_date)||m.movement_date>asOf||consumed.get(m.id)!==1||fx.length>1||
        (line.currency??"TRY")!==(fx[0]?.currency??"TRY")||
        positiveCashCents(fx[0]?.foreign_amount??m.amount)!==amount)
        throw new Error("Ekstre bağlantısı geçersiz.");
      b.matched++;
      if(m.movement_date!==line.date)b.dateDifference++;
    }catch{b.invalid++;}
  }
  for(const m of movements){
    const bank=bankRows.get(m.account_id);
    if(bank&&validCashDate(m.movement_date)&&m.movement_date<=asOf&&!consumed.has(m.id))bank.unmatchedMovements++;
  }
  return {asOf,rows,bankRows:[...bankRows.values()].sort((a,b)=>a.code.localeCompare(b.code)),
    orphanMovements,unmappedAccounts,invalidJournals,orphanStatements};
}
