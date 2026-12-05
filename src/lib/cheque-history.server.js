export function chequeEndorsements(cheque) {
  if (cheque.endorsements) return cheque.endorsements;
  if (!cheque.endorsed_invoice_id) return [];
  return [{
    invoice_id:cheque.endorsed_invoice_id, party_id:cheque.endorsed_to_id,
    reference:cheque.endorsement_ref, date:cheque.endorsement_date,
    reversal_reference:cheque.reversal_ref, reversal_date:cheque.endorsement_reversal_date,
  }];
}

export function chequeCanCirculate(status) {
  return status === "portfolio" || status === "endorsement_reversed";
}
