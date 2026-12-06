const entities={address:"PartyAddress",contact:"PartyContact"};
const fields={address:["address_type","label","address","country","city","district","neighborhood","postal_code","is_default","is_active"],contact:["full_name","title","phone","email","is_primary","is_active"]};
export const addressTypes=["delivery","billing","other"];
const deliveryAddress=row=>(row.address_type??"delivery")==="delivery";
function configuration(kind){
  if(!Object.hasOwn(entities,kind))throw new Error("Kayıt türü geçersiz.");
  return {entity:entities[kind],primary:kind==="address"?"is_default":"is_primary",keys:fields[kind]};
}
export async function customerDirectory(store,partyId,kind){
  const {entity}=configuration(kind);
  await store.entities.Party.get(partyId);
  return store.entities[entity].filter({party_id:partyId},{sort:"-created_date"});
}
export async function saveCustomerDirectory(store,{party_id,kind,id,data}){
  const {entity,primary,keys}=configuration(kind);
  await store.entities.Party.get(party_id);
  const collection=store.entities[entity];
  const old=id?await collection.get(id):null;
  if(old&&old.party_id!==party_id)throw new Error("Kayıt bulunamadı.");
  const value=Object.fromEntries(keys.filter(k=>Object.hasOwn(data,k)).map(k=>[k,data[k]]));
  const merged={...old,...value};
  if(kind==="address"&&(!merged.label?.trim()||!merged.address?.trim()))throw new Error("Adres adı ve açık adres zorunludur.");
  if(kind==="contact"&&!merged.full_name?.trim())throw new Error("Ad soyad zorunludur.");
  if(kind==="address"){
    const type=merged.address_type??"delivery";
    if(!addressTypes.includes(type))throw Error("Geçersiz adres türü.");
    value.address_type=type;
    if(type!=="delivery")value[primary]=false;
  }
  if(merged.is_active===false)value[primary]=false;
  if(merged.is_active!==false&&value[primary]===true){
    for(const row of await collection.filter({party_id,[primary]:true})){
      if(row.id!==id)await collection.update(row.id,{[primary]:false});
    }
  }
  return old?collection.update(id,value):collection.create({...value,party_id});
}
export async function deliveryOptions(store,partyId){
  const party=await store.entities.Party.get(partyId);
  if(!party.is_active||party.party_type==="supplier")throw new Error("Etkin müşteri seçilmelidir.");
  return (await store.entities.PartyAddress.filter({party_id:partyId,is_active:true},{sort:"label"})).filter(deliveryAddress).map(snapshotAddress);
}
function snapshotAddress(row){
  return {id:row.id,label:row.label,address:row.address,country:row.country??"",city:row.city??"",district:row.district??"",neighborhood:row.neighborhood??"",postal_code:row.postal_code??"",is_default:Boolean(row.is_default)};
}
export async function resolveDeliveryAddress(store,party,id){
  if(id){
    const row=await store.entities.PartyAddress.get(id);
    if(row.party_id!==party.id||row.is_active!==true||!deliveryAddress(row))throw new Error("Teslimat adresi bulunamadı veya etkin değil.");
    return snapshotAddress(row);
  }
  const rows=(await store.entities.PartyAddress.filter({party_id:party.id,is_active:true,is_default:true})).filter(deliveryAddress);
  if(rows.length)return snapshotAddress(rows[0]);
  return party.billing_address?.trim()?{id:null,label:"Fatura adresi",address:party.billing_address,country:"",city:"",district:"",postal_code:"",is_default:false}:null;
}
