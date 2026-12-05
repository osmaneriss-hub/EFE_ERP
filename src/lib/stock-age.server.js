import { fmt, scaled } from "./money.server.js";
import { addDays, istanbulToday } from "./stock.server.js";

const originReceipts = new Set(["goods_receipt", "production_receipt"]);
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const ageInDays = (from, to) => (Date.parse(to) - Date.parse(from)) / 86400000;

export async function stockAgeReport(store, { as_of, idle_days }, today = istanbulToday()) {
  if (!validDate(as_of) || as_of > today || !Number.isInteger(idle_days) || idle_days < 1 || idle_days > 3650) {
    throw new Error("Stok yaşlandırma tarihi veya hareketsizlik süresi geçersiz.");
  }
  const [movements, products, warehouses] = await Promise.all([
    store.entities.StockMovement.filter(),
    store.entities.Product.filter(),
    store.entities.Warehouse.filter(),
  ]);
  const productById = new Map(products.map(row => [row.id, row]));
  const warehouseById = new Map(warehouses.map(row => [row.id, row]));
  const positions = new Map();
  const lastSale = new Map();
  for (const movement of movements) {
    if (validDate(movement.movement_date) && movement.movement_date > as_of) continue;
    const key = JSON.stringify([movement.product_id, movement.warehouse_id, movement.location_id ?? "",
      movement.lot_no, movement.expiry_date ?? ""]);
    if (!positions.has(key)) positions.set(key, []);
    positions.get(key).push(movement);
    if (movement.movement_type === "sale_issue" && validDate(movement.movement_date) && movement.qty < 0 &&
        movement.movement_date > (lastSale.get(movement.product_id) ?? "")) {
      lastSale.set(movement.product_id, movement.movement_date);
    }
  }

  const rows = [];
  for (const [id, history] of positions) {
    const [base] = history;
    const product = productById.get(base.product_id);
    const warehouse = warehouseById.get(base.warehouse_id);
    const row = { id, product_id:base.product_id, code: product?.code, product: product?.name ?? base.product_name,
      warehouse: warehouse?.name ?? base.warehouse_name, lot: base.lot_no, location: base.location_code,
      unit: product?.unit, last_sale: lastSale.get(base.product_id), age: null, oldest_age: null };
    try {
      const layers = [];
      let index = 0;
      let balance = 0n;
      let historyIssue = false;
      history.sort((a, b) => String(a.movement_date).localeCompare(String(b.movement_date)) ||
        a.created_date.localeCompare(b.created_date) || a.id.localeCompare(b.id));
      for (const movement of history) {
        if (!validDate(movement.movement_date)) throw new Error("Hareket tarihi geçersiz.");
        const qty = scaled(movement.qty, 3);
        if (fmt(qty, 3) !== movement.qty) throw new Error("Hareket miktarı geçersiz.");
        balance += qty;
        if (qty > 0n) layers.push({ qty, date: originReceipts.has(movement.movement_type) ? movement.movement_date : null });
        let remaining = -qty;
        while (remaining > 0n && index < layers.length) {
          const layer = layers[index];
          const used = layer.qty < remaining ? layer.qty : remaining;
          remaining -= used;
          layer.qty -= used;
          if (layer.qty === 0n) index++;
        }
        if (remaining > 0n) historyIssue = true;
      }
      if (balance === 0n && !historyIssue) continue;
      row.qty = fmt(balance, 3);
      if (!product || !warehouse || historyIssue) throw new Error("Stok geçmişi veya kart bağlantısı mutabakat gerektiriyor.");
      let unknown = 0n;
      let weightedDays = 0n;
      let oldestDays = 0;
      for (const layer of layers.slice(index)) {
        if (!layer.date) {
          unknown += layer.qty;
          continue;
        }
        const days = ageInDays(layer.date, as_of);
        oldestDays = Math.max(oldestDays, days);
        weightedDays += BigInt(days) * layer.qty;
      }
      row.age = unknown ? null : Math.round(Number(weightedDays) / Number(balance) * 10) / 10;
      row.oldest_age = unknown ? null : oldestDays;
      row.unknown_qty = fmt(unknown, 3);
      row.state = unknown ? "Köken tarihi belirsiz" : "Mutabık";
      row.idle = row.last_sale ? row.last_sale <= addDays(as_of, -idle_days)
        : !unknown && layers.slice(index).every(layer => ageInDays(layer.date, as_of) >= idle_days);
    } catch (error) {
      row.state = error.message;
      row.idle = null;
    }
    rows.push(row);
  }
  return { as_of, rows };
}
