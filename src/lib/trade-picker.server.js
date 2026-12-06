// Document pickers return only the fields the selected workflow needs.
export function tradePickerPage(db,company,purchase,{entity,search,offset,exactCode=false}) {
  const product=entity==="Product";
  const workOrder=entity==="WorkOrder";
  const label=workOrder?"product_name":entity==="Party"?"legal_name":"name";
  const code=workOrder?"json_extract(data,'$.doc_no')":"json_extract(data,'$.code')";
  const name=`json_extract(data,'$.${label}')`;
  const criteria=["company_id=?","entity=?"];
  if(workOrder) criteria.push("json_extract(data,'$.status')='released'");
  else if(entity!=="Account") criteria.push("coalesce(json_extract(data,'$.is_active'),1)=1");
  const params=[company,entity];
  if (entity==="Party") {
    criteria.push("coalesce(json_extract(data,'$.party_type'),'both')!=?");
    params.push(purchase?"customer":"supplier");
  }
  const term=search.trim();
  if (term && exactCode) {
    // Match the partial index used for unique master codes.
    criteria.push(workOrder?"entity <> 'StockMovement'":"entity IN ('Account','Warehouse','CashAccount','Product','Party')",code+" IS NOT NULL",code+"=?");
    params.push(term);
  } else if (term) {
    db.function("efe_picker_fold",{deterministic:true},value=>String(value??"").normalize("NFC").toLocaleLowerCase("tr-TR"));
    criteria.push(`(instr(efe_picker_fold(${name}),?)>0 OR instr(efe_picker_fold(${code}),?)>0)`);
    const folded=term.normalize("NFC").toLocaleLowerCase("tr-TR");
    params.push(folded,folded);
  }
  const scope=criteria.join(" AND ");
  const total=db.prepare(`SELECT count(*) AS n FROM records WHERE ${scope}`).get(...params).n;
  const size=50;
  const start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
  const price=product?`,json_extract(data,'$.${purchase?"purchase_price":"selling_price"}') AS price`:entity==="Account"?",json_extract(data,'$.type') AS account_type":entity==="Party"&&!purchase?",json_extract(data,'$.default_currency') AS default_currency,json_extract(data,'$.default_discount_rate') AS default_discount_rate":"";
  const rows=db.prepare(`SELECT id,${name} AS label,${code} AS code${price} FROM records WHERE ${scope}
    ORDER BY ${code},id LIMIT ? OFFSET ?`).all(...params,size,start);
  return {rows,total,start,size};
}
