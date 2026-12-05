// Mevcut belgeler için eksik muhasebe/kasa kayıtlarını üretir. Tekrar çalıştırmak güvenlidir.
import { ensureChart, postSalesInvoice, postPurchaseInvoice } from "./accounting.server.js";
import { defaultCashAccount, recordCash } from "./cash.server.js";

const items = (r) => r.items ?? r;

export async function syncAccountingImpl(sr) {
  await ensureChart(sr);
  const invoices = items(await sr.entities.SalesInvoice.filter({ status: "posted" }));
  let posted = 0;
  for (const i of invoices) if (await postSalesInvoice(sr, i)) posted += 1;

  const purchases = items(await sr.entities.PurchaseInvoice.filter({ status: "posted" }));
  for (const p of purchases) if (await postPurchaseInvoice(sr, p)) posted += 1;

  const collections = items(await sr.entities.Collection.filter({ status: "posted" }));
  for (const c of collections) {
    const dup = items(await sr.entities.JournalEntry.filter({ source_id: c.id, status: "posted" }, { limit: 1 }));
    if (dup.length) continue;
    const acc = await defaultCashAccount(sr, c.method);
    await recordCash(sr, {
      account_id: acc.id, direction: "in", amount: c.amount, date: c.collection_date, counter_code: "120",
      description: `Tahsilat ${c.doc_no} - ${c.party_name}`, party_name: c.party_name,
      source: "collection", source_id: c.id, ref_no: c.doc_no,
    });
    posted += 1;
  }
  return { scanned: invoices.length + purchases.length + collections.length, posted };
}