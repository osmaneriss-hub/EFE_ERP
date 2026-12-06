import {assertSqlManufacturer,matchesManufacturer} from "./deposit-draft-manufacturer.js";
import {isDepositProduct} from "./product-types.js";
import {draftLineAmounts} from "./deposit-draft-amounts.js";

// Exact text identifiers: preserve leading zeros; never interpret weighted barcode formats.
export function resolveDepositEntries(db,user,{mode,text,line_count=0,manufacturer_id=""}){
 if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");
 if(!["code","barcode"].includes(mode)||typeof text!=="string"||text.length>32000||!Number.isSafeInteger(line_count)||line_count<0||line_count>200)throw Error("Giriş bilgisi geçersiz.");
 assertSqlManufacturer(db,user.company_id,manufacturer_id);
 const input=text.split(/\r?\n/).map((value,index)=>({value,index:index+1})).filter(r=>r.value.trim());
 if(!input.length||input.length+line_count>200)throw Error("Belge için 1–200 satır sınırı geçerli.");
 const findCode=db.prepare("SELECT id,data FROM records WHERE company_id=? AND entity='Product' AND json_extract(data,'$.code')=?");
 const findBarcode=db.prepare("SELECT id,data FROM records WHERE company_id=? AND entity='Product' AND json_extract(data,'$.barcode')=?");
 const findAlternate=db.prepare("SELECT id,data FROM records WHERE company_id=? AND entity='ProductBarcode' AND json_extract(data,'$.barcode')=? AND json_extract(data,'$.is_active')=1");
 const get=db.prepare("SELECT id,data FROM records WHERE company_id=? AND entity=? AND id=?");
 const unpack=r=>r?{...JSON.parse(r.data),id:r.id}:null;
 const rows=[],errors=[];
 for(const {value,index} of input){
  try{
   const fields=value.split("\t"),token=fields[0].trim(),quantity=fields.length===1?"1":fields[1].trim();
   if(fields.length>2||!token||token.length>150||!/^\d+(?:[.,]\d{1,3})?$/.test(quantity))throw Error("Kod ve isteğe bağlı TAB ile miktar girin.");
   const qty=Number(quantity.replace(",","."));
   const candidates=new Map();
   const add=(p,unitId)=>{if(!p)throw Error("Barkodun ürün bağlantısı bulunamadı.");candidates.set(JSON.stringify([p.id,unitId]),{p,unitId});};
   for(const r of (mode==="code"?findCode:findBarcode).all(user.company_id,token))add(unpack(r),"");
   if(mode==="barcode")for(const r of findAlternate.all(user.company_id,token)){
    const b=unpack(r);add(unpack(get.get(user.company_id,"Product",b.product_id)),b.unit_id??"");
   }
   if(candidates.size!==1)throw Error(candidates.size?"Kod birden fazla ürün/birime ait.":"Kod bulunamadı.");
   const {p,unitId}=[...candidates.values()][0];
   if(!isDepositProduct(p))throw Error("Etkin depozito ürünü gerekli.");
   if(!matchesManufacturer(p,manufacturer_id))throw Error("Ürün seçilen üreticiye ait değil.");
   const unit=unitId?unpack(get.get(user.company_id,"ProductUnit",unitId)):null;
   const amounts=draftLineAmounts({qty,unit_id:unitId,unit_factor:unit?.factor},p,unit);
   rows.push({product_id:p.id,product_code:p.code,product_name:p.name,qty:amounts.qty,unit:amounts.unit,unit_id:amounts.unit_id,unit_factor:amounts.unit_factor,base_unit:amounts.base_unit,base_qty:amounts.base_qty,unit_price:null,discount_rate:0,record_type:"",description:"",special_code:""});
  }catch(error){errors.push({line:index,reason:error.message});}
 }
 return {rows:errors.length?[]:rows,errors,count:input.length};
}
