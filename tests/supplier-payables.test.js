import test from "node:test";
import assert from "node:assert/strict";
import {supplierInvoiceBalance,supplierPayables} from "../src/lib/supplier-payables.server.js";
const today="2026-12-06";
test("purchase refund entitlement and actual refund remain separate",()=>{
 const x=supplierInvoiceBalance({total_gross:100,paid_amount:80,returned_amount:30,refund_due_amount:10,refunded_amount:4});
 assert.deepEqual(x,{gross:10000n,paid:8000n,returned:3000n,refundDue:1000n,refunded:400n,open:0n,refundOpen:600n});
 assert.equal(supplierInvoiceBalance({total_gross:100,paid_amount:30,returned_amount:10}).open,6000n);
});
test("supplier report separates debts, refund claims, unknown dates and wrong parties",async()=>{
 const base={party_id:"p",status:"posted",total_gross:100};
 const invoices=[{...base,id:"a",doc_no:"A",due_date:"2026-12-05",paid_amount:20},{...base,id:"b",doc_no:"B",due_date:null,paid_amount:40},{...base,id:"c",doc_no:"C",paid_amount:100,returned_amount:20,refund_due_amount:20,refunded_amount:5},{...base,id:"d",doc_no:"D",party_id:"q"},{...base,id:"e",doc_no:"E",status:"cancelled"},{...base,id:"f",doc_no:"F",paid_amount:110}];
 const store={entities:{Party:{get:async()=>({party_type:"both"})},PurchaseInvoice:{filter:async q=>{assert.deepEqual(q,{party_id:"p",status:"posted"});return {items:invoices};}}}};
 const r=await supplierPayables(store,"p",today);
 assert.deepEqual(r.summary,{open:140,overdue:80,refundOpen:15});
 assert.deepEqual(r.details.map(x=>x.id),["a","b","c"]);
 assert.equal(r.aging.find(x=>x.bucket==="unknown").open,60);
 assert.deepEqual(r.issues.map(x=>x.doc_no),["B","F"]);
});
test("customer-only card is rejected",async()=>{
 await assert.rejects(supplierPayables({entities:{Party:{get:async()=>({party_type:"customer"})}}},"p",today),/Tedarikçi/);
});
