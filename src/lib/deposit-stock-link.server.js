import {activeStockLinks,matchReturnStock,assertStockLinkCancelable} from "./deposit-stock-policy.js";
import {permits} from "./permissions.js";
import {scaled} from "./money.server.js";

async function context(store,user,partyId,movementId){
 if(!permits(user,"system:admin"))throw Error("Yetki gerekli.");
 const m=await store.entities.DepositCustody.get(movementId);
 if(m.party_id!==partyId||!["issue","return"].includes(m.kind))throw Error("Seçili cariye ait asıl teslim veya geri alma hareketi gerekli.");
 const links=store.entities.DepositStockLink;
 const cancellations=store.entities.DepositStockLinkCancellation;
 const [all,cancelled]=await Promise.all([links.filter(),cancellations.filter()]);
 const active=activeStockLinks(all,cancelled);
 const [link]=active.filter(l=>l.custody_id===m.id);
 const history=all.filter(l=>l.custody_id===m.id).map(l=>({...l,cancellation:cancelled.find(c=>c.link_id===l.id)??null}));
 const reversed=(await store.entities.DepositCustody.filter({reversal_of:m.id})).length>0;
 return {m,link,reversed,links,active,history,cancellations};
}
async function candidates(store,{m,link,reversed,active}){
 if(reversed||link)return [];
 const invoices=await store.entities.SalesInvoice.filter({doc_no:m.invoice_no});
 const invoice=invoices.length===1?invoices[0]:null;
 if(!invoice||invoice.id!==m.invoice_id||invoice.party_id!==m.party_id||invoice.status!=="posted")return [];
 const parent=invoice.lines?.[m.line_index],snap=parent?.composition_snapshot;
 if(snap?.version!==1||!Array.isArray(snap.entries)||!snap.entries.some(e=>e.kind==="deposit"&&e.component_id===m.component_id&&e.unit===m.unit&&e.active===true))return [];
 let source;
 if(m.kind==="return"){
  const [returns,stock,custody]=await Promise.all([store.entities.SalesReturn.filter(),store.entities.StockMovement.filter({doc_type:"sales_return",movement_type:"customer_return_in",product_id:m.component_id}),store.entities.DepositCustody.filter({party_id:m.party_id,invoice_id:m.invoice_id})]);
  source=matchReturnStock({movement:m,invoice,returns,stock,links:active,custody});
 }else source=await store.entities.StockMovement.filter({doc_type:"sales_invoice",doc_no:invoice.doc_no,movement_type:"sale_issue",product_id:m.component_id});
 const used=new Set(active.map(l=>l.stock_id));
 const warehouses=new Map((await store.entities.Warehouse.filter()).map(w=>[w.id,w]));
 const locations=new Map((await store.entities.WarehouseLocation.filter()).map(l=>[l.id,l]));
 return source.filter(s=>{
  const i=s.invoice_line_index;
  if(!Number.isSafeInteger(i)||i===m.line_index||used.has(s.id)||s.qty!==(m.kind==="issue"?-m.qty:m.qty)||s.serial_no||!warehouses.has(s.warehouse_id)||!s.lot_no)return false;
  const line=invoice.lines?.[i];
  const base=line?.sales_unit_snapshot?.base_unit??line?.composition_snapshot?.base_unit;
  if(!line||line.product_id!==m.component_id||base!==m.unit||scaled(line.qty,3)<scaled(m.qty,3))return false;
  return !s.location_id||locations.get(s.location_id)?.warehouse_id===s.warehouse_id;
 }).map(s=>({stock_id:s.id,doc_no:s.doc_no,invoice_line_index:s.invoice_line_index,warehouse_id:s.warehouse_id,warehouse_name:s.warehouse_name??warehouses.get(s.warehouse_id).name,location_id:s.location_id??"",location_code:s.location_code??locations.get(s.location_id)?.code??"",lot_no:s.lot_no,movement_date:s.movement_date,qty:Math.abs(s.qty),...(s.return_id?{return_id:s.return_id,source_issue_link_id:s.source_issue_link_id}:{})}));
}
export async function depositStockEvidence(store,user,partyId,movementId){
 const ctx=await context(store,user,partyId,movementId);
 return {link:ctx.link??null,reversed:ctx.reversed,history:ctx.history,candidates:await candidates(store,ctx)};
}
export async function linkDepositStock(store,user,{party_id,movement_id,stock_id,reason,request_id},today){
 if(typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240||typeof request_id!=="string"||!/^[a-zA-Z0-9_-]{16,100}$/.test(request_id))throw Error("Eşleştirme gerekçesi ve işlem anahtarı gerekli.");
 const ctx=await context(store,user,party_id,movement_id);
 const [existing]=await ctx.links.filter({request_id});
 if(existing){
  if(existing.party_id!==party_id||existing.custody_id!==movement_id||existing.stock_id!==stock_id||existing.reason!==reason.trim())throw Error("İşlem anahtarı farklı kayıtla kullanıldı.");
  return existing;
 }
 if(ctx.link||ctx.reversed)throw Error("Hareket daha önce bağlanmış veya düzeltilmiş.");
 const found=(await candidates(store,ctx)).find(s=>s.stock_id===stock_id);
 if(!found)throw Error(ctx.m.kind==="issue"?"Doğrulanmış, kullanılmamış tam stok çıkışı gerekli.":"Doğrulanmış, kullanılmamış tam stok girişi gerekli.");
 return ctx.links.create({...found,party_id,custody_id:movement_id,invoice_id:ctx.m.invoice_id,component_id:ctx.m.component_id,unit:ctx.m.unit,reason:reason.trim(),request_id,linked_date:today,actor_id:user.id});
}

export async function cancelDepositStockLink(store,user,{party_id,movement_id,link_id,reason,request_id},today){
 if(typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240||typeof request_id!=="string"||!/^[a-zA-Z0-9_-]{16,100}$/.test(request_id))throw Error("İptal gerekçesi ve işlem anahtarı gerekli.");
 const ctx=await context(store,user,party_id,movement_id);
 const original=ctx.history.find(l=>l.id===link_id);
 if(!original)throw Error("Seçili harekete ait bağlantı gerekli.");
 const [existing]=await ctx.cancellations.filter({request_id});
 if(existing){
  if(existing.link_id!==link_id||existing.party_id!==party_id||existing.reason!==reason.trim())throw Error("İşlem anahtarı farklı kayıtla kullanıldı.");
  return existing;
 }
 assertStockLinkCancelable(original,ctx.active);
 return ctx.cancellations.create({link_id,party_id,custody_id:movement_id,reason:reason.trim(),request_id,cancelled_date:today,actor_id:user.id});
}
