import {readMasterGrid} from "./master-grid.server.js";
import {permits} from "./permissions.js";

export const attributeTypes=Object.freeze(["text","number","date","boolean","choice","reference"]);
const fold=s=>s.trim().normalize("NFC").toLocaleLowerCase("tr-TR");
const requireAdmin=user=>{if(!permits(user,"system:admin"))throw Error("Özellik yönetim yetkisi gerekli.");};
const reasonOf=s=>{if(typeof s!=="string"||s.trim().length<5||s.trim().length>240)throw Error("İşlem gerekçesi 5–240 karakter olmalı.");return s.trim();};
export function attributeOptions(text){
 if(typeof text!=="string"||text.length>3000)throw Error("Seçenekler geçersiz.");
 const rows=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 if(rows.length>50||rows.some(s=>s.length>100)||new Set(rows.map(fold)).size!==rows.length)throw Error("En çok 50 benzersiz seçenek (100 karakter) girilebilir.");
 return rows;
}
export async function saveAttributeDefinition(store,user,data){
 requireAdmin(user);
 const {id,code,name,value_type,is_active}=data,reason=reasonOf(data.reason);
 if(typeof code!=="string"||!code.trim()||code.trim().length>40||typeof name!=="string"||!name.trim()||name.trim().length>100||!attributeTypes.includes(value_type)||typeof is_active!=="boolean")throw Error("Özellik tanımı geçersiz.");
 const options=attributeOptions(data.options_text??"");
 if(value_type==="choice"?options.length===0:options.length!==0)throw Error("Seçenekler yalnız seçim tipinde zorunludur.");
 const defs=store.entities.ProductAttributeDefinition,old=id?await defs.get(id):null;
 if(old&&(old.value_type!==value_type||old.code!==code.trim()))throw Error("Tanım kodu ve veri tipi değiştirilemez.");
 if((await defs.filter()).some(r=>r.id!==id&&fold(r.code)===fold(code)))throw Error("Özellik kodu zaten kayıtlı.");
 const options_text=options.join("\n");
 if(old&&old.options_text!==options_text&&(await store.entities.ProductAttributeValue.filter({definition_id:id})).length)throw Error("Değeri bulunan tanımın seçenekleri değiştirilemez.");
 const row={code:code.trim(),name:name.trim(),value_type,is_active,options_text,reason};
 return id?defs.update(id,row):defs.create(row);
}
export async function saveAttributeValue(store,user,data){
 requireAdmin(user);
 const {product_id,definition_id,is_active}=data,reason=reasonOf(data.reason);
 if(typeof is_active!=="boolean")throw Error("Durum geçersiz.");
 const [product,def]=await Promise.all([store.entities.Product.get(product_id),store.entities.ProductAttributeDefinition.get(definition_id)]);
 const values=store.entities.ProductAttributeValue,old=(await values.filter({product_id,definition_id}))[0];
 if(!is_active){if(!old)throw Error("Pasifleştirilecek değer yok.");return values.update(old.id,{is_active:false,reason});}
 if(!def.is_active||product.is_active===false)throw Error("Etkin ürün ve tanım gerekli.");
 const v=data.value,row={product_id,definition_id,value_type:def.value_type,is_active:true,reason,value_text:null,value_number:null,value_boolean:null,value_reference_id:""};
 switch(def.value_type){
  case "text":if(typeof v!=="string"||!v.trim()||v.trim().length>500)throw Error("Metin değeri geçersiz.");row.value_text=v.trim();break;
  case "number":if(typeof v!=="number"||!Number.isFinite(v)||Math.abs(v)>1e9)throw Error("Sayısal değer geçersiz.");row.value_number=v;row.value_text=String(v);break;
  case "date":if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw Error("Tarih geçersiz.");row.value_text=v;break;
  case "boolean":if(typeof v!=="boolean")throw Error("Evet/hayır değeri gerekli.");row.value_boolean=v;row.value_text=v?"Evet":"Hayır";break;
  case "choice":if(typeof v!=="string"||!attributeOptions(def.options_text).includes(v))throw Error("Tanımlı seçenek gerekli.");row.value_text=v;break;
  case "reference":if(typeof v!=="string"||v===product_id)throw Error("Farklı bir ürün referansı gerekli.");{const target=await store.entities.Product.get(v);if(target.is_active===false)throw Error("Etkin referans ürün gerekli.");row.value_reference_id=v;row.value_text=target.code;}break;
  default:throw Error("Özellik veri tipi geçersiz.");
 }
 return old?values.update(old.id,row):values.create(row);
}
export async function productAttributePage(db,store,user,{product_id,search="",offset=0}){
 requireAdmin(user);await store.entities.Product.get(product_id);
 const page=readMasterGrid(db,user,{entity:"ProductAttributeDefinition",search,sortKey:"code",offset,limit:50});
 const ids=page.rows.map(r=>r.id);
 const values=ids.length?db.prepare("SELECT id,data FROM records WHERE company_id=? AND entity='ProductAttributeValue' AND json_extract(data,'$.product_id')=? AND json_extract(data,'$.definition_id') IN ("+ids.map(()=>"?").join(",")+")").all(user.company_id,product_id,...ids):[];
 const map=new Map(values.map(r=>{const v={...JSON.parse(r.data),id:r.id};return [v.definition_id,v];}));
 return {...page,rows:page.rows.map(r=>({...r,current:map.get(r.id)??null}))};
}
