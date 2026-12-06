// Kasa, banka ve çek/senet işlemleri. Her hareket muhasebeye işlenir.
import { classifyExpensePosting, requireExpenseBudget, requireOpenPeriod, checkManualExpenseBudget, assignManualExpenseBudget } from "./budget.server.js";
import { scaled, fmt } from "./money.server.js";
import { istanbulToday, nextNo } from "./stock.server.js";
import { permits } from "./permissions.js";
import { ensureCodes,postJournal } from "./accounting.server.js";

import { chequeCanCirculate,chequeEndorsements } from "./cheque-history.server.js";

const items = (r) => r.items ?? r;

export async function ensureCashAccounts(sr) {
  const have = items(await sr.entities.CashAccount.filter({}, { limit: 1 }));
  if (have.length) return;
  await sr.entities.CashAccount.bulkCreate([
    { code: "KASA", name: "Merkez Kasa", kind: "cash", gl_code: "100", opening_balance: 0, is_active: true },
    { code: "BANKA", name: "Ana Banka", kind: "bank", gl_code: "102", opening_balance: 0, is_active: true },
  ]);
}

export async function cashAccountsImpl(sr) {
  await ensureCashAccounts(sr);
  return items(await sr.entities.CashAccount.list("code"));
}

// Yönteme göre varsayılan hesap: nakit -> kasa, diğerleri -> banka.
export async function defaultCashAccount(sr, method) {
  await ensureCashAccounts(sr);
  const kind = method === "cash" ? "cash" : "bank";
  const r = items(await sr.entities.CashAccount.filter({ kind, is_active: true }, { sort: "code", limit: 1 }));
  const acc = r[0];
  if (!acc) throw new Error("Kasa veya banka hesabı tanımlı değil.");
  return acc;
}

export async function recordCash(sr, { account_id, direction, amount, description, date, counter_code, source, source_id, party_name, party_id, ref_no, external_reference, applied_amount, counter_lines, purchase_invoice_id }) {
  const acc = await sr.entities.CashAccount.get(account_id);
  if (!acc.is_active || acc.gl_code === counter_code || scaled(amount,2) <= 0n) throw new Error("Hesap, karşı hesap veya tutar geçersiz.");
  const day = date || istanbulToday();
  const doc_no = await nextNo(sr, "CashMovement", `KM-${day.slice(0, 4)}-`, 6);
  const mv = await sr.entities.CashMovement.create({
    doc_no, movement_date: day, account_id: acc.id, account_name: acc.name, direction,
    amount: fmt(scaled(amount, 2)), description, counter_code, party_name: party_name || undefined, party_id,
    source: source || "manual", source_id, ref_no: ref_no || undefined, external_reference, applied_amount,
    ...(source==="purchase_payment"&&purchase_invoice_id?{purchase_invoice_id}:{}),
  });
  await postJournal(sr, {
    entry_date: day, description, source: source === "manual" ? "cash" : source, source_id: source_id || mv.id,
    lines:[
      {account_code:acc.gl_code,debit:direction==="in"?amount:0,credit:direction==="in"?0:amount},
      ...(counter_lines??[{account_code:counter_code,debit:direction==="out"?amount:0,credit:direction==="out"?0:amount}]),
    ],
  });
  return mv;
}

export async function recordManualCash(store,input){
  const date=input.movement_date??istanbulToday();
  const assignments=await checkManualExpenseBudget(store,date,[{account_code:input.counter_code,
    debit:input.direction==="out"?input.amount:0,center_id:input.center_id}]);
  const movement=await recordCash(store,{...input,date,source:"manual"});
  if(assignments.length){
    const [journal]=await store.entities.JournalEntry.filter({source:"cash",source_id:movement.id,status:"posted"});
    if(!journal)throw new Error("Kasa hareketinin yevmiye fişi bulunamadı.");
    await assignManualExpenseBudget(store,journal,assignments.map(row=>({...row,line_index:1})));
  }
  return movement;
}

export async function cashOverviewImpl(sr) {
  await ensureCashAccounts(sr);
  const accounts = items(await sr.entities.CashAccount.list("code"));
  const all = items(await sr.entities.CashMovement.filter({}));
  const bal = new Map(accounts.map((a) => [a.id, scaled(a.opening_balance, 2)]));
  for (const m of all) {
    const cur = bal.get(m.account_id) ?? 0n;
    bal.set(m.account_id, cur + (m.direction === "in" ? scaled(m.amount, 2) : -scaled(m.amount, 2)));
  }
  const movements = all
    .slice()
    .sort((a, b) => (b.movement_date || "").localeCompare(a.movement_date || "") || (b.doc_no || "").localeCompare(a.doc_no || ""))
    .slice(0, 100);
  return {
    accounts: accounts.map((a) => ({ id: a.id, code: a.code, name: a.name, kind: a.kind, is_active: a.is_active, currency:a.currency??"TRY", iban: a.iban, gl_code: a.gl_code, balance: fmt(bal.get(a.id) ?? 0n) })),
    movements,movementCount:all.length,
  };
}

export async function createChequeImpl(sr, input) {
  const today = istanbulToday();
  const party = input.party_id ? await sr.entities.Party.get(input.party_id) : null;
  const doc_no = await nextNo(sr, "Cheque", input.direction === "received" ? `AC-${today.slice(0, 4)}-` : `VC-${today.slice(0, 4)}-`, 6);
  const account_code=input.kind==="note"?(input.direction==="received"?"121":"321"):(input.direction==="received"?"101":"103");
  if(input.kind==="note") await ensureCodes(sr,[input.direction==="received"
    ? {code:"121",name:"Alacak Senetleri",type:"asset"} : {code:"321",name:"Borç Senetleri",type:"liability"}]);
  const ch = await sr.entities.Cheque.create({
    doc_no, direction: input.direction, kind: input.kind, account_code, party_id: party?.id, party_name: party?.legal_name,
    bank_name: input.bank_name || undefined, amount: input.amount, due_date: input.due_date,
    status: "portfolio", note: input.note || undefined,
  });
  await postJournal(sr, {
    entry_date: today, source: "cheque", source_id: ch.id,
    description: `${input.kind === "cheque" ? "Çek" : "Senet"} girişi ${doc_no} - ${party?.legal_name || "-"}`,
    lines: input.direction === "received"
      ? [{ account_code, debit: input.amount, credit: 0 }, { account_code: "120", debit: 0, credit: input.amount }]
      : [{ account_code: "320", debit: input.amount, credit: 0 }, { account_code, debit: 0, credit: input.amount }],
  });
  return ch;
}

export async function chequeActionImpl(sr, { id, action, cash_account_id, invoice_id, endorsement_ref, reversal_ref }) {
  const today = istanbulToday();
  const ch = await sr.entities.Cheque.get(id);
  const endorsements = chequeEndorsements(ch);
  const active = endorsements.at(-1);
  if (action === "reverse_endorsement") {
    if (ch.status !== "endorsed" || !active || active.reversal_date || !reversal_ref?.trim()) throw new Error("Ciro edilmiş çek ve iade belgesi referansı gerekli.");
    if (endorsements.some(row=>row.reversal_reference===reversal_ref)) throw new Error("Çek iade referansı zaten kullanılmış.");
    const invoice = await sr.entities.PurchaseInvoice.get(active.invoice_id);
    const value = scaled(ch.amount,2);
    const paid = scaled(invoice.paid_amount,2);
    if (invoice.status !== "posted" || value <= 0n || paid < value) throw new Error("Ciro tutarı alış faturasıyla mutabık değil.");
    await postJournal(sr,{ entry_date:today, source:"cheque", source_id:endorsements.length===1?id+"-endorsement-reversal":id+"-endorsement-reversal-"+endorsements.length,
      description:`Çek cirosu ters kaydı ${ch.doc_no} · ${reversal_ref}`,
      lines:[{ account_code:ch.account_code ?? "101", debit:ch.amount },{ account_code:"320", credit:ch.amount }] });
    await sr.entities.PurchaseInvoice.update(invoice.id,{ paid_amount:fmt(paid-value) });
    await sr.entities.Cheque.update(id,{ status:"endorsement_reversed", endorsement_reversal_date:today, reversal_ref,
      endorsements:[...endorsements.slice(0,-1),{...active,reversal_date:today,reversal_reference:reversal_ref}] });
    return { status:"endorsement_reversed" };
  }
  if (!chequeCanCirculate(ch.status)) throw new Error("Bu çek/senet portföyde değil.");
  const amount = ch.amount;
  const account_code=ch.account_code??(ch.direction==="received"?"101":"103");
  if (action==="endorse") {
    if(ch.direction!=="received"||ch.kind!=="cheque") throw new Error("Yalnız portföydeki alınan çek ciro edilebilir.");
    if(!invoice_id||!endorsement_ref?.trim()) throw new Error("Alış faturası ve ciro belge referansı gerekli.");
    if (endorsements.some(row=>row.reference===endorsement_ref)) throw new Error("Çek ciro referansı zaten kullanılmış.");
    const invoice=await sr.entities.PurchaseInvoice.get(invoice_id);
    const value=scaled(amount,2);
    const outstanding=scaled(invoice.total_gross,2)-scaled(invoice.paid_amount,2)-scaled(invoice.returned_amount,2)+scaled(invoice.refund_due_amount ?? invoice.refunded_amount,2);
    if(invoice.status!=="posted"||invoice.currency||value<=0n||value>outstanding) throw new Error("Çek tutarı açık tedarikçi borcuna sığmıyor.");
    await postJournal(sr,{entry_date:today,source:"cheque",source_id:endorsements.length?id+"-endorse-"+(endorsements.length+1):id+"-endorse",
      description:`Çek ciro kaydı ${ch.doc_no} · ${invoice.doc_no} · ${endorsement_ref}`,
      lines:[{account_code:"320",debit:amount,credit:0},{account_code,credit:amount,debit:0}]});
    await sr.entities.PurchaseInvoice.update(invoice.id,{paid_amount:fmt(scaled(invoice.paid_amount,2)+value)});
    await sr.entities.Cheque.update(id,{status:"endorsed",endorsement_ref,endorsement_date:today,
      endorsed_to_id:invoice.party_id,endorsed_to_name:invoice.party_name,endorsed_invoice_id:invoice.id,
      endorsement_reversal_date:null,reversal_ref:null,
      endorsements:[...endorsements,{invoice_id:invoice.id,party_id:invoice.party_id,reference:endorsement_ref,date:today}]});
    return {status:"endorsed"};
  }
  if (action === "collect") {
    if (ch.direction !== "received") throw new Error("Yalnızca alınan çekler tahsil edilir.");
    const acc = await sr.entities.CashAccount.get(cash_account_id);
    await recordCash(sr, {
      account_id: acc.id, direction: "in", amount, date: today, counter_code: account_code,
      description: `${ch.doc_no} tahsilatı - ${ch.party_name || ""}`, party_name: ch.party_name, party_id: ch.party_id,
      source: "cheque", source_id: `${ch.id}-collect`, ref_no: ch.doc_no,
    });
    await sr.entities.Cheque.update(id, { status: "collected" });
    return { status: "collected" };
  }
  if (action === "bounce") {
    if (ch.direction !== "received") throw new Error("Yalnızca alınan çekler karşılıksız işaretlenir.");
    await postJournal(sr, {
      entry_date: today, source: "cheque", source_id: `${ch.id}-bounce`,
      description: `Karşılıksız çek ${ch.doc_no} - ${ch.party_name || ""}`,
      lines: [{ account_code: "120", debit: amount, credit: 0 }, { account_code, debit: 0, credit: amount }],
    });
    await sr.entities.Cheque.update(id, { status: "bounced" });
    return { status: "bounced" };
  }
  if (action === "pay") {
    if (ch.direction !== "given") throw new Error("Yalnızca verilen çekler ödenir.");
    const acc = await sr.entities.CashAccount.get(cash_account_id);
    await recordCash(sr, {
      account_id: acc.id, direction: "out", amount, date: today, counter_code: account_code,
      description: `${ch.doc_no} ödemesi - ${ch.party_name || ""}`, party_name: ch.party_name, party_id: ch.party_id,
      source: "cheque", source_id: `${ch.id}-pay`, ref_no: ch.doc_no,
    });
    await sr.entities.Cheque.update(id, { status: "paid" });
    return { status: "paid" };
  }
  throw new Error("Geçersiz işlem.");
}

export async function createExpenseImpl(sr, input, actor) {
  const today = istanbulToday();
  const acc = await sr.entities.CashAccount.get(input.cash_account_id);
  const project=input.project_id ? await sr.entities.Project.get(input.project_id) : null;
  if(project && project.status!=="active") throw new Error("Gider için etkin proje seçin.");
  const pending = input.approval_mode === "request";
  if (pending && !permits(actor,"cash:write")) throw new Error("Harcama talebi oluşturma yetkisi gerekli.");
  if (!acc.is_active || scaled(input.amount,2) <= 0n) throw new Error("Etkin hesap ve pozitif tutar gerekli.");
  const center = input.center_id ? await sr.entities.CostCenter.get(input.center_id) : null;
  const budget = { center_id: center?.id, counter_code: input.counter_code || "770",
    amount: fmt(scaled(input.amount, 2)), expense_date: input.expense_date || today };
  await requireExpenseBudget(sr, budget);
  const doc_no = await nextNo(sr, "Expense", `GDR-${today.slice(0, 4)}-`, 6);
  const exp = await sr.entities.Expense.create({
    ...budget, doc_no, project_id:project?.id, project_name:project?.name, center_code:center?.code, category: input.category,
    description: input.description, account_id: acc.id, account_name: acc.name,
    status: pending ? "pending_approval" : "posted", note: input.note || undefined,
    requested_by: pending ? actor.id : undefined,
  });
  if (!pending) await postExpenseCash(sr, exp);
  return exp;
}

async function postExpenseCash(sr, expense) {
  await recordCash(sr, {
    account_id: expense.account_id, direction: "out", amount: expense.amount, date: expense.expense_date,
    counter_code: expense.counter_code, description: `${expense.description} (${expense.doc_no})`,
    source: "expense", source_id: expense.id, ref_no: expense.doc_no,
  });
  if (expense.center_id) {
    const [journal] = await sr.entities.JournalEntry.filter({ source: "expense", source_id: expense.id, status: "posted" });
    await classifyExpensePosting(sr, expense, journal);
  }
}

export async function expenseApprovalAction(sr, actor, {id, action, reason, amount, expected_remaining}) {
  if (!["approve","reject","post","cancel"].includes(action)) throw new Error("Harcama işlemi geçersiz.");
  const posting = action === "post";
  if (!permits(actor, posting || action === "cancel" ? "cash:write" : "budget:approve")) throw new Error("Harcama işlem yetkisi gerekli.");
  const expense = await sr.entities.Expense.get(id);
  if (posting) {
    if (expense.status !== "approved") throw new Error("Yalnız onaylanmış talep gider olarak işlenebilir.");
    if (expense.project_id && (await sr.entities.Project.get(expense.project_id)).status !== "active") {
      throw new Error("Gider projesi artık etkin değil.");
    }
    const original=scaled(expense.amount,2),posted=scaled(expense.posted_amount,2);
    const remaining=original-posted,quantity=amount==null?remaining:scaled(amount,2);
    if(expected_remaining!=null&&scaled(expected_remaining,2)!==remaining) throw new Error("Talep bakiyesi değişti. Listeyi yenileyin.");
    if(quantity<=0n||quantity>remaining||(amount!=null&&fmt(quantity)!==amount)) throw new Error("Tutar kalan talep bakiyesini aşıyor veya geçersiz.");
    await requireExpenseBudget(sr,expense,true);
    const posted_at=new Date().toISOString();
    if(!posted&&quantity===original){
      await postExpenseCash(sr,expense);
      return sr.entities.Expense.update(id,{status:"posted",posted_by:actor.id,posted_at});
    }
    const doc_no=await nextNo(sr,"Expense",`GDR-${istanbulToday().slice(0,4)}-`,6);
    const entry=await sr.entities.Expense.create({
      doc_no,request_id:id,request_no:expense.doc_no,account_id:expense.account_id,account_name:expense.account_name,
      center_id:expense.center_id,center_code:expense.center_code,counter_code:expense.counter_code,expense_date:expense.expense_date,
      category:expense.category,description:expense.description,project_id:expense.project_id,project_name:expense.project_name,
      note:expense.note,amount:fmt(quantity),status:"posted",posted_by:actor.id,posted_at,
    });
    await postExpenseCash(sr,entry);
    return sr.entities.Expense.update(id,{status:quantity===remaining?"fulfilled":"approved",posted_amount:fmt(posted+quantity),
      last_posted_id:entry.id,last_posted_no:entry.doc_no});
  }
  if (action === "cancel") {
    if (!["pending_approval", "approved"].includes(expense.status)) throw new Error("Yalnız açık harcama talebi iptal edilebilir.");
    if (expense.requested_by !== actor.id && !permits(actor,"system:admin")) throw new Error("Talebi açan kullanıcı iptal edebilir.");
    if (typeof reason !== "string" || reason.trim().length < 5) throw new Error("İptal gerekçesi gerekli.");
    return sr.entities.Expense.update(id, { status: "cancelled", cancel_reason: reason.trim(),
      cancelled_by: actor.id, cancelled_at: new Date().toISOString() });
  }
  if (expense.status !== "pending_approval") throw new Error("Onay bekleyen harcama talebi gerekli.");
  if (expense.requested_by === actor.id) throw new Error("Kendi harcama talebinize karar veremezsiniz.");
  if (!reason?.trim() || reason.trim().length < 5) throw new Error("En az beş karakterlik karar gerekçesi gerekli.");
  if (action === "approve") await requireExpenseBudget(sr, expense, true);
  return sr.entities.Expense.update(id,{status:action==="approve"?"approved":"rejected",decision_reason:reason.trim(),
    decided_by:actor.id,decided_at:new Date().toISOString()});
}
export async function reverseExpense(sr,actor,{id,date,reference,reason}) {
  if(!permits(actor,"cash:write")) throw new Error("Gider düzeltme yetkisi gerekli.");
  const expense=await sr.entities.Expense.get(id);
  if(expense.status!=="posted") throw new Error("Yalnızca kesinleşmiş giderin ters kaydı alınabilir.");
  if(date<expense.expense_date||date>istanbulToday()) throw new Error("Düzeltme tarihi gider tarihi ile bugün arasında olmalı.");
  const source={source:"expense",source_id:id};
  const [journals,movements,account,allocated,reused]=await Promise.all([
    sr.entities.JournalEntry.filter({...source,status:"posted"}),sr.entities.CashMovement.filter(source),
    sr.entities.CashAccount.get(expense.account_id),
    sr.entities.ProductionCostAllocation.filter({expense_id:id,status:{$in:["pending","posted"]}}),
    sr.entities.CashMovement.filter({account_id:expense.account_id,external_reference:reference}),
  ]);
  if(allocated.length)throw new Error("Üretim maliyetine bağlı gider önce kaynak yüklemesiyle mutabakat gerektirir.");
  if(reused.length)throw new Error("Geri ödeme referansı bu hesapta zaten kullanıldı.");
  const [journal]=journals,[movement]=movements;
  const cents=scaled(expense.amount,2);
  const has=(code,debit,credit)=>journal?.lines?.some(line=>line.account_code===code&&
    scaled(line.debit,2)===debit&&scaled(line.credit,2)===credit);
  if(journals.length!==1||movements.length!==1||journal.entry_date!==expense.expense_date||
    journal.lines?.length!==2||!has(expense.counter_code,cents,0n)||!has(account.gl_code,0n,cents)||
    movement.account_id!==expense.account_id||movement.direction!=="out"||movement.movement_date!==expense.expense_date||
    movement.counter_code!==expense.counter_code||scaled(movement.amount,2)!==cents)
    throw new Error("Kaynak gider, kasa hareketi ve yevmiye fişi mutabakat gerektiriyor.");
  const lineIndex=journal.lines.findIndex(line=>line.account_code===expense.counter_code);
  const [assignment]=await sr.entities.JournalCostCenter.filter({journal_id:journal.id,line_index:lineIndex});
  if(expense.center_id&&assignment?.center_id!==expense.center_id)
    throw new Error("Kaynak giderin bütçe ataması mutabakat gerektiriyor.");
  const center_id=assignment?.center_id;
  if(center_id)await requireOpenPeriod(sr,date.slice(0,7));
  const description=`${expense.doc_no} gider iadesi · ${reason}`;
  const inMovement=await recordCash(sr,{account_id:account.id,direction:"in",amount:expense.amount,date,description,
    counter_code:expense.counter_code,source:"expense_reversal",source_id:id+"-expense-reversal",ref_no:expense.doc_no,external_reference:reference});
  const [reversal]=await sr.entities.JournalEntry.filter({source:"expense_reversal",source_id:id+"-expense-reversal",status:"posted"});
  if(!reversal)throw new Error("Ters yevmiye fişi bulunamadı.");
  if(center_id)await classifyExpensePosting(sr,{...expense,center_id},reversal);
  return sr.entities.Expense.update(id,{status:"reversed",reversed_by:actor.id,reversal_date:date,reversal_reason:reason,
    reversal_reference:reference,reversal_movement_id:inMovement.id,reversal_journal_id:reversal.id});
}
