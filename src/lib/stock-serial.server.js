import { divRound, fmt, scaled } from "./money.server.js";

const serialFormat = /^[A-Z0-9][A-Z0-9._/-]{0,54}$/i;

export function serialKey(value) {
  if (typeof value !== "string" || !serialFormat.test(value.trim())) {
    throw new Error("Seri numarası 1–55 karakter olmalı ve yalnız harf, rakam, nokta, alt çizgi, tire veya eğik çizgi içermelidir.");
  }
  return value.trim().toUpperCase();
}

// Each serial occupies its own existing FEFO lot position.
export function splitSerialReceipt(movement, serials) {
  if (!serials?.length) return [movement];
  const keys = serials.map(serialKey);
  if (movement.qty !== keys.length || new Set(keys).size !== keys.length) {
    throw new Error("Her birim için farklı bir seri numarası girin.");
  }
  const cents = scaled(movement.total_cost, 2);
  const units = BigInt(keys.length);
  return keys.map((serial_no, index) => ({
    ...movement, source_lot_no: movement.lot_no, lot_no: "SER-" + serial_no, serial_no, qty: 1,
    total_cost: fmt(divRound(cents * BigInt(index + 1), units) - divRound(cents * BigInt(index), units)),
  }));
}

const receipts = new Set(["goods_receipt", "production_receipt", "count_gain"]);
const outgoing = new Set(["sale_issue", "transfer_out", "production_issue", "count_loss", "scrap",
  "expiry_destroy", "serial_repack_out", "purchase_return_out", "sales_return_reversal_out"]);

export function traceStockMovement(db, company, movement) {
  const {product_id, lot_no, movement_type: type, qty} = movement;
  const row = db.prepare("SELECT json_extract(data,'$.serial_required') AS required FROM records WHERE company_id=? AND entity='Product' AND id=?")
    .get(company, product_id);
  const requireSerial = row?.required === 1;
  if (!movement.serial_no && !lot_no?.startsWith?.("SER-")) {
    if (requireSerial) throw new Error("Bu ürün için seri numarası zorunludur.");
    return movement;
  }
  const previous = db.prepare(`SELECT id,data FROM records
    WHERE company_id=? AND entity='StockMovement' AND json_extract(data,'$.product_id')=?
      AND json_extract(data,'$.lot_no')=? ORDER BY json_extract(data,'$.serial_sequence') DESC LIMIT 1`).get(company, product_id, lot_no);
  const latest = previous && JSON.parse(previous.data);
  if (!latest?.serial_no) {
    if (!movement.serial_no) {
      if (requireSerial) throw new Error("Bu işlem için kayıtlı seri numarası zorunludur.");
      return movement;
    }
    const serial_no = serialKey(movement.serial_no);
    if (latest || lot_no !== "SER-" + serial_no || qty !== 1 || !receipts.has(type)) {
      throw new Error("Seri girişi geçersiz veya seri lotu kullanımda.");
    }
    return {...movement, serial_no, serial_sequence:1};
  }
  if (movement.movement_date < latest.movement_date) throw new Error("Seri hareketi önceki hareket tarihinden eski olamaz.");
  if (movement.serial_no) throw new Error("Bu ürün için seri numarası daha önce kaydedildi.");
  const samePosition = latest.warehouse_id === movement.warehouse_id
    && (latest.location_id ?? "") === (movement.location_id ?? "");
  const sameExpiry = (latest.expiry_date ?? "") === (movement.expiry_date ?? "");
  const transfer = type === "transfer_in" && latest.movement_type === "transfer_out"
    && latest.doc_no === movement.doc_no && !samePosition;
  const customerReturn = type === "customer_return_in"
    && ["sale_issue", "sales_return_reversal_out"].includes(latest.movement_type)
    && movement.source_issue_id === (latest.source_issue_id ?? previous.id);
  const repack = type==="serial_repack_in" && latest.movement_type==="serial_repack_out" &&
    movement.doc_type==="lot_repack"&&latest.doc_type==="lot_repack"&&latest.doc_no===movement.doc_no&&samePosition;
  const issue = qty === -1 && latest.qty === 1 && samePosition && outgoing.has(type);
  if (!sameExpiry || !(issue || (qty === 1 && (transfer || customerReturn || repack)))) {
    throw new Error("Seri hareketi bir adet olmalı ve önceki hareketle uyuşmalıdır.");
  }
  return {...movement, serial_no: latest.serial_no, serial_sequence:latest.serial_sequence + 1,serial_group:movement.serial_group??latest.serial_group,
    source_issue_id: type === "sales_return_reversal_out" ? latest.source_issue_id : movement.source_issue_id};
}

export async function stockSerialHistory(store,{product_id,serial_no}) {
  const key = serialKey(serial_no);
  const movements = await store.entities.StockMovement.filter({product_id,serial_no:key});
  return movements.sort((a,b)=>b.serial_sequence-a.serial_sequence).map(m=>({
    id:m.id, serial_no:m.serial_no, sequence:m.serial_sequence, date:m.movement_date, qty:m.qty,
    product:m.product_name, warehouse:m.warehouse_name, location:m.location_code, type:m.movement_type,
    document:m.doc_no, source_lot:m.source_lot_no, expiry:m.expiry_date,
  }));
}
