import {purchasePaymentContext} from "./purchase-payment-context.js";
import { openPurchaseBudgetStatuses, purchaseBudgetNet, purchaseBudgetPolicy, reservePurchaseBudget } from "./budget.server.js";
import { splitSerialReceipt } from "./stock-serial.server.js";
import {requireOpenForeignBatch} from "./foreign-valuation-batch.server.js";
import {billCurrencyLine,confirmDocumentCurrency,currencyLine,currencyTotals,documentCurrency} from "./document-currency.server.js";
// Satın alma: tedarikçi siparişi -> mal kabul -> tedarikçi faturası -> ödeme.
import { scaled, fmt, divRound, lineAmounts, lineToRecord } from "./money.server.js";
import { istanbulToday, addDays, nextNo, warehouseByKind, costTotal } from "./stock.server.js";
import { ensureCodes, postJournal, postPurchaseInvoice } from "./accounting.server.js";
import { recordCash } from "./cash.server.js";
import {supplierSnapshot} from "./product-supplier.server.js";

const items = (r) => r.items ?? r;

export async function createPurchaseOrderImpl(sr, input) {
  const today = istanbulToday();
  const orderDate=input.order_date||today;
  const promised=input.promised_date;
  if(promised!==undefined){
    if(typeof promised!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(promised)||!Number.isFinite(Date.parse(promised))||new Date(promised).toISOString().slice(0,10)!==promised||promised<orderDate)throw new Error('Vaat edilen termin sipariş tarihinden önce veya geçersiz olamaz.');
  }
  const party = await sr.entities.Party.get(input.party_id);
  if (!party.is_active || party.party_type === "customer") throw new Error("Etkin tedarikçi seçilmelidir.");
  const ids = [...new Set(input.lines.map((l) => l.product_id))];
  const products = await Promise.all(ids.map(id => sr.entities.Product.get(id)));
  const pmap = new Map(products.map(product => [product.id, product]));
  const currency=documentCurrency(input);
  if (input.budget_center_id && currency.currency) throw new Error("Stok alım bütçesi yalnız TL siparişinde kullanılabilir.");
  const center = input.budget_center_id ? await sr.entities.CostCenter.get(input.budget_center_id) : null;
  let net = 0n;
  let vat = 0n;
  const lines = [];
  for (const l of input.lines) {
    const p = pmap.get(l.product_id);
    if (!p) throw new Error("Ürün bulunamadı.");
    const a = lineAmounts({ qty: l.qty, unit_price: l.unit_cost, discount_rate: 0, vat_rate: p.vat_rate });
    const supplier_product_snapshot=await supplierSnapshot(sr,p,party);
    const line=currencyLine(lineToRecord({product_id:p.id,product_name:p.name,qty:l.qty,unit_cost:l.unit_cost,vat_rate:p.vat_rate,...(supplier_product_snapshot?{supplier_product_snapshot}:{})},a),a,currency,"unit_cost");
    net+=scaled(line.line_net,2);vat+=scaled(line.line_vat,2);
    lines.push(line);
  }
  const doc_no = await nextNo(sr, "PurchaseOrder", `PO-${today.slice(0, 4)}-`, 6);
  return sr.entities.PurchaseOrder.create({
    doc_no, order_date: orderDate, promised_date: promised, party_id: party.id, party_name: party.legal_name,
    status: "draft", lines, total_net: fmt(net), total_vat: fmt(vat), total_gross: fmt(net + vat), ...currencyTotals(lines,currency),
    budget_center_id: center?.id, budget_center_code: center?.code,
    note: input.note || undefined,
  });
}

function contractLines(contract) {
  return contract.lines??[{product_id:contract.product_id,product_name:contract.product_name,
    unit_cost:contract.unit_cost,min_qty:contract.min_qty,max_qty:contract.max_qty}];
}

function contractUsage(orders) {
  const used=new Map();
  for (const order of orders) {
    if (order.status==="cancelled") continue;
    for (const line of order.lines??[]) {
      used.set(line.product_id,(used.get(line.product_id)??0n)+scaled(order.remainder_cancelled?line.received_qty:line.qty,3));
    }
  }
  return used;
}

export async function listPurchaseContracts(store) {
  const [contracts,orders]=await Promise.all([store.entities.PurchaseContract.filter(),store.entities.PurchaseOrder.filter()]);
  const byContract=new Map();
  for (const order of orders) if (order.contract_id) {
    const group=byContract.get(order.contract_id)??[];
    group.push(order);
    byContract.set(order.contract_id,group);
  }
  return contracts.map(row=>{
    const used=contractUsage(byContract.get(row.id)??[]);
    const lines=contractLines(row).map(line=>{
      const consumed=used.get(line.product_id)??0n;
      return {...line,used_qty:fmt(consumed,3),remaining_qty:fmt(scaled(line.max_qty,3)-consumed,3)};
    });
    return {...row,lines,product_name:lines.map(line=>line.product_name).join(" · "),
      used_qty:fmt([...used.values()].reduce((sum,qty)=>sum+qty,0n),3),
      remaining_qty:fmt(lines.reduce((sum,line)=>sum+scaled(line.remaining_qty,3),0n),3),
      can_order:(!row.rfq_id||!byContract.has(row.id))&&lines.some(line=>line.remaining_qty>=line.min_qty)};
  });
}

export async function createPurchaseContract(store,user,input,source={}) {
  const vendor=await store.entities.Party.get(input.party_id);
  if (!vendor.is_active||vendor.party_type==="customer") throw new Error("Etkin tedarikçi gerekli.");
  const terms=contractLines(input);
  if (input.valid_from>input.valid_to || !terms.length || terms.length>100 ||
      new Set(terms.map(line=>line.product_id)).size!==terms.length) throw new Error("Sözleşme tarihi veya ürün satırları geçersiz.");
  const lines=[];
  for (const line of terms) {
    const product=await store.entities.Product.get(line.product_id);
    if (!product.is_active || line.min_qty<=0 || line.unit_cost<=0 || line.min_qty>line.max_qty ||
        fmt(scaled(line.min_qty,3),3)!==line.min_qty || fmt(scaled(line.max_qty,3),3)!==line.max_qty ||
        fmt(scaled(line.unit_cost,2))!==line.unit_cost) throw new Error("Etkin ürün ve geçerli sözleşme miktarı/fiyatı gerekli.");
    lines.push({...line,product_name:product.name});
  }
  const doc_no=await nextNo(store,"PurchaseContract",`PC-${istanbulToday().slice(0,4)}-`,6);
  return store.entities.PurchaseContract.create({...input,...source,doc_no,party_name:vendor.legal_name,product_name:lines[0].product_name,
    lines,price_revision:1,status:"draft",created_by:user.id});
}

export async function proposePurchaseContractPrices(store,user,{id,revision,prices,reason}) {
  const contract=await store.entities.PurchaseContract.get(id);
  const terms=contractLines(contract);
  if (contract.status!=="approved" || (contract.price_revision??1)!==revision || contract.pending_prices ||
      contract.valid_to<istanbulToday() || contract.rfq_id && !(await store.entities.SupplierRFQ.get(contract.rfq_id)).order_id) {
    throw new Error("Güncel, kullanılabilir sözleşme ve beklemeyen fiyat revizyonu gerekli.");
  }
  const updates=new Map(prices.map(row=>[row.product_id,row.unit_cost]));
  if (!updates.size || updates.size!==prices.length || prices.some(row=>
    !terms.some(line=>line.product_id===row.product_id) || row.unit_cost<=0 || fmt(scaled(row.unit_cost,2))!==row.unit_cost)) {
    throw new Error("Fiyat revizyonu sözleşme kalemlerine uymuyor.");
  }
  const revised=terms.map(line=>({...line,unit_cost:updates.get(line.product_id)??line.unit_cost}));
  if (!revised.some((line,index)=>line.unit_cost!==terms[index].unit_cost)) throw new Error("En az bir fiyat değişmeli.");
  const nextRevision=Math.max(revision,contract.price_reviews?.at(-1)?.revision??0)+1;
  return store.entities.PurchaseContract.update(id,{pending_prices:{revision:nextRevision,lines:revised,reason,actor_id:user.id,date:istanbulToday()}});
}

export async function decidePurchaseContractPrices(store,user,{id,revision,decision,reason}) {
  const contract=await store.entities.PurchaseContract.get(id);
  const pending=contract.pending_prices;
  if (!pending || pending.revision!==revision || pending.actor_id===user.id ||
      contract.status!=="approved" || contract.valid_to<istanbulToday()) throw new Error("Güncel fiyat revizyonuna bağımsız karar gerekli.");
  const reviewed={...pending,decision,decision_reason:reason,reviewer_id:user.id,decided_on:istanbulToday()};
  return store.entities.PurchaseContract.update(id,{
    pending_prices:null,price_reviews:[...(contract.price_reviews??[]),reviewed],
    ...(decision==="approve"?{
      price_history:[...(contract.price_history??[]),{revision:contract.price_revision??1,lines:contractLines(contract)}],
      price_revision:revision,lines:pending.lines,...(pending.lines.length===1?{unit_cost:pending.lines[0].unit_cost}:{}),
    }:{}),
  });
}

export async function approvePurchaseContract(store,user,{id,reason}) {
  const contract=await store.entities.PurchaseContract.get(id);
  if (contract.status!=="draft"||contract.created_by===user.id||contract.valid_to<istanbulToday()) {
    throw new Error("Başka kullanıcının süresi geçmemiş taslak sözleşmesi gerekli.");
  }
  return store.entities.PurchaseContract.update(id,{status:"approved",approved_by:user.id,approval_reason:reason,approved_on:istanbulToday()});
}

export async function setPurchaseContractStatus(store,user,{id,action,reason}) {
  const contract=await store.entities.PurchaseContract.get(id);
  const flows={
    suspend:{from:["approved"],to:"suspended"},
    resume:{from:["suspended"],to:"approved"},
    terminate:{from:["approved","suspended"],to:"terminated"},
  };
  const transition=flows[action];
  if (!transition?.from.includes(contract.status)) throw new Error("Sözleşme durumu bu işleme uygun değil.");
  const date=istanbulToday();
  if (action==="resume"&&(contract.valid_to<date||contract.suspended_by===user.id)) {
    throw new Error("Süresi geçmemiş sözleşmeyi askıya alan kişiden farklı bir yetkili yeniden etkinleştirmelidir.");
  }
  const history=[...(contract.status_history??[]),{action,date,reason,actor_id:user.id,from:contract.status,to:transition.to}];
  return store.entities.PurchaseContract.update(id,{status:transition.to,status_history:history,
    last_status_date:date,last_status_reason:reason,...(action==="suspend"?{
      suspended_by:user.id,suspended_on:date,suspension_reason:reason,
    }:{})});
}

export function suspendPurchaseContract(store,user,input) {
  return setPurchaseContractStatus(store,user,{...input,action:"suspend"});
}

export async function validateBidProducts(store,lines) {
  for (const line of lines) {
    const product=await store.entities.Product.get(line.product_id);
    if (!product.is_active || (product.unit??"—")!==line.unit ||
        scaled(product.vat_rate??20,4)!==scaled(line.vat_rate,4)) {
      throw new Error("Ürün birimi veya vergi oranı değişti; yeni talep açın.");
    }
  }
}

export async function orderFromPurchaseContract(store,{id,qty,lines,budget_center_id}) {
  const contract=await store.entities.PurchaseContract.get(id);
  const today=istanbulToday();
  if(contract.status!=="approved"||today<contract.valid_from||today>contract.valid_to) throw new Error("Geçerli ve onaylı sözleşme gerekli.");
  const terms=contractLines(contract);
  const rfq=contract.rfq_id?await store.entities.SupplierRFQ.get(contract.rfq_id):null;
  const bid=rfq?.bids.find(row=>row.bid_no===contract.rfq_bid_no);
  if (rfq && (!bid || rfq.contract_id!==id || rfq.status!=="contract_pending" || bid.valid_until<today ||
      bid.promised_date<today)) throw new Error("Teklif sözleşmesinden tek sipariş ve geçerli teklif gerekli.");
  if (bid) await validateBidProducts(store,bid.lines);
  const requested=rfq?bid.lines:lines??(terms.length===1?[{product_id:terms[0].product_id,qty}]:[]);
  if (!requested.length || new Set(requested.map(row=>row.product_id)).size!==requested.length) throw new Error("Geçerli sözleşme kalemleri gerekli.");
  const usage=contractUsage(await store.entities.PurchaseOrder.filter({contract_id:id}));
  const orderLines=[];
  for (const row of requested) {
    const term=terms.find(line=>line.product_id===row.product_id);
    const quantity=scaled(row.qty,3);
    if (!term || fmt(quantity,3)!==row.qty || quantity<scaled(term.min_qty,3)) throw new Error("Miktar sözleşme asgarisini veya hassasiyetini karşılamıyor.");
    if ((usage.get(row.product_id)??0n)+quantity>scaled(term.max_qty,3)) throw new Error("Sözleşme kalan miktarı aşılıyor.");
    orderLines.push({product_id:row.product_id,qty:row.qty,unit_cost:term.unit_cost});
  }
  const order=await createPurchaseOrderImpl(store,{party_id:contract.party_id,budget_center_id:rfq?rfq.budget_center_id:budget_center_id,
    promised_date:bid?.promised_date??addDays(today,contract.lead_days),lines:orderLines,
    note:rfq?`${rfq.doc_no} / teklif ${bid.reference}`:undefined});
  if (bid && (order.total_net!==bid.total_net || order.total_gross!==bid.total_gross)) throw new Error("Teklif ve sipariş tutarı uyuşmuyor.");
  const linked=await store.entities.PurchaseOrder.update(order.id,{contract_id:id,contract_no:contract.doc_no,
    contract_price_revision:contract.price_revision??1,contract_payment_term_days:contract.payment_term_days,
    ...(rfq?{rfq_id:rfq.id,rfq_bid_no:bid.bid_no,purchase_request_id:rfq.purchase_request_id,
      purchase_request_no:rfq.purchase_request_no,required_date:rfq.required_date}:{})});
  if (rfq) await store.entities.SupplierRFQ.update(rfq.id,{status:"awarded",order_id:order.id,order_no:order.doc_no,revision:rfq.revision+1});
  return linked;
}

export async function approvePurchaseOrderImpl(sr, id) {
  const o = await sr.entities.PurchaseOrder.get(id);
  if (o.status !== "draft") throw new Error("Yalnızca taslak sipariş onaylanabilir.");
  if (o.contract_id) {
    const contract=await sr.entities.PurchaseContract.get(o.contract_id);
    const today=istanbulToday(),revision=o.contract_price_revision??1;
    const terms=(contract.price_revision??1)===revision?contractLines(contract):
      contract.price_history?.find(row=>row.revision===revision)?.lines??[];
    if (contract.status!=="approved"||today<contract.valid_from||today>contract.valid_to||
      o.party_id!==contract.party_id||!o.lines.length||o.lines.some(line=>!terms.some(term=>
        line.product_id===term.product_id&&line.unit_cost===term.unit_cost))) {
      throw new Error("Sipariş geçerli sözleşme koşullarıyla uyuşmuyor.");
    }
  }
  if (!o.currency && !o.budget_center_id && (await purchaseBudgetPolicy(sr)).enabled) {
    throw new Error("Şirket stok alım bütçesi etkin. Siparişi onaylamadan önce masraf merkezi atayın.");
  }
  if (o.budget_center_id) await reservePurchaseBudget(sr, o);
  await sr.entities.PurchaseOrder.update(id, { status: "approved" });
  return { status: "approved" };
}

export async function assignPurchaseBudgetImpl(store, user, { id, center_id, reason }) {
  const order = await store.entities.PurchaseOrder.get(id);
  if (order.currency || order.budget_center_id || !["draft", ...openPurchaseBudgetStatuses].includes(order.status)) {
    throw new Error("Yalnız bütçesiz, açık TL siparişine masraf merkezi atanabilir.");
  }
  const invoices = await store.entities.PurchaseInvoice.filter({ order_id: id });
  if (invoices.length || order.invoice_no || order.remainder_cancelled) {
    throw new Error("Fatura veya kalan iptali bulunan sipariş bütçeye alınamaz.");
  }
  const receipts = await store.entities.StockMovement.filter({
    doc_type: "purchase_order", doc_no: order.doc_no, movement_type: "goods_receipt",
  });
  if (order.status === "draft" || order.status === "approved") {
    if (receipts.length || order.lines.some(line => scaled(line.received_qty, 3) > 0n)) {
      throw new Error("Sipariş durumu ile mal kabul kayıtları tutarsız.");
    }
  } else {
    const quantities = new Map();
    for (const movement of receipts) {
      const lot = movement.source_lot_no ?? movement.lot_no;
      const quantity = scaled(movement.qty, 3);
      if (quantity <= 0n) throw new Error("Eski mal kabul miktarı mutabakat gerektiriyor.");
      const key = JSON.stringify([lot, movement.product_id]);
      quantities.set(key, (quantities.get(key) ?? 0n) + quantity);
    }
    if (!Number.isInteger(order.receipt_count) || order.receipt_count < 1 || !receipts.length ||
        order.lines.some((line, index) => {
          const key = JSON.stringify([`${order.doc_no}-${index + 1}`, line.product_id]);
          const booked = scaled(line.received_qty, 3);
          const received = quantities.get(key) ?? 0n;
          quantities.delete(key);
          return booked !== received || booked < 0n || booked > scaled(line.qty, 3) ||
            (order.status === "received" && booked !== scaled(line.qty, 3));
        }) || quantities.size) throw new Error("Eski mal kabul miktarı mutabakat gerektiriyor.");
  }
  const accruals = await store.entities.JournalEntry.filter({
    status: "posted", source: "purchase_receipt", source_id: { $regex: `^${id}-receipt(?:-[0-9]+)?$` },
  });
  const receiptValue = receipts.reduce((sum, movement) => sum + scaled(movement.total_cost, 2), 0n);
  const accruedValue = accruals.flatMap(entry => entry.lines).filter(line => line.account_code === "329")
    .reduce((sum, line) => sum + scaled(line.credit, 2) - scaled(line.debit, 2), 0n);
  if (receiptValue !== accruedValue) throw new Error("Mal kabul ile 329 tahakkuku mutabakat gerektiriyor.");
  const center = await store.entities.CostCenter.get(center_id);
  if (order.status !== "draft") await reservePurchaseBudget(store, { ...order, budget_center_id: center_id });
  await store.entities.PurchaseOrder.update(id, {
    budget_center_id: center_id, budget_center_code: center.code, budget_assignment: { actor_id: user.id, reason, assigned_at: new Date().toISOString() },
  });
  return { doc_no: order.doc_no, status: order.status };
}

export async function receivePurchaseOrderImpl(sr, id, quantities, actor) {
  const today = istanbulToday();
  const o = await sr.entities.PurchaseOrder.get(id);
  if (o.remainder_cancelled || !["approved","partially_received"].includes(o.status)) throw new Error("Yalnızca açık onaylı siparişe mal kabul yapılabilir.");
  const requested=new Map();
  for(const entry of quantities??[]) {
    if(!o.lines[entry.line_index] || requested.has(entry.line_index)) throw new Error("Mal kabul satırı geçersiz veya tekrar edilmiş.");
    requested.set(entry.line_index,entry);
  }
  const round=(o.receipt_count??0)+1;
  const lines=o.lines.map(l=>({...l}));
  const main = await warehouseByKind(sr, "main");
  const moves = [];
  const updates = [];
  const qualityHolds=[];
  for (let i = 0; i < lines.length; i += 1) {
    const l = lines[i];
    const prev=scaled(l.received_qty,3);
    const remaining=scaled(l.qty,3)-prev;
    const request=requested.get(i);
    const qtyM=quantities ? scaled(request?.qty,3) : remaining;
    if(qtyM<0n || qtyM>remaining) throw new Error("Teslim alınan miktar siparişin kalanını aşıyor.");
    if(qtyM===0n) continue;
    l.received_qty=fmt(prev+qtyM,3);
    const p = await sr.entities.Product.get(l.product_id);
    const cost = scaled(l.unit_cost, 6);
    const total = costTotal(prev+qtyM,cost)-costTotal(prev,cost);
    if (request?.quality_required) {
      if (!actor || prev!==0n || qtyM!==remaining || p.serial_required || request.serials?.length) {
        throw new Error("Kalite beklemeli kabul için ilk teslimatta tam ve serisiz sipariş kalemi gerekli.");
      }
      qualityHolds.push({product_id:p.id,product_name:p.name,lot_no:`${o.doc_no}-${i+1}`,kind:"quality_pending",
        status:"active",reason:"Mal kabul kalite kontrolü",placed_on:today,placed_by:actor.id,
        purchase_order_id:o.id,purchase_line_index:i});
    }
    moves.push(...splitSerialReceipt({
      movement_date: today, product_id: p.id, product_name: p.name, warehouse_id: main.id,
      warehouse_name: main.name, lot_no: `${o.doc_no}-${i + 1}`,
      expiry_date: p.shelf_life_days ? addDays(today, p.shelf_life_days) : undefined,
      movement_type: "goods_receipt", qty: fmt(qtyM, 3), unit_cost: fmt(cost, 6),
      total_cost: fmt(total), doc_type: "purchase_order", doc_no: o.doc_no,
    }, request?.serials));
    updates.push({ id: p.id, purchase_price: l.unit_cost });
  }
  if (o.budget_center_id && o.invoice_no && moves.some(row => row.serial_no)) {
    throw new Error("Kısmi faturalanmış siparişe seri numaralı mal kabulü yapılamaz.");
  }
  if(!moves.length) throw new Error("Pozitif teslim miktarı gerekli.");
  await sr.entities.StockMovement.bulkCreate(moves);
  await sr.entities.StockHold.bulkCreate(qualityHolds);
  const value = moves.reduce((sum,m)=>sum+scaled(m.total_cost,2),0n);
  if (value>0n) {
    await ensureCodes(sr,[{code:"329",name:"Diğer Ticari Borçlar",type:"liability"}]);
    await postJournal(sr,{entry_date:today,source:"purchase_receipt",source_id:o.id+"-receipt-"+round,
      description:`Faturası beklenen mal kabulü ${o.doc_no}`,
      lines:[{account_code:"153",debit:fmt(value),credit:0},{account_code:"329",debit:0,credit:fmt(value)}]});
  }
  await sr.entities.Product.bulkUpdate(updates);
  const status=lines.every(l=>scaled(l.received_qty,3)===scaled(l.qty,3))?"received":"partially_received";
  await sr.entities.PurchaseOrder.update(id,{status,lines,receipt_count:round});
  return {status,lots:moves.length};
}

export async function invoicePurchaseOrderImpl(sr, id, rate) {
  const today = istanbulToday();
  const o = await sr.entities.PurchaseOrder.get(id);
  if (o.budget_center_id) return invoiceBudgetPurchase(sr, o, today, rate?.receipt_batch);
  if (o.status !== "received") throw new Error("Faturalamadan önce mal kabul yapılmalı.");
  const receipts=o.currency?await sr.entities.StockMovement.filter({doc_type:"purchase_order",doc_no:o.doc_no,movement_type:"goods_receipt"}):[];
  const dates=[...new Set(receipts.map(row=>row.movement_date))];
  if (o.currency && dates.length!==1) throw new Error("Farklı mal kabul tarihli dövizli alış, belge bazlı muhasebe incelemesi gerektiriyor.");
  const currency=confirmDocumentCurrency(o,rate,dates[0]??today);
  await requireOpenForeignBatch(sr,currency.currency,today);
  const billed=o.lines.map(line=>({...billCurrencyLine(line,currency,"unit_cost"),receipt_unit_cost:currency.currency?line.unit_cost:undefined}));
  const party = await sr.entities.Party.get(o.party_id);
  const doc_no = await nextNo(sr, "PurchaseInvoice", `PF-${today.slice(0, 4)}-`, 6);
  const inv = await sr.entities.PurchaseInvoice.create({
    doc_no, invoice_date: today, due_date: addDays(today, o.contract_payment_term_days ?? party.payment_term_days ?? 30),
    party_id: party.id, party_name: party.legal_name, order_id: o.id, status: "posted",
    lines: billed, total_net: o.total_net, total_vat: o.total_vat, total_gross: o.total_gross, ...currencyTotals(billed,currency), paid_amount: 0,
  });
  await postPurchaseInvoice(sr, inv);
  await sr.entities.PurchaseOrder.update(id, { status: "invoiced", invoice_no: doc_no });
  return { doc_no };
}

async function invoiceBudgetPurchase(store, order, today, receiptBatch) {
  if (receiptBatch !== order.receipt_count) throw new Error("Mal kabul listesi değişti. Siparişi yenileyin.");
  if (!["received", "partially_received"].includes(order.status)) throw new Error("Faturalamadan önce mal kabul yapılmalı.");
  const receipts = await store.entities.StockMovement.filter({
    doc_type: "purchase_order", doc_no: order.doc_no, movement_type: "goods_receipt",
  });
  if ((order.status === "partially_received" && !order.remainder_cancelled || order.invoice_no) &&
      receipts.some(row => row.serial_no)) throw new Error("Serili siparişte kısmi faturalama yapılamaz.");

  const billed = [];
  const lines = order.lines.map((line, index) => {
    const previous = scaled(line.invoiced_qty, 3);
    const received = scaled(line.received_qty, 3);
    if (received === previous) return line;
    const net = purchaseBudgetNet(line, line.received_qty) - purchaseBudgetNet(line, line.invoiced_qty);
    const taxAt = quantity => divRound(scaled(line.line_vat, 2) * quantity, scaled(line.qty, 3));
    const vat = taxAt(received) - taxAt(previous);
    billed.push({ ...line, order_line_index: index, receipt_qty_offset: fmt(previous, 3), qty: fmt(received - previous, 3),
      line_net: fmt(net), line_vat: fmt(vat), line_gross: fmt(net + vat) });
    return { ...line, invoiced_qty: fmt(received, 3) };
  });
  if (!billed.length) throw new Error("Faturalanmamış mal kabulü yok.");

  const sum = key => billed.reduce((total, line) => total + scaled(line[key], 2), 0n);
  const invoiceNet = sum("line_net");
  const receiptTotal = receipts.reduce((total, row) => total + scaled(row.total_cost, 2), 0n);
  const accrual = receiptTotal - scaled(order.invoiced_receipt_cost, 2);
  const party = await store.entities.Party.get(order.party_id);
  const doc_no = await nextNo(store, "PurchaseInvoice", `PF-${today.slice(0, 4)}-`, 6);
  const invoice = await store.entities.PurchaseInvoice.create({
    doc_no, invoice_date: today, due_date: addDays(today, order.contract_payment_term_days ?? party.payment_term_days ?? 30),
    party_id: party.id, party_name: party.legal_name, order_id: order.id, status: "posted",
    lines: billed, total_net: fmt(invoiceNet), total_vat: fmt(sum("line_vat")),
    total_gross: fmt(sum("line_gross")), paid_amount: 0, budget_center_id: order.budget_center_id, receipt_batch: receiptBatch,
  });
  await postPurchaseInvoice(store, invoice, accrual);
  const status = order.remainder_cancelled ? "closed" : order.status === "received" ? "invoiced" : order.status;
  await store.entities.PurchaseOrder.update(order.id, {
    status, lines, invoice_no: doc_no, invoiced_receipt_cost: fmt(receiptTotal),
    budget_billed_net: fmt(scaled(order.budget_billed_net, 2) + invoiceNet),
  });
  return { doc_no };
}

export async function cancelPurchaseOrderImpl(sr, id) {
  const o = await sr.entities.PurchaseOrder.get(id);
  if (o.budget_center_id && o.status === "partially_received" && !o.remainder_cancelled) {
    const pending = o.lines.some(line => scaled(line.received_qty, 3) > scaled(line.invoiced_qty, 3));
    const status = pending ? o.status : "closed";
    await sr.entities.PurchaseOrder.update(id, { remainder_cancelled: true, status });
    return { status };
  }
  if (["invoiced", "received", "partially_received", "closed"].includes(o.status)) throw new Error("Mal kabul edilmiş sipariş iptal edilemez.");
  await sr.entities.PurchaseOrder.update(id, { status: "cancelled" });
  return { status: "cancelled" };
}

export async function payPurchaseInvoiceImpl(sr, { id, amount, cash_account_id }) {
  const inv = await sr.entities.PurchaseInvoice.get(id);
  if (inv.status !== "posted" || inv.currency) throw new Error("Dövizli faturayı döviz ödeme ekranından kapatın.");
  const remaining = scaled(inv.total_gross, 2) - scaled(inv.paid_amount, 2) - scaled(inv.returned_amount,2) + scaled(inv.refund_due_amount ?? inv.refunded_amount,2);
  const amt = scaled(amount, 2);
  if (amt <= 0n) throw new Error("Tutar geçersiz.");
  if (amt > remaining) throw new Error("Ödeme kalan tutarı aşıyor.");
  const mv = await recordCash(sr, {
    account_id: cash_account_id, direction: "out", amount, counter_code: "320",
    description: `Alış faturası ödemesi ${inv.doc_no} - ${inv.party_name}`,
    ...purchasePaymentContext(inv), source: "purchase_payment",
  });
  await sr.entities.PurchaseInvoice.update(id, { paid_amount: fmt(scaled(inv.paid_amount, 2) + amt) });
  return { doc_no: mv.doc_no };
}