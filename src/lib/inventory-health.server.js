import { stockLotsRaw, istanbulToday, addDays } from './stock.server.js';
import { scaled, fmt } from './money.server.js';

// Same reservation scope as sales order creation. Read-only; no purchase order is created.
export async function inventoryHealth(store,{days=30}={}) {
  if(!Number.isInteger(days)||days<0||days>365) throw new Error('SKT uyarı aralığı geçersiz.');
  const today=istanbulToday(), horizon=addDays(today,days);
  const [products,warehouses,orders]=await Promise.all([
    store.entities.Product.filter({is_active:true}),store.entities.Warehouse.filter({is_active:true,kind:'main'}),
    store.entities.SalesOrder.filter({status:{$in:['approved','pending_approval','partially_delivered']}}),
  ]);
  const lots=await stockLotsRaw(store,{warehouse_id:{$in:warehouses.map(w=>w.id)}});
  const amounts=new Map();
  const entry=id=>{if(!amounts.has(id)) amounts.set(id,{usable:0n,expired:0n,soon:0n,reserved:0n});return amounts.get(id);};
  for(const lot of lots){
    if(lot.qtyM<=0n) continue;
    const a=entry(lot.product_id);
    if(lot.expiry_date&&lot.expiry_date<today) a.expired+=lot.qtyM;
    else {a.usable+=lot.qtyM;if(lot.expiry_date&&lot.expiry_date<=horizon) a.soon+=lot.qtyM;}
  }
  for(const order of orders) for(const line of order.lines??[]){
    const remaining=scaled(line.qty,3)-scaled(line.delivered_qty,3);
    if(remaining>0n) entry(line.product_id).reserved+=remaining;
  }
  const rows=products.map(p=>{
    const a=entry(p.id), free=a.usable-a.reserved, minimum=scaled(p.min_stock,3);
    return {id:p.id,code:p.code,name:p.name,unit:p.unit??'adet',usable:fmt(a.usable,3),expired:fmt(a.expired,3),soon:fmt(a.soon,3),reserved:fmt(a.reserved,3),free:fmt(free,3),minimum:fmt(minimum,3),short:fmt(minimum>free?minimum-free:0n,3)};
  }).sort((a,b)=>b.short-a.short||a.code.localeCompare(b.code,'tr'));
  return {today,horizon,warehouseCount:warehouses.length,rows};
}
