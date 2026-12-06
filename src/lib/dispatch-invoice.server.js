import {requireOpenForeignBatch} from "./foreign-valuation-batch.server.js";
import {billCurrencyLine,confirmDocumentCurrency,currencyTotals} from "./document-currency.server.js";
import { scaled,fmt,lineAmounts } from "./money.server.js";
import {cumulativePortion} from "./sales-partition.js";
import { addDays,istanbulToday,nextNo } from "./stock.server.js";
import { postSalesInvoice } from "./accounting.server.js";

export async function invoiceDelivery(sr,id,rate) {
  const note=await sr.entities.DeliveryNote.get(id);
  if(note.status!=="delivered") throw new Error("İrsaliye faturalanabilir durumda değil.");
  const order=await sr.entities.SalesOrder.get(note.order_id);
  if(!["partially_delivered","delivered"].includes(order.status)) throw new Error("Açık ve sevk edilmiş sipariş gerekli.");
  const prior=await sr.entities.SalesInvoice.filter({order_id:order.id});
  if(prior.some(invoice=>invoice.invoice_mode!=="per_dispatch")) throw new Error("Sipariş toplu faturalanmış.");
  const today=istanbulToday();
  const settings=(await sr.entities.ETransformSettings.list("-created_date",1))[0];
  if(today>addDays(note.delivery_date,settings?.invoice_days??7)) throw new Error("Sevk-fatura süresi aşıldı.");
  const currency=confirmDocumentCurrency(order,rate,note.delivery_date);
  await requireOpenForeignBatch(sr,currency.currency,today);
  const party=await sr.entities.Party.get(order.party_id);
  const older=(await sr.entities.DeliveryNote.filter({order_id:order.id})).filter(row=>(row.shipment_sequence??1)<(note.shipment_sequence??1));
  const lines=[];
  let net=0n,vat=0n;
  for(const shipped of note.lines??[]){
    const pos=shipped.order_line_index??order.lines.findIndex(line=>line.product_id===shipped.product_id);
    const original=order.lines[pos];
    if(!original||original.product_id!==shipped.product_id) throw new Error("İrsaliye kalemi siparişle eşleşmiyor.");
    const before=older.flatMap(row=>row.lines??[]).filter(line=>(line.order_line_index??order.lines.findIndex(item=>item.product_id===line.product_id))===pos)
      .reduce((sum,line)=>sum+scaled(line.qty,3),0n);
    const qty=scaled(shipped.qty,3);
    const totalQty=scaled(original.qty,3);
    if(qty<=0n||before+qty>totalQty) throw new Error("İrsaliye miktarı siparişle tutarsız.");
    const initial=lineAmounts(original);
    const portion=value=>cumulativePortion(value,before,qty,totalQty);
    const n=portion(original.line_net==null?initial.net:scaled(original.line_net,2));
    const v=portion(original.line_vat==null?initial.vat:scaled(original.line_vat,2));
    net+=n;vat+=v;
    lines.push({...original,order_line_index:pos,qty:shipped.qty,unit_cost:shipped.unit_cost,line_cost_total:shipped.line_cost_total,
      line_net:fmt(n),line_vat:fmt(v),line_gross:fmt(n+v),
      ...(currency.currency?{foreign_net:fmt(portion(scaled(original.foreign_net,2))),foreign_vat:fmt(portion(scaled(original.foreign_vat,2)))}:{})});
  }
  if(!lines.length) throw new Error("İrsaliye kalemi yok.");
  const billed=lines.map(line=>billCurrencyLine(line,currency,"unit_price"));
  const doc_no=await nextNo(sr,"SalesInvoice","BYA"+today.slice(0,4),9);
  const invoice=await sr.entities.SalesInvoice.create({
    doc_no,invoice_type:"e_archive",invoice_mode:"per_dispatch",order_id:order.id,representative_snapshot:order.representative_snapshot??null,
    delivery_note_id:note.id,delivery_note_ids:[note.id],delivery_date:note.delivery_date,invoice_date:today,
    delivery_address_snapshot:note.delivery_address_snapshot??order.delivery_address_snapshot,
    due_date:addDays(today,party.payment_term_days??30),party_id:party.id,party_name:party.legal_name,
    billing_party:{legal_name:party.legal_name,tax_number:party.tax_number,tax_office:party.tax_office,billing_address:party.billing_address},
    status:"posted",lines:billed,total_net:fmt(net),total_vat:fmt(vat),total_gross:fmt(net+vat),...currencyTotals(billed,currency),paid_amount:0,
  });
  await sr.entities.DeliveryNote.update(note.id,{status:"invoiced",invoice_no:doc_no});
  const open=await sr.entities.DeliveryNote.filter({order_id:order.id,status:"delivered"});
  await sr.entities.SalesOrder.update(order.id,{
    invoice_mode:"per_dispatch",status:order.status==="delivered"&&!open.length?"invoiced":order.status,
  });
  await postSalesInvoice(sr,invoice);
  return {id:invoice.id,doc_no};
}
