import { permits, recordPermissions } from "./permissions.js";

export const relationTargets={
  Party:["SalesOrder","DeliveryNote","SalesInvoice","SalesReturn","Collection","PurchaseOrder","PurchaseInvoice"],
  Product:["SalesOrder","DeliveryNote","SalesInvoice","SalesReturn","PurchaseOrder","PurchaseInvoice","StockMovement"],
  SalesOrder:["DeliveryNote","SalesInvoice"],
  DeliveryNote:["SalesOrder","SalesInvoice"],
  SalesInvoice:["SalesOrder","DeliveryNote","Collection","SalesReturn","JournalEntry"],
  Collection:["SalesInvoice","CashMovement","JournalEntry"],
};
export function relatedTargets(user,entity){
  if(!Object.hasOwn(relationTargets,entity)||!permits(user,...[recordPermissions[entity]].flat()))return [];
  return relationTargets[entity].filter(target=>permits(user,...[recordPermissions[target]].flat()));
}
export const relationLabels={SalesOrder:"Siparişler",DeliveryNote:"İrsaliyeler",SalesInvoice:"Satış faturaları",SalesReturn:"Satış iadeleri",Collection:"Tahsilatlar",PurchaseOrder:"Alış siparişleri",PurchaseInvoice:"Alış faturaları",StockMovement:"Stok hareketleri",CashMovement:"Kasa / banka hareketleri",JournalEntry:"Muhasebe fişleri"};
