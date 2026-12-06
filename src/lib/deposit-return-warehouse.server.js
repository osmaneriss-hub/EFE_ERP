import {manufacturerSnapshot,matchesManufacturer} from "./deposit-draft-manufacturer.js";
import {scaled,fmt} from "./money.server.js";
import {isDepositProduct} from "./product-types.js";
export async function returnWarehouseProducts(store,user,{warehouse_id,existing_product_ids=[],line_count=0,manufacturer_id=""}){
 if(user?.role!=="admin"||!user.company_id)throw Error("Yetki gerekli.");
 if(!Array.isArray(existing_product_ids)||existing_product_ids.some(id=>typeof id!=="string"||!id)||!Number.isSafeInteger(line_count)||line_count<existing_product_ids.length||line_count>200)throw Error("Satır bilgisi geçersiz.");
 const w=await store.entities.Warehouse.get(warehouse_id);
 if(w.id!==warehouse_id||w.kind!=="returns"||w.is_active!==true)throw Error("Etkin iade deposu seçilmeli.");
 await manufacturerSnapshot(store,manufacturer_id);
 const products=await store.entities.Product.filter({product_type:"Depozito",is_active:true});
 const byId=new Map(products.filter(p=>isDepositProduct(p)&&matchesManufacturer(p,manufacturer_id)).map(p=>[p.id,p]));
 const balances=new Map();
 for(const m of await store.entities.StockMovement.filter({warehouse_id})){
  if(m.warehouse_id!==warehouse_id)throw Error("Stok kapsamı geçersiz.");
  if(!byId.has(m.product_id))continue;
  if(typeof m.qty!=="number"||!Number.isFinite(m.qty)||fmt(scaled(m.qty,3),3)!==m.qty)throw Error("Stok miktarı mutabakat gerektiriyor.");
  balances.set(m.product_id,(balances.get(m.product_id)??0n)+scaled(m.qty,3));
 }
 const existing=new Set(existing_product_ids),rows=[],warnings=[];
 for(const [id,balance] of balances){
  const p=byId.get(id);
  if(balance<0n||(p.serial_required&&balance%1000n!==0n)||balance>1000000000n){warnings.push({product_id:id,code:p.code,reason:"Negatif, kesirli seri veya sınır dışı stok; mutabakat gerekli."});continue;}
  if(balance===0n||existing.has(id))continue;
  rows.push({product_id:id,product_code:p.code,product_name:p.name,unit:p.unit,qty:fmt(balance,3),unit_id:"",unit_factor:1,unit_price:null,discount_rate:0,record_type:"",description:"",special_code:""});
 }
 rows.sort((a,b)=>String(a.product_code).localeCompare(String(b.product_code),"tr")||a.product_id.localeCompare(b.product_id));
 if(rows.length+line_count>200)throw Error("İade deposu ürünleri 200 satır sınırını aşıyor; ürün rehberinden ayrı belgeler oluşturun.");
 return {warehouse_id,rows,warnings,skipped_existing: [...balances].filter(([id,n])=>n>0n&&existing.has(id)).length};
}
