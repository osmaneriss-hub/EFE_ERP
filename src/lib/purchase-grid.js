const documentFields = {
  doc_no: "text", party_name: "text", status: "text", total_gross: "number",
  currency: "text", foreign_gross: "number",
};

export const purchaseGridFields = {
  PurchaseOrder: {
    ...documentFields, order_date: "text", promised_date: "text",
    contract_no: "text", budget_center_code: "text", budget_billed_net: "number",
  },
  PurchaseInvoice: { ...documentFields, paid_amount: "number", returned_amount: "number" },
  PurchaseReturn: {
    ...documentFields, invoice_no: "text", return_date: "text", reference: "text", qty: "number",
    stock_cost: "number", cost_variance: "number", refund_due_amount: "number", refunded_amount: "number",
  },
};
