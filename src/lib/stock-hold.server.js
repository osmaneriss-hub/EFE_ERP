import { istanbulToday, stockLotsRaw } from "./stock.server.js";

export async function placeStockHold(store,user,{product_id,lot_no,kind,reason}) {
  const product=await store.entities.Product.get(product_id);
  const lots=await stockLotsRaw(store,{product_id,lot_no});
  if (!lots.some(row=>row.qtyM>0n)) throw new Error("Pozitif lot veya seri stoku gerekli.");
  if ((await store.entities.StockHold.filter({product_id,lot_no,status:"active"})).length) {
    throw new Error("Bu lot veya seri zaten bloke.");
  }
  return store.entities.StockHold.create({product_id,lot_no,product_name:product.name,kind,reason,
    status:"active",placed_on:istanbulToday(),placed_by:user.id});
}

export async function releaseStockHold(store,user,{id,reason}) {
  const row=await store.entities.StockHold.get(id);
  if (row.kind==="quality_pending" || row.quality_split_id) throw new Error("Bu lot için bağımsız miktar bazlı kalite kararı gerekli.");
  if (row.status!=="active") throw new Error("Yalnız açık blokaj serbest bırakılabilir.");
  return store.entities.StockHold.update(id,{status:"released",release_reason:reason,
    released_on:istanbulToday(),released_by:user.id});
}
