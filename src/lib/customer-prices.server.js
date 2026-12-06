import {saveProductTrade} from "./product-trade.server.js";
export async function customerPricePage(db,store,company,{party_id,search="",offset=0}){
 await store.entities.Party.get(party_id);
 if(!Number.isSafeInteger(offset)||offset<0)throw Error("Geçersiz sayfa.");
 db.function("efe_customer_price_fold",{deterministic:true},v=>String(v??"").normalize("NFC").toLocaleLowerCase("tr-TR"));
 const term=search.trim().normalize("NFC").toLocaleLowerCase("tr-TR");
 const source=` FROM records r LEFT JOIN records p ON p.company_id=r.company_id AND p.entity='Product' AND p.id=json_extract(r.data,'$.product_id')
 LEFT JOIN records u ON u.company_id=r.company_id AND u.entity='ProductUnit' AND u.id=json_extract(r.data,'$.unit_id') AND json_extract(u.data,'$.product_id')=p.id
 WHERE r.company_id=? AND r.entity='ProductPrice' AND json_extract(r.data,'$.party_id')=?
 AND (?='' OR instr(efe_customer_price_fold(json_extract(p.data,'$.code')),?)>0 OR instr(efe_customer_price_fold(json_extract(p.data,'$.name')),?)>0 OR instr(efe_customer_price_fold(json_extract(r.data,'$.name')),?)>0)`;
 const args=[company,party_id,term,term,term,term],size=50;
 const total=db.prepare("SELECT count(*) AS n"+source).get(...args).n;
 const start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
 const rows=db.prepare(`SELECT r.id,r.data,json_extract(p.data,'$.code') AS code,json_extract(p.data,'$.name') AS product_name,json_extract(p.data,'$.unit') AS base_unit,json_extract(u.data,'$.unit') AS alternative_unit`+source+" ORDER BY code,r.id LIMIT ? OFFSET ?").all(...args,size,start).map(r=>{
  const price=JSON.parse(r.data);
  return {id:r.id,product_id:price.product_id,code:r.code,product_name:r.product_name??"Kayıp ürün",unit:price.unit_id?r.alternative_unit??"Kayıp birim":r.base_unit??"adet",name:price.name,unit_id:price.unit_id??"",currency:price.currency,valid_from:price.valid_from,valid_to:price.valid_to,min_qty:price.min_qty,unit_price:price.unit_price,discount_rate:price.discount_rate,is_active:price.is_active};
 });
 return {rows,total,offset:start,size};
}
export async function customerPriceUnits(store,productId){
 const p=await store.entities.Product.get(productId);
 return {name:p.name,code:p.code,base_unit:p.unit??"adet",units:(await store.entities.ProductUnit.filter({product_id:productId})).map(({id,unit,factor,is_active})=>({id,unit,factor,is_active}))};
}
export async function saveCustomerPrice(store,{party_id,product_id,id,data}){
 const party=await store.entities.Party.get(party_id);
 if(id){
  const row=await store.entities.ProductPrice.get(id);
  if(row.party_id!==party_id||row.product_id!==product_id)throw Error("Fiyat kaydı bu müşteriye ve ürüne ait değil.");
 }
 if(party.is_active===false||party.party_type==="supplier")throw Error("Etkin müşteri gerekli.");
 return saveProductTrade(store,"price",product_id,{...data,party_id},id);
}
