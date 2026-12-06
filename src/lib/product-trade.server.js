import {scaled,fmt,divRound,lineAmounts} from './money.server.js';
import {normalizePhysical} from './product-physical.js';
import {normalizePackageHierarchy} from './product-package-hierarchy.js';
const kinds={unit:'ProductUnit',barcode:'ProductBarcode',price:'ProductPrice'};
async function product(store,id){return store.entities.Product.get(id);}
async function unitOf(store,p,id){
  if(!id)return {id:'',unit:p.unit||'adet',factor:1};
  const u=await store.entities.ProductUnit.get(id);
  if(u.product_id!==p.id||!u.is_active)throw new Error('Etkin ürün birimi gerekli.');
  return u;
}
function exact(value,scale,min,max){
  if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max||fmt(scaled(value,scale),scale)!==value)throw new Error('Sayısal değer veya hassasiyet geçersiz.');
  return value;
}
function date(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw new Error('Geçersiz tarih.');return value;}
export async function productTrade(store,productId,loadHistory){
  const p=await product(store,productId);
  const [units,barcodes,prices]=await Promise.all(Object.values(kinds).map(k=>store.entities[k].filter({product_id:productId})));
  const parties=await store.entities.Party.filter({});
  const history=loadHistory?null:await store.entities.StockMovement.filter({product_id:productId},{sort:"-movement_date"});
  const movementPage=loadHistory?loadHistory():{movements:history,movementCount:history.length};
  const names=new Map(parties.map(r=>[r.id,r.legal_name]));
  return {...movementPage,product:{id:p.id,code:p.code,name:p.name,unit:p.unit||'adet',barcode:p.barcode||'',is_active:p.is_active!==false},units,barcodes,prices:prices.map(r=>({...r,party_name:r.party_id?(names.get(r.party_id)||'Kayıp cari'):'Genel'})),parties:parties.filter(r=>r.is_active!==false&&r.party_type!=='supplier').map(r=>({id:r.id,name:r.legal_name}))};
}
export async function saveProductTrade(store,kind,productId,data,id){
  if(!Object.hasOwn(kinds,kind))throw new Error('Bilinmeyen ticari tanım.');
  const p=await product(store,productId),c=store.entities[kinds[kind]],old=id?await c.get(id):null;
  if(old&&old.product_id!==p.id)throw new Error('Tanım başka ürüne ait.');
  if(p.is_active===false&&data.is_active)throw new Error('Pasif üründe etkin tanım açılamaz.');
  const active=data.is_active!==false;
  let row={product_id:p.id,is_active:active};
  if(kind==='unit'){
    const unit=data.unit.trim().toLocaleLowerCase('tr-TR');
    if(!unit||unit.length>30||unit===(p.unit||'adet').toLocaleLowerCase('tr-TR'))throw new Error('Alternatif birim temel birimden farklı olmalı.');
    const factor=exact(data.factor,3,0.001,1000000);
    if(old&&(old.factor!==factor||old.unit!==unit||!active)){
      const refs=await Promise.all([store.entities.ProductBarcode.filter({unit_id:id,is_active:true}),store.entities.ProductPrice.filter({unit_id:id,is_active:true})]);
      if(refs.some(r=>r.length))throw new Error('Etkin barkod veya fiyat tarafından kullanılan birim değiştirilemez.');
    }
    row={...row,unit,factor,...normalizePhysical(data,old??{})};
    const units=await c.filter({product_id:p.id});
    row={...row,...normalizePackageHierarchy(data,old,units,row)};
  }else if(kind==='barcode'){
    const barcode=data.barcode.trim();
    if(!/^[0-9A-Za-z._-]{1,64}$/.test(barcode))throw new Error('Barkod biçimi geçersiz.');
    if((await store.entities.Product.filter({barcode})).length)throw new Error('Barkod ana ürün barkodu olarak kullanılıyor.');
    if((await c.filter({barcode})).some(r=>r.id!==id))throw new Error('Barkod başka kayıtta kullanılıyor.');
    const unit=await unitOf(store,p,data.unit_id);
    row={...row,barcode,unit_id:unit.id};
  }else{
    const unit=await unitOf(store,p,data.unit_id);
    const party_id=data.party_id||'';
    if(party_id){const party=await store.entities.Party.get(party_id);if(party.is_active===false||party.party_type==='supplier')throw new Error('Etkin müşteri gerekli.');}
    const valid_from=date(data.valid_from),valid_to=date(data.valid_to);
    if(valid_from>valid_to)throw new Error('Fiyat tarih aralığı ters.');
    if(!['TRY','USD','EUR','GBP'].includes(data.currency))throw new Error('Para birimi geçersiz.');
    const name=data.name.trim();if(!name||name.length>100)throw new Error('Fiyat listesi adı gerekli.');
    const min_qty=exact(data.min_qty,3,0.001,1000000),unit_price=exact(data.unit_price,2,0,1000000000),discount_rate=exact(data.discount_rate,4,0,100);
    row={...row,name,party_id,unit_id:unit.id,currency:data.currency,valid_from,valid_to,min_qty,unit_price,discount_rate};
    if(active&&(await c.filter({product_id:p.id,is_active:true})).some(r=>r.id!==id&&r.party_id===party_id&&r.unit_id===unit.id&&r.currency===row.currency&&r.min_qty===min_qty&&r.valid_from<=valid_to&&valid_from<=r.valid_to))throw new Error('Aynı kapsam ve miktar kademesinde çakışan fiyat var.');
  }
  return id?c.update(id,row):c.create(row);
}
export async function previewProductPrice(store,productId,data){
  const p=await product(store,productId);if(p.is_active===false)throw new Error('Ürün pasif.');
  const unit=await unitOf(store,p,data.unit_id),qty=exact(data.qty,3,0.001,1000000),day=date(data.date),party=data.party_id||'';
  if(party){const r=await store.entities.Party.get(party);if(r.is_active===false||r.party_type==='supplier')throw new Error('Etkin müşteri gerekli.');}
  const rows=(await store.entities.ProductPrice.filter({product_id:p.id,is_active:true,currency:data.currency,unit_id:unit.id})).filter(r=>(!r.party_id||r.party_id===party)&&r.valid_from<=day&&r.valid_to>=day&&r.min_qty<=qty);
  rows.sort((a,b)=>Number(Boolean(b.party_id))-Number(Boolean(a.party_id))||b.min_qty-a.min_qty);
  const price=rows[0];
  const base_qty=fmt(divRound(scaled(qty,3)*scaled(unit.factor,3),1000n),3);
  if(!price)return {base_qty,unit:unit.unit,price:null};
  const amount=lineAmounts({qty,unit_price:price.unit_price,discount_rate:price.discount_rate,vat_rate:p.vat_rate??0});
  return {base_qty,unit:unit.unit,price:{id:price.id,name:price.name,currency:price.currency,unit_price:price.unit_price,discount_rate:price.discount_rate,net:fmt(amount.net),vat:fmt(amount.vat),gross:fmt(amount.gross)}};
}

// Base-unit commercial pricing. Explicit selection is revalidated in the write transaction.
export async function salesPricePreview(store, {product_id, party_id, currency, qty, unit_id}, day) {
  const result=await previewProductPrice(store,product_id,{party_id,currency,qty,date:day,unit_id:unit_id??''});
  return result.price;
}
export async function confirmedSalesPrice(store, line, party_id, currency, day) {
  if(!line.price_rule_id)return {};
  const price=await salesPricePreview(store,{product_id:line.product_id,party_id,currency,qty:line.qty,unit_id:line.unit_id},day);
  if(!price||price.id!==line.price_rule_id||price.unit_price!==line.unit_price||price.discount_rate!==(line.discount_rate??0)) {
    throw new Error('Fiyat kuralı değişti veya geçersiz. Liste fiyatını yeniden seçin.');
  }
  return {price_snapshot:{rule_id:price.id,name:price.name,pricing_date:day,party_id,currency,qty:line.qty,...(line.unit_id?{unit_id:line.unit_id}:{}),unit_price:price.unit_price,discount_rate:price.discount_rate}};
}

export function productMovementPage(db,company,productId,offset) {
  const where="company_id=? AND entity='StockMovement' AND json_extract(data,'$.product_id')=?";
  const args=[company,productId];
  const {n,value}=db.prepare(`SELECT count(*) AS n,
    sum(round(coalesce(json_extract(data,'$.qty'),0)*1000)) AS value FROM records WHERE ${where}`).get(...args);
  const size=50,start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(n/size)-1)*size);
  const movements=db.prepare(`SELECT id,data FROM records WHERE ${where}
    ORDER BY json_extract(data,'$.movement_date') DESC,id LIMIT ? OFFSET ?`).all(...args,size,start)
    .map(({id,data})=>({...JSON.parse(data),id}));
  return {movements,movementCount:n,movementOffset:start,movementSize:size,movementBalance:(value??0)/1000};
}
