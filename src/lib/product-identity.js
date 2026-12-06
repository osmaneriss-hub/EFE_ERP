export const applicationAreas={panorama:"Panorama",quest:"Quest",both:"Panorama ve Quest",individual:"Münferit",all:"Hepsi",stockbar:"Stokbar"};
export const productIdentityFields=["oem_code","external_code","center_code","special_code","application_area","gtip","distributor_id"];
export async function productIdentityPatch(store,data,old={}){
 const patch={};
 if(!productIdentityFields.some(k=>Object.hasOwn(data,k)))return patch;
 for(const k of ["oem_code","external_code","center_code","special_code"]){
  if(!Object.hasOwn(data,k))continue;
  if(typeof data[k]!=="string"||data[k].trim().length>80)throw Error("Ürün kod alanı geçersiz: "+k);
  patch[k]=data[k].trim();
 }
 if(Object.hasOwn(data,"application_area")){
  if(data.application_area!==""&&!Object.hasOwn(applicationAreas,data.application_area))throw Error("Uygulama yeri geçersiz.");
  patch.application_area=data.application_area;
 }
 if(Object.hasOwn(data,"gtip")){
  if(typeof data.gtip!=="string"||(data.gtip!==""&&!/^\d{12}$/.test(data.gtip)))throw Error("GTİP 12 rakam olmalı.");
  patch.gtip=data.gtip;
 }
 const distributor_id=Object.hasOwn(data,"distributor_id")?data.distributor_id:old.distributor_id;
 if(distributor_id){
  const d=await store.entities.OrganizationUnit.get(distributor_id);
  if(d.kind!=="distributor"||((data.is_active??old.is_active)!==false&&!d.is_active))throw Error("Etkin distribütör gerekli.");
 }
 if(Object.hasOwn(data,"distributor_id"))patch.distributor_id=distributor_id||"";
 if(old.tracking_no==null){
  const rows=await store.entities.Product.filter();
  const n=rows.reduce((max,r)=>Number.isSafeInteger(r.tracking_no)?Math.max(max,r.tracking_no):max,0)+1;
  if(!Number.isSafeInteger(n))throw Error("Takip kodu sınırı aşıldı.");
  patch.tracking_no=n;
 }
 return patch;
}
