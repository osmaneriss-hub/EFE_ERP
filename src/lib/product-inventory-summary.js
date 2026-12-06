import {fmt,scaled} from "./money.server.js";
const amounts=()=>({physical:0n,held:0n,expired:0n,eligible:0n,negative:0n});
export function summarizeProductInventory({productId,lots,warehouses,orders,today}){
  const map=new Map(warehouses.map(w=>[w.id,w]));
  const groups=new Map(),total=amounts();
  for(const lot of lots){
    if(lot.product_id!==productId)continue;
    const w=map.get(lot.warehouse_id);
    const key=JSON.stringify([lot.warehouse_id,lot.location_id??""]);
    if(!groups.has(key))groups.set(key,{warehouse_id:lot.warehouse_id,warehouse_name:w?.name??lot.warehouse_name??"Tanımsız depo",location:lot.location_code??"",...amounts()});
    const row=groups.get(key),qty=lot.qtyM;
    for(const a of [row,total]){
      a.physical+=qty;
      if(qty<0n){a.negative+=qty;continue;}
      if(lot.held)a.held+=qty;
      else if(lot.expiry_date&&lot.expiry_date<today)a.expired+=qty;
      else if(w?.kind==="main"&&w.is_active===true)a.eligible+=qty;
    }
  }
  let reserved=0n;
  for(const order of orders){
    if(!["approved","pending_approval","partially_delivered"].includes(order.status))continue;
    for(const line of order.lines??[]){
      if(line.product_id!==productId)continue;
      const remaining=scaled(line.qty,3)-scaled(line.delivered_qty,3);
      if(remaining>0n)reserved+=remaining;
    }
  }
  const convert=row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof v==="bigint"?fmt(v,3):v]));
  return {rows:[...groups.values()].map(convert).sort((a,b)=>a.warehouse_name.localeCompare(b.warehouse_name,"tr")||a.location.localeCompare(b.location,"tr")),totals:convert({...total,reserved,free:total.eligible-reserved})};
}
