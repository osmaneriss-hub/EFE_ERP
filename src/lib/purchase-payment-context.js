// Separate invoice identity from the individual cash/journal posting identity.
export function purchasePaymentContext(invoice){
  if(typeof invoice?.id!=="string"||!invoice.id||typeof invoice.party_id!=="string"||!invoice.party_id)throw Error("Ödeme için kaynak alış faturası ve cari kimliği gerekli.");
  return {purchase_invoice_id:invoice.id,party_id:invoice.party_id,party_name:invoice.party_name,ref_no:invoice.doc_no};
}
