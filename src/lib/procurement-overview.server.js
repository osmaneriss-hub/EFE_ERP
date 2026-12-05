import {scaled,fmt,divRound} from './money.server.js';
import {istanbulToday} from './stock.server.js';

const buckets=['not_due','d30','d60','d90','d90p','unknown'];
const openStatuses=['approved','partially_received','received'];
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const bucket=days=>days==null?'unknown':days<=0?'not_due':days<=30?'d30':days<=60?'d60':days<=90?'d90':'d90p';

// Read-only: commitments at order prices, invoice balances at booked TL, not a 320/329 reconciliation.
export async function procurementOverview(sr,{from,to},today=istanbulToday()){
  if(!validDate(from)||!validDate(to)||from>to||!validDate(today))throw new Error('Tarih aralığı geçersiz.');
  const [parties,products,orders,invoices,returns]=await Promise.all([
    sr.entities.Party.filter(),sr.entities.Product.filter(),sr.entities.PurchaseOrder.filter({status:{$in:openStatuses}}),
    sr.entities.PurchaseInvoice.filter({status:'posted'}),sr.entities.PurchaseReturn.filter({status:'posted'}),
  ]);
  const pm=new Map(parties.map(p=>[p.id,p])),productsById=new Map(products.map(p=>[p.id,p])),suppliers=new Map(),issues=[],payables=[],refunds=[],commitments=[],priceHistory=[],priceGroups=new Map();
  const invoiceMap=new Map(invoices.map(i=>[i.id,i]));
  const billedOrderIds=new Set(invoices.filter(i=>i.order_id).map(i=>i.order_id));
  function supplier(id,name){
    if(!suppliers.has(id)){const p=pm.get(id);suppliers.set(id,{id,code:p?.code??'',name:p?.legal_name??name??'Tanımsız tedarikçi',active:p?.is_active??false,refund:0n,ordered:0n,received:0n,period_net:0n,...Object.fromEntries(buckets.map(k=>[k,0n]))});}
    return suppliers.get(id);
  }
  const issue=(doc,reason)=>issues.push({doc_no:doc.doc_no??'',party_id:doc.party_id,reason});
  for(const p of parties)if(['supplier','both'].includes(p.party_type))supplier(p.id,p.legal_name);
  for(const i of invoices){
    const s=supplier(i.party_id,i.party_name),gross=scaled(i.total_gross,2),paid=scaled(i.paid_amount,2),returned=scaled(i.returned_amount,2),refundDue=scaled(i.refund_due_amount??i.refunded_amount,2),refunded=scaled(i.refunded_amount,2);
    const open=gross-paid-returned+refundDue;
    if(open<0n||gross<0n||paid<0n||returned<0n||refunded<0n||refundDue<refunded||refundDue>returned)issue(i,'Fatura/iade/ödeme tutarları mutabakat gerektiriyor.');
    else if(open>0n){const days=validDate(i.due_date)?Math.floor((Date.parse(today)-Date.parse(i.due_date))/86400000):null;const b=bucket(days);s[b]+=open;
      if(days===null)issue(i,'Vade tarihi belirsiz.');
      payables.push({id:i.id,party_id:i.party_id,supplier:s.name,doc_no:i.doc_no,date:i.invoice_date,due_date:days===null?null:i.due_date,days,bucket:b,currency:i.currency??'TRY',gross:fmt(gross),paid:fmt(paid),returned:fmt(returned),refund_due:fmt(refundDue),open:fmt(open)});
    }
    if(!validDate(i.invoice_date)){issue(i,'Fatura tarihi belirsiz.');continue;}
    if(i.invoice_date<from||i.invoice_date>to)continue;
    s.period_net+=scaled(i.total_net,2);
    for(const [index,l] of (i.lines??[]).entries()){
      const qty=scaled(l.qty,3),net=scaled(l.line_net,2);
      if(qty<=0n||l.line_net==null||net<0n||!l.product_id){issue(i,`Fiyat karşılaştırmasına alınmayan satır ${index+1}.`);continue;}
      const product=productsById.get(l.product_id),unitPrice=divRound(net*10000000n,qty);
      const row={id:`${i.id}:${index}`,party_id:i.party_id,supplier:s.name,product_id:l.product_id,product:product?.name??l.product_name??'',code:product?.code??'',doc_no:i.doc_no,date:i.invoice_date,currency:i.currency??'TRY',qty:fmt(qty,3),net:fmt(net),unit_price:fmt(unitPrice,6)};
      priceHistory.push(row);
      const key=JSON.stringify([i.party_id,l.product_id]);
      if(!priceGroups.has(key))priceGroups.set(key,{...row,id:key,qtyM:0n,netC:0n,min:unitPrice,max:unitPrice,count:0,last:row});
      const g=priceGroups.get(key);g.qtyM+=qty;g.netC+=net;g.count++;if(unitPrice<g.min)g.min=unitPrice;if(unitPrice>g.max)g.max=unitPrice;
      if(`${row.date}:${row.doc_no}:${row.id}`>`${g.last.date}:${g.last.doc_no}:${g.last.id}`)g.last=row;
    }
  }
  for(const r of returns){
    const i=invoiceMap.get(r.invoice_id),due=scaled(r.refund_due_amount,2),paid=scaled(r.refunded_amount,2);
    if(!i||i.party_id!==r.party_id||due<0n||paid<0n||paid>due){issue(r,'Alış iadesi kaynak faturası veya geri ödeme tutarı mutabakat gerektiriyor.');continue;}
    if(due===paid)continue;
    const s=supplier(r.party_id,r.party_name);s.refund+=due-paid;
    refunds.push({id:r.id,party_id:r.party_id,supplier:s.name,doc_no:r.doc_no,invoice_no:i.doc_no,date:r.return_date,due:fmt(due),paid:fmt(paid),open:fmt(due-paid)});
  }
  for(const o of orders){
    if(billedOrderIds.has(o.id)&&!o.budget_center_id){issue(o,'Açık siparişin kesinleşmiş faturası var; çift sayımı önlemek için sipariş dışlandı.');continue;}
    const s=supplier(o.party_id,o.party_name);
    if(o.status==='partially_received'&&!(o.lines??[]).some(l=>scaled(l.received_qty,3)>0n)){issue(o,'Kısmi mal kabul miktarları eksik; sipariş tutarı dışlandı.');continue;}
    for(const [index,l] of (o.lines??[]).entries()){
      const qty=scaled(l.qty,3),received=scaled(l.received_qty??(o.status==='received'?l.qty:0),3),gross=scaled(l.line_gross,2);
      if(qty<=0n||received<0n||received>qty||gross<0n||l.line_gross==null||(o.status==='received'&&received!==qty)){issue(o,`Sipariş miktarı/tutarı belirsiz, satır ${index+1}.`);continue;}
      const invoiced=scaled(l.invoiced_qty,3);
      if(invoiced<0n||invoiced>received){issue(o,`Faturalanan miktar tutarsız, satır ${index+1}.`);continue;}
      const valueAt=quantity=>divRound(scaled(l.line_net,2)*quantity,qty)+divRound(scaled(l.line_vat,2)*quantity,qty);
      const deliveredValue=o.budget_center_id?valueAt(received):divRound(gross*received,qty);
      const receivedValue=deliveredValue-(o.budget_center_id?valueAt(invoiced):0n);
      const ordered=o.remainder_cancelled?0n:gross-deliveredValue;
      s.ordered+=ordered;s.received+=receivedValue;
      const p=productsById.get(l.product_id);
      commitments.push({id:`${o.id}:${index}`,party_id:o.party_id,supplier:s.name,doc_no:o.doc_no,date:o.order_date,status:o.status,currency:o.currency??'TRY',product_id:l.product_id,product:p?.name??l.product_name??'',code:p?.code??'',qty:fmt(qty,3),received_qty:fmt(received,3),remaining_qty:fmt(o.remainder_cancelled?0n:qty-received,3),ordered:fmt(ordered),received:fmt(receivedValue)});
    }
  }
  const rows=[...suppliers.values()].map(s=>{const open=buckets.reduce((n,k)=>n+s[k],0n);return {...s,...Object.fromEntries([...buckets,'refund','ordered','received','period_net'].map(k=>[k,fmt(s[k])])),open:fmt(open),overdue:fmt(s.d30+s.d60+s.d90+s.d90p),commitment:fmt(s.ordered+s.received),exposure:fmt(open+s.ordered+s.received)};}).sort((a,b)=>b.exposure-a.exposure||a.name.localeCompare(b.name,'tr'));
  const prices=[...priceGroups.values()].map(g=>({id:g.id,party_id:g.party_id,supplier:g.supplier,product_id:g.product_id,product:g.product,code:g.code,count:g.count,qty:fmt(g.qtyM,3),net:fmt(g.netC),average:fmt(divRound(g.netC*10000000n,g.qtyM),6),min:fmt(g.min,6),max:fmt(g.max,6),last:g.last.unit_price,last_date:g.last.date,last_doc:g.last.doc_no}));
  return {date:today,from,to,rows,payables,refunds,commitments,prices,priceHistory,issues};
}
