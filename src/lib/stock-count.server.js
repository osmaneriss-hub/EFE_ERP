import {createHash} from 'node:crypto';
import {avgCost,istanbulToday,nextNo,stockLotsRaw} from './stock.server.js';
import {postStockImpl} from './finance.server.js';
import {fmt,scaled} from './money.server.js';
import {permits} from './permissions.js';

const active=['draft','submitted'];
function requirePermission(user,p){if(!permits(user,p))throw new Error('Sayım işlem yetkisi gerekli.');}
function verifyRevision(session,revision){if(session.revision!==revision)throw new Error('Sayım güncellendi. Yenileyin.');}
function verifyQty(q){if(typeof q!=='number'||!Number.isFinite(q)||q<0||q>10000000||fmt(scaled(q,3),3)!==q)throw new Error('Sayım miktarı 0–10.000.000 ve en çok üç ondalık olmalıdır.');return q;}
async function fingerprint(store,warehouse_id){
  const rows=await store.entities.StockMovement.filter({warehouse_id});
  return createHash('sha256').update(JSON.stringify(rows.map(r=>JSON.stringify(r)).sort())).digest('hex');
}
async function ensureFresh(store,session){if(await fingerprint(store,session.warehouse_id)!==session.fingerprint)throw new Error('Sayım başlangıcından sonra stok hareketi var. Oturumu iptal edip yeni sayım başlatın.');}
function withoutHash({fingerprint:hash,...session}){void hash;return session;}
export async function countBoard(store,user){
  requirePermission(user,'inventory:count:read');
  const [warehouses,sessions]=await Promise.all([store.entities.Warehouse.filter({is_active:true}),store.entities.StockCount.filter()]);
  return {warehouses:warehouses.map(({id,code,name})=>({id,code,name})),sessions:sessions.map(withoutHash)};
}
export async function startCount(store,user,{warehouse_id,note=''}){
  requirePermission(user,'inventory:count:write');
  const w=await store.entities.Warehouse.get(warehouse_id);
  if(w.is_active!==true)throw new Error('Etkin depo seçin.');
  if((await store.entities.StockCount.filter({warehouse_id,status:{$in:active}})).length)throw new Error('Bu depoda açık sayım var.');
  const lots=await stockLotsRaw(store,{warehouse_id});
  if(!lots.length||lots.length>1000)throw new Error('Sayım 1–1000 mevcut lot satırı içermelidir.');
  const lines=[];
  for(const l of lots){
    if(l.qtyM<0n)throw new Error('Negatif lot bakiyesi düzeltilmeden sayım açılamaz.');
    const p=await store.entities.Product.get(l.product_id);
    if(p.is_active===false)throw new Error('Pasif ürün bulunan depo için sayım açılmadı.');
    if(l.location_id){const loc=await store.entities.WarehouseLocation.get(l.location_id);if(loc.warehouse_id!==w.id||loc.is_active!==true)throw new Error('Geçersiz veya pasif raf.');}
    if(typeof l.lot_no!=='string'||!l.lot_no.trim()||l.lot_no.length>60)throw new Error('Lot numarası geçersiz.');
    if((p.shelf_life_days&&!l.expiry_date)||(l.expiry_date&&(!/^\d{4}-\d{2}-\d{2}$/.test(l.expiry_date)||!Number.isFinite(Date.parse(l.expiry_date))||new Date(l.expiry_date).toISOString().slice(0,10)!==l.expiry_date)))throw new Error('Lot SKT bilgisi geçersiz.');
    lines.push({line_no:lines.length+1,product_id:p.id,code:p.code,product:p.name,unit:p.unit??'—',lot_no:l.lot_no,location_id:l.location_id??undefined,location_code:l.location_code??'',expiry_date:l.expiry_date??undefined,expected:fmt(l.qtyM,3),counted:null,serial_no:l.serial_no});
  }
  const doc_no=await nextNo(store,'StockCount',`SCN-${istanbulToday().slice(0,4)}-`,6);
  return withoutHash(await store.entities.StockCount.create({doc_no,warehouse_id:w.id,warehouse:w.name,status:'draft',revision:1,created_by:user.id,created_on:istanbulToday(),note,fingerprint:await fingerprint(store,w.id),lines}));
}
export async function saveCount(store,user,{id,revision,lines}){
  requirePermission(user,'inventory:count:write');
  const session=await store.entities.StockCount.get(id);verifyRevision(session,revision);
  if(session.status!=='draft'||session.created_by!==user.id)throw new Error('Yalnız sayımı açan kullanıcı taslağı düzenleyebilir.');
  await ensureFresh(store,session);
  if(!Array.isArray(lines)||!lines.length||lines.length>session.lines.length)throw new Error('Sayım satırları geçersiz.');
  const values=new Map();
  for(const line of lines){if(values.has(line.line_no)||!session.lines.some(l=>l.line_no===line.line_no))throw new Error('Sayım satırı geçersiz veya yinelenmiş.');if(session.lines.find(l=>l.line_no===line.line_no).serial_no && ![null,0,1].includes(line.counted))throw new Error("Seri sayımı 0 veya 1 olmalıdır.");values.set(line.line_no,line.counted===null?null:verifyQty(line.counted));}
  return withoutHash(await store.entities.StockCount.update(id,{revision:revision+1,lines:session.lines.map(l=>values.has(l.line_no)?{...l,counted:values.get(l.line_no)}:l)}));
}
export async function countAction(store,user,{id,revision,action,reason=''}){
  requirePermission(user,action==='approve'?'inventory:count:approve':'inventory:count:write');
  const s=await store.entities.StockCount.get(id);verifyRevision(s,revision);
  if(!active.includes(s.status))throw new Error('Sayım kapanmış.');
  const author=s.created_by===user.id;
  if(action==='cancel'){
    if(!author&&!permits(user,'inventory:count:approve'))throw new Error('İptal yetkisi gerekli.');
    if(reason.trim().length<5)throw new Error('İptal gerekçesi zorunludur.');
    return withoutHash(await store.entities.StockCount.update(id,{status:'cancelled',revision:revision+1,closed_by:user.id,reason:reason.trim()}));
  }
  if(action==='submit'){
    if(!author||s.status!=='draft')throw new Error('Yalnız sayımı açan kullanıcı taslağı onaya sunabilir.');
    if(s.lines.some(l=>l.counted===null))throw new Error('Tüm satırlar sayılmalıdır.');
    await ensureFresh(store,s);
    return withoutHash(await store.entities.StockCount.update(id,{status:'submitted',revision:revision+1,submitted_by:user.id,submitted_at:new Date().toISOString()}));
  }
  if(action!=='approve'||s.status!=='submitted')throw new Error('Onay bekleyen sayım seçin.');
  if(author)throw new Error('Kendi sayımınızı onaylayamazsınız.');
  await ensureFresh(store,s);
  // Posting is inside the caller's single BEGIN IMMEDIATE transaction. No client-supplied cost.
  const warehouse=await store.entities.Warehouse.get(s.warehouse_id);
  if(warehouse.is_active!==true)throw new Error('Depo artık etkin değil.');
  for(const l of s.lines){
    const p=await store.entities.Product.get(l.product_id);
    if(p.is_active===false||(p.unit??'—')!==l.unit)throw new Error('Ürün durumu veya temel birimi değişti.');
    if(l.location_id){const loc=await store.entities.WarehouseLocation.get(l.location_id);if(loc.warehouse_id!==s.warehouse_id||loc.is_active!==true)throw new Error('Raf artık geçerli değil.');}
  }
  const results=[];
  for(const l of s.lines){
    const delta=scaled(verifyQty(l.counted),3)-scaled(l.expected,3);
    if(!delta){results.push({...l,delta:0});continue;}
    const p=await store.entities.Product.get(l.product_id);
    const cost=await avgCost(store,p);
    if(cost<0n)throw new Error('Negatif maliyet.');
    const m=await postStockImpl(store,user,{product_id:l.product_id,warehouse_id:s.warehouse_id,location_id:l.location_id,lot_no:l.lot_no,expiry_date:l.expiry_date,movement_type:delta>0n?'count_gain':'count_loss',qty:fmt(delta>0n?delta:-delta,3),unit_cost:fmt(cost,6),note:`Sayım ${s.doc_no} / ${l.line_no}`});
    results.push({...l,delta:fmt(delta,3),movement_id:m.id,movement_no:m.doc_no,total_cost:m.total_cost});
  }
  return withoutHash(await store.entities.StockCount.update(id,{lines:results,status:'approved',revision:revision+1,closed_by:user.id,approved_at:new Date().toISOString()}));
}
