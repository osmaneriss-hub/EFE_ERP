import { createHash } from "node:crypto";
import { createOrderImpl } from "./sales.server.js";
import { scaled,fmt } from "./money.server.js";

export async function importMarketplaceOrder(sr,user,data) {
  const normalized=data.lines.map(l=>({product_code:l.product_code,qty:fmt(scaled(l.qty,3),3),unit_price:fmt(scaled(l.unit_price,2))}))
    .sort((a,b)=>a.product_code.localeCompare(b.product_code,"en"));
  if(new Set(normalized.map(l=>l.product_code)).size!==normalized.length) throw new Error("Ürün kodları tekil olmalıdır.");
  const fingerprint=createHash("sha256").update(JSON.stringify([data.party_id,normalized])).digest("hex");
  const [prior]=await sr.entities.MarketplaceOrder.filter({channel:data.channel,external_ref:data.external_ref},{limit:1});
  if(prior) {
    if(prior.fingerprint!==fingerprint) throw new Error("Kanal referansı farklı içerikle kullanılmış.");
    return {doc_no:prior.order_no,replay:true};
  }
  const products=await sr.entities.Product.filter({code:{$in:normalized.map(l=>l.product_code)},is_active:true});
  const ids=new Map(products.map(p=>[p.code,p.id]));
  const lines=normalized.map(l=>{
    const product_id=ids.get(l.product_code);
    if(!product_id) throw new Error("Etkin ürün kodu bulunamadı: "+l.product_code);
    return {product_id,qty:l.qty,unit_price:l.unit_price,discount_rate:0};
  });
  const order=await createOrderImpl(sr,user,{party_id:data.party_id,lines});
  await sr.entities.MarketplaceOrder.create({channel:data.channel,external_ref:data.external_ref,
    fingerprint,order_id:order.id,order_no:order.doc_no,status:order.status});
  return {doc_no:order.doc_no,replay:false};
}
