const items=r=>r.items??r;
const unique=rows=>[...new Map(rows.map(row=>[row.id,row])).values()];

// Reads only the company-scoped store supplied by the statement endpoint.
export async function statementPurchasePayments(store,partyId,postedInvoices){
  const invoices=postedInvoices.filter(i=>i.party_id===partyId&&i.status==="posted");
  const byId=new Map(invoices.map(i=>[i.id,i]));
  const numbers=[...new Set(invoices.map(i=>i.doc_no).filter(Boolean))];
  const ids=[...byId.keys()];
  const [byParty,byInvoice,byRef,numberOwners]=await Promise.all([
    store.entities.CashMovement.filter({source:"purchase_payment",party_id:partyId}),
    ids.length?store.entities.CashMovement.filter({source:"purchase_payment",purchase_invoice_id:{$in:ids}}):[],
    numbers.length?store.entities.CashMovement.filter({source:"purchase_payment",ref_no:{$in:numbers}}):[],
    numbers.length?store.entities.PurchaseInvoice.filter({doc_no:{$in:numbers}}):[],
  ]);
  const owners=new Map();
  for(const invoice of unique(items(numberOwners))){
    const rows=owners.get(invoice.doc_no)??[];
    rows.push(invoice);owners.set(invoice.doc_no,rows);
  }
  const payments=[],warnings={legacy:0,unresolved:0};
  for(const movement of unique([...items(byParty),...items(byInvoice),...items(byRef)])){
    // A contradictory explicit identity must never fall back to a document number.
    if(movement.source!=="purchase_payment")continue;
    if(movement.purchase_invoice_id){
      if(byId.has(movement.purchase_invoice_id)&&movement.party_id===partyId&&movement.direction==="out")payments.push({...movement,link_status:"exact"});
      else warnings.unresolved++;
      continue;
    }
    if(movement.party_id&&movement.party_id!==partyId)continue;
    const candidates=owners.get(movement.ref_no)??[];
    if(movement.direction==="out"&&candidates.length===1&&byId.has(candidates[0].id)){
      // Historical compatibility only. Do not fabricate a source invoice identity.
      payments.push({...movement,link_status:"legacy_reference"});warnings.legacy++;
    }else warnings.unresolved++;
  }
  return {payments,warnings};
}
