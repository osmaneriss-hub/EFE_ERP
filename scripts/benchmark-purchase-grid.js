import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { performance } from "node:perf_hooks";
import { gridCsv } from "../src/lib/grid-tools.js";
import { readPurchaseGrid, purchaseGridEntityScope } from "../src/lib/purchase-grid.server.js";
import { purchaseGridFields } from "../src/lib/purchase-grid.js";

const count = Number(process.argv[2] ?? 10000);
if (!Number.isSafeInteger(count) || count < 1) throw new Error("Pozitif kayıt sayısı gerekli.");
const db = new DatabaseSync(":memory:");
const fields = Object.keys(purchaseGridFields.PurchaseOrder);
const mb = bytes => Math.round(bytes / 104857.6) / 10;
function measure(action) {
  const start = performance.now();
  const value = action();
  return { value, ms: Math.round(performance.now() - start) };
}

try {
  db.exec(`CREATE TABLE records(company_id TEXT NOT NULL,entity TEXT NOT NULL,id TEXT NOT NULL,
    created_date TEXT NOT NULL,updated_date TEXT NOT NULL,data TEXT NOT NULL CHECK(json_valid(data)),
    PRIMARY KEY(company_id,entity,id))`);
  db.exec(readFileSync(new URL("../migrations/035_purchase_grid_recent.sql",import.meta.url),"utf8"));
  const insert = db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
  db.exec("BEGIN");
  for (let index = 0; index < count; index++) {
    const doc_no = `PO-${String(index).padStart(7,"0")}`;
    const date = `2026-12-${String(1 + index % 27).padStart(2,"0")}`;
    const data = { doc_no, party_name:index % 5 ? "Örnek tedarikçi" : "İstanbul sanayi",
      status:index % 5 ? "approved" : "draft",order_date:date,total_gross:index*1.01,
      lines:[{qty:1,product_name:"Sentetik malzeme"}] };
    insert.run("synthetic","PurchaseOrder",doc_no,date,date,JSON.stringify(data));
  }
  db.exec("COMMIT");
  const config = {entity:"PurchaseOrder", search:"", filterKey:"", filterValue:"", sortKey:"",
    descending:false, offset:0, limit:50, exportAll:false};
  const page = measure(()=>readPurchaseGrid(db,"synthetic",config));
  assert.equal(page.value.total,count);
  assert.equal(page.value.rows.length,Math.min(count,50));
  const filtered = measure(()=>readPurchaseGrid(db,"synthetic",{
    ...config, search:"istanbul",filterKey:"status",filterValue:"Taslak",sortKey:"total_gross",descending:true,
  }));
  assert.equal(filtered.value.total,Math.ceil(count/5));
  const plan = db.prepare(`EXPLAIN QUERY PLAN SELECT id,data FROM records WHERE company_id=? AND entity=? AND ${purchaseGridEntityScope}
    ORDER BY created_date DESC,id ASC LIMIT 50`).all("synthetic","PurchaseOrder").map(row=>row.detail);
  global.gc?.();
  const before = process.memoryUsage();
  const exportRead = measure(()=>readPurchaseGrid(db,"synthetic",{...config,exportAll:true}));
  assert.equal(exportRead.value.total,count);
  assert.equal(new Set(exportRead.value.rows.map(row=>row.doc_no)).size,count);
  const csv = measure(()=>gridCsv(fields.map(key=>({key,label:key})),exportRead.value.rows));
  const after = process.memoryUsage();
  assert.equal(csv.value.split("\r\n").length,count+1);
  console.log(JSON.stringify({
    count, page_ms:page.ms, filtered_ms:filtered.ms, matched:filtered.value.total,
    export_read_ms:exportRead.ms,csv_build_ms:csv.ms,csv_rows:exportRead.value.rows.length,
    csv_bytes:Buffer.byteLength(csv.value),rss_before_export_mib:mb(before.rss),rss_after_csv_mib:mb(after.rss),
    heap_before_export_mib:mb(before.heapUsed),heap_after_csv_mib:mb(after.heapUsed),
    process_peak_rss_mib:mb(process.resourceUsage().maxRSS*1024),plan,
  }));
} finally {
  db.close();
}
