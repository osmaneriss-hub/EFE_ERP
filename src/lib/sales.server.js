import {invoiceBalance} from "./receivable-balance.js";
import { representativeSnapshot } from "./representatives.server.js";
import {resolveOrderDiscount} from "./customer-preferences.js";
import {resolveDeliveryAddress} from "./customer-directory.server.js";
import {confirmedSalesPrice} from "./product-trade.server.js";
import {normalizeSalesUnit} from "./sales-unit.server.js";
import {captureComposition,inheritComposition} from "./composition-snapshot.server.js";
import {requireOpenForeignBatch} from "./foreign-valuation-batch.server.js";
import {requireUnvaluedToday} from "./foreign-valuation.server.js";
import {billCurrencyLine,confirmDocumentCurrency,currencyLine,currencyTotals,documentCurrency,convertDocumentAmount} from "./document-currency.server.js";
import { scaled, fmt, lineAmounts, lineToRecord, divRound } from "./money.server.js";
import {
  istanbulToday, addDays, nextNo, warehouseByKind, issueLots, avgCost, allocateFefo, costTotal,
} from "./stock.server.js";
import { postJournal, postSalesInvoice } from "./accounting.server.js";

const items = (r) => r.items ?? r;

export async function exposure(sr, partyId, today) {
  const inv = items(await sr.entities.SalesInvoice.filter({ party_id: partyId, status: "posted" }));
  let open = 0n;
  let overdue = false;
  for (const i of inv) {
    const balance=invoiceBalance(i);
    if (balance.open > 0n) {
      open += balance.open;
      if (i.due_date < addDays(today, -30)) overdue = true;
    }
  }
  const invoiceOpen=open;
  const orders = items(await sr.entities.SalesOrder.filter({ party_id: partyId, status: { $in: ["approved", "pending_approval", "partially_delivered", "delivered"] } }));
  for (const o of orders) {
    const dispatched = o.invoice_mode === "per_dispatch"
      ? (await sr.entities.SalesInvoice.filter({order_id:o.id})).reduce((sum,i)=>sum+scaled(i.total_gross,2),0n)
      : 0n;
    const remainder = scaled(o.total_gross,2)-dispatched;
    if (remainder > 0n) open += remainder;
  }
  return { open, overdue, invoiceOpen, orderOpen:open-invoiceOpen };
}

export async function createOrderImpl(sr, user, input, acceptedQuote = null) {
  const today = istanbulToday();
  const party = await sr.entities.Party.get(input.party_id);
  if (!party.is_active || party.party_type === "supplier") throw new Error("Etkin müşteri seçilmelidir.");
  const ids = [...new Set(input.lines.map((l) => l.product_id))];
  if (ids.length !== input.lines.length) throw new Error("Siparişte her ürün tek satırda olmalıdır.");
  const products = await Promise.all(ids.map(id => sr.entities.Product.get(id)));
  const pmap = new Map(products.map(product => [product.id, product]));
  const lots = await issueLots(sr);
  const open = items(await sr.entities.SalesOrder.filter({ status: { $in: ["approved", "pending_approval", "partially_delivered"] } }));
  const reserved = new Map();
  for (const o of open) for (const l of o.lines || []) reserved.set(l.product_id, (reserved.get(l.product_id) ?? 0n) + scaled(l.qty, 3) - scaled(l.delivered_qty,3));

  const currency=documentCurrency(input);
  const reasons = [];
  const needed = new Map();
  const lines = [];
  let net = 0n, vat = 0n;
  for (const supplied of input.lines) {
    const selected={...supplied,discount_rate:resolveOrderDiscount(supplied,party)};
    const p = pmap.get(selected.product_id);
    if (!p?.is_active) throw new Error("Ürün bulunamadı.");
    if(acceptedQuote&&selected.unit_id)throw new Error("Tekliften alternatif birim aktarımı desteklenmiyor.");
    const l=await normalizeSalesUnit(sr,selected,p,currency.currency??"TRY");
    if (typeof l.discount_rate!=="number"||!Number.isFinite(l.discount_rate)||l.discount_rate<0||l.discount_rate>30) throw new Error("İskonto %0–30 arasında olmalıdır.");
    if (user.role !== "admin" && l.discount_rate > 5) reasons.push(`İskonto %5 sınırını aşıyor: ${p.name}`);
    const cost = await avgCost(sr, p);
    const after = convertDocumentAmount(scaled(l.unit_price,2),currency) * (1000000n - scaled(l.discount_rate, 4));
    if (cost > 0n && after < cost * 100n) reasons.push(`Maliyet altı satış: ${p.name}`);
    needed.set(p.id, (needed.get(p.id) ?? 0n) + scaled(l.qty, 3));
    const quotedSnapshot=acceptedQuote?.lines.find(row=>row.product_id===p.id)?.price_snapshot;
    const priceMeta=acceptedQuote ? (quotedSnapshot ? {price_snapshot:quotedSnapshot} : {}) : await confirmedSalesPrice(sr,selected,party.id,currency.currency??"TRY",today);
    const composition=acceptedQuote?inheritComposition(acceptedQuote.lines.find(row=>row.product_id===p.id)):await captureComposition(sr,p);
    const a = lineAmounts({ qty: l.qty, unit_price: l.unit_price, discount_rate: l.discount_rate, vat_rate: p.vat_rate });
    const line=currencyLine(lineToRecord({ product_id:p.id, product_name:p.name, qty:l.qty,
      unit_price:l.unit_price, discount_rate:l.discount_rate, vat_rate:p.vat_rate, ...priceMeta,...composition,...(l.sales_unit_snapshot?{sales_unit_snapshot:l.sales_unit_snapshot}:{}) },a),a,currency,"unit_price");
    net+=scaled(line.line_net,2);vat+=scaled(line.line_vat,2);
    lines.push(line);
  }
  for (const [pid, need] of needed) {
    const mine = lots.filter((x) => x.product_id === pid && x.qtyM > 0n);
    const usable = mine.filter((x) => !x.expiry_date || x.expiry_date >= today);
    const have = usable.reduce((s, x) => s + x.qtyM, 0n);
    const expired = mine.reduce((s, x) => s + (x.expiry_date && x.expiry_date < today ? x.qtyM : 0n), 0n);
    const free = have - (reserved.get(pid) ?? 0n);
    if (need > free) {
      const extra = expired > 0n ? `, ${fmt(expired, 3)} birim SKT'si geçmiş lotlarda` : "";
      throw new Error(`Yetersiz stok: ${pmap.get(pid).name}. Gereken ${fmt(need, 3)}, kullanılabilir ${fmt(free > 0n ? free : 0n, 3)}${extra} (açık siparişlerde rezerve edilenler düşülmüştür).`);
    }
  }
  const gross = net + vat;
  const ex = await exposure(sr, party.id, today);
  const limit = scaled(party.credit_limit, 2);
  if (limit > 0n && ex.open + gross > limit) reasons.push("Kredi limiti aşılıyor");
  if (ex.overdue) reasons.push("Vadesi 30 günden fazla geçmiş fatura var");

  const delivery_address_snapshot=await resolveDeliveryAddress(sr,party,input.delivery_address_id);
  const doc_no = await nextNo(sr, "SalesOrder", `SO-${today.slice(0, 4)}-`, 6);
  return sr.entities.SalesOrder.create({
    doc_no, order_date: input.order_date || today, party_id: party.id, party_name: party.legal_name, ...(delivery_address_snapshot?.id?{delivery_address_id:delivery_address_snapshot.id}:{}), delivery_address_snapshot,
    representative_snapshot: acceptedQuote ? (acceptedQuote.representative_snapshot??null) : await representativeSnapshot(sr,party,today),
    created_by_user_id: user.id, status: reasons.length ? "pending_approval" : "approved", approval_reason: reasons.join("; ") || undefined,
    lines, total_net: fmt(net), total_vat: fmt(vat), total_gross: fmt(gross), ...currencyTotals(lines,currency), note: input.note || undefined,
  });
}

export async function invoiceOrderImpl(sr, orderId, rate) {
  const today = istanbulToday();
  const order = await sr.entities.SalesOrder.get(orderId);
  if (!["approved", "delivered"].includes(order.status)) throw new Error("Yalnızca onaylı veya sevk edilmiş sipariş faturalanabilir.");
  if(order.invoice_mode==="per_dispatch") throw new Error("Bu sipariş irsaliye başına faturalanır.");
  const delivered = order.status === "delivered";
  if(!delivered && (await sr.entities.PickBatch.filter({order_id:order.id,status:{$in:["picking","packed"]}},{limit:1})).length) {
    throw new Error("Siparişin açık toplama emri önce sevk edilmelidir.");
  }
  const notes=delivered ? await sr.entities.DeliveryNote.filter({order_id:order.id},{sort:"delivery_date"}) : [];
  if(delivered && (!notes.length||notes.some(note=>note.status!=="delivered"))) throw new Error("Geçerli sevk belgesi bulunamadı.");
  const deadline = (await sr.entities.ETransformSettings.list("-created_date",1))[0]?.invoice_days ?? 7;
  if(notes.some(note=>today>addDays(note.delivery_date,deadline))) throw new Error("Sevk-fatura süresi aşıldı. Sürece uygun düzeltme gerekir.");
  const dates=[...new Set(notes.map(note=>note.delivery_date))];
  if (order.currency && dates.length>1) throw new Error("Farklı sevk tarihlerindeki dövizli siparişi irsaliye bazında faturalayın.");
  const currency=confirmDocumentCurrency(order,rate,dates[0]??today);
  await requireOpenForeignBatch(sr,currency.currency,today);
  const party = await sr.entities.Party.get(order.party_id);
  const moves = [];
  const lines = [];
  if (!delivered) {
    const lots = await issueLots(sr);
    for (const [index, l] of order.lines.entries()) {
      const p = await sr.entities.Product.get(l.product_id);
      const cost = await avgCost(sr, p);
      const alloc = allocateFefo(lots, p.id, scaled(l.qty, 3), today, p.name);
      let issued = 0n;
      for (const a of alloc) {
        a.lot.qtyM -= a.qtyM;
        const total = costTotal(issued + a.qtyM, cost) - costTotal(issued, cost);
        issued += a.qtyM;
        moves.push({ p, a, cost, total, index });
      }
      lines.push({ ...l, unit_cost: fmt(cost, 6) });
    }
  } else {
    const shipped=await sr.entities.StockMovement.filter({doc_type:"delivery_note",doc_no:{$in:notes.map(n=>n.doc_no)},movement_type:"sale_issue"});
    for(const [index, line] of order.lines.entries()) {
      const uniqueProduct = order.lines.filter(row => row.product_id === line.product_id).length === 1;
      const source=shipped.filter(move=>move.product_id===line.product_id &&
        (move.order_line_index === index || (move.order_line_index == null && uniqueProduct)));
      const qty=source.reduce((sum,m)=>sum-scaled(m.qty,3),0n);
      if(qty!==scaled(line.qty,3)||qty===0n) throw new Error("Sevk stok hareketi siparişle tutarlı değil.");
      const total=source.reduce((sum,m)=>sum-scaled(m.total_cost,2),0n);
      lines.push({...line,unit_cost:fmt(divRound(total*10000000n,qty),6),line_cost_total:fmt(total)});
    }
  }
  const billed=lines.map(line=>billCurrencyLine(line,currency,"unit_price"));
  const series = "BYA";
  const doc_no = await nextNo(sr, "SalesInvoice", `${series}${today.slice(0, 4)}`, 9);
  const invoice = await sr.entities.SalesInvoice.create({
    doc_no, invoice_type: "e_archive", invoice_date: today, due_date: addDays(today, party.payment_term_days ?? 30),
    party_id: party.id, party_name: party.legal_name, order_id: order.id, representative_snapshot:order.representative_snapshot??null, status: "posted", lines:billed,
    delivery_note_id: notes[0]?.id, delivery_date: notes[0]?.delivery_date, delivery_note_ids:notes.map(note=>note.id),
    delivery_address_snapshot:order.delivery_address_snapshot,
    billing_party: {legal_name:party.legal_name,tax_number:party.tax_number,tax_office:party.tax_office,billing_address:party.billing_address},
    total_net: order.total_net, total_vat: order.total_vat, total_gross: order.total_gross, ...currencyTotals(billed,currency), paid_amount: 0,
  });
  if (moves.length) {
    await sr.entities.StockMovement.bulkCreate(moves.map(({ p, a, cost, total, index }) => ({
      movement_date: today, product_id: p.id, product_name: p.name, warehouse_id: a.lot.warehouse_id,
      warehouse_name: a.lot.warehouse_name, location_id:a.lot.location_id, location_code:a.lot.location_code, lot_no: a.lot.lot_no, expiry_date: a.lot.expiry_date || undefined,
      movement_type: "sale_issue", qty: -fmt(a.qtyM, 3), unit_cost: fmt(cost, 6),
      total_cost: -fmt(total), doc_type: "sales_invoice", doc_no, invoice_line_index:index,
    })));
  }
  for(const note of notes) await sr.entities.DeliveryNote.update(note.id,{status:"invoiced",invoice_no:doc_no});
  await sr.entities.SalesOrder.update(order.id, { status: "invoiced", invoice_no: doc_no });
  await postSalesInvoice(sr, invoice);
  return invoice;
}

export async function cancelInvoiceImpl(sr, id, reason) {
  const today = istanbulToday();
  const inv = await sr.entities.SalesInvoice.get(id);
  if (inv.status !== "posted") throw new Error("Fatura zaten iptal.");
  if (inv.currency) {
    await requireUnvaluedToday(sr,id);
    await requireOpenForeignBatch(sr,inv.currency,today);
  }
  const electronic = await sr.entities.EDocument.filter({invoice_id:id});
  if (electronic.some(doc => ["sent","accepted"].includes(doc.status))) throw new Error("Haricen iletilmiş e-belge için resmî iptal süreci gerekir.");
  if (scaled(inv.returned_amount, 2) > 0n) throw new Error("İade işlenmiş fatura iptal edilemez.");
  if (scaled(inv.paid_amount, 2) > 0n) throw new Error("Tahsilat eşleşmiş faturayı iptal edemezsiniz.");
  const order = inv.order_id ? await sr.entities.SalesOrder.get(inv.order_id).catch(() => null) : null;
  const notes=order ? await sr.entities.DeliveryNote.filter({order_id:order.id,invoice_no:inv.doc_no}) : [];
  const separate=inv.invoice_mode==="per_dispatch";
  const documents=notes.length ? await sr.entities.EDocument.filter({delivery_note_id:{$in:notes.map(note=>note.id)}}) : [];
  if(documents.some(doc=>["sent","accepted"].includes(doc.status))) throw new Error("Haricen iletilmiş e-irsaliye için resmî süreç gerekir.");
  const docNos=[inv.doc_no,...notes.map(note=>note.doc_no)];
  const out=items(await sr.entities.StockMovement.filter({doc_no:{$in:docNos},movement_type:"sale_issue"}));
  if (out.length) {
    const back = await warehouseByKind(sr, "returns");
    await sr.entities.StockMovement.bulkCreate(out.map((m) => ({
      movement_date: today, product_id: m.product_id, product_name: m.product_name, warehouse_id: back.id,
      warehouse_name: back.name, lot_no: m.lot_no, expiry_date: m.expiry_date, movement_type: "customer_return_in",
      qty: -m.qty, unit_cost: m.unit_cost, total_cost: -m.total_cost, doc_type: "sales_invoice", doc_no: inv.doc_no,
      source_issue_id: m.id, note: `Fatura iptali: ${reason}`,
    })));
  }
  const reverse = [
    { account_code: "600", debit: inv.total_net, credit: 0 },
    { account_code: "391", debit: inv.total_vat, credit: 0 },
    { account_code: "120", debit: 0, credit: inv.total_gross },
  ];
  let cost = 0n;
  for (const l of inv.lines || []) cost += l.line_cost_total==null?costTotal(scaled(l.qty,3),scaled(l.unit_cost,6)):scaled(l.line_cost_total,2);
  if (cost > 0n) {
    reverse.push({ account_code: "153", debit: fmt(cost), credit: 0 });
    reverse.push({ account_code: "621", debit: 0, credit: fmt(cost) });
  }
  await postJournal(sr, {
    entry_date: today, source: "sales_invoice", source_id: `${id}-cancel`,
    description: `Fatura iptali ${inv.doc_no} - ${inv.party_name}`, lines: reverse,
  });
  for (const doc of [...electronic,...documents].filter(d => d.status === "queued")) {
    await sr.entities.EDocument.update(doc.id, {status:"cancelled", gib_message:"Kaynak fatura yerel olarak iptal edildi."});
  }
  await sr.entities.SalesInvoice.update(id, { status: "cancelled", cancel_reason: reason, cancel_date:today });
  if (inv.project_progress_id) {
    const claim=await sr.entities.ProjectProgress.get(inv.project_progress_id);
    if (claim.invoice_id!==inv.id) throw new Error("Hakediş fatura bağlantısı uyuşmuyor.");
    await sr.entities.ProjectProgress.update(claim.id,{status:"certified",invoice_id:null,invoice_no:null});
  }
  for(const note of notes) await sr.entities.DeliveryNote.update(note.id,{status:"cancelled"});
  if (inv.order_id && !separate) await sr.entities.SalesOrder.update(inv.order_id, { status: "cancelled" });
}