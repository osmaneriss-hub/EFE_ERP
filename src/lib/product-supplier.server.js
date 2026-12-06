export async function saveProductSupplier(store,{product_id,party_id,id,supplier_code,lead_days,is_active}){
  const [product,party]=await Promise.all([store.entities.Product.get(product_id),store.entities.Party.get(party_id)]);
  const records=store.entities.ProductSupplier;
  const old=id?await records.get(id):null;
  if(old&&(old.product_id!==product_id||old.party_id!==party_id))throw new Error("Tedarikçi bağlantısı değiştirilemez.");
  if(is_active&&(product.is_active===false||!party.is_active||party.party_type==="customer"))throw new Error("Etkin ürün ve tedarikçi gerekli.");
  const code=typeof supplier_code==="string"?supplier_code.trim():"";
  if(!code||code.length>80)throw new Error("Tedarikçi ürün kodu zorunludur.");
  if(!Number.isInteger(lead_days)||lead_days<0||lead_days>365)throw new Error("Termin 0–365 gün olmalıdır.");
  if((await records.filter({product_id,party_id})).some(r=>r.id!==id))throw new Error("Ürün ve tedarikçi bağlantısı zaten kayıtlı.");
  if((await records.filter({party_id,supplier_code:code})).some(r=>r.id!==id))throw new Error("Tedarikçi ürün kodu başka üründe kullanılıyor.");
  const row={product_id,party_id,supplier_code:code,lead_days,is_active,unit:product.unit};
  return id?records.update(id,row):records.create(row);
}
export async function supplierSnapshot(store,product,party){
  if(!party.is_active||party.party_type==="customer"||product.is_active===false)return null;
  const records=await store.entities.ProductSupplier.filter({product_id:product.id,party_id:party.id,is_active:true});
  const row=records[0];
  if(!row||row.unit!==product.unit)return null;
  return {id:row.id,supplier_code:row.supplier_code,unit:row.unit,lead_days:row.lead_days};
}
export async function listProductSuppliers(store,productId){
  const product=await store.entities.Product.get(productId);
  const rows=await store.entities.ProductSupplier.filter({product_id:productId});
  return Promise.all(rows.map(async row=>{
    let party;try{party=await store.entities.Party.get(row.party_id);}catch(error){if(error.message!=="Kayıt bulunamadı.")throw error;}
    return {...row,party_name:party?.legal_name??"Kayıp tedarikçi",usable:row.is_active===true&&product.is_active!==false&&Boolean(party?.is_active)&&party.party_type!=="customer"&&row.unit===product.unit};
  }));
}
