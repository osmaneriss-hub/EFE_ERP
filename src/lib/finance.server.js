import {assertCollectionMethod} from "./customer-preferences.js";
import { splitSerialReceipt } from "./stock-serial.server.js";
import { warehouseLocation } from "./location.server.js";
import { scaled, fmt } from "./money.server.js";
import { istanbulToday, nextNo, stockLotsRaw, avgCost, warehouseByKind, costTotal, addDays } from "./stock.server.js";
import { ensureCodes, postJournal } from "./accounting.server.js";
import { defaultCashAccount, recordCash } from "./cash.server.js";

const items = (r) => r.items ?? r;
const IN_TYPES = ["goods_receipt", "count_gain"];
const OUT_TYPES = ["count_loss", "scrap", "expiry_destroy"];

// Tahsilat: en eski vadeli faturadan başlayarak eşleştirilir (FIFO).
export async function createCollectionImpl(sr, input, account) {
  const today = istanbulToday();
  const party = await sr.entities.Party.get(input.party_id);
  let left = scaled(input.amount, 2);
  const total = left;
  if (total <= 0n) throw new Error("Tahsilat tutarı pozitif olmalıdır.");
  if (!party.is_active || party.party_type === "supplier") throw new Error("Etkin müşteri seçilmelidir.");
  assertCollectionMethod(party,input.method);
  const invs = items(await sr.entities.SalesInvoice.filter({ party_id: party.id, status: "posted" }, { sort: "due_date" }));
  const eligible=invs.filter(invoice=>!invoice.currency);
  const available = new Map(eligible.map(invoice => [invoice.id, invoice]));
  const targets = input.allocations
    ? input.allocations.map(({invoice_id,amount}) => ({ invoice:available.get(invoice_id), amount:scaled(amount,2) }))
    : eligible.map(invoice => ({ invoice }));
  const allocations = [];
  const selected = new Set();
  for (const { invoice, amount } of targets) {
    if (!invoice || selected.has(invoice.id)) throw new Error("Her açık müşteri faturası bir kez seçilebilir.");
    selected.add(invoice.id);
    const unpaid = scaled(invoice.total_gross, 2) - scaled(invoice.paid_amount, 2) - scaled(invoice.returned_amount, 2) + scaled(invoice.refunded_amount,2);
    if (amount != null && (amount <= 0n || amount > unpaid || amount > left)) {
      throw new Error("Dağıtım, tahsilat veya fatura bakiyesini aşıyor.");
    }
    if (left <= 0n || unpaid <= 0n) continue;
    const take = amount ?? (unpaid < left ? unpaid : left);
    await sr.entities.SalesInvoice.update(invoice.id, { paid_amount: fmt(scaled(invoice.paid_amount, 2) + take) });
    allocations.push({ invoice_id: invoice.id, invoice_no: invoice.doc_no, amount: fmt(take) });
    left -= take;
  }
  const doc_no = await nextNo(sr, "Collection", `CL-${today.slice(0, 4)}-`, 6);
  const collection = await sr.entities.Collection.create({
    doc_no, collection_date: input.collection_date || today, party_id: party.id, party_name: party.legal_name,
    method: input.method, amount: fmt(total), allocations, unallocated: fmt(left), status: "posted",
  });
  const acc = account ?? await defaultCashAccount(sr, input.method);
  await recordCash(sr, {
    account_id: acc.id, direction: "in", amount: collection.amount, date: collection.collection_date,
    counter_code: "120", description: `Tahsilat ${doc_no} - ${party.legal_name}`, party_name: party.legal_name,
    source: "collection", source_id: collection.id, ref_no: doc_no,
  });
  return collection;
}

export async function postStockImpl(sr, user, input) {
  const today = istanbulToday();
  if (input.movement_date && input.movement_date < addDays(today, -3)) throw new Error("Stok hareketi en fazla 3 gün geriye tarihlenebilir.");
  if (input.movement_date && input.movement_date > today) throw new Error("İleri tarihli stok hareketi girilemez.");
  const p = await sr.entities.Product.get(input.product_id);
  const w = await sr.entities.Warehouse.get(input.warehouse_id);
  if (p.is_active === false || w.is_active === false) throw new Error("Etkin ürün ve depo seçin.");
  const location=await warehouseLocation(sr,w.id,input.location_id);
  const isIn = IN_TYPES.includes(input.movement_type);
  if (!isIn && !OUT_TYPES.includes(input.movement_type)) throw new Error("Geçersiz hareket türü.");
  if (p.shelf_life_days && !input.expiry_date) throw new Error("Bu ürün için son kullanma tarihi zorunludur.");
  const qtyM = scaled(input.qty, 3);
  let cost;
  if (isIn) {
    cost = scaled(input.unit_cost ?? p.purchase_price, 6);
  } else {
    cost = await avgCost(sr, p);
    const lots = await stockLotsRaw(sr, { product_id: p.id, warehouse_id: w.id, lot_no: input.lot_no });
    const lot = lots.find((l) => (l.expiry_date || "") === (input.expiry_date || "") && l.location_id === location?.id);
    if (lot?.serial_no && input.qty !== 1) throw new Error("Seri hareketi bir adet olmalıdır.");
    if (!lot || lot.qtyM < qtyM) {
      throw new Error(`Seçilen lotta yeterli stok yok. Mevcut ${fmt(lot?.qtyM ?? 0n, 3)}, istenen ${fmt(qtyM, 3)}.`);
    }
    if (user.role !== "admin" && costTotal(qtyM, cost) > 500000n) throw new Error("5.000 ₺ üzeri çıkış yönetici onayı gerektirir.");
  }
  const prefix = input.movement_type === "goods_receipt" ? "GR" : input.movement_type.startsWith("count") ? "CN" : "SC";
  const doc_no = await nextNo(sr, "StockMovement", `${prefix}-${today.slice(0, 4)}-`, 6);
  const sign = isIn ? 1 : -1;
  if (input.serial_no && input.movement_date > today) throw new Error("Seri stok girişi ileri tarihli olamaz.");
  if (input.serial_no && (!isIn || input.qty !== 1)) throw new Error("Seri numarası bir adet stok girişinde kullanılabilir.");
  const [movementData] = splitSerialReceipt({
    movement_date: input.movement_date || today, product_id: p.id, product_name: p.name, warehouse_id: w.id,
    warehouse_name: w.name, location_id:location?.id, location_code:location?.code, lot_no: input.lot_no, expiry_date: input.expiry_date || undefined,
    movement_type: input.movement_type, qty: sign * fmt(qtyM, 3), unit_cost: fmt(cost, 6),
    total_cost: sign * fmt(costTotal(qtyM, cost)), doc_type: "manual", doc_no, note: input.note || undefined,
  }, input.serial_no ? [input.serial_no] : []);
  const movement = await sr.entities.StockMovement.create(movementData);
  const total = costTotal(qtyM,cost);
  if (total > 0n) {
    const adjustment = isIn ? {code:"397",name:"Sayım ve Tesellüm Fazlaları",type:"liability"}
      : {code:"197",name:"Sayım ve Tesellüm Noksanları",type:"asset"};
    await ensureCodes(sr,[adjustment]);
    const lines = isIn ? [{account_code:"153",debit:fmt(total),credit:0},{account_code:adjustment.code,debit:0,credit:fmt(total)}]
      : [{account_code:adjustment.code,debit:fmt(total),credit:0},{account_code:"153",debit:0,credit:fmt(total)}];
    await postJournal(sr,{entry_date:movement.movement_date,source:"stock_adjustment",source_id:movement.id,
      description:`İç stok düzeltmesi ${doc_no}`,lines});
  }
  return movement;
}

export async function dashboardImpl(sr,{criticalPage=0,expiryPage=0}={}) {
  const today = istanbulToday();
  const monthStart = `${today.slice(0, 8)}01`;
  const inv = items(await sr.entities.SalesInvoice.filter({ status: "posted" }));
  let month = 0n, recv = 0n, openCount = 0, overdueCount = 0;
  for (const i of inv) {
    if (i.invoice_date >= monthStart) month += scaled(i.total_net, 2);
    // Kalan = brüt - tahsilat - iade
    const unpaid = scaled(i.total_gross, 2) - scaled(i.paid_amount, 2) - scaled(i.returned_amount, 2) + scaled(i.refunded_amount,2);
    if (unpaid > 0n) {
      recv += unpaid;
      openCount += 1;
      if (i.due_date && i.due_date < today) overdueCount += 1;
    }
  }

  // Kasa toplamı: açılış bakiyesi + tüm kasa/banka hareketleri
  const accounts = items(await sr.entities.CashAccount.list("code"));
  const cashBal = new Map(accounts.map((a) => [a.id, scaled(a.opening_balance, 2)]));
  for (const m of items(await sr.entities.CashMovement.filter({}))) {
    cashBal.set(m.account_id, (cashBal.get(m.account_id) ?? 0n) + (m.direction === "in" ? scaled(m.amount, 2) : -scaled(m.amount, 2)));
  }
  let cashTotal = 0n;
  for (const v of cashBal.values()) cashTotal += v;

  // Bu ayın giderleri (kesinleşmiş kayıtlar)
  let monthExpense = 0n, expenseCount = 0;
  for (const x of items(await sr.entities.Expense.filter({ status: {$in:["posted","reversed"]} }))) {
    if (x.expense_date >= monthStart && x.expense_date <= today) { monthExpense += scaled(x.amount, 2); expenseCount += 1; }
    if (x.reversal_date >= monthStart && x.reversal_date <= today) { monthExpense -= scaled(x.amount, 2); expenseCount += 1; }
  }
  const open = items(await sr.entities.SalesOrder.filter({ status: { $in: ["approved", "pending_approval"] } }));
  const lots = await stockLotsRaw(sr);
  const onHand = new Map();
  for (const l of lots) onHand.set(l.product_id, (onHand.get(l.product_id) ?? 0n) + l.qtyM);
  const prods = items(await sr.entities.Product.filter({ is_active: true }));
  const critical = prods.filter((p) => scaled(p.min_stock, 3) > 0n && (onHand.get(p.id) ?? 0n) < scaled(p.min_stock, 3));
  const limit = addDays(today, 30);
  const expiring = lots.filter((l) => l.expiry_date && l.expiry_date <= limit)
    .sort((a,b)=>a.expiry_date.localeCompare(b.expiry_date)||a.product_id.localeCompare(b.product_id)||String(a.lot_no).localeCompare(String(b.lot_no)));
  const size=6;
  const lastPage=length=>Math.max(0,Math.ceil(length/size)-1);
  const cp=Math.min(criticalPage,lastPage(critical.length)),ep=Math.min(expiryPage,lastPage(expiring.length));
  return {
    month_sales: fmt(month), receivable: fmt(recv), open_orders: open.length,
    cash_total: fmt(cashTotal), cash_accounts: accounts.length,
    open_invoice_amount: fmt(recv), open_invoice_count: openCount, overdue_invoice_count: overdueCount,
    month_expense: fmt(monthExpense), month_expense_count: expenseCount,
    pending_approvals: open.filter((o) => o.status === "pending_approval").length,
    critical: critical.slice(cp*size,(cp+1)*size).map((p) => ({ id: p.id, name: p.name, min_stock: p.min_stock, on_hand: fmt(onHand.get(p.id) ?? 0n, 3) })),
    critical_count:critical.length,critical_page:cp,expiry_page:ep,page_size:size,expiring_count:expiring.length,
    expiring:expiring.slice(ep*size,(ep+1)*size).map(({qtyM,...row})=>({...row,qty:fmt(qtyM,3)})),
  };
}