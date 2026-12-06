import { permits, recordPermissions } from "./permissions.js";

export const relationTargets={
  Party:["SalesOrder","DeliveryNote","SalesInvoice","SalesReturn","Collection","PurchaseOrder","PurchaseInvoice","PurchaseReturn","CashMovement","Cheque","ForeignMovement"],
  Product:["SalesOrder","DeliveryNote","SalesInvoice","SalesReturn","PurchaseOrder","PurchaseInvoice","PurchaseReturn","StockMovement"],
  SalesOrder:["DeliveryNote","SalesInvoice"],
  DeliveryNote:["SalesOrder","SalesInvoice"],
  SalesInvoice:["SalesOrder","DeliveryNote","Collection","SalesReturn","JournalEntry"],
  Collection:["SalesInvoice","CashMovement","JournalEntry"],
  PurchaseOrder:["PurchaseInvoice"],
  PurchaseInvoice:["PurchaseOrder","PurchaseReturn","JournalEntry","CashMovement","Cheque"],
  PurchaseReturn:["PurchaseInvoice","JournalEntry","CashMovement"],
  SalesReturn:["SalesInvoice","JournalEntry","CashMovement"],
  CashMovement:["JournalEntry","PurchaseInvoice","ForeignMovement"],
  Cheque:["PurchaseInvoice","CashMovement","JournalEntry"],
  ForeignMovement:["CashMovement"],
};
export function relatedTargets(user,entity){
  if(!Object.hasOwn(relationTargets,entity)||!permits(user,...[recordPermissions[entity]].flat()))return [];
  return relationTargets[entity].filter(target=>permits(user,...[recordPermissions[target]].flat()));
}
export const relationLabels={SalesOrder:"Siparişler",DeliveryNote:"İrsaliyeler",SalesInvoice:"Satış faturaları",SalesReturn:"Satış iadeleri",Collection:"Tahsilatlar",PurchaseOrder:"Alış siparişleri",PurchaseInvoice:"Alış faturaları",PurchaseReturn:"Alış iadeleri",StockMovement:"Stok hareketleri",CashMovement:"Kasa / banka hareketleri",JournalEntry:"Muhasebe fişleri",Cheque:"Çek ve senetler",ForeignMovement:"Döviz hareketleri"};
