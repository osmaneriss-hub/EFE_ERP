import {inspectCashTransfers,tlCashAccount,transferSource} from "./cash-transfer-check.js";
const revenueScope="company_revenue";
const cashScope="company_cash";
const cashCodes=["cash_in","cash_out"];
import { divRound, fmt, scaled } from "./money.server.js";

export async function budgetDimensions(store) {
  const [departments, centers] = await Promise.all([
    store.entities.Department.filter({}, { sort: "code" }),
    store.entities.CostCenter.filter({}, { sort: "code" }),
  ]);
  return { departments, centers };
}

export async function saveBudgetDimension(store, { kind, code, name, department_id }) {
  const normalized = code.toUpperCase();
  if (kind === "department") return store.entities.Department.create({ code: normalized, name });
  await store.entities.Department.get(department_id);
  return store.entities.CostCenter.create({ code: normalized, name, department_id });
}

async function expenseAccounts(store) {
  return store.entities.Account.filter({ type: "expense" }, { sort: "code" });
}

const purchaseBudgetAccount = { id: "purchase-stock-budget", code: "153", name: "Stok alım bütçesi (KDV hariç)" };
const purchaseOrdersForPeriod = (store, period) => store.entities.PurchaseOrder.filter({
  order_date: { $regex: "^" + period + "-" },
  status: { $in: ["approved", "partially_received", "received", "invoiced", "closed"] },
});

export function purchaseBudgetNet(line, quantity) {
  return divRound(scaled(line.line_net, 2) * scaled(quantity, 3), scaled(line.qty, 3));
}

export async function reservePurchaseBudget(store, order) {
  await store.entities.CostCenter.get(order.budget_center_id);
  const month = order.order_date.slice(0, 7);
  await requireOpenPeriod(store, month);
  const report = await budgetReport(store, month);
  const row = report.rows.find(row => row.center_id === order.budget_center_id && row.account_code === purchaseBudgetAccount.code);
  if (row?.budget == null) throw new Error("Masraf merkezi için onaylı 153 stok alım bütçesi gerekli.");
  if (scaled(row.available, 2) < scaled(order.total_net, 2)) throw new Error("Sipariş kullanılabilir stok alım bütçesini aşıyor.");
}

export const openPurchaseBudgetStatuses = ["approved", "partially_received", "received"];

export async function purchaseBudgetPolicy(store) {
  const events = await store.entities.PurchaseBudgetPolicy.filter();
  events.sort((a, b) => b.version - a.version);
  return { enabled: events[0]?.enabled ?? false, version: events[0]?.version ?? 0, events };
}

export async function setPurchaseBudgetPolicy(store, user, { enabled, base_version, reason }) {
  const policy = await purchaseBudgetPolicy(store);
  if (policy.version !== base_version || policy.enabled === enabled) {
    throw new Error("Satın alma politikası değişti. Görünümü yenileyin.");
  }
  if (enabled) {
    const open = await store.entities.PurchaseOrder.filter({ status: { $in: openPurchaseBudgetStatuses } });
    const pending = open.filter(order => !order.currency && !order.budget_center_id);
    if (pending.length) throw new Error(`${pending.length} açık TL siparişi bütçeye bağlanmalı veya kapatılmalı.`);
  }
  return store.entities.PurchaseBudgetPolicy.create({
    enabled, version: policy.version + 1, actor_id: user.id, reason,
  });
}

export async function expenseBudgetPolicy(store) {
  const events = await store.entities.ExpenseBudgetPolicy.filter();
  events.sort((a, b) => b.version - a.version);
  return { enabled: events[0]?.enabled ?? false, version: events[0]?.version ?? 0, events };
}

export async function setExpenseBudgetPolicy(store, user, { enabled, base_version, reason }) {
  const policy = await expenseBudgetPolicy(store);
  if (base_version !== policy.version || enabled === policy.enabled) {
    throw new Error("Harcama politikası değişti veya zaten seçilen durumda.");
  }
  if (enabled && (await store.entities.Expense.filter({ status: { $in: ["pending_approval", "approved"] } }))
    .some(request => !request.center_id)) throw new Error("Önce masraf merkezi olmayan açık harcama taleplerini kapatın.");
  return store.entities.ExpenseBudgetPolicy.create({
    enabled, version: policy.version + 1, actor_id: user.id, reason,
  });
}

const activeExpenseRequests = (store, month) => store.entities.Expense.filter({
  status: { $in: ["pending_approval", "approved"] },
  expense_date: { $regex: "^" + month + "-" },
});

export async function requireExpenseBudget(store, expense, excludeOwnReservation = false) {
  if (!expense.center_id) {
    if ((await expenseBudgetPolicy(store)).enabled) throw new Error("Bütçe kontrolü etkin. Masraf merkezi seçin.");
    return;
  }
  const [account] = await store.entities.Account.filter({ code: expense.counter_code, type: "expense" });
  if (!account || account.is_active === false) throw new Error("Etkin gider hesabı seçin.");
  const month = expense.expense_date.slice(0, 7);
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Bütçe dönemi geçersiz.");
  const report = await budgetReport(store, month);
  const row = report.rows.find(row => row.center_id === expense.center_id && row.account_code === expense.counter_code);
  if (row?.budget == null) throw new Error("Masraf merkezi ve hesap için onaylı aylık bütçe gerekli.");
  const available = scaled(row.available, 2);
  const amount = scaled(expense.amount, 2);
  if ((excludeOwnReservation ? available : available - amount) < 0n) {
    throw new Error("Harcama kullanılabilir bütçeyi aşıyor.");
  }
}

export async function classifyExpensePosting(store, expense, journal) {
  const line_index = journal?.lines.findIndex(line => line.account_code === expense.counter_code);
  if (line_index == null || line_index < 0) throw new Error("Gider yevmiye satırı bulunamadı.");
  return store.entities.JournalCostCenter.create({
    journal_id: journal.id, line_index, center_id: expense.center_id, reason: "Bütçeli gider kaydı",
    expense_id: expense.id,
  });
}

async function periodControl(store, month) {
  const history = await store.entities.BudgetPeriodEvent.filter({ month });
  history.sort((a, b) => b.version - a.version);
  const latest = history[0];
  return { locked: latest?.locked === true, version: latest?.version ?? 0, history };
}

export async function requireOpenPeriod(store, month) {
  if ((await periodControl(store, month)).locked) throw new Error("Bütçe yönetim dönemi kilitli.");
}

// Management lock only: accounting posting/closing remains a separate control.
// This domain function is invoked inside the existing company-scoped write transaction.
export async function setBudgetPeriod(store, user, { month, locked, base_version, reason }) {
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month) || typeof locked !== "boolean" ||
    !Number.isSafeInteger(base_version) || base_version < 0 || typeof reason !== "string" ||
    reason.trim().length < 3 || reason.trim().length > 400) throw new Error("Dönem veya işlem gerekçesi geçersiz.");
  const current = await periodControl(store, month);
  if (current.version !== base_version) throw new Error("Dönem durumu değişti. Listeyi yenileyin.");
  if (current.locked === locked) throw new Error("Dönem zaten istenen durumda.");
  if (locked && (await store.entities.BudgetRevision.filter({ month, status: "pending" })).length) {
    throw new Error("Onay bekleyen bütçe revizyonları varken dönem kilitlenemez.");
  }
  return store.entities.BudgetPeriodEvent.create({ month, locked, version: base_version + 1,
    reason: reason.trim(), actor_id: user.id });
}

export async function submitBudget(store, user, { month, center_id, account_code, amount, reason, base_revision }) {
  await requireOpenPeriod(store, month);
  if(center_id===revenueScope){
    const [account]=await store.entities.Account.filter({code:account_code,type:"revenue"});
    if(!account||account.is_active===false)throw new Error("Etkin gelir hesabı seçin.");
  } else if(center_id===cashScope){
    if(!cashCodes.includes(account_code))
      throw new Error("Geçersiz nakit bütçesi türü.");
  } else await store.entities.CostCenter.get(center_id);
  const accounts = await expenseAccounts(store);
  if (center_id!==revenueScope && center_id!==cashScope && account_code !== purchaseBudgetAccount.code && !accounts.some(account => account.code === account_code && account.is_active !== false)) {
    throw new Error("Etkin gider hesabı veya 153 stok alım bütçesi seçin.");
  }
  const scope = { month, center_id, account_code };
  const revisions = await store.entities.BudgetRevision.filter(scope);
  const latest = revisions.reduce((max, row) => Math.max(max, row.revision), 0);
  if (latest !== base_revision) throw new Error("Bütçe geçmişi değişti. Listeyi yenileyin.");
  if (revisions.some(row => row.status === "pending")) throw new Error("Onay bekleyen bir revizyon var.");
  return store.entities.BudgetRevision.create({
    ...scope, amount: fmt(scaled(amount, 2)), reason, revision: latest + 1,
    status: "pending", author_id: user.id,
  });
}

export async function reviewBudget(store, user, { id, approve, reason }) {
  const revision = await store.entities.BudgetRevision.get(id);
  await requireOpenPeriod(store, revision.month);
  if (revision.status !== "pending") throw new Error("Bu revizyon daha önce değerlendirildi.");
  if (revision.author_id === user.id) throw new Error("Kendi revizyonunuzu değerlendiremezsiniz.");
  if (approve && ![revenueScope,cashScope].includes(revision.center_id)) {
    const report = await budgetReport(store, revision.month);
    const row = report.rows.find(row => row.center_id === revision.center_id && row.account_code === revision.account_code);
    if (scaled(row?.reserved, 2) > 0n &&
        scaled(revision.amount, 2) < scaled(row.actual, 2) + scaled(row.reserved, 2)) {
      throw new Error("Revizyon gerçekleşen ve rezerve toplamının altına inemez.");
    }
  }
  return store.entities.BudgetRevision.update(id, {
    status: approve ? "approved" : "rejected", reviewer_id: user.id,
    review_reason: reason, reviewed_at: new Date().toISOString(),
  });
}

export async function classifyBudgetLine(store, { journal_id, line_index, center_id, previous_center_id, reason }) {
  const journal = await store.entities.JournalEntry.get(journal_id);
  if (["work_order_cost_allocation", "work_order_cost_carry"].includes(journal.source)) throw new Error("Üretim maliyet aktarımı kaynak giderin bütçe sınıfını değiştirmez.");
  const line = journal.lines?.[line_index];
  const accounts = await expenseAccounts(store);
  if (journal.status !== "posted" || !line || !accounts.some(account => account.code === line.account_code)) {
    throw new Error("Kesinleşmiş bir gider satırı seçin.");
  }
  await requireOpenPeriod(store, journal.entry_date.slice(0, 7));
  if (center_id) await store.entities.CostCenter.get(center_id);
  const [current] = await store.entities.JournalCostCenter.filter({ journal_id, line_index });
  if (current?.expense_id || current?.locked_source) throw new Error("Bütçeli giderin masraf merkezi kaynak belgeye bağlıdır.");
  if ((current?.center_id ?? null) !== previous_center_id) {
    throw new Error("Masraf merkezi ataması değişti. Listeyi yenileyin.");
  }
  if (center_id === previous_center_id) return current ?? null;
  const values = { journal_id, line_index, center_id, reason };
  return current ? store.entities.JournalCostCenter.update(current.id, values) :
    store.entities.JournalCostCenter.create(values);
}

export async function budgetReport(store, month) {
  const [dimensions, accounts, revisions, journals, assignments, period, requests, policy, purchases, purchasePolicy] = await Promise.all([
    budgetDimensions(store),
    expenseAccounts(store),
    store.entities.BudgetRevision.filter({ month }),
    store.entities.JournalEntry.filter({ status: "posted", entry_date: { $regex: "^" + month + "-" } }),
    store.entities.JournalCostCenter.filter(),
    periodControl(store, month),
    activeExpenseRequests(store, month),
    expenseBudgetPolicy(store),
    purchaseOrdersForPeriod(store, month),
    purchaseBudgetPolicy(store),
  ]);
  return { ...summarizeBudget({ dimensions, accounts, revisions, journals, assignments, period, requests, purchases }), policy, purchasePolicy,
    pendingRevisionCount:revisions.filter(r=>r.status==="pending").length };
}

function summarizeBudget({ dimensions, accounts, revisions, journals, assignments, period, requests = [], purchases = [] }) {
  const accountByCode = new Map([...accounts, purchaseBudgetAccount].map(account => [account.code, account]));
  const centerById = new Map(dimensions.centers.map(center => [center.id, center]));
  const departmentById = new Map(dimensions.departments.map(department => [department.id, department]));
  const assignmentByLine = new Map(assignments.map(row => [`${row.journal_id}:${row.line_index}`, row]));
  const cells = new Map();
  const details = [];
  function cell(centerId, code) {
    const key = JSON.stringify([centerId, code]);
    if (!cells.has(key)) cells.set(key, { id: key, center_id: centerId, account_code: code, actual: 0n, reserved: 0n });
    return cells.get(key);
  }
  function labels({ center_id, account_code }) {
    const center = centerById.get(center_id);
    return {
      center: center?.code ?? "Atanmamış",
      department: departmentById.get(center?.department_id)?.code ?? "—",
      account: `${account_code} · ${accountByCode.get(account_code)?.name ?? "Hesap planında yok"}`,
    };
  }
  revisions=revisions.filter(row=>![revenueScope,cashScope].includes(row.center_id));
  for (const row of revisions) {
    const total = cell(row.center_id, row.account_code);
    if (row.status === "approved" && row.revision > (total.approved?.revision ?? 0)) total.approved = row;
    total.latest = Math.max(total.latest ?? 0, row.revision);
    if (row.status === "pending") total.pending = true;
  }
  for (const journal of journals) {
    if (["work_order_cost_allocation", "work_order_cost_carry"].includes(journal.source)) continue; // The original spending remains in its budget cell.
    for (const [line_index, line] of (journal.lines ?? []).entries()) {
      if (line.account_code === purchaseBudgetAccount.code || !accountByCode.has(line.account_code)) continue;
      const id = `${journal.id}:${line_index}`;
      const assignment = assignmentByLine.get(id);
      const center_id = assignment?.center_id ?? null;
      const amount = scaled(line.debit, 2) - scaled(line.credit, 2);
      cell(center_id, line.account_code).actual += amount;
      details.push({
        id, journal_id: journal.id, line_index, center_id, account_code: line.account_code,
        date: journal.entry_date, document: journal.doc_no, amount: fmt(amount),
        expense_id: assignment?.expense_id, assignment_reason: assignment?.reason, ...labels({ center_id, account_code: line.account_code }),
      });
    }
  }
  const reservations = requests.filter(request => request.center_id).map(request => {
    const scope = { center_id: request.center_id, account_code: request.counter_code };
    const remaining=scaled(request.amount,2)-scaled(request.posted_amount,2);
    cell(scope.center_id, scope.account_code).reserved += remaining;
    return { id: request.id, document: request.doc_no, date: request.expense_date,
      status: request.status, amount: fmt(remaining), ...labels(scope), ...scope };
  });
  for (const order of purchases) {
    if (!order.budget_center_id) continue;
    const scope = { center_id: order.budget_center_id, account_code: purchaseBudgetAccount.code };
    const total = cell(scope.center_id, scope.account_code);
    const billed = scaled(order.budget_billed_net, 2);
    const actual = billed - scaled(order.budget_returned_net, 2);
    const ceiling = order.remainder_cancelled
      ? order.lines.reduce((sum, line) => sum + purchaseBudgetNet(line, line.received_qty), 0n)
      : scaled(order.total_net, 2);
    const reserved = ceiling - billed;
    total.actual += actual;
    total.reserved += reserved;
    if (reserved > 0n) reservations.push({ id: order.id, document: order.doc_no, date: order.order_date,
      status: order.status, amount: fmt(reserved), ...labels(scope), ...scope });
  }
  let planned = 0n;
  let committed = 0n;
  let covered = 0n;
  let outside = 0n;
  let unassigned = 0n;
  const rows = [...cells.values()].map(({ actual, reserved, approved, latest, pending, ...key }) => {
    const budget = approved ? scaled(approved.amount, 2) : null;
    if (budget === null) outside += actual;
    else {
      planned += budget;
      committed += reserved;
      covered += actual;
    }
    if (!key.center_id) unassigned += actual;
    return {
      ...key, ...labels(key), latest: latest ?? 0, pending: !!pending, approved: approved?.revision,
      budget: budget === null ? null : fmt(budget), actual: fmt(actual),
      reserved: fmt(reserved), available: budget === null ? null : fmt(budget - actual - reserved),
      variance: budget === null ? null : fmt(budget - actual),
      utilization: budget > 0n ? fmt(divRound(actual * 10000n, budget)) : null,
      status: budget === null ? (key.center_id ? "Onaylı bütçe yok" : "Atanmamış") :
        (actual + reserved > budget ? "Aşım" : "Bütçe içinde"),
    };
  });
  return {
    ...dimensions, accounts: [...accounts, purchaseBudgetAccount], period, rows, details, reservations, revisions: revisions.map(row => ({ ...row, ...labels(row) })),
    totals: { budget: fmt(planned), actual: fmt(covered + outside), covered: fmt(covered),
      outside: fmt(outside), reserved: fmt(committed), available: fmt(planned - covered - committed), unassigned: fmt(unassigned), variance: fmt(planned - covered) },
  };
}

// One bounded year, one read of each source; reuse the monthly aggregation rules.
export async function annualBudgetReport(store, year, includeCashActuals = true) {
  if (!/^20\d{2}$/.test(year)) throw new Error("Geçersiz bütçe yılı.");
  const [dimensions, accounts, revisions, journals, assignments, events, requests, purchases, revenueAccounts] = await Promise.all([
    budgetDimensions(store), expenseAccounts(store),
    store.entities.BudgetRevision.filter({ month: { $regex: "^" + year + "-" } }),
    store.entities.JournalEntry.filter({ status: "posted", entry_date: { $regex: "^" + year + "-" } }),
    store.entities.JournalCostCenter.filter(),
    store.entities.BudgetPeriodEvent.filter({ month: { $regex: "^" + year + "-" } }),
    activeExpenseRequests(store, year),
    purchaseOrdersForPeriod(store, year),
    store.entities.Account.filter({type:"revenue"},{sort:"code"}),
  ]);
  const keys = ["budget", "actual", "covered", "outside", "unassigned", "variance", "reserved", "available","revenue_target","revenue_actual","revenue_variance"];
  const totals = Object.fromEntries(keys.map(key => [key, 0n]));
  const rows = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    const history = events.filter(row => row.month === month).sort((a, b) => b.version - a.version);
    const period = { locked: history[0]?.locked === true, version: history[0]?.version ?? 0, history };
    const monthRevisions=revisions.filter(row=>row.month===month);
    const monthJournals=journals.filter(row=>row.entry_date?.startsWith(month+"-"));
    const revenue=summarizeRevenue(revenueAccounts,monthRevisions.filter(row=>row.center_id===revenueScope),monthJournals,period);
    const report = summarizeBudget({ dimensions, accounts,
      revisions:monthRevisions,journals:monthJournals,assignments,period,
      requests: requests.filter(row => row.expense_date?.startsWith(month + "-")),
      purchases: purchases.filter(row => row.order_date.startsWith(month + "-")) });
    const monthTotals={...report.totals,revenue_target:revenue.target,revenue_actual:revenue.actual,revenue_variance:revenue.variance};
    for (const key of keys) totals[key] += scaled(monthTotals[key], 2);
    return { month, ...monthTotals, locked: period.locked,
      approved_cells: report.rows.filter(row => row.budget !== null).length,
      pending_revisions: monthRevisions.filter(row => row.status === "pending").length };
  });
  const values=prefix=>Object.fromEntries(keys.filter(key=>key.startsWith("revenue_")===prefix).map(key=>[key,fmt(totals[key])]));
  const cash=await cashBudgetAnnual(store,year,undefined,includeCashActuals);
  const cashByMonth=new Map(cash.rows.map(row=>[row.month,row]));
  return {
    year,
    rows:rows.map(row=>({...row,...cashByMonth.get(row.month)})),
    totals:values(false),
    revenueTotals:values(true),
    cashTotals:cash.totals,
    cashCoverage:cash.coverage,
    cashIssues:cash.issues,
    cashExcluded:cash.excluded,
    cashAsOf:cash.asOf,
    cashActualsVisible:cash.actualsVisible
  };
}

export async function checkManualExpenseBudget(store,date,lines){
  const month=date.slice(0,7);
  const accounts=new Set((await expenseAccounts(store)).map(row=>row.code));
  const assignments=[];
  const totals=new Map();
  for(const [line_index,line] of lines.entries()){
    const expense=accounts.has(line.account_code);
    if(line.center_id&&!expense)throw new Error("Masraf merkezi yalnız gider hesabı satırına atanabilir.");
    if(!expense)continue;
    if(line.center_id){
      await store.entities.CostCenter.get(line.center_id);
      assignments.push({line_index,center_id:line.center_id});
    }
    const debit=scaled(line.debit,2);
    if(debit<=0n)continue;
    const key=JSON.stringify([line.center_id??null,line.account_code]);
    totals.set(key,(totals.get(key)??0n)+debit);
  }
  if(assignments.length)await requireOpenPeriod(store,month);
  for(const [key,amount] of totals){
    const [center_id,counter_code]=JSON.parse(key);
    await requireExpenseBudget(store,{center_id,counter_code,amount:fmt(amount),expense_date:date});
  }
  return assignments;
}

export async function assignManualExpenseBudget(store,journal,assignments){
  for(const row of assignments)await store.entities.JournalCostCenter.create({
    ...row,journal_id:journal.id,reason:"Manuel gider kaydında bütçe ataması",locked_source:true,
  });
}

export function submitRevenueBudget(store,user,input){
  return submitBudget(store,user,{...input,center_id:revenueScope});
}

export async function revenueBudgetReport(store,month){
  const [accounts,revisions,journals,period]=await Promise.all([
    store.entities.Account.filter({type:"revenue"},{sort:"code"}),
    store.entities.BudgetRevision.filter({month,center_id:revenueScope}),
    store.entities.JournalEntry.filter({status:"posted",entry_date:{$regex:"^"+month+"-"}}),
    periodControl(store,month),
  ]);
  return summarizeRevenue(accounts,revisions,journals,period);
}

function summarizeRevenue(accounts,revisions,journals,period){
  const postings=new Map();
  for(const journal of journals) for(const line of journal.lines??[]){
    const net=scaled(line.credit,2)-scaled(line.debit,2);
    postings.set(line.account_code,(postings.get(line.account_code)??0n)+net);
  }
  let targetTotal=0n,actualTotal=0n;
  const rows=accounts.map(account=>{
    const history=revisions.filter(row=>row.account_code===account.code).sort((a,b)=>b.revision-a.revision);
    const approved=history.find(row=>row.status==="approved");
    const target=approved?scaled(approved.amount,2):null;
    const actual=postings.get(account.code)??0n;
    targetTotal+=target??0n;actualTotal+=actual;
    return {code:account.code,name:account.name,active:account.is_active!==false,latest:history[0]?.revision??0,
      pending:history.some(row=>row.status==="pending"),target:target===null?null:fmt(target),
      actual:fmt(actual),variance:target===null?null:fmt(actual-target)};
  });
  return {rows,revisions,period,target:fmt(targetTotal),actual:fmt(actualTotal),variance:fmt(actualTotal-targetTotal)};
}

// Cash budget is distinct from accrued revenue and expense budgets.
// Actuals are recorded gross TRY cash/bank flows, not reconciled statements.

export function submitCashBudget(store,user,input){
  if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(input.month)||
    !cashCodes.includes(input.account_code)||
    typeof input.amount!=="string"||
    !/^\d{1,10}(\.\d{1,2})?$/.test(input.amount)||
    !Number.isSafeInteger(input.base_revision)||
    input.base_revision<0||
    typeof input.reason!=="string"||
    input.reason.trim().length<3||
    input.reason.trim().length>400)
    throw new Error("Geçersiz nakit bütçesi revizyonu.");

  return submitBudget(store,user,{
    ...input,reason:input.reason.trim(),center_id:cashScope
  });
}

const cashDate=value=>typeof value==="string"&&
  /^\d{4}-\d{2}-\d{2}$/.test(value)&&
  Number.isFinite(Date.parse(value))&&
  new Date(value).toISOString().slice(0,10)===value;

const cashToday=()=>new Intl.DateTimeFormat("sv-SE",{
  timeZone:"Europe/Istanbul",year:"numeric",
  month:"2-digit",day:"2-digit"
}).format(new Date());

export async function cashBudgetAnnual(store,year,asOf=cashToday(),includeActuals=true){
  if(!/^20\d{2}$/.test(year)||!cashDate(asOf))
    throw new Error("Geçersiz nakit bütçesi dönemi.");

  const [revisions,accounts,movements,foreign,transferJournals]=await Promise.all([
    store.entities.BudgetRevision.filter({
      center_id:cashScope,month:{$regex:"^"+year+"-"}
    }),
    includeActuals?store.entities.CashAccount.filter():[],
    includeActuals?store.entities.CashMovement.filter():[],
    includeActuals?store.entities.ForeignMovement.filter():[],
    includeActuals?store.entities.JournalEntry.filter({source:transferSource}):[]
  ]);

  const foreignIds=new Set(foreign.map(row=>row.account_id));
  const known=new Map(accounts.map(row=>[row.id,row]));
  const included=new Set(accounts.filter(row=>tlCashAccount(row,foreignIds)).map(row=>row.id));
  const transfers=inspectCashTransfers(movements,transferJournals,known,included,year,asOf);

  const actual=new Map();
  let issues=transfers.issues,excluded=0;

  for(const movement of movements){
    if(movement.source===transferSource)continue;
    if(!cashDate(movement.movement_date)){
      issues++;
      continue;
    }
    if(!movement.movement_date.startsWith(year+"-"))continue;
    if(!known.has(movement.account_id)){
      issues++;
      continue;
    }
    if(!included.has(movement.account_id)){
      excluded++;
      continue;
    }
    if(movement.movement_date>asOf){
      issues++;
      continue;
    }
    try{
      const amount=scaled(movement.amount,2);
      if(typeof movement.amount!=="number"||
        !Number.isFinite(movement.amount)||
        fmt(amount)!==movement.amount||
        amount<=0n||
        !["in","out"].includes(movement.direction))
        throw new Error("Geçersiz hareket");

      const month=movement.movement_date.slice(0,7);
      const bucket=actual.get(month)??{cash_in:0n,cash_out:0n};
      bucket[movement.direction==="in"?"cash_in":"cash_out"]+=amount;
      actual.set(month,bucket);
    }catch{
      issues++;
    }
  }

  const target=(month,code)=>{
    const approved=revisions.filter(row=>
      row.month===month&&row.account_code===code&&
      row.status==="approved"
    ).sort((a,b)=>b.revision-a.revision)[0];

    return approved?scaled(approved.amount,2):null;
  };

  const value=n=>n===null?null:fmt(n);
  const diff=(a,b)=>a===null||b===null?null:a-b;

  const rows=Array.from({length:12},(_,index)=>{
    const month=year+"-"+String(index+1).padStart(2,"0");
    const incoming=target(month,"cash_in");
    const outgoing=target(month,"cash_out");
    const available=includeActuals&&issues===0&&month<=asOf.slice(0,7);
    const bucket=actual.get(month);
    const actualIn=available?bucket?.cash_in??0n:null;
    const actualOut=available?bucket?.cash_out??0n:null;
    const plannedNet=diff(incoming,outgoing);
    const actualNet=diff(actualIn,actualOut);

    return {
      month,
      cash_target_in:value(incoming),
      cash_target_out:value(outgoing),
      cash_target_net:value(plannedNet),
      cash_actual_in:value(actualIn),
      cash_actual_out:value(actualOut),
      cash_actual_net:value(actualNet),
      cash_transfer_volume:available?fmt(transfers.monthly.get(month)??0n):null,
      cash_variance_in:value(diff(actualIn,incoming)),
      cash_variance_out:value(diff(outgoing,actualOut)),
      cash_variance_net:value(diff(actualNet,plannedNet))
    };
  });

  const keys=Object.keys(rows[0]).filter(key=>key!=="month");
  const coverage=Object.fromEntries(keys.map(key=>[
    key,rows.filter(row=>row[key]!==null).length
  ]));

  const totals=Object.fromEntries(keys.map(key=>{
    const count=coverage[key];
    const complete=asOf>=year+"-12-31"&&count===12;
    if(!count||(key.startsWith("cash_variance_")&&!complete)||
      (key==="cash_target_net"&&count!==12))
      return [key,null];

    return [key,fmt(rows.reduce((sum,row)=>
      sum+(row[key]===null?0n:scaled(row[key],2)),0n))];
  }));

  return {
    year,asOf,rows,totals,coverage,issues:includeActuals?issues:null,
    excluded:includeActuals?excluded:null,actualsVisible:includeActuals
  };
}

export async function cashBudgetReport(store,month,asOf=cashToday(),includeActuals=true){
  if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month))
    throw new Error("Geçersiz nakit bütçesi ayı.");

  const [annual,revisions,period]=await Promise.all([
    cashBudgetAnnual(store,month.slice(0,4),asOf,includeActuals),
    store.entities.BudgetRevision.filter({month,center_id:cashScope}),
    periodControl(store,month)
  ]);

  const result=annual.rows.find(row=>row.month===month);
  const rows=cashCodes.map(code=>{
    const history=revisions.filter(r=>r.account_code===code)
      .sort((a,b)=>b.revision-a.revision);
    const suffix=code==="cash_in"?"in":"out";

    return {
      code,
      name:code==="cash_in"?"Nakit giriş hedefi":"Nakit çıkış hedefi",
      latest:history[0]?.revision??0,
      pending:history.some(r=>r.status==="pending"),
      target:result["cash_target_"+suffix],
      actual:result["cash_actual_"+suffix],
      variance:result["cash_variance_"+suffix]
    };
  });

  return {
    month,asOf,rows,revisions,period,
    issues:annual.issues,excluded:annual.excluded,actualsVisible:annual.actualsVisible,
    net:result
  };
}
