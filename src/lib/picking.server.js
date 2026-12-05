import { allocateFefo, issueLots, istanbulToday } from "./stock.server.js";
import { fmt, scaled } from "./money.server.js";
import { deliverOrderImpl } from "./sales-docs.server.js";

export async function beginPicking(sr,user,orderId) {
  const order=await sr.entities.SalesOrder.get(orderId);
  if(!["approved","partially_delivered"].includes(order.status)) throw new Error("Yalnız onaylı sipariş toplanabilir.");
  const existing=await sr.entities.PickBatch.filter({order_id:orderId,status:{$in:["picking","packed"]}},{limit:1});
  if(existing.length) throw new Error("Siparişin açık toplama emri var.");
  const lots=await issueLots(sr);
  const lines=[];
  for(const line of order.lines??[]) {
    const product=await sr.entities.Product.get(line.product_id);
    const qty=scaled(line.qty,3)-scaled(line.delivered_qty,3);
    if(qty<=0n) continue;
    const alloc=allocateFefo(lots,product.id,qty,istanbulToday(),product.name);
    for(const {lot,qtyM} of alloc) {
      lot.qtyM-=qtyM;
      lines.push({product_id:product.id,product_code:product.code,product_name:product.name,warehouse_id:lot.warehouse_id,
        warehouse_name:lot.warehouse_name,location_id:lot.location_id,location_code:lot.location_code,
        lot_no:lot.lot_no,expiry_date:lot.expiry_date,qty:fmt(qtyM,3),picked:false});
    }
  }
  if(!lines.length) throw new Error("Toplanacak kalem yok.");
  return sr.entities.PickBatch.create({order_id:order.id,order_no:order.doc_no,party_name:order.party_name,
    lines,status:"picking",actor_id:user.id});
}
export async function confirmPick(sr,{id,line_index,product_code,lot_no,location_code,qty}) {
  const batch=await sr.entities.PickBatch.get(id);
  if(batch.status!=="picking") throw new Error("Toplama emri düzenlenebilir durumda değil.");
  const line=batch.lines[line_index];
  if(!line || line.picked || line.product_code!==product_code || line.lot_no!==lot_no ||
    (line.location_code??"")!==(location_code??"") || scaled(qty,3)!==scaled(line.qty,3)) {
    throw new Error("Ürün, lot, raf ve miktar toplama satırıyla eşleşmeli.");
  }
  return sr.entities.PickBatch.update(id,{lines:batch.lines.map((r,i)=>i===line_index?{...r,picked:true}:r)});
}
export async function completePicking(sr,{id,action}) {
  const batch=await sr.entities.PickBatch.get(id);
  if(action==="cancel") {
    if(!["picking","packed"].includes(batch.status)) throw new Error("Toplama emri kapanmış.");
    return sr.entities.PickBatch.update(id,{status:"cancelled"});
  }
  if(action==="pack"){
    if(batch.status!=="picking"||batch.lines.some(line=>!line.picked)) throw new Error("Önce tüm satırları doğrulayın.");
    return sr.entities.PickBatch.update(id,{status:"packed"});
  }
  if(batch.status!=="packed") throw new Error("Paketleme tamamlanmalı.");
  const result=await deliverOrderImpl(sr,batch.order_id);
  return {status:"dispatched",doc_no:result.doc_no};
}

export function pickingPage(db,company,kind,{offset,number}) {
  const orders=kind==="orders";
  const entity=orders?"SalesOrder":"PickBatch";
  const field=orders?"doc_no":"order_no";
  const where=["company_id=?","entity=?"];
  const args=[company,entity];
  if(orders) where.push("json_extract(data,'$.status') IN ('approved','partially_delivered')");
  if(number){where.push(`json_extract(data,'$.${field}')=?`);args.push(number);}
  const scope=where.join(" AND "),size=50;
  const total=db.prepare(`SELECT count(*) AS n FROM records WHERE ${scope}`).get(...args).n;
  const start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
  const rows=db.prepare(`SELECT id,data FROM records WHERE ${scope} ORDER BY created_date DESC,id LIMIT ? OFFSET ?`)
    .all(...args,size,start).map(({id,data})=>{
      const row=JSON.parse(data);
      return orders?{id,doc_no:row.doc_no,party_name:row.party_name}:{...row,id};
    });
  return {rows,total,start,size};
}
