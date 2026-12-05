import {checkManualExpenseBudget,assignManualExpenseBudget} from "./budget.server.js";
// Tek düzen hesap planı, otomatik yevmiye kayıtları, mizan ve muavin defter.
import { scaled, fmt } from "./money.server.js";
import { istanbulToday, nextNo, costTotal } from "./stock.server.js";

const items = (r) => r.items ?? r;

export const CHART = [
  { code: "100", name: "Kasa", type: "asset" },
  { code: "101", name: "Alınan Çekler", type: "asset" },
  { code: "102", name: "Bankalar", type: "asset" },
  { code: "103", name: "Verilen Çekler ve Ödeme Emirleri", type: "liability" },
  { code: "120", name: "Alıcılar", type: "asset" },
  { code: "153", name: "Ticari Mallar", type: "asset" },
  { code: "197", name: "Sayım ve Tesellüm Noksanları", type: "asset" },
  { code: "397", name: "Sayım ve Tesellüm Fazlaları", type: "liability" },
  { code: "191", name: "İndirilecek KDV", type: "asset" },
  { code: "320", name: "Satıcılar", type: "liability" },
  { code: "329", name: "Diğer Ticari Borçlar", type: "liability" },
  { code: "391", name: "Hesaplanan KDV", type: "liability" },
  { code: "500", name: "Sermaye", type: "equity" },
  { code: "600", name: "Yurtiçi Satışlar", type: "revenue" },
  { code: "610", name: "Satıştan İadeler", type: "revenue" },
  { code: "621", name: "Satılan Ticari Malların Maliyeti", type: "expense" },
  { code: "642", name: "Faiz Gelirleri", type: "revenue" },
  { code: "255", name: "Demirbaşlar", type: "asset" },
  { code: "257", name: "Birikmiş Amortismanlar", type: "asset" },
  { code: "679", name: "Diğer Olağandışı Gelir ve Kârlar", type: "revenue" },
  { code: "689", name: "Diğer Olağandışı Gider ve Zararlar", type: "expense" },
  { code: "770", name: "Genel Yönetim Giderleri", type: "expense" },
  { code: "780", name: "Finansman Giderleri", type: "expense" },
];

export async function ensureChart(sr) {
  const have = items(await sr.entities.Account.filter({}, { limit: 1 }));
  if (have.length) return;
  await sr.entities.Account.bulkCreate(CHART.map((a) => ({ ...a, is_active: true })));
}

// Modül hesap kodlarının (örn. 255/257) planda bulunmasını sağlar; yalnızca eksikleri ekler.
export async function ensureCodes(sr, list) {
  const codes = list.map((a) => a.code);
  const have = items(await sr.entities.Account.filter({ code: { $in: codes } }));
  const set = new Set(have.map((a) => a.code));
  const missing = list.filter((a) => !set.has(a.code));
  if (missing.length) await sr.entities.Account.bulkCreate(missing.map((a) => ({ ...a, is_active: true })));
}

export async function accountsImpl(sr) {
  await ensureChart(sr);
  return items(await sr.entities.Account.list("code")).map((a) => ({
    id: a.id, code: a.code, name: a.name, type: a.type, is_active: a.is_active,
  }));
}

async function nameMap(sr, codes) {
  const rows = items(await sr.entities.Account.filter({ code: { $in: codes } }));
  return new Map(rows.map((a) => [a.code, a.name]));
}

// Aynı belge için ikinci kez kayıt atılmaz (source_id ile tekilleştirilir).
export async function postJournal(sr, { entry_date, description, source, source_id, lines }) {
  const clean = (lines || []).filter((l) => scaled(l.debit, 2) !== 0n || scaled(l.credit, 2) !== 0n);
  if (!clean.length) return null;
  let debit = 0n;
  let credit = 0n;
  for (const l of clean) {
    const d = scaled(l.debit, 2);
    const c = scaled(l.credit, 2);
    if (d < 0n || c < 0n || (d > 0n && c > 0n)) throw new Error("Muhasebe satırında tek pozitif borç veya alacak bulunmalıdır.");
    debit += d;
    credit += c;
  }
  if (debit !== credit) throw new Error("Yevmiye fişinde borç ve alacak eşit olmalıdır.");
  if (source_id) {
    const dup = items(await sr.entities.JournalEntry.filter({ source_id, status: "posted" }, { limit: 1 }));
    if (dup.length) return null;
  }
  const day = entry_date || istanbulToday();
  if (!["vat_close","vat_close_reversal"].includes(source) && clean.some(line=>["190","191","391"].includes(line.account_code))) {
    const [latest]=await sr.entities.VatClose.filter({status:{$in:[undefined,"active"]}},{sort:"-month",limit:1});
    if (latest && latest.month>=day.slice(0,7)) throw new Error("Kapanmış KDV dönemine veya öncesine vergi kaydı eklenemez.");
  }
  const names = await nameMap(sr, [...new Set(clean.map((l) => l.account_code))]);
  if (clean.some(l => !names.has(l.account_code))) throw new Error("Hesap planında bulunmayan kod.");
  const doc_no = await nextNo(sr, "JournalEntry", `YV-${day.slice(0, 4)}-`, 6);
  return sr.entities.JournalEntry.create({
    doc_no, entry_date: day, description, source: source || "manual", source_id: source_id || undefined,
    status: "posted", total_debit: fmt(debit), total_credit: fmt(credit),
    lines: clean.map((l) => ({
      account_code: l.account_code, account_name: names.get(l.account_code) || l.account_code,
      debit: fmt(scaled(l.debit, 2)), credit: fmt(scaled(l.credit, 2)), note: l.note || undefined,
    })),
  });
}

export async function postSalesInvoice(sr, inv) {
  const lines = [
    { account_code: "120", debit: inv.total_gross, credit: 0 },
    { account_code: "600", debit: 0, credit: inv.total_net },
    { account_code: "391", debit: 0, credit: inv.total_vat },
  ];
  let cost = 0n;
  for (const l of inv.lines || []) {
    cost += (l.line_cost_total==null ? costTotal(scaled(l.qty, 3), scaled(l.unit_cost, 6)) : scaled(l.line_cost_total,2));
  }
  if (cost > 0n) {
    lines.push({ account_code: "621", debit: fmt(cost), credit: 0 });
    lines.push({ account_code: "153", debit: 0, credit: fmt(cost) });
  }
  return postJournal(sr, {
    entry_date: inv.invoice_date, source: "sales_invoice", source_id: inv.id,
    description: `Satış faturası ${inv.doc_no} - ${inv.party_name}`, lines,
  });
}

export async function postPurchaseInvoice(sr, inv, receiptAccrual) {
  const accruals=inv.order_id && receiptAccrual === undefined ? await sr.entities.JournalEntry.filter({
    source:"purchase_receipt",source_id:{$regex:`^${inv.order_id}-receipt(?:-[0-9]+)?$`},
  }) : [];
  const accruedAmount=receiptAccrual ?? accruals.reduce((sum,row)=>sum+scaled(row.total_debit,2),0n);
  const net = scaled(inv.total_net,2);
  const inventoryChange = net - accruedAmount;
  const lines = [
    { account_code: "329", debit: fmt(accruedAmount), credit: 0 },
    { account_code: "191", debit: inv.total_vat, credit: 0 },
    { account_code: "320", debit: 0, credit: inv.total_gross },
  ];
  if (inventoryChange > 0n) lines.push({account_code:"153",debit:fmt(inventoryChange),credit:0});
  if (inventoryChange < 0n) lines.push({account_code:"153",debit:0,credit:fmt(-inventoryChange)});
  return postJournal(sr, {
    entry_date: inv.invoice_date, source: "purchase_invoice", source_id: inv.id,
    description: `Alış faturası ${inv.doc_no} - ${inv.party_name}`, lines,
  });
}

export async function createManualJournalImpl(sr, input) {
  if ((input.lines || []).length < 2) throw new Error("Fişte en az iki satır olmalıdır.");
  const lines=input.lines.filter(line=>scaled(line.debit,2)!==0n||scaled(line.credit,2)!==0n);
  const assignments=await checkManualExpenseBudget(sr,input.entry_date,lines);
  const entry=await postJournal(sr,{entry_date:input.entry_date,description:input.description,source:"manual",lines});
  if (!entry) throw new Error("Fiş kaydedilemedi.");
  await assignManualExpenseBudget(sr,entry,assignments);
  return { doc_no: entry.doc_no };
}

export async function mizanImpl(sr, from, to) {
  await ensureChart(sr);
  const accounts = items(await sr.entities.Account.list("code"));
  const entries = items(await sr.entities.JournalEntry.filter({ status: "posted", entry_date: { $lte: to } }));
  const map = new Map(accounts.map((a) => [a.code, { code: a.code, name: a.name, type: a.type, open: 0n, debit: 0n, credit: 0n }]));
  let td = 0n;
  let tc = 0n;
  let vatOut = 0n;
  let vatIn = 0n;
  for (const e of entries) {
    for (const l of e.lines || []) {
      const row = map.get(l.account_code) || { code: l.account_code, name: l.account_name || l.account_code, type: "asset", open: 0n, debit: 0n, credit: 0n };
      const d = scaled(l.debit, 2);
      const c = scaled(l.credit, 2);
      if (e.entry_date < from) {
        row.open += d - c;
      } else {
        row.debit += d;
        row.credit += c;
        td += d;
        tc += c;
        if (!["vat_close","vat_close_reversal"].includes(e.source) && l.account_code === "391") vatOut += c - d;
        if (!["vat_close","vat_close_reversal"].includes(e.source) && l.account_code === "191") vatIn += d - c;
      }
      map.set(row.code, row);
    }
  }
  const rows = [...map.values()]
    .map((r) => ({ code: r.code, name: r.name, type: r.type, debit: fmt(r.debit), credit: fmt(r.credit), balance: fmt(r.open + r.debit - r.credit) }))
    .filter((r) => r.debit !== 0 || r.credit !== 0 || r.balance !== 0)
    .sort((a, b) => a.code.localeCompare(b.code));
  return {
    from, to, rows, total_debit: fmt(td), total_credit: fmt(tc),
    vat: { calculated: fmt(vatOut), deductible: fmt(vatIn), payable: fmt(vatOut - vatIn) },
  };
}

export async function ledgerImpl(sr, code, from, to) {
  await ensureChart(sr);
  const acc = items(await sr.entities.Account.filter({ code }, { limit: 1 }))[0];
  const entries = items(await sr.entities.JournalEntry.filter({ status: "posted", entry_date: { $lte: to } }, { sort: "entry_date" }));
  let balance = 0n;
  const rows = [];
  for (const e of entries) {
    for (const l of e.lines || []) {
      if (l.account_code !== code) continue;
      balance += scaled(l.debit, 2) - scaled(l.credit, 2);
      if (e.entry_date < from) continue;
      rows.push({ id: `${e.id}-${l.account_code}`, date: e.entry_date, doc_no: e.doc_no, description: e.description, debit: l.debit, credit: l.credit, balance: fmt(balance) });
    }
  }
  return { code, name: acc?.name || code, from, to, rows, balance: fmt(balance) };
}