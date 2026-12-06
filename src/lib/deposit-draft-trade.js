import {scaled,fmt,divRound} from "./money.server.js";
import {isDepositProduct} from "./product-types.js";
import {draftLineAmounts} from "./deposit-draft-amounts.js";

export async function depositDraftTrade(store,user,input,pricePreview){
 if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");
 const {product_id,party_id,warehouse_id,date,qty,unit_id,unit_factor}=input;
 const [product,party,warehouse,unit]=await Promise.all([store.entities.Product.get(product_id),store.entities.Party.get(party_id),store.entities.Warehouse.get(warehouse_id),unit_id?store.entities.ProductUnit.get(unit_id):null]);
 if(!isDepositProduct(product)||party.is_active!==true||!["customer","both"].includes(party.party_type)||warehouse.is_active===false)throw Error("Etkin depozito ürünü, müşteri ve depo gerekli.");
 const line=draftLineAmounts({qty,unit_id,unit_factor},product,unit);
 const movements=await store.entities.StockMovement.filter({product_id,warehouse_id});
 let balance=0n;
 for(const m of movements){
  if(m.product_id!==product_id||m.warehouse_id!==warehouse_id)throw Error("Stok kapsamı geçersiz.");
  if(typeof m.qty!=="number"||!Number.isFinite(m.qty)||fmt(scaled(m.qty,3),3)!==m.qty)throw Error("Stok miktarı mutabakat gerektiriyor.");
  balance+=scaled(m.qty,3);
 }
 const factor=scaled(line.unit_factor,3),converted=divRound(balance*1000n,factor);
 const price=await pricePreview(store,{product_id,party_id,currency:"TRY",qty,unit_id:unit_id??""},date);
 return {base_balance:fmt(balance,3),base_unit:line.base_unit,unit_balance:fmt(converted,3),unit:line.unit,rounded:balance*1000n%factor!==0n,price:price?{id:price.id,name:price.name,unit_price:price.unit_price,discount_rate:price.discount_rate}:null};
}
export async function verifyDraftPrice(store,row,party_id,date,pricePreview){
 if(!row.price_rule_id)return {};
 const price=await pricePreview(store,{product_id:row.product_id,party_id,currency:"TRY",qty:row.qty,unit_id:row.unit_id??""},date);
 if(!price||price.id!==row.price_rule_id||price.unit_price!==row.unit_price||price.discount_rate!==(row.discount_rate??0))throw Error("Fiyat kuralı değişti. Liste fiyatını yeniden seçin veya manuel fiyat girin.");
 return {price_rule_id:price.id,price_snapshot:{rule_id:price.id,name:price.name,pricing_date:date,party_id,currency:"TRY",qty:row.qty,unit_id:row.unit_id??"",unit_price:price.unit_price,discount_rate:price.discount_rate}};
}
