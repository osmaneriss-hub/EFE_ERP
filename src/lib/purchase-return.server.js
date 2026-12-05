import { serialKey } from "./stock-serial.server.js";
import { divRound, fmt, scaled } from "./money.server.js";
import { costTotal, istanbulToday, nextNo, stockLotsRaw } from "./stock.server.js";
import { recordCash } from "./cash.server.js";
import { postJournal } from "./accounting.server.js";

export async function returnPurchaseInvoiceImpl(sr, { id, line_index, qty, reference, serials = [], quality_lot_no, refund_account_id, refund_reference }) {
  const inv = await sr.entities.PurchaseInvoice.get(id);
  if (inv.currency) throw new Error("Dövizli alış iadesi için para birimli mutabakat gerekli.");
  const line = inv.lines?.[line_index];
  if (inv.status !== "posted" || !line || !inv.order_id) throw new Error("Kesinleşmiş alış faturası satırı gerekli.");
  const order = await sr.entities.PurchaseOrder.get(inv.order_id);
  const prior = await sr.entities.PurchaseReturn.filter({ invoice_id: id });
  if (prior.some(row => row.reference === reference)) throw new Error("İade referansı zaten kayıtlı.");
  const previous = prior.filter(row => row.line_index === line_index).reduce((sum,row) => sum + scaled(row.qty,3),0n);
  const totalQty = scaled(line.qty,3);
  const quantity = scaled(qty,3);
  if (quantity <= 0n || previous + quantity > totalQty) throw new Error("İade miktarı fatura satırını aşıyor.");
  const portion = value => divRound(scaled(value,2)*(previous+quantity),totalQty)-divRound(scaled(value,2)*previous,totalQty);
  const net = portion(line.line_net);
  const vat = portion(line.line_vat);
  const gross = net + vat;
  const returned = scaled(inv.returned_amount,2);
  const refundDue = scaled(inv.refund_due_amount ?? inv.refunded_amount,2);
  const outstanding = scaled(inv.total_gross,2)-scaled(inv.paid_amount,2)-returned+refundDue;
  if (outstanding < 0n) throw new Error("Alış faturası bakiyesi mutabakat gerektiriyor.");
  const refund = gross > outstanding ? gross-outstanding : 0n;
  if (Boolean(refund_account_id) !== Boolean(refund_reference?.trim())) throw new Error("Geri ödeme hesabı ve referansı birlikte girilmelidir.");
  if (!refund && (refund_account_id || refund_reference)) throw new Error("Bu iade açık tedarikçi borcundan düşülür.");
  const lot_no = order.doc_no + "-" + ((line.order_line_index ?? line_index) + 1);
  const receipts = await sr.entities.StockMovement.filter({ doc_type:"purchase_order", doc_no:order.doc_no, product_id:line.product_id, movement_type:"goods_receipt" });
  const keys = serials.map(serialKey);
  const source = receipts.filter(r => (r.source_lot_no??r.lot_no) === lot_no);
  const selected = source.filter(r=>r.serial_no && keys.includes(r.serial_no));
  if (selected.length !== keys.length || new Set(keys).size !== keys.length || BigInt(keys.length)*1000n > quantity) {
    throw new Error("İade serileri asıl alış satırıyla uyuşmuyor.");
  }
  let qualityHold, qualityPosition, qualityReturned=0n;
  if (quality_lot_no) {
    [qualityHold]=await sr.entities.StockHold.filter({product_id:line.product_id,lot_no:quality_lot_no,kind:"quality_rejected",status:"active"});
    if (!qualityHold?.quality_split_id || keys.length) throw new Error("Bağlı ve serisiz bir kalite ret lotu gerekli.");
    const split=await sr.entities.QualityLotSplit.get(qualityHold.quality_split_id);
    const root=await sr.entities.StockHold.get(split.hold_id);
    const child=split.children?.find(row=>row.lot_no===quality_lot_no&&row.kind==="quality_rejected");
    if (!child || split.status!=="approved" || root.purchase_order_id!==order.id ||
        root.purchase_line_index!==(line.order_line_index??line_index) || root.lot_no!==lot_no ||
        source.length!==1 || source[0].serial_no || scaled(source[0].qty,3)!==totalQty) {
      throw new Error("Kalite ret lotu asıl mal kabul ve fatura satırıyla uyuşmuyor.");
    }
    qualityPosition=await sr.entities.StockMovement.get(child.movement_id);
    qualityReturned=prior.filter(row=>row.quality_hold_id===qualityHold.id).reduce((sum,row)=>sum+scaled(row.qty,3),0n);
    if (qualityReturned+quantity>scaled(qualityPosition.qty,3)) throw new Error("İade ret lotu miktarını aşıyor.");
  }
  const lots = await stockLotsRaw(sr,{ product_id:line.product_id, lot_no:{$in:quality_lot_no?[quality_lot_no]:[lot_no,...selected.map(r=>r.lot_no)]} });
  lots.sort((a,b)=>Number(Boolean(b.serial_no))-Number(Boolean(a.serial_no)));
  const today = istanbulToday();
  const doc_no = await nextNo(sr,"PurchaseReturn","AI-"+today.slice(0,4)+"-",6);
  const cost = scaled(line.receipt_unit_cost ?? line.unit_cost,6);
  const offset = scaled(line.receipt_qty_offset, 3) + previous;
  const moves = [];
  let removed = 0n;
  let serialCount = 0;
  for (const lot of lots) {
    if (removed === quantity) break;
    const allowed=qualityPosition ? lot.warehouse_id===qualityPosition.warehouse_id &&
      (lot.location_id??null)===(qualityPosition.location_id??null) && lot.expiry_date===(qualityPosition.expiry_date??null)
      : !lot.location_id && source.some(receipt=>receipt.lot_no===lot.lot_no && receipt.warehouse_id===lot.warehouse_id &&
        (receipt.expiry_date??null)===lot.expiry_date);
    if (lot.qtyM<=0n || !allowed) continue;
    const amount = lot.qtyM < quantity-removed ? lot.qtyM : quantity-removed;
    const receipt = selected.find(row => row.serial_no === lot.serial_no);
    const value = qualityPosition ? divRound(scaled(qualityPosition.total_cost,2)*(qualityReturned+removed+amount),scaled(qualityPosition.qty,3))-
      divRound(scaled(qualityPosition.total_cost,2)*(qualityReturned+removed),scaled(qualityPosition.qty,3)) : receipt ? scaled(receipt.total_cost,2)
      : costTotal(offset+removed+amount,cost)-costTotal(offset+removed,cost);
    const { qtyM, ...position } = lot;
    const {serial_no: registeredSerial, ...movement} = position;
    if (registeredSerial) serialCount++;
    moves.push({ ...movement, qty:fmt(-amount,3), unit_cost:qualityPosition?.unit_cost??fmt(cost,6), total_cost:fmt(-value),
      movement_date:today, movement_type:"purchase_return_out", doc_type:"purchase_return", doc_no });
    removed += amount;
  }
  if (removed !== quantity || serialCount !== keys.length) throw new Error("Asıl mal kabul lotlarında yeterli iade stoku yok.");
  const stockCost = moves.reduce((sum,movement)=>sum-scaled(movement.total_cost,2),0n);
  const row = await sr.entities.PurchaseReturn.create({ doc_no, invoice_id:id, invoice_no:inv.doc_no, party_id:inv.party_id,
    party_name:inv.party_name, return_date:today, line_index, qty:fmt(quantity,3), reference, status:"posted",
    quality_hold_id:qualityHold?.id,quality_lot_no,quality_product_id:qualityPosition?.product_id,
    quality_warehouse_id:qualityPosition?.warehouse_id,quality_location_id:qualityPosition?.location_id,quality_expiry_date:qualityPosition?.expiry_date,
    total_net:fmt(net), total_vat:fmt(vat), total_gross:fmt(gross), stock_cost:fmt(stockCost), cost_variance:fmt(stockCost-net), refund_due_amount:fmt(refund), refunded_amount:0 });
  await sr.entities.StockMovement.bulkCreate(moves.map(move=>qualityHold?{...move,quality_purchase_return_id:row.id}:move));
  if (gross > 0n) await postJournal(sr,{ entry_date:today, source:"purchase_return", source_id:row.id,
    description:`Alış iadesi ${doc_no} · ${inv.doc_no} · ${reference}`,
    // 153 carries the purchase invoice net after receipt accrual adjustment. Lot movements reverse receipt cost.
    lines:[{ account_code:"320", debit:fmt(gross) },{ account_code:"153", credit:fmt(net) },
      { account_code:"191", credit:fmt(vat) }].filter(entry => entry.debit || entry.credit) });
  await sr.entities.PurchaseInvoice.update(id,{returned_amount:fmt(returned+gross),refund_due_amount:fmt(refundDue+refund)});
  if (inv.budget_center_id) await sr.entities.PurchaseOrder.update(order.id, {
    budget_returned_net: fmt(scaled(order.budget_returned_net, 2) + net),
  });
  if (refund && refund_account_id) await settlePurchaseReturnImpl(sr,{id:row.id,refund_account_id,refund_reference});
  return { doc_no };
}

export async function settlePurchaseReturnImpl(sr,{id,refund_account_id,refund_reference,amount}) {
  const row = await sr.entities.PurchaseReturn.get(id);
  const settled = scaled(row.refunded_amount,2);
  const remaining = scaled(row.refund_due_amount,2)-settled;
  if (row.status !== "posted" || remaining <= 0n) throw new Error("Bu iadede bekleyen tedarikçi geri ödemesi yok.");
  const refund = amount == null ? remaining : scaled(amount,2);
  if (refund <= 0n || refund > remaining) throw new Error("Geri ödeme tutarı bekleyen alacağı aşıyor veya geçersiz.");
  const invoice = await sr.entities.PurchaseInvoice.get(row.invoice_id);
  if (invoice.status !== "posted") throw new Error("Alış faturası kesinleşmiş durumda değil.");
  const today = istanbulToday();
  await recordCash(sr,{account_id:refund_account_id,direction:"in",amount:fmt(refund),counter_code:"320",
    description:`Alış iadesi geri ödemesi ${row.doc_no} · ${refund_reference}`,date:today,source:"purchase_return_refund",
    source_id:settled?row.id+"-"+settled:row.id,party_id:row.party_id,party_name:row.party_name,ref_no:row.doc_no,external_reference:refund_reference});
  await sr.entities.PurchaseReturn.update(id,{refunded_amount:fmt(settled+refund),refund_account_id,refund_reference});
  await sr.entities.PurchaseInvoice.update(invoice.id,{refunded_amount:fmt(scaled(invoice.refunded_amount,2)+refund)});
  return {doc_no:row.doc_no};
}
