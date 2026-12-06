import {orgKinds,orgParents,orgCommon,orgDistributor} from "./organization-model.js";
const fold=v=>String(v??"").normalize("NFC").trim().toLocaleLowerCase("tr-TR");
function admin(user){if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");}
export async function saveOrganization(store,user,input){
 admin(user);
 if(!Object.hasOwn(orgKinds,input.kind)||typeof input.is_active!=="boolean")throw Error("Organizasyon türü geçersiz.");
 const c=store.entities.OrganizationUnit,old=input.id?await c.get(input.id):null;
 if(old&&(old.kind!==input.kind||old.revision!==input.revision))throw Error("Kayıt türü veya sürümü değişmiş; yeniden açın.");
 if(!old&&!input.is_active)throw Error("Yeni kart etkin olmalı.");
 const reason=String(input.reason??"").trim();
 if(reason.length<5||reason.length>240)throw Error("Değişiklik gerekçesi gerekli.");
 const code=String(input.code??"").trim(),name=String(input.name??"").trim();
 if(!code||code.length>40||name.length<2||name.length>200)throw Error("Kod veya ad geçersiz.");
 let parent=null,bank=null;
 if(input.parent_id){
  parent=await c.get(input.parent_id);
  if(!orgParents[input.kind].includes(parent.kind)||parent.id===input.id||(input.is_active&&!parent.is_active))throw Error("Geçerli üst organizasyon gerekli.");
 }
 if(input.kind==="bank_branch"){
  if(!input.bank_id)throw Error("Banka zorunlu.");
  bank=await store.entities.CatalogDefinition.get(input.bank_id);
  if(bank.kind!=="bank_definition"||(input.is_active&&!bank.is_active))throw Error("Geçerli banka gerekli.");
 }else if(input.bank_id)throw Error("Banka yalnız banka şubesine atanabilir.");
 if(old?.kind==="distributor"&&old.is_active&&!input.is_active&&(await store.entities.Product.filter({distributor_id:old.id})).some(r=>r.is_active!==false))throw Error("Etkin ürünler bağlı.");
 if(old?.is_active&&!input.is_active&&(await c.filter({parent_id:old.id,is_active:true})).length)throw Error("Etkin alt organizasyonlar var.");
 if(old?.kind==="bank_branch"&&old.bank_id!==input.bank_id)throw Error("Banka şubesinin bankası değiştirilemez; yeni kart açın.");
 if((await c.filter({kind:input.kind})).some(r=>r.id!==input.id&&fold(r.code)===fold(code)&&(input.kind!=="bank_branch"||r.bank_id===bank.id)))throw Error("Bu kod zaten tanımlı.");
 const rows=old?[]:await c.filter();
 const tracking_no=old?.tracking_no??(rows.reduce((n,r)=>Math.max(n,Number(r.tracking_no)||0),0)+1);
 if(!Number.isSafeInteger(tracking_no)||tracking_no<1)throw Error("Takip numarası geçersiz.");
 const data={kind:input.kind,tracking_no,code,name,is_active:input.is_active,parent_id:parent?.id??"",parent_name:parent?.name??"",bank_id:bank?.id??"",bank_name:bank?.name??"",revision:(old?.revision??0)+1,reason};
 for(const field of [...orgCommon.filter(k=>k!=="code"&&k!=="name"),...(input.kind==="distributor"?orgDistributor:[])]){
  const value=input[field]??"";
  if(typeof value!=="string"||value.length>300)throw Error("Alan geçersiz: "+field);
  data[field]=value.trim();
 }
 if(data.task_mail_result&&!["success","failure","all"].includes(data.task_mail_result))throw Error("Görev sonucu tercihi geçersiz.");
 const result=old?await c.update(old.id,data):await c.create(data);
 if(old&&old.name!==name){for(const child of await c.filter({parent_id:old.id}))await c.update(child.id,{parent_name:name,revision:child.revision+1,reason:"Üst organizasyon adı güncellendi."});}
 return result;
}
export function organizationTree(db,user,{kind="",parent_id="",offset=0}={}){
 admin(user);
 if(kind&&!Object.hasOwn(orgKinds,kind))throw Error("Organizasyon türü geçersiz.");
 if(!Number.isSafeInteger(offset)||offset<0)throw Error("Sayfa geçersiz.");
 const where=["company_id=?","entity='OrganizationUnit'","coalesce(json_extract(data,'$.parent_id'),'')=?","json_extract(data,'$.kind')!='bank_branch'"],params=[user.company_id,parent_id];
 if(kind){where.push("json_extract(data,'$.kind')=?");params.push(kind);}
 if(parent_id&&!db.prepare("SELECT 1 FROM records WHERE company_id=? AND entity='OrganizationUnit' AND id=? AND json_extract(data,'$.kind')!='bank_branch'").get(user.company_id,parent_id))throw Error("Kayıt bulunamadı.");
 const scope=where.join(" AND "),total=db.prepare("SELECT count(*) n FROM records WHERE "+scope).get(...params).n,start=Math.min(offset,Math.max(0,Math.ceil(total/50)-1)*50);
 const rows=db.prepare("SELECT id,data FROM records WHERE "+scope+" ORDER BY json_extract(data,'$.code'),id LIMIT 50 OFFSET ?").all(...params,start).map(({id,data})=>{const r=JSON.parse(data);return {id,code:r.code,name:r.name,kind:r.kind,is_active:r.is_active,parent_id:r.parent_id};});
 return {rows,total,offset:start};
}
