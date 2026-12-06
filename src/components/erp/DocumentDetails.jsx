import { formatQty, formatTRY } from "@/lib/format";
const configs = {
  PurchaseOrder: {title:"Alış siparişi kalemleri",fields:[["product_name","Ürün"],["supplier_product_snapshot","Tedarikçi kodu / termin"],["qty","Miktar"],["received_qty","Teslim alınan"],["unit_cost","Birim maliyet"],["vat_rate","KDV %"],["line_gross","Brüt tutar"]]},
  PurchaseInvoice: {title:"Alış faturası kalemleri",fields:[["product_name","Ürün"],["supplier_product_snapshot","Tedarikçi kodu / termin"],["qty","Miktar"],["unit_cost","Birim maliyet"],["vat_rate","KDV %"],["line_gross","Brüt tutar"]]},
  Quote: {title:"Teklif kalemleri",fields:[["product_name","Ürün"],["composition_snapshot","Belge ambalaj / bileşen tanımı"],["qty","Miktar"],["unit_price","Birim fiyat"],["line_gross","Brüt tutar"]]},
  SalesOrder: { title: "Sipariş kalemleri", fields: [["product_name","Ürün"],["sales_unit_snapshot","Kaynak sipariş birimi"],["composition_snapshot","Belge ambalaj / bileşen tanımı"],["qty","Temel sipariş miktarı"],["delivered_qty","Kayıtlı sevk miktarı"],["unit_price","Birim fiyat"],["discount_rate","İskonto %"],["vat_rate","KDV %"],["line_gross","Brüt tutar"]] },
  DeliveryNote: { title: "Sevk kalemleri", fields: [["product_name","Ürün"],["sales_unit_snapshot","Kaynak sipariş birimi"],["composition_snapshot","Belge ambalaj / bileşen tanımı"],["qty","Temel sevk miktarı"],["lots","Lot / SKT / miktar"]] },
  SalesInvoice: { title: "Fatura kalemleri", fields: [["product_name","Ürün"],["sales_unit_snapshot","Kaynak sipariş birimi"],["composition_snapshot","Belge ambalaj / bileşen tanımı"],["qty","Temel miktar"],["unit_price","Birim fiyat"],["discount_rate","İskonto %"],["vat_rate","KDV %"],["line_net","Matrah"],["line_vat","KDV"],["line_gross","Brüt tutar"]] },
  SalesReturn: {title:"Satış iadesi kalemleri",fields:[["product_name","Ürün"],["sales_unit_snapshot","Kaynak sipariş birimi"],["composition_snapshot","Belge ambalaj / bileşen tanımı"],["qty","Temel iade miktarı"],["unit_price","Temel birim fiyat"],["line_net","Matrah"],["line_vat","KDV"],["line_gross","Brüt tutar"]]},
  Collection: { title: "Fatura eşleştirmeleri", fields: [["invoice_no","Fatura"],["amount","Eşleştirilen tutar"]] },
};
function display(value,key) {
  if(value==null||value==="")return "—";
  if(key==="lots")return Array.isArray(value)?value.map(l=>[l.lot_no,l.expiry_date,l.qty==null?null:formatQty(l.qty)].filter(v=>v!=null&&v!=="").join(" / ")).join("; ")||"—":"—";
  if(key==="supplier_product_snapshot")return [value.supplier_code,value.unit,value.lead_days==null?null:`${value.lead_days} gün (tahmini)`].filter(v=>v!=null&&v!=="").join(" / ")||"—";
  if(key==="composition_snapshot")return value.version===1&&Array.isArray(value.entries)?(value.entries.map(e=>`${e.kind==="deposit"?"Depozito":"Paket"}: ${e.code} ${e.name} · ${e.qty_per_base} ${e.unit}/1 ${value.base_unit}${e.active?"":" (pasif)"}`).join("; ")||"Kayıt anında ilişki yok"):"Doğrulanamadı";
  if(key==="sales_unit_snapshot")return `${value.order_qty} ${value.unit} · 1 ${value.unit} = ${value.factor} ${value.base_unit} · ${value.order_unit_price} TL/${value.unit} (kaynak sipariş)`;
  if(key==="amount")return formatTRY(value);
  if(typeof value==="number")return formatQty(value);
  return typeof value==="string"?value:"—";
}
export default function DocumentDetails({entity,row}) {
  const config=configs[entity];
  if(!config)return null;
  const lines=entity==="Collection"?row.allocations:row.lines;
  return <section className="rounded border bg-card text-xs" aria-label={config.title}>
    <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-secondary px-2 py-1.5"><strong>{config.title} · {row.doc_no}</strong>{Array.isArray(lines)&&<span>{lines.length} kayıt{row.line_scope==="product"?" · yalnız seçili ürün":""}</span>}</header>
    {row.delivery_address_snapshot&&<div className="border-b px-2 py-1"><strong>Teslimat adresi (belge kaydı): </strong>{[row.delivery_address_snapshot.label,row.delivery_address_snapshot.address,row.delivery_address_snapshot.neighborhood,row.delivery_address_snapshot.district,row.delivery_address_snapshot.city,row.delivery_address_snapshot.postal_code,row.delivery_address_snapshot.country].filter(Boolean).join(" · ")}</div>}
    {!Array.isArray(lines)?<p className="p-2 text-muted-foreground">Bu belge için satır ayrıntısı mevcut yanıt kapsamında bulunmuyor.</p>:
      !lines.length?<p className="p-2 text-muted-foreground">Kayıtlı satır yok.</p>:
      <div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-muted"><tr><th className="border-b px-2 py-1">#</th>{config.fields.map(([key,label])=><th key={key} className="whitespace-nowrap border-b px-2 py-1">{label}</th>)}</tr></thead>
      <tbody>{lines.map((line,index)=><tr key={index} className="border-b odd:bg-secondary/20"><td className="px-2 py-1">{index+1}</td>{config.fields.map(([key])=><td key={key} className="whitespace-nowrap px-2 py-1 tabular-nums">{display(line[key],key)}</td>)}</tr>)}</tbody></table></div>}
    {entity==="Collection"&&row.unallocated!=null&&<p className="border-t px-2 py-1">Dağıtılmamış: {formatTRY(row.unallocated)}</p>}
    {["SalesOrder","DeliveryNote","SalesInvoice","SalesReturn"].includes(entity)&&<p className="border-t px-2 py-1 text-muted-foreground">Bileşen tanımı kaynak belgenin temel birim başına oranıdır. Gerçek depozito tahsilatı, iade veya bileşen stok hareketi değildir. Boş eski kayıtlar geriye dönük tamamlanmaz.</p>}
    {row.currency&&<p className="border-t px-2 py-1 text-muted-foreground">Belge dövizi: {row.currency}. Kalemler kayıtlı değerleri gösterir; kur yeniden hesaplanmaz.</p>}
  </section>;
}
