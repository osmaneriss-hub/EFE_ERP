import {ensureCodes,postJournal} from "./accounting.server.js";
import {fmt,scaled} from "./money.server.js";
import {istanbulToday} from "./stock.server.js";

const active={ $in:[undefined,"active"] };

function monthEnd(month) {
  const [year,number]=month.split("-").map(Number);
  return new Date(Date.UTC(year,number,0)).toISOString().slice(0,10);
}

export async function vatMonth(sr,month) {
  const from=month+"-01";
  const to=monthEnd(month);
  const [booked]=await sr.entities.VatClose.filter({month,status:active},{limit:1});
  if (booked) {
    const [later]=await sr.entities.VatClose.filter({month:{$gt:month},status:active},{limit:1});
    return {...booked,closed:true,can_reopen:!later};
  }
  const [entries,[later]]=await Promise.all([sr.entities.JournalEntry.filter({status:"posted",entry_date:{$lte:to}}),
    sr.entities.VatClose.filter({month:{$gt:month},status:active},{limit:1})]);
  let opening=0n, previousIn=0n,previousOut=0n,deductible=0n,calculated=0n,currentCarry=0n;
  for (const entry of entries) for (const line of entry.lines??[]) {
    const debit=scaled(line.debit,2)-scaled(line.credit,2);
    if (entry.entry_date<from) {
      if (line.account_code==="190") opening+=debit;
      if (line.account_code==="191") previousIn+=debit;
      if (line.account_code==="391") previousOut-=debit;
    } else {
      if (line.account_code==="191") deductible+=debit;
      if (line.account_code==="391") calculated-=debit;
      if (line.account_code==="190") currentCarry+=debit;
    }
  }
  const net=calculated-deductible-opening;
  return {month,from,to,closed:false,calculated:fmt(calculated),deductible:fmt(deductible),opening:fmt(opening),
    payable:fmt(net>0n?net:0n),carry:fmt(net<0n?-net:0n),
    eligible:!later&&to<=istanbulToday()&&[opening,deductible,calculated].every(value=>value>=0n)&&!previousIn&&!previousOut&&!currentCarry};
}

export async function closeVatMonth(sr,{month,reference}) {
  const report=await vatMonth(sr,month);
  if (report.closed) throw new Error("Bu KDV dönemi zaten kapatılmış.");
  if (!report.eligible) throw new Error("Dönem henüz tamamlanmadı veya önceki ve mevcut KDV hesapları mutabakat gerektiriyor.");
  const result=await sr.entities.VatClose.create({...report,reference,status:"active"});
  await ensureCodes(sr,[
    {code:"190",name:"Devreden KDV",type:"asset"},{code:"360",name:"Ödenecek Vergi ve Fonlar",type:"liability"},
  ]);
  const carry=scaled(report.carry,2)-scaled(report.opening,2);
  const entry=await postJournal(sr,{entry_date:report.to,source:"vat_close",source_id:result.id,
    description:`KDV dönem mahsubu ${month} · ${reference}`,
    lines:[{account_code:"391",debit:report.calculated},{account_code:"191",credit:report.deductible},
      {account_code:"190",debit:carry>0n?fmt(carry):0,credit:carry<0n?fmt(-carry):0},
      {account_code:"360",credit:report.payable}]});
  if (entry) await sr.entities.VatClose.update(result.id,{journal_no:entry.doc_no});
  return {...result,closed:true,can_reopen:true,journal_no:entry?.doc_no};
}


export async function reopenVatMonth(sr,db,companyId,{month,reference,reason}) {
  const original=await vatMonth(sr,month);
  if (!original.closed || !original.can_reopen) throw new Error("Yalnız son açık mahsup kaydı terslenebilir.");
  if (db.prepare("SELECT 1 FROM closed_periods WHERE company_id=? AND ? BETWEEN from_date AND to_date").get(companyId,original.to)) {
    throw new Error("Kapalı genel muhasebe dönemi açılamaz.");
  }
  if (original.payable>0) {
    const after=await sr.entities.JournalEntry.filter({status:"posted",entry_date:{$gt:original.from}});
    if (after.some(entry=>entry.source!=="vat_close_reversal" && entry.entry_date>=original.to && entry.lines?.some(line=>line.account_code==="360"&&scaled(line.debit,2)>0n))) {
      throw new Error("360 hesabında sonraki borç hareketi var. Vergi ödemesi ve mahsup mutabakatı gerekli.");
    }
  }
  const [journal]=await sr.entities.JournalEntry.filter({source:"vat_close",source_id:original.id},{limit:1});
  if (Boolean(original.journal_no)!==Boolean(journal) || (journal&&original.journal_no!==journal.doc_no)) {
    throw new Error("Asıl mahsup fişi doğrulanamadı.");
  }
  let reversal;
  if (journal) {
    reversal=await postJournal(sr,{entry_date:original.to,source:"vat_close_reversal",source_id:original.id+"-reverse",
      description:`KDV mahsup ters kaydı ${month} · ${reference} · ${reason}`,
      lines:journal.lines.map(line=>({account_code:line.account_code,debit:line.credit,credit:line.debit}))});
    if (!reversal) throw new Error("Mahsup ters fişi zaten mevcut.");
  }
  await sr.entities.VatClose.update(original.id,{status:"reopened",reopen_reference:reference,reopen_reason:reason,
    reopen_date:istanbulToday(),reversal_journal_no:reversal?.doc_no});
  return {...await vatMonth(sr,month),reversal_journal_no:reversal?.doc_no};
}
