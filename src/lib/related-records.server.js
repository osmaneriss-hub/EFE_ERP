import {publicComposition} from "./composition-snapshot.server.js";
import { permits } from "./permissions.js";
import { relatedTargets } from "./related-records.js";
import {sharedRecordGridFields} from "./shared-record-grid.js";
import { salesGridScope, salesGridFields } from "./sales-grid.js";

const dateFields={SalesOrder:"order_date",DeliveryNote:"delivery_date",SalesInvoice:"invoice_date",SalesReturn:"return_date",Collection:"collection_date",PurchaseOrder:"order_date",PurchaseInvoice:"invoice_date",PurchaseReturn:"return_date",StockMovement:"movement_date",CashMovement:"movement_date",JournalEntry:"entry_date",Cheque:"due_date",ForeignMovement:"movement_date"};
const summaries={SalesReturn:["doc_no","party_name","status","total_gross","return_date"],PurchaseOrder:["doc_no","party_name","status","total_gross","order_date"],PurchaseInvoice:["doc_no","party_name","status","total_gross","invoice_date"],PurchaseReturn:["doc_no","invoice_no","party_name","status","return_date","qty","total_gross","refund_due_amount","refunded_amount"],StockMovement:["doc_no","product_name","movement_date","warehouse_name","lot_no","serial_no","qty","movement_type"],CashMovement:["doc_no","movement_date","account_name","direction","amount","ref_no","source","party_name","applied_amount"],Cheque:["doc_no","direction","kind","party_name","bank_name","amount","due_date","status"],ForeignMovement:["doc_no","movement_date","account_name","direction","currency","foreign_amount","exchange_rate","amount","reference"],JournalEntry:["doc_no","entry_date","status","total_debit","total_credit","description"]};
const pick=(row,keys)=>Object.fromEntries(keys.filter(key=>Object.hasOwn(row,key)).map(key=>[key,row[key]]));
const extract=key=>`json_extract(data,'$.${key}')`;
const member=(array,key)=>`EXISTS(SELECT 1 FROM json_each(records.data,'$.${array}') AS member WHERE json_extract(member.value,'$.${key}')=?)`;
// Only a nonempty decimal suffix is accepted for split settlement keys.
const decimalSuffix=(prefix)=>[`substr(${extract("source_id")},1,length(?))=? AND length(${extract("source_id")})>length(?) AND substr(${extract("source_id")},length(?)+1) NOT GLOB '*[^0-9]*'`,[prefix,prefix,prefix,prefix]];
const arrayMember=array=>`EXISTS(SELECT 1 FROM json_each(records.data,'$.${array}') AS member WHERE member.value=?)`;

function sourceRecord(db,user,entity,id){
  const found=db.prepare("SELECT data FROM records WHERE company_id=? AND entity=? AND id=?").get(user.company_id,entity,id);
  if(!found)throw new Error("Kayıt bulunamadı.");
  const row=JSON.parse(found.data);
  if(entity==="SalesOrder"&&!permits(user,"orders:read")&&row.created_by_user_id!==user.id)throw new Error("Kayıt bulunamadı.");
  if((entity==="Party"||entity==="Product")&&!permits(user,"system:admin","ledger:read","cash:read","purchase:read")&&row.is_active!==true)throw new Error("Kayıt bulunamadı.");
  return row;
}
function relation(entity,id,row,target){
  if(entity==="Party"&&target==="Cheque"){
    return [`(${extract("party_id")}=? OR EXISTS(SELECT 1 FROM json_each(records.data,'$.endorsements') e WHERE json_extract(e.value,'$.party_id')=?) OR (json_type(data,'$.endorsements') IS NULL AND ${extract("endorsed_to_id")}=? AND ${extract("endorsed_invoice_id")} IS NOT NULL))`,[id,id,id]];
  }
  if(entity==="Party"&&target==="ForeignMovement"){
    return [`EXISTS(SELECT 1 FROM records cash WHERE cash.company_id=records.company_id AND cash.entity='CashMovement' AND cash.id=json_extract(records.data,'$.cash_movement_id') AND json_extract(cash.data,'$.source_id')=records.id AND json_extract(cash.data,'$.source') IN ('foreign_cash','foreign_collection','purchase_payment') AND json_extract(cash.data,'$.party_id')=?)`,[id]];
  }
  if(entity==="Party")return [extract("party_id")+"=?",[id]];
  if(entity==="PurchaseInvoice"&&target==="Cheque"){
    return [`${extract("direction")}='received' AND ${extract("kind")}='cheque' AND (EXISTS(SELECT 1 FROM json_each(records.data,'$.endorsements') e WHERE json_extract(e.value,'$.invoice_id')=? AND json_extract(e.value,'$.party_id')=?) OR (json_type(data,'$.endorsements') IS NULL AND ${extract("endorsed_invoice_id")}=? AND ${extract("endorsed_to_id")}=?))`,[id,row.party_id??null,id,row.party_id??null]];
  }
  if(entity==="Cheque"&&target==="PurchaseInvoice"){
    if(row.direction!=="received"||row.kind!=="cheque")return ["1=0",[]];
    const history=Array.isArray(row.endorsements)?row.endorsements:row.endorsements==null?[{invoice_id:row.endorsed_invoice_id,party_id:row.endorsed_to_id}]:[];
    const pairs=history.filter(e=>typeof e?.invoice_id==="string"&&e.invoice_id&&typeof e.party_id==="string"&&e.party_id);
    return [`EXISTS(SELECT 1 FROM json_each(?) e WHERE json_extract(e.value,'$.invoice_id')=records.id AND json_extract(e.value,'$.party_id')=${extract("party_id")})`,[JSON.stringify(pairs)]];
  }
  if(entity==="Cheque"&&target==="CashMovement"){
    return [`${extract("source")}='cheque' AND ${extract("source_id")} IN (?,?)`,[id+"-collect",id+"-pay"]];
  }
  if(entity==="Cheque"&&target==="JournalEntry"){
    const history=Array.isArray(row.endorsements)?row.endorsements:row.endorsed_invoice_id?[{}]:[];
    const ids=[id,id+"-collect",id+"-pay",id+"-bounce"];
    history.forEach((_,i)=>{ids.push(id+"-endorse"+(i?"-"+(i+1):""),id+"-endorsement-reversal"+(i?"-"+(i+1):""));});
    return [`${extract("source")}='cheque' AND ${extract("source_id")} IN (SELECT value FROM json_each(?))`,[JSON.stringify(ids)]];
  }
  if(entity==="ForeignMovement"&&target==="CashMovement"){
    return [`id=? AND ${extract("source_id")}=? AND ${extract("source")} IN ('foreign_cash','foreign_collection','purchase_payment')`,[row.cash_movement_id??null,id]];
  }
  if(entity==="CashMovement"&&target==="ForeignMovement"){
    if(!["foreign_cash","foreign_collection","purchase_payment"].includes(row.source)||!row.source_id)return ["1=0",[]];
    return [`id=? AND ${extract("cash_movement_id")}=?`,[row.source_id,id]];
  }
  if(entity==="Product"){
    if(target==="PurchaseReturn")return [`EXISTS(SELECT 1 FROM records AS invoice JOIN json_each(invoice.data,'$.lines') AS line
      WHERE invoice.company_id=records.company_id AND invoice.entity='PurchaseInvoice'
      AND invoice.id=json_extract(records.data,'$.invoice_id')
      AND json_extract(invoice.data,'$.party_id')=json_extract(records.data,'$.party_id')
      AND typeof(json_extract(records.data,'$.line_index'))='integer'
      AND line.key=json_extract(records.data,'$.line_index')
      AND json_extract(line.value,'$.product_id')=?)`,[id]];
    return target==="StockMovement"?[extract("product_id")+"=?",[id]]:[member("lines","product_id"),[id]];
  }
  if(entity==="PurchaseOrder"&&target==="PurchaseInvoice")return [`${extract("order_id")}=? AND ${extract("party_id")}=?`,[id,row.party_id??null]];
  if(entity==="PurchaseInvoice"&&target==="PurchaseOrder")return [`id=? AND ${extract("party_id")}=?`,[row.order_id??null,row.party_id??null]];
  if(entity==="PurchaseInvoice"&&target==="PurchaseReturn")return [`${extract("invoice_id")}=? AND ${extract("party_id")}=?`,[id,row.party_id??null]];
  if(entity==="PurchaseReturn"&&target==="PurchaseInvoice")return [`id=? AND ${extract("party_id")}=?`,[row.invoice_id??null,row.party_id??null]];
  if(entity==="PurchaseInvoice"&&target==="CashMovement")return [`${extract("source")}='purchase_payment' AND ${extract("direction")}='out' AND ${extract("purchase_invoice_id")}=? AND ${extract("party_id")}=?`,[id,row.party_id??null]];
  if(entity==="CashMovement"&&target==="PurchaseInvoice"){
    if(row.source!=="purchase_payment"||row.direction!=="out"||typeof row.purchase_invoice_id!=="string"||!row.purchase_invoice_id||!row.party_id)return ["1=0",[]];
    return [`id=? AND ${extract("party_id")}=?`,[row.purchase_invoice_id,row.party_id]];
  }
  if(entity==="PurchaseInvoice"&&target==="JournalEntry")return [`${extract("source")}='purchase_invoice' AND ${extract("source_id")}=?`,[id]];
  if(entity==="PurchaseReturn"&&target==="JournalEntry")return [`${extract("source")}='purchase_return' AND ${extract("source_id")}=?`,[id]];
  if(entity==="PurchaseReturn"&&target==="CashMovement"){
    const [suffix,args]=decimalSuffix(id+"-");
    return [`${extract("source")}='purchase_return_refund' AND ${extract("party_id")}=? AND (${extract("source_id")}=? OR (${suffix}))`,[row.party_id??null,id,...args]];
  }
  if(entity==="SalesReturn"&&target==="SalesInvoice")return [`id=? AND ${extract("party_id")}=?`,[row.invoice_id??null,row.party_id??null]];
  if(entity==="SalesReturn"&&target==="JournalEntry")return [`((${extract("source")}='sales_return' AND ${extract("source_id")}=?) OR (${extract("source")}='sales_return_reversal' AND ${extract("source_id")}=?))`,[id,id+"-correction"]];
  if(entity==="SalesReturn"&&target==="CashMovement"){
    const [suffix,args]=decimalSuffix(id+"-refund-");
    return [`${extract("party_id")}=? AND ((${extract("source")}='sales_return_refund' AND (${extract("source_id")}=? OR (${suffix}))) OR (${extract("source")}='sales_return_recovery' AND ${extract("source_id")}=?))`,[row.party_id??null,id+"-refund",...args,id+"-recovery"]];
  }
  if(entity==="CashMovement"&&target==="JournalEntry"){
    // recordCash posts manual cash as source=cash; otherwise uses the movement's source.
    return [`${extract("source")}=? AND ${extract("source_id")}=?`,[row.source==="manual"?"cash":row.source??null,row.source_id||id]];
  }
  if(entity==="SalesOrder")return [extract("order_id")+"=?",[id]];
  if(entity==="DeliveryNote"&&target==="SalesOrder")return ["id=?",[row.order_id??null]];
  if(entity==="DeliveryNote"&&target==="SalesInvoice")return [`(${extract("delivery_note_id")}=? OR ${arrayMember("delivery_note_ids")})`,[id,id]];
  if(entity==="SalesInvoice"&&target==="SalesOrder")return ["id=?",[row.order_id??null]];
  if(entity==="SalesInvoice"&&target==="DeliveryNote"){
    const ids=[...new Set([row.delivery_note_id,...(Array.isArray(row.delivery_note_ids)?row.delivery_note_ids:[])].filter(x=>typeof x==="string"&&x))];
    return ["id IN (SELECT value FROM json_each(?))",[JSON.stringify(ids)]];
  }
  if(entity==="SalesInvoice"&&target==="Collection")return [member("allocations","invoice_id"),[id]];
  if(entity==="SalesInvoice"&&target==="SalesReturn")return [extract("invoice_id")+"=?",[id]];
  if(entity==="SalesInvoice"&&target==="JournalEntry")return [`${extract("source")}='sales_invoice' AND ${extract("source_id")}=?`,[id]];
  if(entity==="Collection"&&target==="SalesInvoice"){
    const ids=[...new Set((Array.isArray(row.allocations)?row.allocations:[]).map(x=>x.invoice_id).filter(x=>typeof x==="string"&&x))];
    return ["id IN (SELECT value FROM json_each(?))",[JSON.stringify(ids)]];
  }
  if(entity==="Collection"&&(target==="CashMovement"||target==="JournalEntry"))return [`${extract("source")}='collection' AND ${extract("source_id")}=?`,[id]];
  throw new Error("Belge ilişkisi desteklenmiyor.");
}
function safeRelated(target,row,scope,productId){
  const fields=scope?Object.keys(scope.fields):summaries[target];
  const result=pick(row,["id",...fields]);
  if(["SalesOrder","DeliveryNote","SalesInvoice"].includes(target)&&row.delivery_address_snapshot)result.delivery_address_snapshot=pick(row.delivery_address_snapshot,["id","label","address","country","city","district","postal_code","is_default"]);
  const purchase=["PurchaseOrder","PurchaseInvoice"].includes(target);
  if((scope&&!scope.masked)||target==="SalesReturn"||purchase){
    if(Array.isArray(row.lines)){
      const lines=productId?row.lines.filter(line=>line.product_id===productId):row.lines;
      result.lines=lines.map(line=>{
        const item=pick(line,["product_name","qty","delivered_qty","unit_price","discount_rate","vat_rate","line_net","line_vat","line_gross"]);
        if(purchase){Object.assign(item,pick(line,["unit_cost","received_qty"]));if(line.supplier_product_snapshot)item.supplier_product_snapshot=pick(line.supplier_product_snapshot,["supplier_code","unit","lead_days"]);}
        if(line.composition_snapshot&&["SalesOrder","DeliveryNote","SalesInvoice","SalesReturn"].includes(target))item.composition_snapshot=publicComposition(line.composition_snapshot);
        if(line.sales_unit_snapshot)item.sales_unit_snapshot=pick(line.sales_unit_snapshot,["unit_id","unit","base_unit","factor","order_qty","order_unit_price"]);
        if(target==="DeliveryNote"&&Array.isArray(line.lots))item.lots=line.lots.map(l=>pick(l,["lot_no","expiry_date","qty"]));
        return item;
      });
      if(productId)result.line_scope="product";
    }
    if(target==="Collection"&&Array.isArray(row.allocations))result.allocations=row.allocations.map(a=>pick(a,["invoice_no","amount"]));
  }
  return result;
}
export function relatedRecordPage(db,user,{entity,id,target,offset=0,limit=50}){
  if(!relatedTargets(user,entity).includes(target))throw new Error("Bu ilişki için erişim yetkiniz yok.");
  if(!Number.isSafeInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>100)throw new Error("Sayfalama geçersiz.");
  const anchor=sourceRecord(db,user,entity,id);
  const [condition,bindings]=relation(entity,id,anchor,target);
  const scope=Object.hasOwn(salesGridFields,target)&&!Object.hasOwn(sharedRecordGridFields,target)?salesGridScope(user,target):null;
  const where=["company_id=?","entity=?",condition];
  const params=[user.company_id,target,...bindings];
  if(scope?.own){where.push(extract("created_by_user_id")+"=?");params.push(user.id);}
  const clause=where.join(" AND ");
  const total=db.prepare("SELECT count(*) AS total FROM records WHERE "+clause).get(...params).total;
  const start=Math.min(offset,Math.max(0,Math.ceil(total/limit)-1)*limit);
  const date=dateFields[target];
  const rows=db.prepare(`SELECT id,data FROM records WHERE ${clause} ORDER BY ${extract(date)} DESC,created_date DESC,id ASC LIMIT ? OFFSET ?`).all(...params,limit,start)
    .map(r=>safeRelated(target,{...JSON.parse(r.data),id:r.id},scope,entity==="Product"?id:null));
  return {rows,total,offset:start};
}
