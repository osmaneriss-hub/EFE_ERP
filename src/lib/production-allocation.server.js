import { ensureCodes, postJournal } from "./accounting.server.js";
import { divRound, fmt, scaled } from "./money.server.js";
import { istanbulToday } from "./stock.server.js";

export function ensureProductionExpenseAccounts(store) {
  return ensureCodes(store, [
    { code: "720", name: "Direkt İşçilik Giderleri", type: "expense" },
    { code: "730", name: "Genel Üretim Giderleri", type: "expense" },
  ]);
}

const workStates = ["released", "in_progress", "paused", "awaiting_quality"];
const accountGroups = { labor: "720", machine: "730", overhead: "730" };

async function sourceExpense(store, expense, kind, date) {
  const prefix = accountGroups[kind];
  if (!Object.hasOwn(accountGroups, kind) || expense.status !== "posted" ||
      typeof expense.counter_code !== "string" || !new RegExp("^" + prefix + "(?:$|[.-])").test(expense.counter_code) ||
      expense.expense_date > date || expense.expense_date.slice(0, 7) !== date.slice(0, 7)) {
    throw new Error("Aynı aya ait, kesinleşmiş 720 işçilik veya 730 makine/genel gider belgesi gerekli.");
  }
  const [account] = await store.entities.Account.filter({ code: expense.counter_code, type: "expense" });
  if (!account || account.is_active === false) throw new Error("Kaynak gider hesabı etkin olmalı.");
  const journals = await store.entities.JournalEntry.filter({ source: "expense", source_id: expense.id, status: "posted" });
  const journal = journals[0];
  const amount = scaled(expense.amount, 2);
  if (amount <= 0n || journals.length !== 1 || journal.entry_date !== expense.expense_date ||
      !journal.lines.some(line => line.account_code === expense.counter_code &&
        scaled(line.debit, 2) === amount && scaled(line.credit, 2) === 0n)) {
    throw new Error("Kaynak gider yevmiye fişiyle mutabık değil.");
  }
  return { amount: fmt(amount), account_code: expense.counter_code, source_journal_id: journal.id };
}

// Active allocations reserve source cents; posted allocations remain consumed.
function allocationBalance(rows, source) {
  const total = scaled(source.amount, 2);
  let pending = 0n, posted = 0n;
  for (const row of rows) {
    const amount = scaled(row.amount, 2);
    if (amount <= 0n || fmt(amount) !== row.amount || row.account_code !== source.account_code ||
        row.source_journal_id !== source.source_journal_id ||
        (row.source_amount ?? row.amount) !== source.amount) throw new Error("Kaynak gider değişti veya yükleme tutarsız.");
    if (row.status === "pending") pending += amount;
    else if (row.status === "posted") posted += amount;
    else throw new Error("Maliyet yükleme durumu geçersiz.");
  }
  if (pending + posted > total) throw new Error("Kaynak gider aşılmış; mutabakat gerekli.");
  return { total, pending, posted, remaining: total - pending - posted };
}

async function activeAllocations(store, expenseId) {
  return store.entities.ProductionCostAllocation.filter({ expense_id: expenseId, status: { $in: ["pending", "posted"] } });
}

export async function productionExpensePool(store, today = istanbulToday()) {
  const expenses = await store.entities.Expense.filter({ status: "posted" });
  const rows = [];
  for (const expense of expenses) {
    const kind = /^720(?:$|[.-])/.test(expense.counter_code ?? "") ? "labor" : /^730(?:$|[.-])/.test(expense.counter_code ?? "") ? "overhead" : null;
    if (!kind || expense.expense_date?.slice(0, 7) !== today.slice(0, 7)) continue;
    const row = { id: expense.id, expense_no: expense.doc_no, date: expense.expense_date, account_code: expense.counter_code,
      total: null, pending: null, posted: null, remaining: null, status: "İnceleme" };
    try {
      const source = await sourceExpense(store, expense, kind, today);
      const balance = allocationBalance(await activeAllocations(store, expense.id), source);
      Object.assign(row, { total: fmt(balance.total), pending: fmt(balance.pending), posted: fmt(balance.posted),
        remaining: fmt(balance.remaining), status: "Mutabık" });
    } catch (error) { row.status = error.message; }
    rows.push(row);
  }
  return rows;
}

export async function allocateProductionExpense(store, user, { order_no, expense_no, kind, reason, amount, carry_date }) {
  const [orders, expenses] = await Promise.all([
    store.entities.WorkOrder.filter({ doc_no: order_no }),
    store.entities.Expense.filter({ doc_no: expense_no }),
  ]);
  const [order] = orders;
  const [expense] = expenses;
  if (orders.length !== 1 || !workStates.includes(order.status) || expenses.length !== 1) {
    throw new Error("Açık iş emri ve tekil gider belgesi gerekli.");
  }
  if (order.production_batches?.length) throw new Error("İlk parti girişinden sonra maliyet havuzu değiştirilemez.");
  const source = await sourceExpense(store, expense, kind, carry_date ?? istanbulToday());
  const existing = await activeAllocations(store, expense.id);
  if (existing.some(row => row.order_id === order.id)) throw new Error("Gider belgesi bu iş emrinde başka bir aktif yüklemeye bağlı.");
  const balance = allocationBalance(existing, source);
  // Omitted amount preserves R37 full-document allocation semantics.
  if (amount !== undefined && (typeof amount !== "string" || !/^\d{1,10}(\.\d{1,2})?$/.test(amount))) throw new Error("Kuruş hassasiyetinde geçerli tutar girin.");
  const requested = amount === undefined ? balance.total : scaled(amount, 2);
  if (requested <= 0n || requested > balance.remaining) throw new Error("Yükleme tutarı kullanılabilir kaynak gideri aşıyor veya geçersiz.");
  const row = await store.entities.ProductionCostAllocation.create({
    ...source, source_amount: source.amount, amount: fmt(requested), order_id: order.id, order_no, expense_id: expense.id, expense_no,
    status: "pending", kind, reason, actor_id: user.id,
  });
  return carry_date ? carryProductionAllocation(store, user, { id: row.id, date: carry_date, reason }) : row;
}

export async function carryProductionAllocation(store, user, { id, date, reason }) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date || date > istanbulToday()) {
    throw new Error("Yarı mamul fiş tarihi geçersiz.");
  }
  const row = await store.entities.ProductionCostAllocation.get(id);
  const order = await store.entities.WorkOrder.get(row.order_id);
  if (row.status !== "pending" || row.carry_journal_id || !workStates.includes(order.status)) {
    throw new Error("Açık iş emrine ait, devredilmemiş bekleyen yükleme gerekli.");
  }
  const orderDate = new Date(order.created_date).toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
  if (date < orderDate) throw new Error("Yarı mamul fişi iş emrinden önce olamaz.");
  const expense = await store.entities.Expense.get(row.expense_id);
  const source = await sourceExpense(store, expense, row.kind, date);
  allocationBalance(await activeAllocations(store, expense.id), source);
  await ensureCodes(store, [{ code: "151", name: "Yarı Mamuller - Üretim", type: "asset" }]);
  const [account] = await store.entities.Account.filter({ code: "151", type: "asset", is_active: true });
  if (!account) throw new Error("Etkin 151 yarı mamul hesabı gerekli.");
  const journal = await postJournal(store, {
    entry_date: date, source: "work_order_cost_carry", source_id: id + "-wip",
    description: `Yarı mamule aktarılan ek üretim gideri ${row.order_no} · ${row.expense_no}`,
    lines: [{ account_code: "151", debit: row.amount }, { account_code: row.account_code, credit: row.amount }],
  });
  if (!journal) throw new Error("Yarı mamul fişi daha önce kaydedilmiş.");
  return store.entities.ProductionCostAllocation.update(id, {
    carry_journal_id: journal.id, carry_doc_no: journal.doc_no, carry_date: date,
    carry_actor_id: user.id, carry_reason: reason,
  });
}

export function verifyProductionCarry(row, journal) {
  const amount = scaled(row.amount, 2);
  const lines = journal?.lines ?? [];
  const isLine = (code, debit, credit) => lines.some(line => line.account_code === code &&
    scaled(line.debit, 2) === debit && scaled(line.credit, 2) === credit);
  if (!row.carry_journal_id || journal?.id !== row.carry_journal_id || journal.status !== "posted" ||
      journal.source !== "work_order_cost_carry" || journal.source_id !== row.id + "-wip" ||
      journal.entry_date !== row.carry_date || amount <= 0n || lines.length !== 2 ||
      scaled(journal.total_debit, 2) !== amount || scaled(journal.total_credit, 2) !== amount ||
      !isLine("151", amount, 0n) || !isLine(row.account_code, 0n, amount)) {
    throw new Error("151 yarı mamul fişi kaynak yüklemeyle uyuşmuyor.");
  }
}

export async function cancelProductionAllocation(store, user, { id, reason }) {
  const row = await store.entities.ProductionCostAllocation.get(id);
  if (row.status !== "pending") throw new Error("Yalnız bekleyen maliyet yüklemesi iptal edilebilir.");
  if (row.carry_journal_id) throw new Error("151 yarı mamule kaydedilmiş yükleme iptal edilemez.");
  return store.entities.ProductionCostAllocation.update(id, {
    status: "cancelled", cancel_reason: reason, cancelled_by: user.id,
  });
}

export async function postProductionAllocations(store, order, date, output, waste, expenseCode) {
  const rows = await store.entities.ProductionCostAllocation.filter({ order_id: order.id, status: "pending" });
  if (!rows.length) return { additional: 0n, abnormal: 0n };
  const quantity = scaled(order.qty, 3);
  let additional = 0n;
  const credits = new Map();
  for (const row of rows) {
    const expense = await store.entities.Expense.get(row.expense_id);
    if (row.carry_journal_id) {
      verifyProductionCarry(row, await store.entities.JournalEntry.get(row.carry_journal_id));
      if (row.carry_date > date) throw new Error("Tamamlama tarihi 151 yarı mamul fişinden önce olamaz.");
    }
    const source = await sourceExpense(store, expense, row.kind, row.carry_date ?? date);
    allocationBalance(await activeAllocations(store, expense.id), source);
    const amount = scaled(row.amount, 2);
    additional += amount;
    const creditCode = row.carry_journal_id ? "151" : row.account_code;
    credits.set(creditCode, (credits.get(creditCode) ?? 0n) + amount);
  }
  const abnormal = waste ? divRound(additional * (quantity - output), quantity) : 0n;
  const journal = await postJournal(store, {
    entry_date: date, source: "work_order_cost_allocation", source_id: order.id,
    description: `Fiili üretim giderleri ${order.doc_no}`,
    lines: [
      { account_code: "153", debit: fmt(additional - abnormal) },
      ...(abnormal ? [{ account_code: expenseCode, debit: fmt(abnormal) }] : []),
      ...[...credits].sort(([left], [right]) => left.localeCompare(right)).map(([account_code, credit]) => ({ account_code, credit: fmt(credit) })),
    ],
  });
  if (!journal) throw new Error("Üretim maliyet fişi daha önce oluşmuş.");
  for (const row of rows) await store.entities.ProductionCostAllocation.update(row.id, {
    status: "posted", posting_journal_id: journal.id, posting_doc_no: journal.doc_no, posting_date: date,
  });
  return { additional, abnormal };
}
