import {fmt,scaled,lineAmounts} from "./money.server.js";

export function convertSalesUnit(line,product,unit,currency){
  if(!line.unit_id)return line;
  if(currency&&currency!=="TRY")throw new Error("Alternatif birimli satış şimdilik yalnız TL destekler.");
  if(!unit||unit.id!==line.unit_id||unit.product_id!==product.id||unit.is_active!==true)throw new Error("Etkin ve ürüne ait satış birimi gerekli.");
  if(line.unit_factor!==unit.factor)throw new Error("Birim katsayısı değişti veya eksik. Birimi yeniden seçin.");
  const qty=scaled(line.qty,3),factor=scaled(unit.factor,3),price=scaled(line.unit_price,2);
  if(qty<=0n||factor<=0n||price<0n||fmt(qty,3)!==line.qty||fmt(factor,3)!==unit.factor||fmt(price,2)!==line.unit_price)throw new Error("Birim, miktar veya fiyat hassasiyeti geçersiz.");
  if(qty*factor%1000n!==0n||price*1000n%factor!==0n)throw new Error("Temel birime kayıpsız dönüşüm yapılamıyor.");
  const baseQty=qty*factor/1000n,basePrice=price*1000n/factor;
  if(baseQty<=0n||baseQty>10000000000n||basePrice>100000000000n)throw new Error("Temel miktar veya fiyat sınırı aşıldı.");
  if(product.serial_required&&baseQty%1000n!==0n)throw new Error("Seri numaralı ürünün temel miktarı tam sayı olmalı.");
  const canonical={...line,qty:fmt(baseQty,3),unit_price:fmt(basePrice,2)};
  const original=lineAmounts({...line,vat_rate:product.vat_rate}),converted=lineAmounts({...canonical,vat_rate:product.vat_rate});
  if(original.net!==converted.net||original.vat!==converted.vat)throw new Error("Birim dönüşümü tutarı değiştiremez.");
  return {...canonical,sales_unit_snapshot:{unit_id:unit.id,unit:unit.unit,base_unit:product.unit??"adet",factor:unit.factor,order_qty:line.qty,order_unit_price:line.unit_price}};
}
export async function normalizeSalesUnit(store,line,product,currency){
  if(!line.unit_id)return line;
  return convertSalesUnit(line,product,await store.entities.ProductUnit.get(line.unit_id),currency);
}
export async function salesUnitOptions(store,productId){
  const product=await store.entities.Product.get(productId);
  if(!product.is_active)throw new Error("Etkin ürün gerekli.");
  const rows=await store.entities.ProductUnit.filter({product_id:productId,is_active:true});
  return {base_unit:product.unit??"adet",units:rows.map(({id,unit,factor})=>({id,unit,factor}))};
}
