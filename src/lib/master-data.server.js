import {productDefinitionFields,productDefinitionParents} from './product-definition-model.js';
import {productIdentityPatch} from "./product-identity.js";
import {validateProductType} from "./product-types.js";
import { fmt, scaled } from "./money.server.js";
import {validateCustomerPreferences,validateCollectionPolicy} from "./customer-preferences.js";
import {normalizePhysical} from "./product-physical.js";
import { stockLotsRaw } from "./stock.server.js";

export const masterLinks={Product:{category_id:'category',subcategory_id:'subcategory',product_group_id:'product_group',brand_id:'brand',manufacturer_id:'manufacturer',extra_product_group_id:'extra_product_group',product_level1_id:'product_level1',product_level2_id:'product_level2',responsible_id:'responsible',representative_id:'representative'},Party:{representative_id:'representative',region_id:'region',party_group_id:'party_group',segment_id:'segment',chain_id:'chain'}};
const categoryParents = productDefinitionParents;
export async function categoryDefinitions(store) {
  return store.entities.CatalogDefinition.filter({ kind: { $in: ["category", "subcategory", "product_group", "product_level1", "product_level2"] } }, { sort: "code" });
}

export async function saveDefinition(store,data,id){
  const c=store.entities.CatalogDefinition;
  const old=id?await c.get(id):null;
  if(old&&old.kind!==data.kind) throw new Error('Tanım türü değiştirilemez.');
  if(data.kind==="bank_definition"){
    const code=data.code.trim().toLocaleLowerCase("tr");
    if((await c.filter({kind:"bank_definition"})).some(r=>r.id!==id&&r.code.trim().toLocaleLowerCase("tr")===code))throw Error("Banka kodu zaten tanımlı.");
    if(old?.is_active&&!data.is_active&&(await store.entities.CashAccount.filter({bank_id:id,is_active:true})).length)throw Error("Etkin banka/POS hesapları bağlı; önce bağlantıları değiştirin.");
    if(old?.is_active&&!data.is_active&&(await store.entities.OrganizationUnit.filter({kind:"bank_branch",bank_id:id,is_active:true})).length)throw Error("Etkin banka şubeleri bağlı.");
  }
  if(["product_level1","product_level2"].includes(data.kind)){
    const key=data.code.trim().normalize("NFC").toLocaleLowerCase("tr-TR");
    if((await c.filter({kind:data.kind})).some(r=>r.id!==id&&r.code.trim().normalize("NFC").toLocaleLowerCase("tr-TR")===key))throw Error("Seviyeli grup kodu zaten tanımlı.");
  }
  const parentKind = Object.hasOwn(categoryParents, data.kind) ? categoryParents[data.kind] : null;
  if (parentKind) {
    if (!data.parent_id || data.parent_id === id) throw new Error("Geçerli üst kategori zorunludur.");
    const parent = await c.get(data.parent_id);
    if (parent.kind !== parentKind || (!parent.is_active && data.is_active)) throw new Error("Geçerli üst kategori gerekli.");
    if (old && old.parent_id !== data.parent_id) {
      const field = productDefinitionFields[data.kind];
      const [children, products] = await Promise.all([c.filter({ parent_id:id }),store.entities.Product.filter({ [field]:id })]);
      if (children.length || products.length) throw new Error("Kullanılan tanımın üst kategorisi değiştirilemez.");
    }
  } else if (data.parent_id) {
    throw new Error("Üst kategori yalnız alt kategoriye veya ürün grubuna atanabilir.");
  }
  if(old&&old.is_active&&!data.is_active){
    for(const [entity,links] of Object.entries(masterLinks)) for(const [field,kind] of Object.entries(links)) if(kind===old.kind&&(await store.entities[entity].filter({[field]:id})).some(r=>r.is_active!==false)) throw new Error('Etkin kartlarda kullanılan tanım pasifleştirilemez.');
    if((await c.filter({parent_id:id,is_active:true})).length) throw new Error('Etkin alt kategoriler bulunuyor.');
  }
  return id?c.update(id,data):c.create(data);
}
export function stockThresholds(product) {
  const amount = value => {
    if (value == null || value === "") return 0n;
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || fmt(scaled(value, 3), 3) !== value) {
      throw new Error("Stok eşikleri negatif olamaz ve en fazla üç ondalık basamak içerebilir.");
    }
    return scaled(value, 3);
  };
  const minimum = amount(product.min_stock);
  const safety = amount(product.safety_stock);
  const maximum = product.max_stock == null || product.max_stock === "" ? null : amount(product.max_stock);
  const floor = minimum > safety ? minimum : safety;
  if (maximum !== null && maximum < floor) throw new Error("Azami stok, asgari veya emniyet stoğundan düşük olamaz.");
  return { minimum, safety, maximum, floor };
}

export async function saveCatalogMaster(store,entity,data,id){
  const collection=store.entities[entity];
  const old=id?await collection.get(id):{};
  const merged={...old,...data};
  if (entity === "Product") {stockThresholds(merged);if(Object.hasOwn(data,"product_type"))validateProductType(data.product_type);}
  if(entity==="Party"){validateCustomerPreferences(data);validateCollectionPolicy(merged);}
  const normalizedCode=value=>String(value??"").trim().normalize("NFC").toLocaleLowerCase("tr-TR");
  if(["Vehicle","Driver","DistributionRoute"].includes(entity)){
    if((await collection.filter()).some(row=>row.id!==id&&normalizedCode(row.code)===normalizedCode(merged.code)))throw Error("Lojistik kart kodu zaten kullanılıyor.");
  }
  if(entity==="Vehicle"){
    merged.plate=String(merged.plate??"").trim().toLocaleUpperCase("tr-TR");
    const plateKey=value=>String(value??"").replace(/[\s-]/g,"").toLocaleUpperCase("tr-TR");
    if((await collection.filter()).some(row=>row.id!==id&&plateKey(row.plate)===plateKey(merged.plate)))throw Error("Araç plakası aynı şirkette zaten kayıtlı.");
    if(merged.distributor_id){const d=await store.entities.OrganizationUnit.get(merged.distributor_id);if(d.kind!=="distributor"||!d.is_active)throw Error("Etkin distribütör seçilmelidir.");}
    if(merged.default_driver_id){const d=await store.entities.Driver.get(merged.default_driver_id);if(!d.is_active)throw Error("Etkin sürücü seçilmelidir.");if(merged.distributor_id&&d.distributor_id&&d.distributor_id!==merged.distributor_id)throw Error("Araç ve şoför aynı distribütöre bağlı olmalıdır.");}
    if((old.warehouse_id??null)!==(merged.warehouse_id??null)){
      if(old.warehouse_id){
        const open=await store.entities.VehicleLoadManifest.filter({vehicle_id:id,status:{$in:["loaded","in_transit"]}});
        if(open.length||(await stockLotsRaw(store,{warehouse_id:old.warehouse_id})).length)throw Error("Araç deposunda stok veya açık yükleme varken depo bağlantısı değiştirilemez.");
      }
      if(merged.warehouse_id&&(await stockLotsRaw(store,{warehouse_id:merged.warehouse_id})).length)throw Error("Bakiyeli depo araç deposuna dönüştürülemez.");
    }
    if(merged.warehouse_id){
      const w=await store.entities.Warehouse.get(merged.warehouse_id);
      if(!w.is_active||w.kind!=="main")throw Error("Etkin ana araç deposu seçilmelidir.");
      if((await collection.filter({warehouse_id:merged.warehouse_id})).some(row=>row.id!==id))throw Error("Araç deposu başka araca bağlı.");
    }
  }
  if(entity==="Driver"){
    if(merged.distributor_id){const d=await store.entities.OrganizationUnit.get(merged.distributor_id);if(d.kind!=="distributor"||!d.is_active)throw Error("Etkin distribütör seçilmelidir.");}
    if(merged.personnel_id){const p=await store.entities.Personnel.get(merged.personnel_id);if(p.is_active===false)throw Error("Etkin personel kaydı seçilmelidir.");}
  }
  if(entity==="DistributionRoute"){
    if(merged.weekdays==null)merged.weekdays=[];
    if(typeof merged.weekdays==="string"){const raw=merged.weekdays.trim();merged.weekdays=raw?raw.split(/[,;\\s]+/).map(Number):[];}
    if(!Array.isArray(merged.weekdays)||merged.weekdays.some(day=>!Number.isInteger(day)||day<1||day>7)||new Set(merged.weekdays).size!==merged.weekdays.length)throw Error("Rota çalışma günleri 1–7 arasında, tekrar etmeyen günlerden oluşmalıdır.");
    merged.weekdays=[...merged.weekdays].sort((a,b)=>a-b);
    const validDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value+"T00:00:00.000Z").toISOString().slice(0,10)===value;
    if(merged.valid_from&&!validDate(merged.valid_from))throw Error("Rota başlangıç tarihi geçersiz.");
    if(merged.valid_to&&!validDate(merged.valid_to))throw Error("Rota bitiş tarihi geçersiz.");
    if(merged.valid_from&&merged.valid_to&&merged.valid_from>merged.valid_to)throw Error("Rota bitiş tarihi başlangıç tarihinden önce olamaz.");
    if(merged.distributor_id){const d=await store.entities.OrganizationUnit.get(merged.distributor_id);if(d.kind!=="distributor"||!d.is_active)throw Error("Etkin distribütör seçilmelidir.");}
    if(merged.region_id){const d=await store.entities.CatalogDefinition.get(merged.region_id);if(d.kind!=="region"||!d.is_active)throw Error("Etkin satış bölgesi seçilmelidir.");}
    if(merged.default_vehicle_id){const v=await store.entities.Vehicle.get(merged.default_vehicle_id);if(!v.is_active||v.status!=="active")throw Error("Etkin ve kullanıma uygun araç seçilmelidir.");if(merged.distributor_id&&v.distributor_id&&v.distributor_id!==merged.distributor_id)throw Error("Rut ve araç aynı distribütöre bağlı olmalıdır.");}
    if(merged.default_driver_id){const d=await store.entities.Driver.get(merged.default_driver_id);if(!d.is_active)throw Error("Etkin sürücü seçilmelidir.");if(merged.distributor_id&&d.distributor_id&&d.distributor_id!==merged.distributor_id)throw Error("Rut ve şoför aynı distribütöre bağlı olmalıdır.");}
    const sequences=(merged.stops??[]).map(stop=>stop.sequence);
    if(new Set(sequences).size!==sequences.length)throw Error("Rut durak sıra numaraları benzersiz olmalıdır.");
    for(const stop of merged.stops??[]){
      const party=await store.entities.Party.get(stop.party_id);
      if(!party.is_active||!["customer","both"].includes(party.party_type))throw Error("Rut durağı etkin müşteri olmalıdır.");
      if(stop.address_id){const address=await store.entities.PartyAddress.get(stop.address_id);if(address.party_id!==party.id)throw Error("Teslimat adresi seçilen müşteriye ait değildir.");}
    }
    merged.stops=[...(merged.stops??[])].sort((a,b)=>a.sequence-b.sequence);
  }
  if(entity==="DistributionRouteStop"){
    if(merged.visit_frequency_days!=null&&(!Number.isInteger(merged.visit_frequency_days)||merged.visit_frequency_days<1||merged.visit_frequency_days>365))throw Error("Müşteri ziyaret sıklığı 1–365 gün arasında tam sayı olmalıdır.");
    const validDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value+"T00:00:00.000Z").toISOString().slice(0,10)===value;
    if(merged.visit_frequency_days&&!validDate(merged.visit_anchor_date))throw Error("Ziyaret sıklığı tanımlandığında ilk ziyaret tarihi zorunludur.");
    if(merged.visit_anchor_date&&!validDate(merged.visit_anchor_date))throw Error("İlk ziyaret tarihi geçersiz.");
    if(merged.planned_arrival&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(merged.planned_arrival))throw new Error("Planlanan varış saati HH:MM formatında olmalıdır.");
    const route=await store.entities.DistributionRoute.get(merged.route_id);
    if(!route.is_active)throw new Error("Etkin dağıtım rotası seçilmelidir.");
    const party=await store.entities.Party.get(merged.party_id);
    if(!party.is_active||!["customer","both"].includes(party.party_type))throw new Error("Etkin müşteri durağı seçilmelidir.");
    if(route.distributor_id&&party.distributor_id&&route.distributor_id!==party.distributor_id)throw new Error("Rota ve müşteri durağı aynı distribütör kapsamında olmalıdır.");
    if(merged.address_id){
      const address=await store.entities.PartyAddress.get(merged.address_id);
      if(address.party_id!==party.id||address.is_active===false)throw new Error("Teslimat adresi seçilen etkin müşteriye ait değildir.");
      merged.address_snapshot={label:address.label,address:address.address,city:address.city,district:address.district,postal_code:address.postal_code};
    }else merged.address_snapshot=undefined;
    const sameRoute=await collection.filter({route_id:merged.route_id});
    if(sameRoute.some(row=>row.id!==id&&row.sequence===merged.sequence))throw new Error("Aynı rotada durak sırası benzersiz olmalıdır.");
  }
  for(const [field,kind] of Object.entries(masterLinks[entity]??{})){
    if(!merged[field]) continue;
    const def=await store.entities.CatalogDefinition.get(merged[field]);
    if(def.kind!==kind||(!def.is_active&&merged.is_active!==false)) throw new Error('Tanım türü veya etkinliği geçersiz: '+field);
    if(kind==='subcategory'&&def.parent_id!==merged.category_id) throw new Error('Alt kategori seçilen üst kategoriye ait değil.');
    if(kind==='product_group'&&def.parent_id!==merged.subcategory_id) throw new Error('Ürün grubu seçilen alt kategoriye ait değil.');
    if(kind==='product_level2'&&def.parent_id!==merged.product_level1_id)throw Error('Seviyeli grup 2 seçilen grup 1 ile uyuşmuyor.');
  }
  if (entity === "Product" && merged.serial_required) {
    if (merged.unit !== "adet") throw new Error("Zorunlu seri takibi için ürün birimi Adet olmalıdır.");
    if (id && !old.serial_required && (await stockLotsRaw(store, { product_id: id })).some(lot => !lot.serial_no || lot.qtyM !== 1000n)) {
      throw new Error("Serisiz veya tutarsız lot bakiyesi varken zorunlu seri takibi açılamaz.");
    }
  }
  // Keep composition quantities and historical unit semantics stable.
  if(entity==="Product"&&id&&data.unit!==undefined&&old.unit!==data.unit){
    const [outgoing,incoming]=await Promise.all([
      store.entities.ProductComposition.filter({product_id:id}),
      store.entities.ProductComposition.filter({component_id:id})
    ]);
    if(outgoing.length||incoming.length)throw Error("Karma koli veya depozito ilişkisi bulunan ürünün temel birimi değiştirilemez.");
  }
  if(entity==="Product"&&id&&merged.serial_required&&!old.serial_required){
    const links=await store.entities.ProductComposition.filter({component_id:id});
    if(links.some(r=>r.is_active===true&&scaled(r.qty,3)%1000n!==0n))throw Error("Kesirli miktarlı etkin ürün ilişkisi varken zorunlu seri takibi açılamaz.");
  }
  if(entity==='Product'&&id&&data.unit!==undefined&&old.unit!==data.unit){
    if((await store.entities.ProductUnit.filter({product_id:id})).length||(await store.entities.ProductBarcode.filter({product_id:id})).length||(await store.entities.ProductPrice.filter({product_id:id})).length) throw new Error('Ticari tanımı bulunan ürünün temel birimi değiştirilemez.');
  }
  if(entity==='Product'&&merged.barcode){
    if((await store.entities.ProductBarcode.filter({barcode:merged.barcode})).length) throw new Error('Barkod alternatif barkod olarak kullanılıyor.');
    const duplicate=(await collection.filter({barcode:merged.barcode})).some(r=>r.id!==id);
    if(duplicate) throw new Error('Barkod başka üründe kullanılıyor.');
  }
  const identity=entity==="Product"?await productIdentityPatch(store,data,old):{};
  if(entity==="Product"&&!Object.hasOwn(data,"distributor_id")&&old.distributor_id&&merged.is_active!==false){const d=await store.entities.OrganizationUnit.get(old.distributor_id);if(d.kind!=="distributor"||!d.is_active)throw Error("Etkin distribütör gerekli.");}
  const record=entity==='Product'?{...data,...identity,...normalizePhysical(data,old),...(data.selling_price!==undefined?{sale_price:data.selling_price}:{})}:["Vehicle","Driver","DistributionRoute","DistributionRouteStop"].includes(entity)?merged:data;
  if (record.safety_stock === "") record.safety_stock = 0;
  if (record.max_stock === "") record.max_stock = null;
  return id?collection.update(id,record):collection.create(record);
}
export async function enrichMasterRows(store,entity,rows){
  const links=masterLinks[entity];if(!links)return rows;
  const defs=new Map((await store.entities.CatalogDefinition.filter()).map(r=>[r.id,r]));
  return rows.map(row=>({...row,...Object.fromEntries(Object.keys(links).map(field=>[field.replace(/_id$/,'_name'),defs.get(row[field])?.name??'']))}));
}

export function definitionOptions(db,company,{kind,parent,offset,search,selected}) {
  const scope=["company_id=?","entity='CatalogDefinition'","json_extract(data,'$.kind')=?"];
  const args=[company,kind];
  if(parent){scope.push("json_extract(data,'$.parent_id')=?");args.push(parent);}
  const where=scope.join(" AND ");
  const field="json_extract(data,'$.code')";
  const name="json_extract(data,'$.name')";
  const projection=`id,${field} AS code,${name} AS name,json_extract(data,'$.is_active') AS active`;
  const current=selected?db.prepare(`SELECT ${projection} FROM records WHERE ${where} AND id=?`).get(...args,selected):null;
  const text=search.trim().toLocaleLowerCase("tr");
  db.function("efe_definition_fold",{deterministic:true},value=>String(value??"").toLocaleLowerCase("tr"));
  const rows=db.prepare(`SELECT ${projection} FROM records WHERE ${where}
    AND coalesce(json_extract(data,'$.is_active'),1)=1
    AND (?='' OR instr(efe_definition_fold(${field}),?)>0 OR instr(efe_definition_fold(${name}),?)>0)
    ORDER BY ${field} COLLATE NOCASE,id LIMIT 51 OFFSET ?`).all(...args,text,text,text,offset);
  return {rows:rows.slice(0,50),more:rows.length>50,current};
}
