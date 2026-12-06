import {scaled,fmt,lineAmounts} from "./money.server.js";

function exact(n,precision,min,max,label){
 if(typeof n!=="number"||!Number.isFinite(n)||n<min||n>max||fmt(scaled(n,precision),precision)!==n)throw Error(label+" geçersiz.");
 return scaled(n,precision);
}
export function draftLineAmounts(row,product,unit){
 const quantity=exact(row.qty,3,0.001,1000000,"Miktar");
 let factor=1000n;
 if(row.unit_id){
  if(!unit||unit.id!==row.unit_id||unit.product_id!==product.id||unit.is_active!==true||unit.factor!==row.unit_factor)throw Error("Etkin birimi yeniden seçin; katsayı veya ürün değişmiş.");
  factor=exact(unit.factor,3,0.001,1000000,"Birim katsayısı");
 }
 if(quantity*factor%1000n!==0n)throw Error("Temel miktar kayıpsız hesaplanamıyor.");
 const base=quantity*factor/1000n;
 if(base>10000000000n||(product.serial_required&&base%1000n!==0n))throw Error("Temel miktar veya seri takip kuralı geçersiz.");
 const result={unit_id:row.unit_id||"",unit_factor:fmt(factor,3),unit:row.unit_id?unit.unit:product.unit,base_unit:product.unit,base_qty:fmt(base,3),qty:row.qty,unit_price:row.unit_price??null,discount_rate:row.discount_rate??0,currency:"TRY"};
 exact(result.discount_rate,4,0,100,"İskonto oranı");
 if(result.unit_price===null)return {...result,vat_rate:null,line_before_discount:null,line_discount:null,line_net:null,line_vat:null,line_total:null};
 exact(result.unit_price,2,0,1000000000,"Birim fiyat");
 exact(product.vat_rate,4,0,100,"Ürün kartı KDV oranı");
 const a=lineAmounts({...result,vat_rate:product.vat_rate});
 const undiscounted=lineAmounts({...result,discount_rate:0,vat_rate:0}).net;
 return {...result,vat_rate:product.vat_rate,line_before_discount:fmt(undiscounted),line_discount:fmt(undiscounted-a.net),line_net:fmt(a.net),line_vat:fmt(a.vat),line_total:fmt(a.gross)};
}
export function draftTotals(lines){
 const keys=["line_before_discount","line_discount","line_net","line_vat","line_total"];
 const complete=lines.length>0&&lines.every(r=>keys.every(k=>typeof r[k]==="number"));
 return {currency:"TRY",complete,unpriced_count:lines.filter(r=>r.line_total==null).length,...Object.fromEntries(keys.map(k=>[k,complete?fmt(lines.reduce((sum,r)=>sum+scaled(r[k],2),0n)):null]))};
}
