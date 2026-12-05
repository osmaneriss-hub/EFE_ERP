import {avgCost,costTotal,istanbulToday,nextNo,stockLotsRaw} from "./stock.server.js";
import {divRound,fmt,scaled} from "./money.server.js";
import {serialKey} from "./stock-serial.server.js";
import {warehouseLocation} from "./location.server.js";

export async function repackLots(store,actor,input){
  const {product_id,warehouse_id,location_id,sources,targets,reason}=input;
  if(!sources.length||!targets.length||sources.length+targets.length<3||
    new Set([...sources,...targets].map(row=>row.lot)).size!==sources.length+targets.length)
    throw new Error("Bölme veya birleştirme için farklı kaynak ve hedef lotlar gerekli.");
  const [product,warehouse,location,history,holds,picks]=await Promise.all([
    store.entities.Product.get(product_id),store.entities.Warehouse.get(warehouse_id),warehouseLocation(store,warehouse_id,location_id),
    store.entities.StockMovement.filter({product_id}),store.entities.StockHold.filter({product_id,status:"active"}),
    store.entities.PickBatch.filter({status:{$in:["picking","packed"]}}),
  ]);
  if(!product.is_active||product.serial_required||!warehouse.is_active||warehouse.kind!=="main")
    throw new Error("Etkin, seri takipsiz ürün ve ana depo gerekli.");
  const blocked=new Set(holds.map(row=>row.lot_no));
  const existing=new Set(history.map(row=>row.lot_no));
  if(targets.some(row=>existing.has(row.lot)||blocked.has(row.lot))) throw new Error("Hedef lot daha önce kullanılmış veya bloke.");
  const lots=await stockLotsRaw(store,{product_id,warehouse_id});
  const today=istanbulToday();
  const positions=sources.map(row=>{
    const quantity=scaled(row.qty,3);
    const positions=lots.filter(lot=>lot.lot_no===row.lot&&(lot.location_id??null)===(location?.id??null));
    const [position]=positions;
    if(positions.length!==1||quantity<=0n||fmt(quantity,3)!==row.qty||position.qtyM<quantity||blocked.has(row.lot)||
      history.some(move=>move.lot_no===row.lot&&move.serial_no)||
      (position.expiry_date&&position.expiry_date<today)||(product.shelf_life_days&&!position.expiry_date))
      throw new Error("Kaynak lot belirsiz, bloke, seri takipli, tarihi uygunsuz veya stok yetersiz.");
    if(picks.some(pick=>pick.lines?.some(line=>line.product_id===product_id&&line.lot_no===row.lot)))
      throw new Error("Kaynak lot açık toplama emrine bağlı.");
    return {position,quantity};
  });
  const quantities=targets.map(({qty})=>{
    const quantity=scaled(qty,3);
    if(quantity<=0n||fmt(quantity,3)!==qty) throw new Error("Hedef miktarı geçersiz.");
    return quantity;
  });
  const total=positions.reduce((sum,row)=>sum+row.quantity,0n);
  if(quantities.reduce((sum,qty)=>sum+qty,0n)!==total)throw new Error("Kaynak ve hedef miktarları eşit olmalı.");
  const cost=await avgCost(store,product),expiry=positions.map(row=>row.position.expiry_date).filter(Boolean).sort()[0];
  const doc_no=await nextNo(store,"LotRepack",`LBR-${today.slice(0,4)}-`,6);
  const value=costTotal(total,cost);
  const base={product_id,product_name:product.name,warehouse_id,warehouse_name:warehouse.name,
    location_id:location?.id,location_code:location?.code,movement_date:today,doc_no,doc_type:"lot_repack",unit_cost:fmt(cost,6)};
  function movements(rows,direction){
    let quantity=0n,allocated=0n;
    return rows.map(row=>{
      quantity+=row.quantity;
      const cumulative=divRound(value*quantity,total);
      const move={...base,lot_no:row.lot,expiry_date:row.expiry_date,qty:fmt(row.quantity*direction,3),
        total_cost:fmt((cumulative-allocated)*direction),movement_type:direction<0n?"lot_repack_out":"lot_repack_in"};
      allocated=cumulative;
      return move;
    });
  }
  const doc=await store.entities.LotRepack.create({doc_no,product_id,product_name:product.name,warehouse_id,warehouse_name:warehouse.name,
    sources,targets,reason,actor_id:actor.id,date:today,qty:fmt(total,3),total_cost:fmt(value)});
  await store.entities.StockMovement.bulkCreate([
    ...movements(positions.map(({position,quantity})=>({lot:position.lot_no,expiry_date:position.expiry_date,quantity})),-1n),
    ...movements(targets.map((row,index)=>({lot:row.lot,expiry_date:expiry,quantity:quantities[index]})),1n),
  ]);
  return doc;
}

export async function regroupSerials(store,actor,{product_id,warehouse_id,serials,target,reason}){
  const keys=serials.map(serialKey);
  if(!keys.length||keys.length!==new Set(keys).size||target.toUpperCase().startsWith("SER-"))
    throw new Error("Farklı seri numaraları ve yeni bir grup lotu gerekli.");
  const [product,warehouse,history,holds,picks]=await Promise.all([
    store.entities.Product.get(product_id),store.entities.Warehouse.get(warehouse_id),
    store.entities.StockMovement.filter({product_id}),store.entities.StockHold.filter({product_id,status:"active"}),
    store.entities.PickBatch.filter({status:{$in:["picking","packed"]}}),
  ]);
  if(!product.is_active||!warehouse.is_active||warehouse.kind!=="main")throw new Error("Etkin ürün ve ana depo gerekli.");
  if(history.some(row=>row.lot_no===target||row.source_lot_no===target)||holds.some(row=>row.lot_no===target))
    throw new Error("Hedef lot daha önce kullanılmış veya bloke.");
  const today=istanbulToday();
  const positions=keys.map(serial=>{
    const lot="SER-"+serial;
    const latest=history.filter(row=>row.serial_no===serial).sort((a,b)=>b.serial_sequence-a.serial_sequence)[0];
    if(!latest||latest.lot_no!==lot||latest.qty!==1||latest.warehouse_id!==warehouse_id||
      holds.some(row=>[lot,latest.serial_group].includes(row.lot_no))||
      picks.some(row=>row.lines?.some(line=>line.product_id===product_id&&line.lot_no===lot))||
      (latest.expiry_date&&latest.expiry_date<today)||(product.shelf_life_days&&!latest.expiry_date))
      throw new Error("Seri depoda kullanılabilir durumda değil.");
    return latest;
  });
  const groups=new Map();
  for(const row of positions){
    const lot=row.serial_group??history.find(move=>move.serial_no===row.serial_no&&move.serial_sequence===1)?.source_lot_no??row.lot_no;
    groups.set(lot,(groups.get(lot)??0)+1);
  }
  const doc_no=await nextNo(store,"LotRepack",`LBR-${today.slice(0,4)}-`,6);
  const cost=await avgCost(store,product),total=costTotal(BigInt(keys.length)*1000n,cost);
  const doc=await store.entities.LotRepack.create({doc_no,product_id,product_name:product.name,warehouse_id,
    warehouse_name:warehouse.name,sources:[...groups].map(([lot,qty])=>({lot,qty})),targets:[{lot:target,qty:keys.length}],
    serials:keys,reason,actor_id:actor.id,date:today,qty:keys.length,total_cost:fmt(total)});
  await store.entities.StockMovement.bulkCreate(positions.flatMap((row,index)=>{
    const units=BigInt(keys.length);
    const value=divRound(total*BigInt(index+1),units)-divRound(total*BigInt(index),units);
    const base={product_id,product_name:product.name,warehouse_id,warehouse_name:warehouse.name,location_id:row.location_id,
      location_code:row.location_code,lot_no:row.lot_no,expiry_date:row.expiry_date,movement_date:today,doc_no,doc_type:"lot_repack",
      unit_cost:fmt(cost,6)};
    return [{...base,movement_type:"serial_repack_out",qty:-1,total_cost:-fmt(value)},
      {...base,movement_type:"serial_repack_in",qty:1,total_cost:fmt(value),source_lot_no:target,serial_group:target}];
  }));
  return doc;
}
