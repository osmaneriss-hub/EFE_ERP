export const physicalFields=["width_mm","length_mm","height_mm","gross_weight_g","net_weight_g","content_ml"];
export function normalizePhysical(data,old={}){
  const patch={};
  for(const key of physicalFields){
    if(!Object.hasOwn(data,key))continue;
    const value=data[key];
    if(value===""||value===null){patch[key]=null;continue;}
    if(!Number.isSafeInteger(value)||value<0||value>1000000000)throw new Error("Fiziksel ölçüler 0–1000000000 arasında tam sayı olmalıdır.");
    patch[key]=value;
  }
  const merged={...old,...patch};
  if(merged.gross_weight_g!=null&&merged.net_weight_g!=null&&merged.net_weight_g>merged.gross_weight_g)throw new Error("Net ağırlık brüt ağırlıktan büyük olamaz.");
  if(Object.hasOwn(data,"packaging_type")){
    if(typeof data.packaging_type!=="string"||data.packaging_type.trim().length>80)throw new Error("Ambalaj tipi geçersiz.");
    patch.packaging_type=data.packaging_type.trim();
  }
  return patch;
}
export function packageVolumeLitres(product){
  const dims=[product.width_mm,product.length_mm,product.height_mm];
  if(dims.some(v=>!Number.isSafeInteger(v)||v<=0||v>1000000000))return null;
  return Number(dims.reduce((p,n)=>p*BigInt(n),1n))/1000000;
}
