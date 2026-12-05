import { csvCell } from "./grid-tools.js";
import { purchaseGridFields } from "./purchase-grid.js";
import { purchaseExportBatches } from "./purchase-grid.server.js";

const activeExports=new Set();

export function reservePurchaseExport(company) {
  if (activeExports.size>=2 || activeExports.has(company)) return null;
  activeExports.add(company);
  return ()=>activeExports.delete(company);
}

export function validatePurchaseColumns(entity, columns) {
  const fields = purchaseGridFields[entity];
  if (!columns.length || new Set(columns.map(column=>column.key)).size !== columns.length ||
      columns.some(column=>!Object.hasOwn(fields,column.key))) throw new Error("CSV sütunları geçersiz.");
}

export function purchaseCsvStream(db, company, criteria, columns, cleanup) {
  const next = purchaseExportBatches(db,company,criteria);
  const encoder = new TextEncoder();
  let header = "\uFEFF" + columns.map(column=>csvCell(column.label)).join(";");
  let closed = false;
  function finish() {
    if (closed) return;
    closed = true;
    cleanup();
  }
  return new ReadableStream({
    pull(controller) {
      try {
        let chunk = header;
        header = "";
        const batch=next(2048);
        for (const row of batch) chunk+="\r\n"+columns.map(column=>csvCell(row[column.key])).join(";");
        if (chunk) controller.enqueue(encoder.encode(chunk));
        if (batch.length<2048) {finish();controller.close();}
      } catch (error) {
        finish();
        controller.error(error);
      }
    },
    cancel:finish,
  });
}
