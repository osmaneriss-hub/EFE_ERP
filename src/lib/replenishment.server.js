import { stockLotsRaw, istanbulToday, addDays } from './stock.server.js';
import { scaled, fmt } from './money.server.js';
import { enrichMasterRows, stockThresholds } from './master-data.server.js';

const max0 = x => x > 0n ? x : 0n;
const activeSales = ['approved','pending_approval','partially_delivered'];
const activePurchases = ['approved','partially_received'];

// Current snapshot, not a dated MRP or a purchase commitment. No prices or customer data.
export async function replenishmentOverview(store,{days=30}={},today=istanbulToday()) {
  if (!Number.isInteger(days)||days<0||days>365) throw new Error('SKT aralığı geçersiz.');
  const horizon=addDays(today,days);
  const [raw,warehouses,sales,purchases]=await Promise.all([
    store.entities.Product.filter(),store.entities.Warehouse.filter(),
    store.entities.SalesOrder.filter({status:{$in:activeSales}}),
    store.entities.PurchaseOrder.filter({status:{$in:activePurchases}}),
  ]);
  const products=await enrichMasterRows(store,'Product',raw);
  const pmap=new Map(products.map(p=>[p.id,p]));
  const wmap=new Map(warehouses.map(w=>[w.id,w]));
  const lots=await stockLotsRaw(store,{}, {availability:true});
  const sums=new Map(), lotRows=[], incoming=[], reservations=[], issues=[];
  const entry=id=>{if(!sums.has(id))sums.set(id,{usable:0n,held:0n,expired:0n,soon:0n,excluded:0n,negative:0n,reserved:0n,inbound:0n,blocked:false});return sums.get(id);};
  function issue(id,doc,reason){const a=entry(id);a.blocked=true;issues.push({product_id:id,code:pmap.get(id)?.code??'—',product:pmap.get(id)?.name??'Bilinmeyen ürün',doc,reason});}
  for(const l of lots){
    const a=entry(l.product_id),p=pmap.get(l.product_id),w=wmap.get(l.warehouse_id);
    const expiry=l.expiry_date;
    const validExpiry=!expiry||(/^\d{4}-\d{2}-\d{2}$/.test(expiry)&&Number.isFinite(Date.parse(expiry))&&new Date(expiry).toISOString().slice(0,10)===expiry);
    let state='Kullanılabilir';
    if(!p||!w){state='Tanım eksik';issue(l.product_id,l.lot_no,'Ürün veya depo tanımı eksik.');}
    else if(l.qtyM<0n){a.negative+=-l.qtyM;state='Negatif lot';issue(l.product_id,l.lot_no,'Negatif lot; ihtiyaç önerisi durduruldu.');}
    else if(l.held){a.held+=l.qtyM;state='Karantina / bloke';}
    else if(!validExpiry||(p.shelf_life_days&&!expiry)){state='SKT geçersiz / eksik';issue(l.product_id,l.lot_no,'Geçersiz veya zorunlu SKT eksik.');}
    else if(!w||w.kind!=='main'||w.is_active!==true){a.excluded+=l.qtyM;state='Kapsam dışı depo';}
    else if(expiry&&expiry<today){a.expired+=l.qtyM;state='SKT geçmiş';}
    else {a.usable+=l.qtyM;if(expiry&&expiry<=horizon){a.soon+=l.qtyM;state='SKT yaklaşan';}}
    lotRows.push({product_id:l.product_id,code:p?.code??'—',product:p?.name??l.product_name,warehouse:w?.name??l.warehouse_name,location:l.location_code??'—',lot:l.lot_no,expiry,qty:fmt(l.qtyM,3),state});
  }
  for(const [orders,receivedField,isPurchase] of [[sales,'delivered_qty',false],[purchases,'received_qty',true]]){
    for(const o of orders.filter(order=>!isPurchase||!order.remainder_cancelled)) for(const [index,l] of (o.lines??[]).entries()){
      const a=entry(l.product_id);const p=pmap.get(l.product_id);
      let qty,done;
      try{qty=scaled(l.qty,3);done=scaled(l[receivedField],3);}catch{issue(l.product_id,o.doc_no,'Miktar okunamıyor.');continue;}
      if(!p||qty<=0n||done<0n||done>qty){issue(l.product_id,o.doc_no,'Belge miktarı veya ürün ilişkisi tutarsız.');continue;}
      const remaining=qty-done;if(!remaining)continue;
      if(isPurchase){a.inbound+=remaining;incoming.push({id:`${o.id}:${index}`,product_id:p.id,code:p.code,product:p.name,doc:o.doc_no,date:o.order_date,unit:p.unit??'adet',qty:fmt(qty,3),received:fmt(done,3),remaining:fmt(remaining,3)});}
      else {a.reserved+=remaining;reservations.push({id:`${o.id}:${index}`,product_id:p.id,code:p.code,product:p.name,doc:o.doc_no,date:o.order_date,status:o.status,unit:p.unit??'adet',qty:fmt(qty,3),delivered:fmt(done,3),remaining:fmt(remaining,3)});}
    }
  }
  const rows=products.filter(p=>p.is_active===true||sums.has(p.id)).map(p=>{
    const a=entry(p.id);
    let thresholds;
    try { thresholds=stockThresholds(p); }
    catch (error) { issue(p.id,'—',error.message); thresholds=stockThresholds({}); }
    const { minimum, safety, maximum, floor } = thresholds;
    const free=a.usable-a.reserved, projected=free+a.inbound;
    const active=p.is_active===true;
    return {id:p.id,code:p.code,product:p.name,category:p.category_name,brand:p.brand_name,unit:p.unit??'adet',active:active?'Etkin':'Pasif',usable:fmt(a.usable,3),held:fmt(a.held,3),expired:fmt(a.expired,3),soon:fmt(a.soon,3),excluded:fmt(a.excluded,3),negative:fmt(a.negative,3),reserved:fmt(a.reserved,3),free:fmt(free,3),minimum:fmt(minimum,3),safety:fmt(safety,3),maximum:maximum===null?null:fmt(maximum,3),
      surplus:maximum===null||a.blocked?null:fmt(max0(projected-maximum),3),inbound:fmt(a.inbound,3),projected:fmt(projected,3),needNow:active&&!a.blocked?fmt(max0(floor-free),3):null,needAfter:active&&!a.blocked?fmt(max0(floor-projected),3):null,state:a.blocked?'İnceleme':!active?'Pasif':free<floor?'İhtiyaç':maximum!==null&&projected>maximum?'Azami üstü':'Yeterli'};
  }).sort((a,b)=>(b.needAfter??-1)-(a.needAfter??-1)||a.code.localeCompare(b.code,'tr'));
  return {today,horizon,rows,lotRows,incoming,reservations,issues};
}
