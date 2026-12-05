import {scaled,fmt,divRound} from './money.server.js';
import {istanbulToday,addDays} from './stock.server.js';
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function money(v,optional=false){if(v==null&&optional)return 0n;if(typeof v!=='number'||!Number.isFinite(v)||fmt(scaled(v,2))!==v)throw new Error('Geçersiz tutar');return scaled(v,2);}
// Current document snapshot, not a historical balance or bank statement. No writes.
export async function cashPlan(store,{days,collectionPercent},today=istanbulToday()){
  if(!validDate(today)||!Number.isInteger(days)||days<7||days>90||!Number.isInteger(collectionPercent)||collectionPercent<0||collectionPercent>100)throw new Error('Plan aralığı veya tahsilat oranı geçersiz.');
  const end=addDays(today,days-1);
  const [accounts,moves,foreign,sales,purchases,returns,salesReturns]=await Promise.all([
    store.entities.CashAccount.filter(),store.entities.CashMovement.filter(),store.entities.ForeignMovement.filter(),store.entities.SalesInvoice.filter({status:'posted'}),store.entities.PurchaseInvoice.filter({status:'posted'}),store.entities.PurchaseReturn.filter({status:'posted'}),store.entities.SalesReturn.filter({status:{$in:['posted','reversed']}})]);
  const foreignAccounts=new Set(foreign.map(x=>x.account_id)),known=new Set(accounts.map(a=>a.id)),included=new Map(),accountRows=[],details=[],issues=[],excluded=[];
  const issue=(id,doc,reason)=>issues.push({id:`${id}:${issues.length}`,doc,reason});
  for(const a of accounts){const reason=foreignAccounts.has(a.id)?'Döviz hareketli hesap':!['cash','bank'].includes(a.kind)?'Kasa/banka dışı hesap':a.is_active!==true?'Pasif hesap':null;
    const row={id:a.id,code:a.code,name:a.name,kind:a.kind,balance:null,status:reason??'Dahil'};accountRows.push(row);
    if(reason)continue;
    try{included.set(a.id,money(a.opening_balance,true));}catch{issue(a.id,a.code,'Açılış bakiyesi geçersiz.');}
  }
  for(const m of moves){if(!known.has(m.account_id)){issue(m.id,m.doc_no,'Hareketin kasa/banka hesabı bulunamadı.');continue;}
    // Booked future payments may already reduce invoice balances. Withhold forecast rather than double count or omit.
    if(!validDate(m.movement_date)||m.movement_date>today){issue(m.id,m.doc_no,'Geçersiz veya ileri tarihli kesinleşmiş nakit hareketi.');continue;}
    if(!included.has(m.account_id))continue;
    try{const v=money(m.amount);if(v<=0n||!['in','out'].includes(m.direction))throw new Error('Geçersiz hareket');included.set(m.account_id,included.get(m.account_id)+(m.direction==='in'?v:-v));}catch{issue(m.id,m.doc_no,'Nakit hareketi yönü/tutarı geçersiz.');}
  }
  for(const a of accountRows)if(included.has(a.id))a.balance=fmt(included.get(a.id));
  const opening=[...included.values()].reduce((a,b)=>a+b,0n),buckets=new Map();
  function schedule(doc,kind,amount){const id=kind+':'+doc.id,base={id,doc:doc.doc_no,party:doc.party_name??'',kind,currency:doc.currency??'TRY',due:doc.due_date??null,open:fmt(amount)};
    const reason=base.currency!=='TRY'?'Dövizli belge':!validDate(doc.due_date)?'Vade belirsiz':doc.due_date>end?'Plan dönemi dışında':null;
    if(reason){excluded.push({...base,reason});return;}
    const date=doc.due_date<today?today:doc.due_date;
    const planned=kind==='Tahsilat'?divRound(amount*BigInt(collectionPercent),100n):amount;
    const b=buckets.get(date)??{incoming:0n,outgoing:0n};if(kind==='Tahsilat')b.incoming+=planned;else b.outgoing+=planned;buckets.set(date,b);
    details.push({...base,date,planned:fmt(planned),overdue:doc.due_date<today?'Evet':'Hayır'});
  }
  for(const [docs,kind] of [[sales,'Tahsilat'],[purchases,'Ödeme']])for(const d of docs){try{
    if(!validDate(d.invoice_date)||d.invoice_date>today)throw new Error('Fatura tarihi geçersiz veya ileri tarihli.');
    const gross=money(d.total_gross),paid=money(d.paid_amount,true),returned=money(d.returned_amount,true),refunded=money(d.refunded_amount,true),refund=kind==='Ödeme'?money(d.refund_due_amount??d.refunded_amount,true):refunded;
    const open=gross-paid-returned+refund;
    if(gross<0n||paid<0n||returned<0n||returned>gross||paid>gross||refunded<0n||refund<refunded||refund>returned||open<0n)throw new Error('Fatura, tahsilat/ödeme ve iade tutarları tutarsız.');
    if(open>0n)schedule(d,kind,open);
  }catch(e){issue(d.id,d.doc_no,e.message);}}
  for(const r of salesReturns)if(!validDate(r.return_date)||r.return_date>today||(r.status==='reversed'&&(!validDate(r.reversal_date)||r.reversal_date>today)))issue(r.id,r.doc_no,'Satış iadesi/ters kayıt tarihi geçersiz veya ileri tarihli.');
  const invoices=new Map(purchases.map(d=>[d.id,d]));
  for(const r of returns){try{const i=invoices.get(r.invoice_id);if(!i||i.party_id!==r.party_id||!validDate(r.return_date)||r.return_date>today)throw new Error('Alış iadesi kaynak veya tarih tutarsız.');const due=money(r.refund_due_amount,true),paid=money(r.refunded_amount,true);if(paid<0n||due<paid)throw new Error('İade alacağı tutarsız.');if(due>paid)excluded.push({id:'refund:'+r.id,doc:r.doc_no,party:r.party_name??i.party_name??'',kind:'Tedarikçi iade alacağı',currency:i.currency??'TRY',due:null,open:fmt(due-paid),reason:'Geri ödeme vadesi belirsiz'});}catch(e){issue(r.id,r.doc_no,e.message);}}
  let balance=opening,incoming=0n,outgoing=0n,min=opening;const rows=[];
  for(let n=0;n<days;n++){const date=addDays(today,n),b=buckets.get(date)??{incoming:0n,outgoing:0n};incoming+=b.incoming;outgoing+=b.outgoing;balance+=b.incoming-b.outgoing;if(balance<min)min=balance;rows.push({id:date,date,incoming:fmt(b.incoming),outgoing:fmt(b.outgoing),net:fmt(b.incoming-b.outgoing),balance:fmt(balance)});}
  const ready=!issues.length;
  return {today,end,days,collectionPercent,ready,accounts:accountRows,details,excluded,issues,rows:ready?rows:[],totals:ready?{opening:fmt(opening),incoming:fmt(incoming),outgoing:fmt(outgoing),closing:fmt(balance),minimum:fmt(min),shortfall:fmt(min<0n?-min:0n)}:null};
}
