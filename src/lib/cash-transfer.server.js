import {randomUUID} from "node:crypto";
import {fmt,scaled} from "./money.server.js";
import {istanbulToday,nextNo} from "./stock.server.js";
import {postJournal} from "./accounting.server.js";
import {requireOpenPeriod} from "./budget.server.js";
import {transferSource,validCashDate,positiveCashCents,tlCashAccount,validateCashTransfer} from "./cash-transfer-check.js";

// Caller uses the existing company-scoped atomic write transaction.
export function postCashTransfer(store,input){
  return createTransfer(store,input,null);
}

async function createTransfer(store,input,reversalOf){
  const {from_id,to_id,movement_date}=input;
  const amount=positiveCashCents(input.amount);
  const reference=typeof input.reference==="string"?input.reference.trim():"";
  const description=typeof input.description==="string"?input.description.trim():"";
  if(!from_id||!to_id||from_id===to_id||!validCashDate(movement_date)||
    movement_date>istanbulToday()||reference.length<2||reference.length>80||
    description.length<3||description.length>240||amount>100000000000n)
    throw new Error("Geçersiz virman bilgileri.");
  await requireOpenPeriod(store,movement_date.slice(0,7));
  const [from,to,foreign,existing,sourceMovements]=await Promise.all([
    store.entities.CashAccount.get(from_id),store.entities.CashAccount.get(to_id),
    store.entities.ForeignMovement.filter({account_id:{$in:[from_id,to_id]}}),
    store.entities.CashMovement.filter({source:transferSource,external_reference:reference}),
    store.entities.CashMovement.filter({account_id:from_id})
  ]);
  const foreignIds=new Set(foreign.map(r=>r.account_id));
  if(!tlCashAccount(from,foreignIds)||!tlCashAccount(to,foreignIds)||
    !from.gl_code||!to.gl_code||from.gl_code===to.gl_code)
    throw new Error("Farklı muhasebe kodlu etkin TL kasa/banka hesapları seçin.");
  if(existing.length)throw new Error("Virman referansı daha önce kullanılmış.");
  const opening=from.opening_balance??0;
  if(typeof opening!=="number"||!Number.isFinite(opening)||fmt(scaled(opening,2))!==opening)
    throw new Error("Kaynak hesap açılış tutarı geçersiz.");
  let balance=scaled(opening,2);
  for(const row of sourceMovements){
    if(!validCashDate(row.movement_date)||row.movement_date>movement_date||
      !["in","out"].includes(row.direction))throw new Error("Kaynak hesap tarihi veya hareketi inceleme gerektiriyor.");
    balance+=(row.direction==="in"?1n:-1n)*positiveCashCents(row.amount);
  }
  if(balance<amount)throw new Error("Kaynak hesap bakiyesi yetersiz.");
  const source_id=randomUUID(),value=fmt(amount);
  const create=async(account,counter,direction)=>{
    const doc_no=await nextNo(store,"CashMovement","KM-"+movement_date.slice(0,4)+"-",6);
    return store.entities.CashMovement.create({
      doc_no,movement_date,account_id:account.id,account_name:account.name,
      direction,amount:value,description,counter_code:counter.gl_code,
      source:transferSource,source_id,ref_no:reference,external_reference:reference,
      ...(reversalOf?{reversal_of:reversalOf}:{})
    });
  };
  const outgoing=await create(from,to,"out");
  const incoming=await create(to,from,"in");
  const journal=await postJournal(store,{entry_date:movement_date,description,
    source:transferSource,source_id,lines:[
      {account_code:from.gl_code,debit:0,credit:value},
      {account_code:to.gl_code,debit:value,credit:0}
    ]});
  if(!journal)throw new Error("Virman yevmiye fişi oluşturulamadı.");
  return {source_id,outgoing_no:outgoing.doc_no,incoming_no:incoming.doc_no,journal_no:journal.doc_no};
}

// Record a documented actual return of funds, not a deletion or a bank instruction.
export async function reverseCashTransfer(store,input){
  const originalReference=typeof input.original_reference==="string"?input.original_reference.trim():"";
  if(originalReference.length<2||originalReference.length>80)
    throw new Error("Asıl virman referansı geçersiz.");
  const rows=await store.entities.CashMovement.filter({source:transferSource,external_reference:originalReference});
  if(rows.length!==2||!rows[0].source_id)throw new Error("Asıl virman bulunamadı veya tutarsız.");
  const sourceId=rows[0].source_id;
  const [complete,docs,accounts,foreign,already]=await Promise.all([
    store.entities.CashMovement.filter({source:transferSource,source_id:sourceId}),
    store.entities.JournalEntry.filter({source:transferSource,source_id:sourceId}),
    store.entities.CashAccount.filter(),
    store.entities.ForeignMovement.filter(),
    store.entities.CashMovement.filter({source:transferSource,reversal_of:sourceId})
  ]);
  const accountMap=new Map(accounts.map(a=>[a.id,a]));
  const foreignIds=new Set(foreign.map(r=>r.account_id));
  const included=new Set(accounts.filter(a=>tlCashAccount(a,foreignIds)).map(a=>a.id));
  const original=validateCashTransfer(complete,docs,accountMap,included,istanbulToday());
  if(original.out.reversal_of||already.length)throw new Error("Virman zaten terslenmiş veya ters kayıt niteliğinde.");
  if(!validCashDate(input.movement_date)||input.movement_date<original.out.movement_date)
    throw new Error("Ters kayıt tarihi asıl virman tarihinden önce olamaz.");
  if(typeof input.description!=="string"||input.description.trim().length<5)
    throw new Error("Ters kayıt gerekçesi gerekli.");
  return createTransfer(store,{
    from_id:original.incoming.account_id,to_id:original.out.account_id,
    movement_date:input.movement_date,amount:fmt(original.amount),
    reference:input.reference,description:input.description
  },sourceId);
}
