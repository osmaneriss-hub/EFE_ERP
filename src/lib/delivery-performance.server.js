import {scaled,fmt} from './money.server.js';
import {istanbulToday} from './stock.server.js';
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const dayDiff=(a,b)=>(Date.parse(a)-Date.parse(b))/86400000;
const states=['approved','partially_received','received','invoiced','closed'];
const quantity=v=>{if(typeof v!=='number'||!Number.isFinite(v)||fmt(scaled(v,3),3)!==v)throw new Error('Miktar geçersiz.');return scaled(v,3);};
// One order is one KPI observation; quantities of different products are never summed.
export async function deliveryPerformance(store,{from,to},today=istanbulToday()){
  if(!validDate(from)||!validDate(to)||!validDate(today)||from>to||to>today)throw new Error('Sipariş tarih aralığı geçersiz.');
  const [orders,moves,parties]=await Promise.all([store.entities.PurchaseOrder.filter({status:{$in:states}}),store.entities.StockMovement.filter({doc_type:'purchase_order',movement_type:'goods_receipt'}),store.entities.Party.filter()]);
  const partyMap=new Map(parties.map(p=>[p.id,p])),movementMap=new Map(),docCounts=new Map(),rows=[],lines=[],issues=[],suppliers=new Map();
  for(const o of orders)docCounts.set(o.doc_no,(docCounts.get(o.doc_no)||0)+1);
  for(const m of moves){if(!movementMap.has(m.doc_no))movementMap.set(m.doc_no,[]);movementMap.get(m.doc_no).push(m);}
  for(const o of orders){
    if(validDate(o.order_date)&&(o.order_date<from||o.order_date>to))continue;
    const p=partyMap.get(o.party_id),row={id:o.id,party_id:o.party_id,supplier:p?.legal_name??o.party_name??'—',doc_no:o.doc_no,order_date:o.order_date,promised_date:validDate(o.promised_date)?o.promised_date:null,completion_date:null,delay_days:null,status:o.status,classification:'İnceleme',line_count:o.lines?.length??0,completed_lines:0,remainder_cancelled:o.remainder_cancelled===true};
    const errors=[],details=[];let complete=true,completion=null,anyReceived=false;
    try{
      if(!validDate(o.order_date)||!o.doc_no||docCounts.get(o.doc_no)!==1||!p||!o.lines?.length)throw new Error('Sipariş tarihi, numarası, tedarikçisi veya satırı belirsiz.');
      const byLot=new Map();
      for(const m of movementMap.get(o.doc_no)??[]){
        const key=m.source_lot_no??m.lot_no;
        if(!byLot.has(key))byLot.set(key,[]);byLot.get(key).push(m);
      }
      for(const [i,l] of o.lines.entries()){
        const lot=`${o.doc_no}-${i+1}`,receipts=byLot.get(lot)??[];byLot.delete(lot);
        const ordered=quantity(l.qty),booked=quantity(l.received_qty??0);let received=0n,onTime=0n,last=null;
        if(ordered<=0n||booked<0n||booked>ordered)throw new Error(`Satır ${i+1}: sipariş miktarı tutarsız.`);
        for(const m of receipts){const q=quantity(m.qty);if(m.product_id!==l.product_id||q<=0n||!validDate(m.movement_date)||m.movement_date<o.order_date||m.movement_date>today)throw new Error(`Satır ${i+1}: mal kabul kaydı tutarsız.`);received+=q;if(row.promised_date&&m.movement_date<=row.promised_date)onTime+=q;if(!last||last<m.movement_date)last=m.movement_date;}
        if(received!==booked||received>ordered)throw new Error(`Satır ${i+1}: mal kabul ve sipariş miktarı uyuşmuyor.`);
        if(received>0n)anyReceived=true;
        if(received===ordered){row.completed_lines++;if(!completion||completion<last)completion=last;}else complete=false;
        details.push({id:`${o.id}:${i}`,party_id:o.party_id,supplier:row.supplier,doc_no:o.doc_no,product:l.product_name??l.product_id,ordered:fmt(ordered,3),received:fmt(received,3),remaining:fmt(row.remainder_cancelled?0n:ordered-received,3),cancelled:fmt(row.remainder_cancelled?ordered-received:0n,3),on_time:row.promised_date?fmt(onTime,3):null,last_receipt:last,promised_date:row.promised_date});
      }
      if(byLot.size||(['received','invoiced'].includes(o.status)!==complete)||(o.status==='approved'&&anyReceived)||(o.status==='partially_received'&&!anyReceived))throw new Error('Sipariş durumu veya ilişkisiz mal kabul kaydı tutarsız.');
      if((row.remainder_cancelled && (!anyReceived || complete || !['closed','partially_received'].includes(o.status))) ||
          (o.status==='closed' && !row.remainder_cancelled)) throw new Error('İptal edilen sipariş bakiyesi tutarsız.');
      if(o.promised_date&&(!row.promised_date||row.promised_date<o.order_date))throw new Error('Vaat edilen termin geçersiz.');
    }catch(e){errors.push(e.message);}
    if(errors.length){issues.push({id:o.id,party_id:o.party_id,doc_no:o.doc_no,supplier:row.supplier,reason:errors.join(' ')});row.completed_lines=null;}
    else{lines.push(...details);row.completion_date=complete?completion:null;
      if(row.remainder_cancelled)row.classification='Kalanı iptal edildi';
      else if(!row.promised_date)row.classification='Termin yok';
      else if(complete){row.delay_days=dayDiff(completion,row.promised_date);row.classification=row.delay_days<=0?'Zamanında tamamlandı':'Geç tamamlandı';}
      else{row.delay_days=Math.max(0,dayDiff(today,row.promised_date));row.classification=row.delay_days>0?'Gecikmiş açık':'Termin bekliyor';}
    }
    rows.push(row);
    const s=suppliers.get(o.party_id)??{id:o.party_id,supplier:row.supplier,total:0,on_time:0,late:0,overdue:0,pending:0,cancelled_remainder:0,unknown:0,review:0};s.total++;
    const k={'Zamanında tamamlandı':'on_time','Geç tamamlandı':'late','Gecikmiş açık':'overdue','Termin bekliyor':'pending','Kalanı iptal edildi':'cancelled_remainder','Termin yok':'unknown','İnceleme':'review'}[row.classification];s[k]++;suppliers.set(o.party_id,s);
  }
  return {date:today,rows,lines,issues,suppliers:[...suppliers.values()].map(s=>({...s,rate:s.on_time+s.late?Math.round(10000*s.on_time/(s.on_time+s.late))/100:null}))};
}
