import {verifyCustomerDbs} from "./customer-bank.js";
import {bankSnapshot} from "./bank-master.js";
import {shippingDate,matchesManufacturer,manufacturerSnapshot} from "./deposit-draft-manufacturer.js";
import {movementSnapshot,accountSnapshot} from "./deposit-draft-finance.js";
import {deliverySnapshot} from "./deposit-draft-header.js";
import {verifyDraftPrice} from "./deposit-draft-trade.js";
import {draftLineAmounts,draftTotals} from "./deposit-draft-amounts.js";
import {isDepositProduct} from "./product-types.js";

import {draftDueDate} from "./deposit-draft-dates.js";
export {draftDueDate} from "./deposit-draft-dates.js";

const text=(value,max,required=false)=>{
 if(typeof value!=="string"||value.trim().length>max||(required&&!value.trim()))throw Error("Belge alanı geçersiz.");
 return value.trim();
};
function authorize(user){if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");}
export async function saveDepositReturnDraft(store,user,input,{preview=false,pricePreview}={}){
 authorize(user);
 const c=store.entities.DepositReturnDraft;
 const old=input.id?await c.get(input.id):null;
 if(old&&(old.status!=="draft"||old.revision!==input.revision))throw Error("Taslak değişmiş veya iptal edilmiş; yeniden açın.");
 const [party,warehouse,rep]=await Promise.all([store.entities.Party.get(input.party_id),store.entities.Warehouse.get(input.warehouse_id),store.entities.CatalogDefinition.get(input.representative_id)]);
 if(party.is_active!==true||!['customer','both'].includes(party.party_type))throw Error("Etkin müşteri gerekli.");
 if(warehouse.is_active===false||rep.kind!=="representative"||rep.is_active!==true)throw Error("Etkin depo ve temsilci gerekli.");
 const manufacturer=await manufacturerSnapshot(store,input.manufacturer_id);
 const shipment_date=shippingDate(input.shipment_date);
 const due_date=draftDueDate(input.return_date,input.payment_term_days);
 const movement=await movementSnapshot(store,input,old),description=text(input.description??"",500),special_code=text(input.special_code??"",80),matbu_no=text(input.matbu_no??"",80);
 if(!["open_account","cheque","credit_card","dbs","transfer"].includes(input.payment_type))throw Error("Ödeme tipi geçersiz.");
 if(!Array.isArray(input.lines)||!input.lines.length||input.lines.length>200)throw Error("1–200 ürün satırı gerekli.");
 const lines=[];
 for(const row of input.lines){
  const p=await store.entities.Product.get(row.product_id);
  if(!isDepositProduct(p))throw Error("Yalnız etkin depozito ürünü seçilebilir.");
  if(!matchesManufacturer(p,manufacturer.manufacturer_id))throw Error("Ürün seçilen üreticiye ait değil.");
  if(typeof row.qty!=="number"||!Number.isFinite(row.qty)||row.qty<=0||row.qty>1000000||!Number.isSafeInteger(Math.round(row.qty*1000))||Math.round(row.qty*1000)/1000!==row.qty)throw Error("Miktar en fazla üç ondalık basamaklı olmalı.");
  const unit=row.unit_id?await store.entities.ProductUnit.get(row.unit_id):null;
  const amounts=draftLineAmounts(row,p,unit);
  const priceMeta=row.price_rule_id?await verifyDraftPrice(store,row,party.id,input.return_date,pricePreview??(await import("./product-trade.server.js")).salesPricePreview):{};
  if(!["DI","DS",""] .includes(row.record_type))throw Error("Kayıt tipi geçersiz.");
  lines.push({product_id:p.id,product_code:p.code,product_name:p.name,...amounts,...priceMeta,record_type:row.record_type,description:text(row.description??"",240),special_code:text(row.special_code??"",80),serial_required:!!p.serial_required});
 }
 const address=await deliverySnapshot(store,party,input.delivery_address_id);
 const account=await accountSnapshot(store,input);
 const bank=await bankSnapshot(store,input);
 await verifyCustomerDbs(store,input);
 const data={...address,...movement,...account,...bank,...manufacturer,shipment_date,party_id:party.id,party_name:party.legal_name,warehouse_id:warehouse.id,warehouse_name:warehouse.name,representative_id:rep.id,representative_name:rep.name,return_date:input.return_date,payment_term_days:input.payment_term_days,due_date,payment_type:input.payment_type,matbu_no,special_code,description,lines,totals:draftTotals(lines),status:"draft",revision:(old?.revision??0)+1};
 if(preview)return data;
 if(old)return c.update(old.id,data);
 const seq=(await c.filter()).reduce((max,r)=>Math.max(max,r.draft_sequence??0),0)+1;
 if(!Number.isSafeInteger(seq))throw Error("Taslak numarası sınırı aşıldı.");
 return c.create({...data,draft_sequence:seq,doc_no:"DIT-"+String(seq).padStart(7,"0"),created_by_user_id:user.id});
}
export async function cancelDepositReturnDraft(store,user,{id,revision,reason}){
 authorize(user);const c=store.entities.DepositReturnDraft,old=await c.get(id);
 if(old.status!=="draft"||old.revision!==revision)throw Error("Taslak değişmiş veya iptal edilmiş; yeniden açın.");
 reason=text(reason,240,true);if(reason.length<5)throw Error("İptal gerekçesi gerekli.");
 return c.update(id,{status:"cancelled",revision:revision+1,cancel_reason:reason,cancelled_by_user_id:user.id});
}
export async function listDepositReturnDrafts(store,user,{search="",offset=0}={}){
 authorize(user);if(typeof search!=="string"||search.length>150||!Number.isSafeInteger(offset)||offset<0)throw Error("Liste sorgusu geçersiz.");
 const term=search.trim().toLocaleLowerCase("tr"),all=(await store.entities.DepositReturnDraft.filter()).filter(r=>[r.doc_no,r.party_name,r.warehouse_name,r.representative_name].some(x=>String(x??"").toLocaleLowerCase("tr").includes(term)));
 const size=50,start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(all.length/size)-1)*size);
 return {rows:all.slice(start,start+size),total:all.length,start,size};
}
