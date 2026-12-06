export function activeStockLinks(links,cancellations){
 const cancelled=new Set(cancellations.map(c=>c.link_id));
 return links.filter(l=>!cancelled.has(l.id));
}
export function matchReturnStock({movement,invoice,returns,stock,links,custody}){
 const m=movement;
 if(m.kind!=="return"||!Number.isSafeInteger(m.qty)||m.qty<1)return [];
 const reversed=new Set(custody.filter(c=>c.reversal_of).map(c=>c.reversal_of));
 const issued=new Set(custody.filter(c=>c.kind==="issue"&&!reversed.has(c.id)&&c.party_id===m.party_id&&c.invoice_id===m.invoice_id&&c.line_index===m.line_index&&c.component_id===m.component_id&&c.unit===m.unit).map(c=>c.id));
 const byStock=new Map(links.filter(l=>issued.has(l.custody_id)&&l.invoice_id===m.invoice_id&&l.party_id===m.party_id&&l.component_id===m.component_id&&l.unit===m.unit).map(l=>[l.stock_id,l]));
 const used=new Set(links.map(l=>l.stock_id));
 return stock.flatMap(s=>{
  if(s.doc_type!=="sales_return"||s.movement_type!=="customer_return_in"||s.product_id!==m.component_id||s.qty!==m.qty||s.serial_no||used.has(s.id))return [];
  const issue=byStock.get(s.source_issue_id);
  if(!issue||issue.qty<m.qty)return [];
  const same=returns.filter(r=>r.doc_no===s.doc_no);
  const ret=same.length===1?same[0]:null;
  if(!ret||ret.status!=="posted"||ret.invoice_id!==invoice.id||ret.party_id!==m.party_id)return [];
  const lines=(ret.lines??[]).filter(l=>l.product_id===m.component_id);
  if(lines.length!==1||lines[0].invoice_line_index!==issue.invoice_line_index||lines[0].qty!==s.qty)return [];
  const parent=invoice.lines?.[issue.invoice_line_index];
  const unit=parent?.sales_unit_snapshot?.base_unit??parent?.composition_snapshot?.base_unit;
  if(!parent||parent.product_id!==m.component_id||unit!==m.unit)return [];
  // Multiple returns may refer to one issue, but their total cannot exceed its quantity.
  const already=links.filter(l=>l.source_issue_link_id===issue.id).reduce((sum,l)=>sum+BigInt(l.qty),0n);
  if(already+BigInt(m.qty)>BigInt(issue.qty))return [];
  return [{...s,invoice_line_index:issue.invoice_line_index,return_id:ret.id,source_issue_link_id:issue.id}];
 });
}
export function assertStockLinkCancelable(link,active){
 if(!active.some(l=>l.id===link.id))throw Error("Bağlantı daha önce iptal edilmiş.");
 if(active.some(l=>l.source_issue_link_id===link.id))throw Error("Önce bağlı geri alma eşleştirmesini iptal edin.");
}
