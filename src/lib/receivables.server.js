import {fmt,scaled} from './money.server.js';
import {istanbulToday} from './stock.server.js';

// Güncel belge bakiyeleri; geçmiş dönem veya 120 hesap mutabakatı değildir.
export async function receivablesOverview(sr, today=istanbulToday(), partyId=null) {
  const scope=partyId?{party_id:partyId}:{};
  const [parties,defs,invoices,orders]=await Promise.all([
    partyId?sr.entities.Party.get(partyId).then(p=>[p]):sr.entities.Party.filter(),sr.entities.CatalogDefinition.filter(),sr.entities.SalesInvoice.filter({...scope,status:{$in:['posted','cancelled']}}),
    sr.entities.SalesOrder.filter({...scope,status:{$in:['approved','pending_approval','partially_delivered','delivered']}}),
  ]);
  const partyMap=new Map(parties.map(p=>[p.id,p])),defMap=new Map(defs.map(d=>[d.id,d.name]));
  const rows=new Map(), invoiced=new Map(),details=[],issues=[];
  const buckets=['not_due','d30','d60','d90','d90p','unknown'];
  function get(id,name){
    if(!rows.has(id)){
      const p=partyMap.get(id);
      rows.set(id,{id,name:p?.legal_name??name??'Tanımsız cari',code:p?.code??'',representative_id:p?.representative_id??'',representative:defMap.get(p?.representative_id)??'',region:defMap.get(p?.region_id)??'',active:p?.is_active??false,limit:scaled(p?.credit_limit,2),orders:0n,...Object.fromEntries(buckets.map(k=>[k,0n]))});
    }
    return rows.get(id);
  }
  for(const p of parties) if(['customer','both'].includes(p.party_type)) get(p.id,p.legal_name);
  for(const i of invoices){
    if(i.order_id) invoiced.set(i.order_id,(invoiced.get(i.order_id)??0n)+scaled(i.total_gross,2));
    if(i.status!=='posted')continue;
    const gross=scaled(i.total_gross,2),paid=scaled(i.paid_amount,2),returned=scaled(i.returned_amount,2),refunded=scaled(i.refunded_amount,2);
    const open=gross-paid-returned+refunded;
    if(open<0n){issues.push({doc_no:i.doc_no,party_name:i.party_name,reason:'Negatif açık tutar; mutabakat gerekli.'});continue;}
    if(!open)continue;
    const due=i.due_date;const parsed=Date.parse(due);const valid=typeof due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(due)&&Number.isFinite(parsed)&&new Date(parsed).toISOString().slice(0,10)===due;
    const days=valid?Math.floor((Date.parse(today)-parsed)/86400000):null;
    const bucket=days==null?'unknown':days<=0?'not_due':days<=30?'d30':days<=60?'d60':days<=90?'d90':'d90p';
    const r=get(i.party_id,i.party_name);r[bucket]+=open;
    if(!valid)issues.push({doc_no:i.doc_no,party_name:i.party_name,reason:'Vade tarihi belirsiz.'});
    details.push({id:i.id,party_id:i.party_id,party_name:r.name,doc_no:i.doc_no,date:i.invoice_date,due_date:valid?due:null,days,bucket,currency:i.currency??'TRY',gross:fmt(gross),paid:fmt(paid),returned:fmt(returned),refunded:fmt(refunded),open:fmt(open)});
  }
  for(const o of orders){
    const open=scaled(o.total_gross,2)-(o.invoice_mode==='per_dispatch'?(invoiced.get(o.id)??0n):0n);
    if(open>0n)get(o.party_id,o.party_name).orders+=open;
  }
  const result=[...rows.values()].map(r=>{
    const open=buckets.reduce((sum,k)=>sum+r[k],0n),overdue=r.d30+r.d60+r.d90+r.d90p,risk=open+r.orders;
    return {...r,...Object.fromEntries(buckets.map(k=>[k,fmt(r[k])])),limit:fmt(r.limit),orders:fmt(r.orders),open:fmt(open),overdue:fmt(overdue),risk:fmt(risk),available:r.limit>0n?fmt(r.limit-risk):null};
  }).sort((a,b)=>b.risk-a.risk||a.name.localeCompare(b.name,'tr'));
  return {date:today,rows:result,details:details.sort((a,b)=>(b.days??-Infinity)-(a.days??-Infinity)||a.doc_no.localeCompare(b.doc_no)),issues};
}

export async function customerReceivables(sr,partyId,today=istanbulToday()){
  if(typeof partyId!=="string"||!partyId)throw new Error("Cari seçilmelidir.");
  const report=await receivablesOverview(sr,today,partyId);
  const summary=report.rows.find(row=>row.id===partyId)??null;
  const buckets=["not_due","d30","d60","d90","d90p","unknown"];
  const aging=buckets.map(bucket=>{
    const docs=report.details.filter(d=>d.bucket===bucket);
    const sum=key=>docs.reduce((total,doc)=>total+scaled(doc[key],2),0n);
    const debit=sum("gross")+sum("refunded"),credit=sum("paid")+sum("returned");
    return {bucket,count:docs.length,debit:fmt(debit),credit:fmt(credit),open:fmt(debit-credit)};
  });
  return {date:report.date,summary,details:report.details,issues:report.issues,aging};
}
