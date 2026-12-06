import {sharedRecordGridFields} from "./shared-record-grid.js";
import { permits, recordPermissions } from "./permissions.js";
const docs={doc_no:"text",party_name:"text",status:"text",total_gross:"number",currency:"text",foreign_gross:"number"};
export const salesGridFields={
  ...sharedRecordGridFields,
  SalesOrder:{...docs,order_date:"text",promised_date:"text",delivery_no:"text",invoice_no:"text"},
  DeliveryNote:{doc_no:"text",party_name:"text",delivery_date:"text",order_no:"text",shipment_sequence:"number",total_qty:"number",status:"text",invoice_no:"text"},
  SalesInvoice:{...docs,invoice_date:"text",due_date:"text",paid_amount:"number",returned_amount:"number"},
  Collection:{doc_no:"text",party_name:"text",collection_date:"text",method:"text",amount:"number",unallocated:"number",status:"text"},
};
export function salesGridScope(user,entity){
  if(!Object.hasOwn(salesGridFields,entity)||!permits(user,...[recordPermissions[entity]].flat()))throw new Error("Bu kayıtlar için erişim yetkiniz yok.");
  const fields=salesGridFields[entity];
  if(entity==="SalesOrder"&&!permits(user,"orders:read")){
    return {fields:Object.fromEntries(["doc_no","party_name","status","total_gross","order_date"].map(k=>[k,fields[k]])),own:true,masked:true};
  }
  if(entity==="DeliveryNote"&&user.role==="warehouse"){
    return {fields:Object.fromEntries(["doc_no","party_name","status","delivery_date","invoice_no"].map(k=>[k,fields[k]])),masked:true};
  }
  return {fields,masked:false};
}
