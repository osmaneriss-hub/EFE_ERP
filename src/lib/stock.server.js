import { scaled, fmt, divRound } from "./money.server.js";

export function istanbulToday() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
}

export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export async function nextNo(sr, entity, prefix, pad, field = "doc_no") {
  const r = await sr.entities[entity].filter({ [field]: { $regex: `^${prefix}` } }, { sort: `-${field}`, limit: 1 });
  const last = (r.items ?? r)[0]?.[field];
  const n = last ? Number(last.slice(prefix.length)) : 0;
  if (!Number.isSafeInteger(n) || n < 0 || String(n+1).length > pad) throw new Error("Belge sırası geçersiz veya dolu.");
  return prefix + String(n + 1).padStart(pad, "0");
}

export async function vehicleWarehouseIds(sr) {
  const vehicles=await sr.entities.Vehicle.filter();
  return new Set(vehicles.map(v=>v.warehouse_id).filter(Boolean));
}

export async function warehouseByKind(sr, kind) {
  const r = await sr.entities.Warehouse.filter({ kind, is_active: true }, { sort: "created_date" });
  const excluded = kind==="main" ? await vehicleWarehouseIds(sr) : new Set();
  const w = (r.items ?? r).find(row=>!excluded.has(row.id));
  if (!w) throw new Error(kind === "main" ? "Ana depo tanımlı değil." : "İade deposu tanımlı değil.");
  return w;
}

// Lot bazlı stok (miktar 3 ondalık, BigInt "mili" birim)
export async function stockLotsRaw(sr, filter = {}, { availability = false } = {}) {
  const [res,holds] = await Promise.all([
    sr.entities.StockMovement.filter(filter),
    availability ? sr.entities.StockHold.filter({status:"active"}) : [],
  ]);
  const blocked=new Set(holds.map(row=>JSON.stringify([row.product_id,row.lot_no])));
  const map = new Map();
  for (const m of res.items ?? res) {
    const key = JSON.stringify([m.product_id, m.warehouse_id, m.lot_no, m.expiry_date ?? "",m.location_id ?? ""]);
    const cur = map.get(key) ?? {
      product_id: m.product_id, product_name: m.product_name, warehouse_id: m.warehouse_id,
      warehouse_name: m.warehouse_name, serial_no:m.serial_no, location_id:m.location_id, location_code:m.location_code, lot_no: m.lot_no, expiry_date: m.expiry_date || null, qtyM: 0n,
    };
    cur.qtyM += scaled(m.qty, 3);
    map.set(key, cur);
  }
  return [...map.values()].filter(row=>row.qtyM!==0n).map(row=>availability
    ? {...row,held:blocked.has(JSON.stringify([row.product_id,row.lot_no]))} : row);
}

export function lotsForClient(rows) {
  return rows.map(({ qtyM, ...r }) => ({ ...r, qty: fmt(qtyM, 3) }));
}

// Sevk/satış için kullanılabilir lotlar: tüm aktif ana depolardan toplanır.
// Böylece birden fazla (yinelenen) ana depo kaydı sahte "Yetersiz stok" hatası üretmez.
export async function issueLots(sr) {
  const res = await sr.entities.Warehouse.filter({ kind: "main", is_active: true });
  const excluded=await vehicleWarehouseIds(sr);
  const ids = (res.items ?? res).map((w) => w.id).filter(id=>!excluded.has(id));
  if (!ids.length) throw new Error("Ana depo tanımlı değil. Depoları hazırlayın.");
  return (await stockLotsRaw(sr,{warehouse_id:{$in:ids}},{availability:true})).filter(row=>!row.held);
}

// Ağırlıklı ortalama maliyet (birim maliyet, 6 ondalık)
export async function avgCost(sr, product) {
  const res = await sr.entities.StockMovement.filter({ product_id: product.id });
  let value = 0n;
  let qty = 0n;
  for (const m of res.items ?? res) {
    value += m.total_cost == null ? scaled(m.qty, 3) * scaled(m.unit_cost, 6) : scaled(m.total_cost, 2) * 10000000n;
    qty += scaled(m.qty, 3);
  }
  if (qty <= 0n) return scaled(product.purchase_price, 6);
  if (value < 0n) throw new Error("Stok maliyet bakiyesi tutarsız.");
  return divRound(value, qty);
}

// SKT'si en yakın lottan (FEFO) tahsis eder; süresi dolmuş lotlar satışta kullanılmaz.
export function allocateFefo(lots, productId, needM, today, productName) {
  const mine = lots.filter((l) => l.product_id === productId && l.qtyM > 0n);
  const usable = mine
    .filter((l) => !l.expiry_date || l.expiry_date >= today)
    .sort((a, b) => (a.expiry_date || "9999").localeCompare(b.expiry_date || "9999"));
  const out = [];
  let left = needM;
  const serialUnits = usable.filter(l => l.serial_no).length;
  let ordinary = usable.reduce((sum,l) => sum + (l.serial_no ? 0n : l.qtyM),0n);
  if (serialUnits && (ordinary < needM % 1000n || ordinary + BigInt(serialUnits)*1000n < needM)) {
    throw new Error(`Yetersiz stok: ${productName}. Seri numaralı birim bölünemez.`);
  }
  for (const l of usable) {
    if (left <= 0n) break;
    let take = l.qtyM < left ? l.qtyM : left;
    if (l.serial_no && take !== 1000n) continue;
    if (!l.serial_no && serialUnits) {
      ordinary -= l.qtyM;
      const shortage = left - take - ordinary;
      if (shortage > 0n) {
        const wholeSerials = (shortage + 999n) / 1000n;
        if (take > left - wholeSerials * 1000n) take = left - wholeSerials * 1000n;
      }
    }
    if (!take) continue;
    out.push({ lot: l, qtyM: take });
    left -= take;
  }
  if (left > 0n) {
    const have = usable.reduce((s, l) => s + l.qtyM, 0n);
    const expired = mine.reduce((s, l) => s + (l.expiry_date && l.expiry_date < today ? l.qtyM : 0n), 0n);
    const extra = expired > 0n ? `, ${fmt(expired, 3)} birim SKT'si geçmiş lotlarda` : "";
    throw new Error(`Yetersiz stok: ${productName}. Gereken ${fmt(needM, 3)}, kullanılabilir ${fmt(have, 3)}${extra}.`);
  }
  return out;
}

export function costTotal(qtyM, costS6) {
  return divRound(qtyM * costS6, 10000000n);
}