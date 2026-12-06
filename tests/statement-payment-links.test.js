import test from "node:test";
import assert from "node:assert/strict";
import {statementPurchasePayments} from "../src/lib/statement-payment-links.js";
const invoice={id:"i",party_id:"p",doc_no:"A1",status:"posted"};
const movement=(id,patch)=>({id,source:"purchase_payment",direction:"out",...patch});
const filter=(rows,query)=>rows.filter(row=>Object.entries(query).every(([key,value])=>value&&typeof value==="object"?value.$in.includes(row[key]):row[key]===value));
const store=(invoices,payments)=>({entities:{PurchaseInvoice:{filter:async q=>({items:filter(invoices,q)})},CashMovement:{filter:async q=>filter(payments,q)}}});
test("exact invoice and party identity wins, changed reference and split payments remain linked",async()=>{
 const payments=[movement("a",{purchase_invoice_id:"i",party_id:"p",ref_no:"old"}),movement("b",{purchase_invoice_id:"i",party_id:"p",ref_no:"A1",applied_amount:12})];
 const result=await statementPurchasePayments(store([invoice],payments),"p",[invoice]);
 assert.deepEqual(result.payments.map(p=>[p.id,p.link_status]),[["a","exact"],["b","exact"]]);
 assert.deepEqual(result.warnings,{legacy:0,unresolved:0});
});
test("legacy unique reference is explicitly unverified and does not invent invoice id",async()=>{
 const p=movement("a",{ref_no:"A1"});
 const result=await statementPurchasePayments(store([invoice],[p]),"p",[invoice]);
 assert.deepEqual(result.payments,[{...p,link_status:"legacy_reference"}]);
 assert.deepEqual(result.warnings,{legacy:1,unresolved:0});
});
test("duplicate reference including cancelled invoice and contradictory identities are not linked",async()=>{
 const payments=[movement("legacy",{ref_no:"A1"}),movement("wrong",{purchase_invoice_id:"wrong",party_id:"p",ref_no:"A1"}),movement("other",{purchase_invoice_id:"i",party_id:"q",ref_no:"A1"}),movement("in",{purchase_invoice_id:"i",party_id:"p",direction:"in"}),movement("otherlegacy",{party_id:"q",ref_no:"A1"})];
 const result=await statementPurchasePayments(store([invoice,{...invoice,id:"j",party_id:"q",status:"cancelled"}],payments),"p",[invoice]);
 assert.deepEqual(result.payments,[]);
 assert.deepEqual(result.warnings,{legacy:0,unresolved:4});
});
test("no invoices never silently matches other party payments",async()=>{
 const result=await statementPurchasePayments(store([],[movement("a",{party_id:"p",purchase_invoice_id:"missing"})]),"p",[]);
 assert.deepEqual(result,{payments:[],warnings:{legacy:0,unresolved:1}});
});
