import test from "node:test";
import assert from "node:assert/strict";
import {invoiceBalance,openSalesInvoice,summarizeOpenInvoices,invoiceDetailTotals} from "../src/lib/receivable-balance.js";

const today="2026-12-06";
test("shared invoice balance uses exact cents including returns and refunds",()=>{
 const invoice={total_gross:100.01,paid_amount:20.02,returned_amount:30.03,refunded_amount:10.04};
 assert.deepEqual(invoiceBalance(invoice),{gross:10001n,paid:2002n,returned:3003n,refunded:1004n,open:6000n});
 assert.equal(invoiceBalance({total_gross:1,paid_amount:2}).open,-100n);
 assert.equal(invoiceBalance({total_gross:1,paid_amount:1}).open,0n);
});
test("aging boundaries and unknown dates remain distinct",()=>{
 for(const [due,days,bucket] of [["2026-12-05",1,"d30"],["2026-11-06",30,"d30"],["2026-11-05",31,"d60"],["2026-02-30",null,"unknown"],[null,null,"unknown"]]){
  const row=openSalesInvoice({total_gross:1,due_date:due},today);
  assert.deepEqual([row.days,row.bucket],[days,bucket]);
 }
 assert.equal(openSalesInvoice({total_gross:1,paid_amount:1,due_date:"2026-10-01"},today).open,0n);
});
test("all filtered invoice totals and aging agree in cents",()=>{
 const docs=[{bucket:"d30",gross:100.01,paid:20.02,returned:30.03,refunded:10.04,open:60},{bucket:"unknown",gross:0.3,paid:0.1,returned:0,refunded:0,open:0.2}];
 const aging=summarizeOpenInvoices(docs);
 assert.deepEqual(aging.find(r=>r.bucket==="d30"),{bucket:"d30",count:1,debit:110.05,credit:50.05,open:60});
 assert.deepEqual(aging.find(r=>r.bucket==="unknown"),{bucket:"unknown",count:1,debit:0.3,credit:0.1,open:0.2});
 assert.deepEqual(invoiceDetailTotals(docs),{gross:100.31,paid:20.12,returned:30.03,refunded:10.04,open:60.2});
 assert.equal(invoiceDetailTotals(docs.filter(d=>d.bucket==="unknown")).open,0.2);
 assert.equal(invoiceDetailTotals([]).open,0);
 assert.throws(()=>summarizeOpenInvoices([{bucket:"invalid"}]),/Geçersiz/);
});
