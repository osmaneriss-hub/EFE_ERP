import {stockLotsRaw,istanbulToday,avgCost} from "./stock.server.js";
import {fmt} from "./money.server.js";
import {summarizeProductInventory} from "./product-inventory-summary.js";
export async function productInventoryView(store,productId){
  const product=await store.entities.Product.get(productId);
  const today=istanbulToday();
  const [lots,warehouses,orders]=await Promise.all([
    stockLotsRaw(store,{product_id:productId},{availability:true}),
    store.entities.Warehouse.filter(),
    store.entities.SalesOrder.filter({status:{$in:["approved","pending_approval","partially_delivered"]}}),
  ]);
  const summary=summarizeProductInventory({productId,lots,warehouses,orders,today});
  const averageCost=fmt(await avgCost(store,product),6);
  return {...summary,today,unit:product.unit??"adet",averageCost};
}
export function productTracePage(db,company,{product_id,mode,search="",offset=0}){
  if(!["trace","cost"].includes(mode))throw new Error("Görünüm geçersiz.");
  const where=["company_id=?","entity='StockMovement'","json_extract(data,'$.product_id')=?"];
  const args=[company,product_id];
  if(mode==="trace")where.push("(coalesce(json_extract(data,'$.serial_no'),'')<>'' OR coalesce(json_extract(data,'$.lot_no'),'')<>'')");
  else where.push("json_extract(data,'$.unit_cost') IS NOT NULL");
  const term=search.trim();
  if(term){
    db.function("efe_product_trace_fold",{deterministic:true},value=>String(value??"").normalize("NFC").toLocaleLowerCase("tr-TR"));
    const q=term.normalize("NFC").toLocaleLowerCase("tr-TR");
    const keys=["doc_no","warehouse_name","lot_no","serial_no","location_code"];
    where.push("("+keys.map(k=>"instr(efe_product_trace_fold(json_extract(data,'$."+k+"')),?)>0").join(" OR ")+")");
    args.push(...keys.map(()=>q));
  }
  const clause=where.join(" AND ");
  const total=db.prepare("SELECT count(*) AS n FROM records WHERE "+clause).get(...args).n;
  const size=50,start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
  const fields=mode==="trace"?["movement_date","doc_no","movement_type","warehouse_name","location_code","serial_no","serial_sequence","lot_no","expiry_date","qty"]:["movement_date","doc_no","doc_type","warehouse_name","qty","unit_cost","total_cost"];
  const rows=db.prepare("SELECT id,data FROM records WHERE "+clause+" ORDER BY json_extract(data,'$.movement_date') DESC,created_date DESC,id LIMIT ? OFFSET ?").all(...args,size,start).map(r=>{
    const row=JSON.parse(r.data);
    return {id:r.id,...Object.fromEntries(fields.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]))};
  });
  return {rows,total,start,size};
}
