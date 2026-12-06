export async function saveProductAlternative(store,{product_id,alternative_id,id,is_active,note=""}){
  if(product_id===alternative_id)throw new Error("Ürün kendisine muadil olamaz.");
  const [product,alternative]=await Promise.all([store.entities.Product.get(product_id),store.entities.Product.get(alternative_id)]);
  const links=store.entities.ProductAlternative;
  const old=id?await links.get(id):null;
  if(old&&(old.product_id!==product_id||old.alternative_id!==alternative_id))throw new Error("Muadil bağlantısı değiştirilemez.");
  if(is_active&&(product.is_active===false||alternative.is_active===false||product.unit!==alternative.unit))throw new Error("Muadil ürünler etkin ve aynı temel birimde olmalıdır.");
  if((await links.filter({product_id,alternative_id})).some(row=>row.id!==id))throw new Error("Muadil bağlantısı zaten kayıtlı.");
  const data={product_id,alternative_id,is_active,note};
  return id?links.update(id,data):links.create(data);
}

export async function productLinks(store,productId,loadContracts){
  const product=await store.entities.Product.get(productId);
  const [links,products,recipes,contracts,invoices,parties]=await Promise.all([
    store.entities.ProductAlternative.filter({product_id:productId}),
    store.entities.Product.filter(),
    store.entities.BillOfMaterials.filter({product_id:productId}),
    loadContracts(store),
    store.entities.PurchaseInvoice.filter({status:"posted"}),
    store.entities.Party.filter(),
  ]);
  const items=new Map(products.map(p=>[p.id,p]));
  const vendors=new Map(parties.map(p=>[p.id,p]));
  const alternatives=links.map(row=>{
    const alt=items.get(row.alternative_id);
    return {...row,code:alt?.code??"",name:alt?.name??"Kayıp ürün",unit:alt?.unit??"",usable:row.is_active===true&&product.is_active!==false&&Boolean(alt)&&alt.is_active!==false&&alt.unit===product.unit};
  });
  const boms=recipes.map(bom=>({id:bom.id,revision:bom.revision,output_qty:bom.output_qty,lines:(bom.lines??[]).map(line=>{
    const component=items.get(line.product_id);
    return {product_id:line.product_id,code:component?.code??"",name:component?.name??"Kayıp bileşen",unit:component?.unit??"",qty:line.qty,component_bom_id:line.component_bom_id??null};
  })}));
  const supplierContracts=contracts.flatMap(contract=>(contract.lines??[]).filter(line=>line.product_id===productId).map(line=>({
    id:contract.id,doc_no:contract.doc_no,party_id:contract.party_id,party_name:contract.party_name,status:contract.status,valid_from:contract.valid_from,valid_to:contract.valid_to,lead_days:contract.lead_days,payment_term_days:contract.payment_term_days,revision:contract.price_revision??1,unit_cost:line.unit_cost,min_qty:line.min_qty,max_qty:line.max_qty,remaining_qty:line.remaining_qty,
  })));
  const suppliers=new Map();
  for(const invoice of invoices){
    if(!(invoice.lines??[]).some(line=>line.product_id===productId))continue;
    const entry=suppliers.get(invoice.party_id)??{party_id:invoice.party_id,party_name:vendors.get(invoice.party_id)?.legal_name??invoice.party_name??"Tanımsız tedarikçi",is_active:vendors.get(invoice.party_id)?.is_active??false,count:0,last_date:"",last_doc_no:""};
    entry.count++;
    if((invoice.invoice_date??"")>entry.last_date||((invoice.invoice_date??"")===entry.last_date&&(invoice.doc_no??"")>entry.last_doc_no)){
      entry.last_date=invoice.invoice_date??"";entry.last_doc_no=invoice.doc_no??"";
    }
    suppliers.set(invoice.party_id,entry);
  }
  return {alternatives,boms,supplierContracts,suppliers:[...suppliers.values()].sort((a,b)=>b.last_date.localeCompare(a.last_date)||a.party_name.localeCompare(b.party_name,"tr"))};
}
