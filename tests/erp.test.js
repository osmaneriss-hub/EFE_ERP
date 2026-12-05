import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { companyStore, inSnapshot, inTransaction } from "../src/lib/database.server.js";
import { addUser, authenticate, requestUser, changeMfa, switchRole, totp } from "../src/lib/session.server.js";
import { canOpen, permits } from "../src/lib/permissions.js";
import { divRound, scaled, lineAmounts, fmt } from "../src/lib/money.server.js";
import { addDays, istanbulToday, stockLotsRaw } from "../src/lib/stock.server.js";
import { createOrderImpl, invoiceOrderImpl, cancelInvoiceImpl } from "../src/lib/sales.server.js";
import { createQuoteImpl, quoteActionImpl, convertQuoteImpl, deliverOrderImpl, createReturnImpl } from "../src/lib/sales-docs.server.js";
import { createCollectionImpl, postStockImpl } from "../src/lib/finance.server.js";
import { createPurchaseOrderImpl, assignPurchaseBudgetImpl, approvePurchaseOrderImpl, cancelPurchaseOrderImpl, receivePurchaseOrderImpl, invoicePurchaseOrderImpl, payPurchaseInvoiceImpl } from "../src/lib/purchase.server.js";
import { createChequeImpl, chequeActionImpl, createExpenseImpl } from "../src/lib/cash.server.js";
import { createAssetImpl, depreciateImpl } from "../src/lib/assets.server.js";
import { createEDocImpl, saveSettingsImpl, sendEDocImpl } from "../src/lib/etransform.server.js";
import { mizanImpl, postJournal } from "../src/lib/accounting.server.js";
import { budgetReport, annualBudgetReport, purchaseBudgetPolicy, setPurchaseBudgetPolicy, saveBudgetDimension, submitBudget, reviewBudget } from "../src/lib/budget.server.js";
import { returnPurchaseInvoiceImpl } from "../src/lib/purchase-return.server.js";
import { addStatementLine, reconcileStatementLine, financialReports } from "../src/lib/reports.server.js";

const password = "fixture-password-2026";
const today = istanbulToday();
async function fixture(t) {
  const folder = mkdtempSync(join(tmpdir(),"efe-test-"));
  t.after(() => rmSync(folder,{recursive:true,force:true}));
  const path = join(folder,"test.sqlite");
  const id = await addUser({email:"admin@efe.test",password,companyId:"efe",companyName:"EFE Test",fullName:"Test Yönetici",role:"admin"},path);
  const user = {id,company_id:"efe",role:"admin"};
  const write = cb => inTransaction(db=>cb(companyStore(db,user,{writable:true}),db),path);
  const read = cb => inSnapshot(db=>cb(companyStore(db,user),db),path);
  const data = await write(async sr => {
    const customer = await sr.entities.Party.create({code:"M01",legal_name:"Test Müşteri",party_type:"customer",is_active:true,payment_term_days:30,tax_number:"0123456789",tax_office:"TEST",billing_address:"Test adresi"});
    const supplier = await sr.entities.Party.create({code:"T01",legal_name:"Test Tedarikçi",party_type:"supplier",is_active:true});
    const product = await sr.entities.Product.create({code:"P01",name:"Test ürün",vat_rate:20,purchase_price:10,is_active:true});
    const [main,second] = [await sr.entities.Warehouse.filter({kind:"main"}).then(r=>r[0]),await sr.entities.Warehouse.create({code:"IKINCI",name:"İkinci depo",kind:"main",is_active:true})];
    const bank = (await sr.entities.CashAccount.filter({kind:"bank"}))[0];
    return {customer,supplier,product,main,second,bank};
  });
  return {path,user,write,read,...data};
}

test("BigInt ondalık, pozitif/negatif yarım, iskonto ve KDV", () => {
  assert.equal(scaled("1.005",2),101n);
  assert.equal(scaled(-1.005,2),-101n);
  assert.equal(scaled(1e-7,8),10n);
  assert.equal(divRound(-5n,2n),-3n);
  assert.throws(()=>scaled(Infinity,2));
  assert.throws(()=>fmt(10n**20n));
  assert.deepEqual(lineAmounts({qty:1.375,unit_price:39.9,discount_rate:10,vat_rate:20}),{net:4938n,vat:988n,gross:5926n});
});

test("Teklif ve çok depolu FEFO sevk → fatura → iade → manuel tahsilat → mizan", async t => {
  const {write,read,user,customer,product,main,second} = await fixture(t);
  const input = {party_id:customer.id,lines:[{product_id:product.id,qty:5,unit_price:20,discount_rate:0}]};
  await write(async sr => {
    for (const [warehouse,qty,lot,expires] of [[main,3,"erken",2],[second,5,"geç",4],[main,12,"eski",-1]]) {
      await postStockImpl(sr,user,{product_id:product.id,warehouse_id:warehouse.id,qty,lot_no:lot,expiry_date:addDays(today,expires),movement_type:"goods_receipt",unit_cost:10});
    }
  });
  const quote = await write(sr=>createQuoteImpl(sr,input));
  await assert.rejects(write(sr=>convertQuoteImpl(sr,user,quote.id)),/kabul/);
  const order = await write(async sr=>{
    await quoteActionImpl(sr,{id:quote.id,action:"send"});
    await quoteActionImpl(sr,{id:quote.id,action:"accept"});
    return convertQuoteImpl(sr,user,quote.id);
  });
  const note = await write(sr=>deliverOrderImpl(sr,order.id));
  assert.deepEqual(note.lines[0].lots.map(l=>[l.lot_no,l.qty]),[["erken",3],["geç",2]]);
  const invoice = await write(sr=>invoiceOrderImpl(sr,order.id));
  assert.equal(invoice.total_gross,120);
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({movement_type:"sale_issue"}))).length,2);
  await assert.rejects(write(sr=>invoiceOrderImpl(sr,order.id)),/faturalanabilir/);
  await assert.rejects(write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:1},{product_id:product.id,qty:1}]})),/birden fazla/);
  assert.equal((await read(sr=>sr.entities.SalesReturn.list())).length,0);
  await write(sr=>createReturnImpl(sr,{invoice_id:invoice.id,lines:[{product_id:product.id,qty:2}]}));
  await assert.rejects(write(sr=>createCollectionImpl(sr,{party_id:customer.id,method:"cash",amount:80,allocations:[{invoice_id:invoice.id,amount:80}]})),/bakiyesini/);
  const receipt = await write(sr=>createCollectionImpl(sr,{party_id:customer.id,method:"cash",amount:80,allocations:[{invoice_id:invoice.id,amount:72}]}));
  assert.equal(receipt.unallocated,8);
  await assert.rejects(write(sr=>cancelInvoiceImpl(sr,invoice.id,"Test iptali")),/İade/);
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(invoice.id))).paid_amount,72);
  const journal = await read(sr=>mizanImpl(sr,today,today));
  assert.equal(journal.total_debit,journal.total_credit);
  const report = await read(sr=>financialReports(sr,{from:today,to:today}));
  assert.deepEqual(report.rows.map(({net,cost,margin})=>({net,cost,margin})),[{net:60,cost:30,margin:30}]);
  assert.equal(report.vat.calculated,12);
});

test("Eşzamanlı stok rezervasyonu ve yerel fatura iptalinin ters kayıtları", async t => {
  const {write,read,user,customer,product,main} = await fixture(t);
  await write(sr=>postStockImpl(sr,user,{product_id:product.id,warehouse_id:main.id,qty:3,lot_no:"L",movement_type:"goods_receipt",unit_cost:10}));
  const order = {party_id:customer.id,lines:[{product_id:product.id,qty:2,unit_price:25,discount_rate:0}]};
  const results = await Promise.allSettled([write(sr=>createOrderImpl(sr,user,order)),write(sr=>createOrderImpl(sr,user,order))]);
  assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
  assert.match(results.find(r=>r.status==="rejected").reason.message,/Yetersiz stok/);
  const fulfilled = results.find(r=>r.status==="fulfilled").value;
  const inv = await write(sr=>invoiceOrderImpl(sr,fulfilled.id));
  await write(sr=>cancelInvoiceImpl(sr,inv.id,"Test iptali"));
  assert.equal((await read(sr=>sr.entities.SalesInvoice.get(inv.id))).status,"cancelled");
  await assert.rejects(write(sr=>cancelInvoiceImpl(sr,inv.id,"Tekrar")),/zaten/);
  const lots = await read(sr=>stockLotsRaw(sr));
  assert.equal(lots.reduce((sum,lot)=>sum+lot.qtyM,0n),3000n);
  const report = await read(sr=>mizanImpl(sr,today,today));
  assert.equal(report.vat.calculated,0);
  assert.equal(report.total_debit,report.total_credit);
});

test("Satın alma, kısmi banka ödemesi, mutabakat, gider ve çek", async t => {
  const {write,read,supplier,product,bank,customer} = await fixture(t);
  const po = await write(sr=>createPurchaseOrderImpl(sr,{party_id:supplier.id,lines:[{product_id:product.id,qty:4,unit_cost:10}]}));
  await write(sr=>approvePurchaseOrderImpl(sr,po.id));
  await write(sr=>receivePurchaseOrderImpl(sr,po.id));
  await assert.rejects(write(sr=>receivePurchaseOrderImpl(sr,po.id)));
  await write(sr=>invoicePurchaseOrderImpl(sr,po.id));
  const [inv] = await read(sr=>sr.entities.PurchaseInvoice.list());
  assert.equal(inv.total_gross,48);
  await write(sr=>payPurchaseInvoiceImpl(sr,{id:inv.id,amount:12,cash_account_id:bank.id}));
  const [movement] = await read(sr=>sr.entities.CashMovement.filter({source:"purchase_payment"}));
  const line = await write(sr=>addStatementLine(sr,{account_id:bank.id,date:today,direction:"out",amount:12,external_key:"ROW-1"}));
  await write(sr=>reconcileStatementLine(sr,{id:line.id,movement_id:movement.id}));
  await assert.rejects(write(sr=>reconcileStatementLine(sr,{id:line.id,movement_id:movement.id})),/zaten/);
  await assert.rejects(write(sr=>addStatementLine(sr,{account_id:bank.id,date:today,direction:"out",amount:12,external_key:"ROW-1"})),/Ekstre referansı daha önce kaydedilmiş/);
  assert.equal((await read(sr=>sr.entities.BankStatementLine.filter({account_id:bank.id,external_key:"ROW-1"}))).length,1);
  await write(sr=>createExpenseImpl(sr,{cash_account_id:bank.id,amount:10,category:"rent",description:"Test gider"}));
  const cheque = await write(sr=>createChequeImpl(sr,{party_id:customer.id,direction:"received",kind:"cheque",amount:15,due_date:today}));
  await write(sr=>chequeActionImpl(sr,{id:cheque.id,action:"bounce"}));
  const report = await read(sr=>mizanImpl(sr,today,today));
  assert.equal(report.vat.deductible,8);
  assert.equal(report.total_debit,report.total_credit);
});

test("Aylık iç amortisman, XML taslağı ve gönderim kapısı", async t => {
  const {write,read,user,customer,product,main} = await fixture(t);
  const asset = await write(sr=>createAssetImpl(sr,{name:"Test kıymet",category:"machinery",acquisition_date:"2026-01-15",acquisition_cost:1200,vat_rate:20,useful_life_years:1}));
  const depreciation = await write(sr=>depreciateImpl(sr,{id:asset.id,upto:"2026-02-28"}));
  assert.equal(depreciation.total,100);
  await write(async sr=>{
    await postStockImpl(sr,user,{product_id:product.id,warehouse_id:main.id,qty:2,lot_no:"XML",movement_type:"goods_receipt",unit_cost:10});
    await saveSettingsImpl(sr,{company_name:"EFE & Test",tax_number:"0123456789",tax_office:"Test",city:"İstanbul",integrator:"manual",environment:"test"});
  });
  const order = await write(sr=>createOrderImpl(sr,user,{party_id:customer.id,lines:[{product_id:product.id,qty:1,unit_price:30,discount_rate:0}]}));
  const invoice = await write(sr=>invoiceOrderImpl(sr,order.id));
  const doc = await write(sr=>createEDocImpl(sr,{invoice_id:invoice.id}));
  assert.match(doc.xml,/<Invoice/);
  assert.match(doc.xml,/EFE &amp; Test/);
  assert.equal((await write(sr=>createEDocImpl(sr,{invoice_id:invoice.id}))).id,doc.id);
  await assert.rejects(write(sr=>sendEDocImpl(sr,doc.id)),/kapalı/);
  assert.equal((await read(sr=>sr.entities.EDocument.get(doc.id))).status,"queued");
});

test("SQLite izolasyonu, işlem geri alma, kapalı dönem ve değişmez denetim kaydı", async t => {
  const {path,write,read,user,customer,bank} = await fixture(t);
  const outsider = await addUser({email:"else@efe.test",password,companyId:"baska",companyName:"Başka Şirket",fullName:"Dış",role:"admin"},path);
  await assert.rejects(inSnapshot(db=>companyStore(db,{id:outsider,company_id:"baska"}).entities.Party.get(customer.id),path),/bulunamadı/);
  await assert.rejects(write(async sr=>{
    await sr.entities.Expense.create({doc_no:"FAIL",expense_date:today});
    await postJournal(sr,{entry_date:today,description:"Dengesiz test",lines:[{account_code:"100",debit:5},{account_code:"500",credit:4}]});
  }),/eşit/);
  assert.equal((await read(sr=>sr.entities.Expense.list())).length,0);
  await write((_,db)=>db.prepare("INSERT INTO closed_periods VALUES(?,?,?,?,?)").run(user.company_id,today,today,user.id,new Date().toISOString()));
  await assert.rejects(write(sr=>createExpenseImpl(sr,{cash_account_id:bank.id,amount:10,category:"rent",description:"Kapalı kayıt"})),/Kapalı dönem/);
  await assert.rejects(write((_,db)=>db.exec("DELETE FROM audit_log")),/silinemez/);
});

test("Oturum, çoklu rol geçişi, denetçinin yazamaması ve TOTP tekrar kullanımı", async t => {
  const {path} = await fixture(t);
  process.env.EFE_DB_PATH = path;
  t.after(()=>{delete process.env.EFE_DB_PATH;});
  await addUser({email:"roller@efe.test",password,companyId:"efe",companyName:"EFE Test",fullName:"Çok Rollü",role:"sales,audit"},path);
  assert.equal(await authenticate({email:"roller@efe.test",password:"yanlis"}),null);
  const {token} = await authenticate({email:"roller@efe.test",password});
  await inTransaction(db=>{
    const me=requestUser(db,token);
    assert.equal(me.role,"sales");
    assert(canOpen(me,"/siparisler"));
    assert(!canOpen(me,"/muhasebe"));
    assert.throws(()=>switchRole(db,me,token,"admin"),/atanmadınız/);
    switchRole(db,me,token,"audit");
  },path);
  const active = await inSnapshot(db=>requestUser(db,token),path);
  assert.equal(active.role,"audit");
  assert(permits(active,"audit:read"));
  assert(!permits(active,"ledger:write"));
  const {secret} = await inTransaction(db=>changeMfa(db,active,{action:"begin",password}),path);
  const code = totp(secret);
  await inTransaction(db=>changeMfa(db,active,{action:"enable",password,code}),path);
  assert.equal(await inSnapshot(db=>requestUser(db,token),path),null);
  assert.equal(await authenticate({email:"roller@efe.test",password,code}),null);
  const nextCode = totp(secret,Math.floor(Date.now()/30000)+1);
  assert((await authenticate({email:"roller@efe.test",password,code:nextCode})).user.mfa_enabled);
  assert.equal(await authenticate({email:"roller@efe.test",password,code:nextCode}),null);
});

test("Lot transferi, üretim sarfı ve atanmış operatör kontrolü", async t => {
  const {warehouseTransfer,createBom,planWork,workAction,materialPlan} = await import("../src/lib/operations.server.js");
  const {write,read,user,product,main,second} = await fixture(t);
  const finished=await write(sr=>sr.entities.Product.create({code:"F001",name:"Mamul",is_active:true,vat_rate:20}));
  await write(sr=>postStockImpl(sr,user,{product_id:product.id,warehouse_id:main.id,qty:6,lot_no:"H1",movement_type:"goods_receipt",unit_cost:10}));
  const transfer={product_id:product.id,from_id:main.id,to_id:second.id,lot_no:"H1",qty:4,reference:"T-001"};
  await write(sr=>warehouseTransfer(sr,transfer));
  await assert.rejects(write(sr=>warehouseTransfer(sr,transfer)),/referansı/);
  const bom=await write(sr=>createBom(sr,{product_id:finished.id,revision:"A",output_qty:1,lines:[{product_id:product.id,qty:2}]}));
  const operator={id:"fixture-operator"};
  const job=await write(sr=>planWork(sr,{bom_id:bom.id,warehouse_id:second.id,qty:2,operator_id:operator.id,due_date:today},user));
  const plan=await read(sr=>materialPlan(sr));
  assert.equal(plan[0].short,0);
  await assert.rejects(write(sr=>workAction(sr,{id:job.id,action:"start"},user)),/Atanmadığınız/);
  await write(sr=>workAction(sr,{id:job.id,action:"start"},operator));
  await write(sr=>workAction(sr,{id:job.id,action:"pause"},operator));
  await assert.rejects(write(sr=>workAction(sr,{id:job.id,action:"complete"},operator)));
  await write(sr=>workAction(sr,{id:job.id,action:"start"},operator));
  const done=await write(sr=>workAction(sr,{id:job.id,action:"complete"},operator));
  assert.equal(done.total_material_cost,40);
  const lots=await read(sr=>stockLotsRaw(sr,{warehouse_id:second.id}));
  assert.deepEqual(lots.map(r=>[r.product_id,r.qtyM]),[[finished.id,2000n]]);
  assert.equal((await read(sr=>sr.entities.StockMovement.filter({doc_type:"work_order"}))).reduce((v,m)=>v+m.total_cost,0),0);
  await assert.rejects(write(sr=>workAction(sr,{id:job.id,action:"complete"},operator)));
});

test("Sevkten faturaya dönem kuralı ve stok hesabı mutabakatı", async t => {
  const {write,read,user,customer,product,main}=await fixture(t);
  await write(sr=>postStockImpl(sr,user,{product_id:product.id,warehouse_id:main.id,qty:4,lot_no:"D1",movement_type:"goods_receipt",unit_cost:10}));
  const input={party_id:customer.id,lines:[{product_id:product.id,qty:2,unit_price:25,discount_rate:0}]};
  const order=await write(sr=>createOrderImpl(sr,user,input));
  const note=await write(sr=>deliverOrderImpl(sr,order.id));
  await write(sr=>sr.entities.DeliveryNote.update(note.id,{delivery_date:addDays(today,-8)}));
  await assert.rejects(write(sr=>invoiceOrderImpl(sr,order.id)),/süresi aşıldı/);
  assert.equal((await read(sr=>sr.entities.SalesInvoice.list())).length,0);
  await write(sr=>sr.entities.DeliveryNote.update(note.id,{delivery_date:today}));
  await write(sr=>invoiceOrderImpl(sr,order.id));
  const report=await read(sr=>mizanImpl(sr,today,today));
  const balance=report.rows.find(row=>row.code==="153").balance;
  const moves=await read(sr=>sr.entities.StockMovement.list());
  assert.equal(balance,moves.reduce((value,m)=>value+m.total_cost,0));
  assert.equal(balance,20);
});

test("MFA kurtarma kodları özetlenir, bir kez kullanılır ve yenileme eskilerini iptal eder",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"efe-mfa-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,"test.sqlite");
  const email="mfa-recovery@efe.test";
  const password="mfa-fixture-password";
  const id=await addUser({email,password,companyId:"lambda",companyName:"Lambda",role:"admin",fullName:"Fixture"},path);
  const user={id,company_id:"lambda"};
  const update=data=>inTransaction(db=>changeMfa(db,user,{password,...data}),path);
  const login=(code,pass=password)=>authenticate({email,password:pass,code},path);
  const {secret}=await update({action:"begin"});
  const current=Math.floor(Date.now()/30000);
  const {recovery_codes:codes}=await update({action:"enable",code:totp(secret,current)});
  assert.equal(new Set(codes).size,8);
  const stored=await inSnapshot(db=>db.prepare("SELECT code_hash FROM mfa_recovery_codes WHERE user_id=?").all(id),path);
  assert(stored.every(row=>/^[a-f\d]{64}$/.test(row.code_hash)&&!codes.includes(row.code_hash)));
  assert.equal(await login(codes[0],"wrong-password"),null);
  const [a,b]=await Promise.all([login(codes[0]),login(codes[0])]);
  assert.equal([a,b].filter(Boolean).length,1);
  assert((a??b).user.mfa_enabled);
  const {recovery_codes:rotated}=await update({action:"rotate",code:totp(secret,current+1)});
  assert.equal(await login(codes[1]),null);
  assert(await login(rotated[0].toLowerCase()));
  const audit=await inSnapshot(db=>db.prepare("SELECT action,after_json FROM audit_log WHERE record_id=? AND action='mfa_recovery_used'").all(id),path);
  assert.equal(audit.length,2);
  assert(audit.every(row=>row.after_json==null));
});

test("Stok alım bütçesi eşzamanlı onay, kısmi kabul/fatura, kalan iptali ve iade ile mutabık", async t => {
  const { write, read, user, supplier, product } = await fixture(t);
  const month = today.slice(0, 7);
  const [center, otherProduct] = await write(async store => {
    const department = await saveBudgetDimension(store, { kind: "department", code: "SAT", name: "Satın alma" });
    const center = await saveBudgetDimension(store, { kind: "center", code: "STOK", name: "Stok", department_id: department.id });
    const otherProduct = await store.entities.Product.create({ code: "P02", name: "İkinci", vat_rate: 20, is_active: true });
    return [center, otherProduct];
  });
  const input = { party_id: supplier.id, budget_center_id: center.id, lines: [
    { product_id: product.id, qty: 1, unit_cost: 1 },
    { product_id: otherProduct.id, qty: 3, unit_cost: 33.333333 },
  ] };
  const first = await write(store => createPurchaseOrderImpl(store, input));
  await assert.rejects(write(store => approvePurchaseOrderImpl(store, first.id)), /onaylı 153/);
  await write(async store => {
    const revision = await submitBudget(store, user, { month, center_id: center.id, account_code: "153", amount: "150.00", reason: "Stok alımı", base_revision: 0 });
    await reviewBudget(store, { id: "other-approver" }, { id: revision.id, approve: true });
  });
  const second = await write(store => createPurchaseOrderImpl(store, input));
  const approvals = await Promise.allSettled([first, second].map(order => write(store => approvePurchaseOrderImpl(store, order.id))));
  assert.equal(approvals.filter(result => result.status === "fulfilled").length, 1);
  assert.match(String(approvals.find(result => result.status === "rejected").reason), /aşıyor/);
  const order = approvals[0].status === "fulfilled" ? first : second;
  const row = () => read(async store => {
    const { rows } = await budgetReport(store, month);
    const { actual, reserved, available } = rows.find(value => value.center_id === center.id && value.account_code === "153");
    return [actual, reserved, available];
  });
  assert.deepEqual(await row(), [0,100.99,49.01]);
  await write(store => receivePurchaseOrderImpl(store, order.id, [{ line_index: 1, qty: 1 }]));
  assert.deepEqual(await row(), [0,100.99,49.01]);
  const firstBill = await write(store => invoicePurchaseOrderImpl(store, order.id, { receipt_batch: 1 }));
  await assert.rejects(write(store => invoicePurchaseOrderImpl(store, order.id, { receipt_batch: 1 })), /Faturalanmamış/);
  assert.deepEqual(await row(), [33.33,67.66,49.01]);
  await write(store => receivePurchaseOrderImpl(store, order.id, [{ line_index: 1, qty: 1 }]));
  await write(store => cancelPurchaseOrderImpl(store, order.id));
  assert.deepEqual(await row(), [33.33,33.33,83.34]);
  await assert.rejects(write(store => receivePurchaseOrderImpl(store, order.id)), /açık/);
  await assert.rejects(write(store => invoicePurchaseOrderImpl(store, order.id, { receipt_batch: 1 })), /değişti/);
  await write(store => invoicePurchaseOrderImpl(store, order.id, { receipt_batch: 2 }));
  assert.deepEqual(await row(), [66.66,0,83.34]);
  const [invoice] = await read(store => store.entities.PurchaseInvoice.filter({ doc_no: firstBill.doc_no }));
  assert.equal(invoice.lines[0].order_line_index, 1);
  await write(store => returnPurchaseInvoiceImpl(store, { id: invoice.id, line_index: 0, qty: 1, reference: "BÜTÇE-İADE" }));
  await assert.rejects(write(store => returnPurchaseInvoiceImpl(store, { id: invoice.id, line_index: 0, qty: 1, reference: "BÜTÇE-İADE" })), /zaten/);
  assert.deepEqual(await row(), [33.33,0,116.67]);
  const draft = approvals[0].status === "fulfilled" ? second : first;
  await write(store => approvePurchaseOrderImpl(store, draft.id));
  assert.deepEqual(await row(), [33.33,100.99,15.68]);
  await write(store => cancelPurchaseOrderImpl(store, draft.id));
  assert.deepEqual(await row(), [33.33,0,116.67]);
  const annual = await read(store => annualBudgetReport(store, month.slice(0, 4)));
  assert.equal(annual.rows.find(value => value.month === month).actual, 33.33);
  const { rows: ledger } = await read(store => mizanImpl(store, today, today));
  assert.equal(ledger.find(line => line.code === "329").balance, 0);
});

test("TL satın alma bütçe politikası ve eski açık sipariş ataması", async t => {
  const { write, read, user, supplier, product } = await fixture(t);
  const input = { party_id: supplier.id, lines: [{ product_id: product.id, qty: 5, unit_cost: 10 }] };
  const [old, draft, overflow, center] = await write(async store => {
    const old = await createPurchaseOrderImpl(store, input);
    await approvePurchaseOrderImpl(store, old.id);
    await receivePurchaseOrderImpl(store, old.id, [{ line_index: 0, qty: 2 }]);
    const draft = await createPurchaseOrderImpl(store, input);
    const overflow = await createPurchaseOrderImpl(store, input);
    const department = await saveBudgetDimension(store, { kind: "department", code: "DEP", name: "Depo" });
    const center = await saveBudgetDimension(store, { kind: "center", code: "STOK", name: "Stok", department_id: department.id });
    return [old, draft, overflow, center];
  });
  const policy = { enabled: true, base_version: 0, reason: "TL bütçe kontrolü" };
  const assign = id => ({ id, center_id: center.id, reason: "Eski sipariş teyidi" });
  await assert.rejects(write(store => setPurchaseBudgetPolicy(store, user, policy)), /1 açık TL/);
  await assert.rejects(write(store => assignPurchaseBudgetImpl(store, user, assign(old.id))), /onaylı 153/);
  const month = today.slice(0, 7);
  await write(async store => {
    const revision = await submitBudget(store, user, { month, center_id: center.id, account_code: "153", amount: "90", base_revision: 0, reason: "Geçiş bütçesi" });
    await reviewBudget(store, { id: "reviewer" }, { id: revision.id, approve: true });
  });
  await write(store => assignPurchaseBudgetImpl(store, user, assign(old.id)));
  assert.equal((await read(store => budgetReport(store, month))).totals.reserved, 50);
  await assert.rejects(write(store => assignPurchaseBudgetImpl(store, user, assign(old.id))), /bütçesiz/);
  await write(store => setPurchaseBudgetPolicy(store, user, policy));
  assert.equal((await read(store => purchaseBudgetPolicy(store))).enabled, true);
  await assert.rejects(write(store => setPurchaseBudgetPolicy(store, user, { ...policy, enabled: false })), /değişti/);
  await assert.rejects(write(store => approvePurchaseOrderImpl(store, draft.id)), /masraf merkezi atayın/);
  await write(store => assignPurchaseBudgetImpl(store, user, assign(overflow.id)));
  await assert.rejects(write(store => approvePurchaseOrderImpl(store, overflow.id)), /aşıyor/);
  await write(async store => {
    const foreign = await createPurchaseOrderImpl(store, { ...input, currency: "USD",
      exchange_rate: 30, exchange_rate_date: today, exchange_rate_reference: "TEST KUR" });
    await approvePurchaseOrderImpl(store, foreign.id);
  });
  await write(store => cancelPurchaseOrderImpl(store, old.id));
  await write(store => invoicePurchaseOrderImpl(store, old.id, { receipt_batch: 1 }));
  const totals = (await read(store => budgetReport(store, month))).totals;
  assert.deepEqual([totals.actual, totals.reserved, totals.available], [20, 0, 70]);
  await write(store => setPurchaseBudgetPolicy(store, user, { ...policy, enabled: false, base_version: 1 }));
  await write(store => approvePurchaseOrderImpl(store, draft.id));
  assert.equal((await read(store => purchaseBudgetPolicy(store))).version, 2);
});

test("Alış tablolarında sayfa öncesi filtre, kararlı sıralama, veri kapsamı ve eksiksiz CSV", async t => {
  const { read, write } = await fixture(t);
  const { readPurchaseGrid } = await import("../src/lib/purchase-grid.server.js");
  await write((_, db) => {
    const insert = db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    db.prepare("INSERT INTO companies VALUES(?,?)").run("other", "Sentetik diğer şirket");
    const created = "2026-12-01T08:00:00.000Z";
    for (let i = 0; i < 6250; i++) {
      const doc_no = `PO-${String(i).padStart(5, "0")}`;
      insert.run("efe", "PurchaseOrder", doc_no, created, created, JSON.stringify({
        doc_no, status: i < 30 ? "draft" : "approved", total_gross: i % 3 === 0 ? 100 : 20,
        party_name: i === 0 ? "İSTANBUL %_" : "Genel", internal_note: "private token",
      }));
    }
    insert.run("other", "PurchaseOrder", "PO-other", created, created, JSON.stringify({ status: "draft", party_name: "İstanbul %_" }));
    for (let i = 1; i <= 5001; i++) {
      insert.run("efe", "PurchaseInvoice", `PF-${i}`, created, created, JSON.stringify({ doc_no: `PF-${i}`, paid_amount: 23 }));
      insert.run("efe", "PurchaseReturn", `AI-${i}`, created, created, JSON.stringify({ doc_no: `AI-${i}`, invoice_no: `PF-${i}` }));
    }
  });
  const query = (overrides = {}) => read((_, db) => readPurchaseGrid(db, "efe", {
    entity: "PurchaseOrder", search: "", filterKey: "", filterValue: "", sortKey: "", descending: false,
    offset: 0, limit: 25, exportAll: false, ...overrides,
  }));
  const filter = { filterKey: "status", filterValue: "TASLAK", sortKey: "total_gross" };
  const first = await query(filter);
  const second = await query({ ...filter, offset: 25 });
  assert.deepEqual([first.total, first.rows.length, second.offset, second.rows.length], [30, 25, 25, 5]);
  assert.equal(first.rows[0].total_gross, 20);
  assert.equal(second.rows.at(-1).total_gross, 100);
  assert.equal(new Set([...first.rows, ...second.rows].map(row => row.id)).size, 30);
  assert.deepEqual((await query({ ...filter, offset: 500 })).rows, second.rows);
  const exported = await query({ ...filter, exportAll: true, offset: 25 });
  assert.deepEqual(exported.rows.map(row => row.doc_no), [...first.rows, ...second.rows].map(row => row.doc_no));
  assert.equal(Object.hasOwn(exported.rows[0], "internal_note"), false);
  assert.deepEqual((await query({ search: "istanbul %_" })).rows.map(row => row.id), ["PO-00000"]);
  assert.equal((await query({ search: "private token" })).total, 0);
  assert.equal((await query({ entity: "PurchaseInvoice", filterKey: "doc_no", filterValue: "PF-1" })).rows[0].paid_amount, 23);
  assert.equal((await query({ entity: "PurchaseReturn", filterKey: "invoice_no", filterValue: "PF-1" })).rows[0].doc_no, "AI-1");
  assert.equal((await query()).total, 6250);
  for (const [entity, count] of [["PurchaseOrder", 6250], ["PurchaseInvoice", 5001], ["PurchaseReturn", 5001]]) {
    const result = await query({ entity, exportAll: true, offset: 25, limit: 1 });
    assert.equal(result.total, count);
    assert.equal(result.rows.length, count);
    assert.equal(result.offset, 0);
  }
  await assert.rejects(query({ sortKey: "internal_note" }), /sütun/);
});

test("Ollama adaptörü yalnız yerel modeli ve sabit sentetik çıkarımı kullanır", async () => {
  const {localOllama,checkLocalAi}=await import("../src/lib/ai.server.js");
  const calls=[];
  const adapter=localOllama(async(url,options)=>{
    calls.push({url,options});
    if(url.endsWith("/tags"))return Response.json({models:[
      {name:"qwen2.5:1.5b",size:800},
      {name:"forwarded:latest",size:800,remote_host:"https://invalid.example"},
    ]});
    return Response.json({done:true,response:"7 units"});
  });
  assert.equal((await checkLocalAi(adapter,{})).state,"disabled");
  assert.equal((await checkLocalAi(adapter,{EFE_OLLAMA_MODEL:"name:cloud"})).state,"invalid_model");
  assert.equal((await checkLocalAi(adapter,{EFE_OLLAMA_MODEL:"forwarded:latest"})).state,"model_missing");
  assert.equal((await checkLocalAi(adapter,{EFE_OLLAMA_MODEL:"qwen2.5:1.5b"})).state,"ready");
  assert.equal(await adapter.runProbe("qwen2.5:1.5b"),"7 units");
  assert(calls.every(call=>new URL(call.url).origin==="http://127.0.0.1:11434"&&call.options.redirect==="error"));
  const body=JSON.parse(calls.at(-1).options.body);
  assert.match(body.prompt,/synthetic inventory/);
  assert.equal(body.options.num_predict,48);
});

test("Alış CSV akışı dosyayı parçalar ve iptalde okuma kaynağını kapatır", async t => {
  const {write,read}=await fixture(t);
  const {purchaseCsvStream}=await import("../src/lib/purchase-csv.server.js");
  await write((_,db)=>{
    const insert=db.prepare("INSERT INTO records VALUES(?,?,?,?,?,?)");
    for(let i=1;i<=5001;i++){
      const doc_no="PO-"+String(i).padStart(5,"0");
      insert.run("efe","PurchaseOrder",doc_no,"2026-12-01","2026-12-01",JSON.stringify({doc_no,party_name:"Sentetik alım"}));
    }
  });
  await read(async(_,db)=>{
    const criteria={entity:"PurchaseOrder",search:"",filterKey:"",filterValue:"",sortKey:"",descending:false};
    const columns=[{key:"doc_no",label:"Belge"},{key:"party_name",label:"Cari"}];
    let closed=0;
    const chunks=[];
    for await (const value of purchaseCsvStream(db,"efe",criteria,columns,()=>closed++)) chunks.push(Buffer.from(value));
    assert(chunks.length>1);
    const csv=Buffer.concat(chunks).toString();
    assert.equal(csv.split("\r\n").length,5002);
    assert.match(csv,/"PO-05001"/);
    assert.equal(closed,1);
    const reader=purchaseCsvStream(db,"efe",criteria,columns,()=>closed++).getReader();
    await reader.read();
    await reader.cancel();
    assert.equal(closed,2);
  });
});

test("CSV aktarım yuvası şirket tekrarı ve süreç eşzamanlılık sınırını uygular",async()=>{
  const {reservePurchaseExport}=await import("../src/lib/purchase-csv.server.js");
  const first=reservePurchaseExport("one"),second=reservePurchaseExport("two");
  assert.equal(typeof first,"function");
  assert.equal(typeof second,"function");
  try {
    assert.equal(reservePurchaseExport("one"),null);
    assert.equal(reservePurchaseExport("three"),null);
  } finally { first();second(); }
  const next=reservePurchaseExport("three");
  assert.equal(typeof next,"function");
  next();
});
