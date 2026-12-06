import {assertSqlManufacturer} from "./deposit-draft-manufacturer.js";
import {isDepositProduct} from "./product-types.js";

// A dedicated guide for the future independent deposit-return document.
export function depositProductPage(db,user,{search="",mode="search",offset=0,manufacturer_id=""}={}){
 if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");
 if(!["search","code","barcode"].includes(mode)||typeof search!=="string"||search.length>150||!Number.isSafeInteger(offset)||offset<0)throw Error("Rehber sorgusu geçersiz.");
 const term=search.trim();
 const code="json_extract(p.data,'$.code')",name="json_extract(p.data,'$.name')";
 const scope=["p.company_id=?","p.entity='Product'","json_extract(p.data,'$.product_type')='Depozito'","json_extract(p.data,'$.is_active')=1"];
 const params=[user.company_id];
 assertSqlManufacturer(db,user.company_id,manufacturer_id);
 if(manufacturer_id){scope.push("json_extract(p.data,'$.manufacturer_id')=?");params.push(manufacturer_id);}
 if(mode==="code"||mode==="barcode"){
  if(!term)return {rows:[],total:0,start:0,size:50};
  if(mode==="code"){scope.push(code+"=?");params.push(term);}
  else{scope.push(`(json_extract(p.data,'$.barcode')=? OR EXISTS(SELECT 1 FROM records b WHERE b.company_id=p.company_id AND b.entity='ProductBarcode' AND json_extract(b.data,'$.product_id')=p.id AND json_extract(b.data,'$.is_active')=1 AND json_extract(b.data,'$.barcode')=?))`);params.push(term,term);}
 }else if(term){
  const fold=x=>String(x??"").normalize("NFC").toLocaleLowerCase("tr-TR");
  db.function("efe_deposit_fold",{deterministic:true},fold);
  scope.push(`(instr(efe_deposit_fold(${code}),?)>0 OR instr(efe_deposit_fold(${name}),?)>0)`);params.push(fold(term),fold(term));
 }
 const where=scope.join(" AND "),size=50;
 const total=db.prepare(`SELECT count(*) n FROM records p WHERE ${where}`).get(...params).n;
 const start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
 const rows=db.prepare(`SELECT p.id,${code} code,${name} name,json_extract(p.data,'$.unit') unit,json_extract(p.data,'$.product_type') product_type,json_extract(p.data,'$.serial_required') serial_required,json_extract(p.data,'$.is_active') is_active FROM records p WHERE ${where} ORDER BY ${code},p.id LIMIT ? OFFSET ?`).all(...params,size,start).map(r=>({...r,is_active:r.is_active===1,serial_required:r.serial_required===1}));
 return {rows:rows.filter(isDepositProduct),total,start,size};
}
