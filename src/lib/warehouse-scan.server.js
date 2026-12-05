import {stockLotsRaw,lotsForClient,istanbulToday} from './stock.server.js';
import {scaled,fmt} from './money.server.js';
import {warehouseTransfer} from './operations.server.js';
import {permits} from './permissions.js';
// Exact, read-only barcode resolution; no prices or inventory write capability.
export async function warehouseScan(store,{barcode},today=istanbulToday()){
  if(typeof barcode!=='string'||!barcode.trim()||barcode.trim().length>64)throw new Error('Barkod geçersiz.');
  barcode=barcode.trim();
  const [primary,alternate]=await Promise.all([store.entities.Product.filter({barcode}),store.entities.ProductBarcode.filter({barcode})]);
  if(primary.length+alternate.length>1)throw new Error('Barkod çakışması; ana veri kontrol edilmeli.');
  if(!primary.length&&!alternate.length)return null;
  const a=alternate[0],p=primary[0]??await store.entities.Product.get(a.product_id);
  if(p.is_active===false||a?.is_active===false)throw new Error('Pasif ürün veya barkod.');
  let unit=p.unit??'adet',factor=1;
  if(a?.unit_id){const u=await store.entities.ProductUnit.get(a.unit_id);if(u.product_id!==p.id||!u.is_active||typeof u.factor!=='number'||!Number.isFinite(u.factor)||u.factor<=0||fmt(scaled(u.factor,3),3)!==u.factor)throw new Error('Barkod birim tanımı geçersiz.');unit=u.unit;factor=u.factor;}
  const [raw,warehouses]=await Promise.all([stockLotsRaw(store,{product_id:p.id}),store.entities.Warehouse.filter()]);
  const wmap=new Map(warehouses.map(w=>[w.id,w]));
  const lots=lotsForClient(raw).map(l=>{const w=wmap.get(l.warehouse_id);return {warehouse_id:l.warehouse_id,warehouse:w?.name??l.warehouse_name,location_id:l.location_id??null,location:l.location_code??'—',lot:l.lot_no,expiry:l.expiry_date,qty:l.qty,state:l.qty<0?'Negatif lot':!w||!w.is_active?'Pasif / eksik depo':w.kind!=='main'?'Kapsam dışı depo':(p.shelf_life_days&&!l.expiry_date)||l.expiry_date&&(!/^\d{4}-\d{2}-\d{2}$/.test(l.expiry_date)||!Number.isFinite(Date.parse(l.expiry_date))||new Date(l.expiry_date).toISOString().slice(0,10)!==l.expiry_date)?'SKT eksik / geçersiz':l.expiry_date&&l.expiry_date<today?'SKT geçmiş':'Fiziksel stok'};});
  return {date:today,barcode,product:{id:p.id,code:p.code,name:p.name,base_unit:p.unit??'adet'},unit,factor,lots};
}

// Resolve the scanned product and conversion again inside the same write transaction.
export async function barcodeTransfer(store,actor,input){
  if(!permits(actor,'warehouse:write'))throw new Error('Depo yazma yetkisi gerekli.');
  if(typeof input.reference!=='string'||!input.reference.trim()||input.reference.trim().length>80)throw new Error('Transfer referansı geçersiz.');
  const d=await warehouseScan(store,{barcode:input.barcode});
  if(!d||d.product.id!==input.product_id||d.unit!==input.expected_unit||d.factor!==input.expected_factor)throw new Error('Barkod veya birim değişti; yeniden sorgulayın.');
  const qty=input.qty;
  if(typeof qty!=='number'||!Number.isFinite(qty)||qty<=0||qty>1e6||fmt(scaled(qty,3),3)!==qty)throw new Error('Miktar geçersiz.');
  const numerator=scaled(qty,3)*scaled(d.factor,3);
  if(numerator%1000n!==0n||numerator/1000n<=0n||numerator/1000n>1000000000n)throw new Error('Temel birim miktarı hassasiyet veya sınır dışında.');
  const base=fmt(numerator/1000n,3);
  const lot=d.lots.find(l=>l.warehouse_id===input.from_id&&l.location_id===(input.from_location_id??null)&&l.lot===input.lot_no&&(l.expiry??null)===(input.expiry_date??null));
  if(!lot||lot.state!=='Fiziksel stok'||lot.qty<base)throw new Error('Kaynak lot uygun değil veya miktar yetersiz.');
  const transfer=await warehouseTransfer(store,{product_id:d.product.id,from_id:input.from_id,to_id:input.to_id,from_location_id:input.from_location_id,to_location_id:input.to_location_id,lot_no:input.lot_no,expiry_date:input.expiry_date,qty:base,reference:input.reference.trim()});
  return {doc_no:transfer.doc_no,qty:transfer.qty,unit:d.product.base_unit};
}
export async function barcodeDestinations(store){
  const warehouses=await store.entities.Warehouse.filter({kind:'main',is_active:true});
  const ids=new Set(warehouses.map(w=>w.id));
  const locations=await store.entities.WarehouseLocation.filter({is_active:true});
  return {warehouses:warehouses.map(({id,name})=>({id,name})),locations:locations.filter(l=>ids.has(l.warehouse_id)).map(({id,warehouse_id,code})=>({id,warehouse_id,code}))};
}
