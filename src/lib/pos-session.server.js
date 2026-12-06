import {assertCollectionMethod} from "./customer-preferences.js";
import { defaultCashAccount } from "./cash.server.js";
import { posSale } from "./commercial.server.js";
import { createCollectionImpl } from "./finance.server.js";
import { fmt, scaled } from "./money.server.js";
import { permits } from "./permissions.js";
import { createReturnImpl } from "./sales-docs.server.js";
import { serialKey } from "./stock-serial.server.js";
import { invoiceOrderImpl } from "./sales.server.js";
import { costTotal, istanbulToday, nextNo } from "./stock.server.js";

function cents(value) {
  const result=scaled(value,2);
  if (typeof value!=="number" || value<0 || fmt(result,2)!==value) throw new Error("Geçerli kuruş tutarı gerekli.");
  return result;
}

async function requireSession(store,actor,id,supervisor=false) {
  const row=await store.entities.PosSession.get(id);
  if (row.status!=="open" || (!supervisor&&row.opened_by!==actor.id)) throw new Error("Kullanıcının açık kasa oturumu gerekli.");
  return row;
}

export async function openPosSession(store,actor,{cash_account_id,opening_cash}) {
  const opening=cents(opening_cash);
  const cash=await store.entities.CashAccount.get(cash_account_id);
  if (!cash.is_active || cash.kind!=="cash" || cash.currency && cash.currency!=="TRY") throw new Error("Etkin TL kasa hesabı gerekli.");
  const card=await defaultCashAccount(store,"card");
  if (card.currency&&card.currency!=="TRY") throw new Error("Kart kayıtları için TL banka hesabı gerekli.");
  const date=istanbulToday();
  const doc_no=await nextNo(store,"PosSession",`POS-${date.slice(0,4)}-`,6);
  return store.entities.PosSession.create({doc_no,opened_on:date,opened_by:actor.id,status:"open",
    cash_account_id:cash.id,cash_name:cash.name,card_account_id:card.id,
    opening_cash:fmt(opening),cash_sales:0,cash_refunds:0,card_sales:0,card_refunds:0});
}

export async function checkoutPos(store,actor,{session_id,party_id,lines,cash,card}) {
  const session=await requireSession(store,actor,session_id);
  const cashAmount=cents(cash), cardAmount=cents(card);
  if (!cashAmount&&!cardAmount) throw new Error("En az bir ödeme tutarı gerekli.");
  const party=await store.entities.Party.get(party_id);
  if(cashAmount>0n)assertCollectionMethod(party,"cash");
  if(cardAmount>0n)assertCollectionMethod(party,"card");
  const order=await posSale(store,actor,{party_id,lines});
  if (order.status!=="approved") throw new Error("Sipariş onay gerektiriyor. Kasa satışı tamamlanmadı.");
  if (cashAmount+cardAmount!==scaled(order.total_gross,2)) throw new Error("Ödeme toplamı satış tutarıyla eşit olmalıdır.");
  const invoice=await invoiceOrderImpl(store,order.id);
  await store.entities.SalesInvoice.update(invoice.id,{pos_session_id:session.id});
  const tenders=[];
  for (const [method,amount,account_id] of [["cash",cashAmount,session.cash_account_id],["card",cardAmount,session.card_account_id]]) {
    if (!amount) continue;
    const account=await store.entities.CashAccount.get(account_id);
    const collection=await createCollectionImpl(store,{party_id,method,amount:fmt(amount),
      allocations:[{invoice_id:invoice.id,amount:fmt(amount)}]},account);
    tenders.push({method,amount:collection.amount,account_id,collection_id:collection.id});
  }
  const sale=await store.entities.PosSale.create({session_id,invoice_id:invoice.id,invoice_no:invoice.doc_no,party_id,
    total:invoice.total_gross,tenders,refunds:[]});
  await store.entities.PosSession.update(session_id,{cash_sales:fmt(scaled(session.cash_sales,2)+cashAmount),
    card_sales:fmt(scaled(session.card_sales,2)+cardAmount)});
  return {id:sale.id,doc_no:invoice.doc_no,total:invoice.total_gross};
}

export async function refundPosSale(store,actor,{session_id,sale_id,invoice_line_index,qty,method,cash,card,cancel,serials=[],reason}) {
  if (!permits(actor,"pos:refund")) throw new Error("POS iade yetkisi gerekli.");
  const session=await requireSession(store,actor,session_id,true);
  const sale=await store.entities.PosSale.get(sale_id);
  const originalSession=await store.entities.PosSession.get(sale.session_id);
  if (session.opened_by===actor.id || originalSession.opened_by===actor.id) {
    throw new Error("POS iadesi için kasa sahiplerinden bağımsız yetkili gerekli.");
  }
  if (originalSession.status==="open" && originalSession.id!==session.id) throw new Error("Açık satış kendi kasasından iade edilmelidir.");
  if (sale.cancelled_on) throw new Error("POS satışı daha önce iptal edildi.");
  const invoice=await store.entities.SalesInvoice.get(sale.invoice_id);
  const prior=await store.entities.SalesReturn.filter({invoice_id:invoice.id,status:"posted"});
  const serialKeys=serials.map(serialKey);
  const originalIssues=cancel&&serialKeys.length?await store.entities.StockMovement.filter({
    doc_no:invoice.doc_no,doc_type:"sales_invoice",movement_type:"sale_issue",serial_no:{$in:serialKeys},
  }):[];
  if (cancel&&originalIssues.length!==serialKeys.length) throw new Error("İptal serileri kaynak POS faturasına ait olmalıdır.");
  const lines=cancel ? invoice.lines.flatMap((line,index)=>{
    const returned=prior.flatMap(row=>row.lines).filter(row=>row.invoice_line_index===index)
      .reduce((sum,row)=>sum+scaled(row.qty,3),0n);
    const remaining=scaled(line.qty,3)-returned;
    const lineSerials=originalIssues.filter(move=>move.invoice_line_index===index).map(move=>move.serial_no);
    if (remaining<=0n && lineSerials.length) throw new Error("İade edilmiş seri yeniden işlenemez.");
    return remaining>0n?[{product_id:line.product_id,invoice_line_index:index,qty:fmt(remaining,3),serials:lineSerials}]:[];
  }) : [{product_id:invoice.lines[invoice_line_index]?.product_id,invoice_line_index,qty,serials:serialKeys}];
  if (!lines.length || lines.some(line=>!line.product_id)) throw new Error("İadeye uygun fatura satırı gerekli.");
  let legs;
  const ret=await createReturnImpl(store,{invoice_id:invoice.id,lines,note:reason,refund_reference:reason},
    {posSessionId:originalSession.id,allocateRefund(amount){
      const remaining=type=>scaled(sale.tenders.find(row=>row.method===type)?.amount,2)-
        sale.refunds.filter(row=>row.method===type).reduce((sum,row)=>sum+scaled(row.amount,2),0n);
      legs=["cash","card"].flatMap(type=>{
        const available=remaining(type);
        const value=cancel?available:method==="mixed"?cents(type==="cash"?cash:card):method===type?amount:0n;
        if (value<0n||value>available) throw new Error("İade tutarı seçilen ödeme yönteminin kalanını aşıyor.");
        if (type==="cash"&&value>scaled(session.opening_cash,2)+scaled(session.cash_sales,2)-scaled(session.cash_refunds,2)) {
          throw new Error("İade için kasada yeterli nakit bakiyesi yok.");
        }
        if (!value) return [];
        const account_id=type==="cash"?session.cash_account_id:sale.tenders.find(row=>row.method==="card")?.account_id;
        return [{method:type,amount:value,account_id}];
      });
      if (!legs.length) throw new Error("İade için pozitif ödeme tutarı gerekli.");
      return legs;
    }});
  const refunds=legs.map((leg,index)=>({method:leg.method,amount:fmt(leg.amount),account_id:leg.account_id,
    session_id:session.id,source_id:ret.id+`-refund-${index+1}`,return_id:ret.id,doc_no:ret.doc_no,actor_id:actor.id}));
  await store.entities.PosSale.update(sale.id,{refunds:[...sale.refunds,...refunds],
    ...(cancel?{cancelled_on:istanbulToday(),cancelled_by:actor.id,cancel_reason:reason}:{})});
  const totals={};
  for (const leg of legs) {
    const field=leg.method==="cash"?"cash_refunds":"card_refunds";
    totals[field]=fmt(scaled(session[field],2)+leg.amount);
  }
  await store.entities.PosSession.update(session.id,totals);
  return {doc_no:ret.doc_no,amount:ret.refunded_amount};
}

async function verifyPosSession(store, session) {
  const all=await store.entities.PosSale.filter();
  const sales=all.filter(row=>row.session_id===session.id);
  const refunds=all.flatMap(sale=>sale.refunds.filter(row=>(row.session_id??sale.session_id)===session.id).map(row=>({sale,row})));
  const sourceIds=[
    ...sales.flatMap(sale=>sale.tenders.map(tender=>tender.collection_id)),
    ...refunds.map(({row})=>row.source_id??row.return_id+"-refund"),
  ];
  const filter={source:{$in:["collection","sales_return_refund"]},source_id:{$in:sourceIds}};
  const [moves,journals]=await Promise.all([
    store.entities.CashMovement.filter(filter),
    store.entities.JournalEntry.filter({...filter,status:"posted"}),
  ]);
  const bySource=rows=>{
    const result=new Map();
    for (const row of rows) {
      const key=JSON.stringify([row.source,row.source_id]);
      const group=result.get(key)??[];
      group.push(row);
      result.set(key,group);
    }
    return result;
  };
  const movements=bySource(moves),entries=bySource(journals);
  const totals={cash_sales:0n,card_sales:0n,cash_refunds:0n,card_refunds:0n};
  function verifyPayment(source,source_id,account_id,direction,amount) {
    const key=JSON.stringify([source,source_id]);
    const matching=movements.get(key)??[];
    const journals=entries.get(key)??[];
    const [movement]=matching;
    if (matching.length!==1 || movement.account_id!==account_id || movement.direction!==direction ||
        scaled(movement.amount,2)!==amount || journals.length!==1 ||
        scaled(journals[0].total_debit,2)!==amount || scaled(journals[0].total_credit,2)!==amount) {
      throw new Error("POS ödeme hareketi veya yevmiye tutarı mutabakat gerektiriyor.");
    }
  }
  for (const sale of sales) {
    const invoice=await store.entities.SalesInvoice.get(sale.invoice_id);
    if (invoice.status!=="posted" || invoice.pos_session_id!==session.id || invoice.total_gross!==sale.total ||
        invoice.paid_amount!==sale.total) throw new Error("POS satış faturası mutabakat gerektiriyor.");
    let settled=0n;
    for (const tender of sale.tenders) {
      const amount=scaled(tender.amount,2);
      verifyPayment("collection",tender.collection_id,tender.account_id,"in",amount);
      totals[tender.method+"_sales"]+=amount;
      settled+=amount;
    }
    if (settled!==scaled(sale.total,2) || sale.refunds.reduce((sum,row)=>sum+scaled(row.amount,2),0n)!==scaled(invoice.refunded_amount,2)) {
      throw new Error("POS fatura, tahsilat ve iade toplamları uyuşmuyor.");
    }
  }
  for (const {sale,row} of refunds) {
    const document=await store.entities.SalesReturn.get(row.return_id);
    const amount=scaled(row.amount,2);
    const total=sale.refunds.filter(leg=>leg.return_id===row.return_id).reduce((sum,leg)=>sum+scaled(leg.amount,2),0n);
    const tender=sale.tenders.find(leg=>leg.method===row.method);
    if (document.status!=="posted" || document.invoice_id!==sale.invoice_id ||
        scaled(document.refunded_amount,2)!==total || !tender) throw new Error("POS iade belgesi mutabakat gerektiriyor.");
    verifyPayment("sales_return_refund",row.source_id??row.return_id+"-refund",row.account_id??tender.account_id,"out",amount);
    totals[row.method+"_refunds"]+=amount;
  }
  if (Object.entries(totals).some(([key,value])=>value!==scaled(session[key],2))) {
    throw new Error("POS kasa oturumu toplamları mutabakat gerektiriyor.");
  }
  return totals;
}

export async function closePosSession(store,actor,{session_id,counted_cash,reason}) {
  const session=await requireSession(store,actor,session_id);
  const counted=cents(counted_cash);
  const totals=await verifyPosSession(store,session);
  const expected=scaled(session.opening_cash,2)+totals.cash_sales-totals.cash_refunds;
  const variance=counted-expected;
  if (variance&&!reason?.trim()) throw new Error("Kasa farkı için gerekçe gerekli.");
  return store.entities.PosSession.update(session_id,{status:"closed",closed_on:istanbulToday(),closed_by:actor.id,
    expected_cash:fmt(expected),counted_cash:fmt(counted),cash_variance:fmt(variance),close_reason:reason});
}

export async function posSessionDesk(store,actor,invoiceNo) {
  const canRefund=permits(actor,"pos:refund");
  const accounts=(await store.entities.CashAccount.filter({kind:"cash",is_active:true}))
    .filter(row=>!row.currency||row.currency==="TRY").map(({id,name,code})=>({id,name,code}));
  const sessions=await store.entities.PosSession.filter(canRefund?{status:"open"}:{opened_by:actor.id,status:"open"});
  const own=sessions.find(row=>row.opened_by===actor.id);
  const lastClosed=(await store.entities.PosSession.filter({opened_by:actor.id,status:"closed"},{limit:1}))[0];
  const sales=canRefund&&sessions.length?await store.entities.PosSale.filter(invoiceNo?
    {invoice_no:invoiceNo}:{session_id:{$in:sessions.map(row=>row.id)}}):[];
  return {accounts,sessions,own,lastClosed,sales:await Promise.all(sales.map(async sale=>{
    const invoice=await store.entities.SalesInvoice.get(sale.invoice_id);
    return {id:sale.id,invoice_no:sale.invoice_no,session_id:sale.session_id,total:sale.total,tenders:sale.tenders.map(({method,amount})=>({method,amount})),
      cancelled:Boolean(sale.cancelled_on), refunds:sale.refunds.map(({method,amount,doc_no})=>({method,amount,doc_no})),
      lines:invoice.lines.map(({product_name,qty})=>({product_name,qty}))};
  }))};
}

export async function posChannelTotals(store,{from,to}) {
  const invoices=await store.entities.SalesInvoice.filter({status:"posted"});
  const posInvoices=invoices.filter(row=>row.pos_session_id);
  const posIds=new Set(posInvoices.map(row=>row.id));
  const sales=posInvoices.filter(row=>row.invoice_date>=from&&row.invoice_date<=to);
  const returns=(await store.entities.SalesReturn.filter({status:"posted",return_date:{$lte:to}}))
    .filter(row=>row.return_date>=from&&posIds.has(row.invoice_id));
  const net=rows=>rows.reduce((sum,row)=>sum+scaled(row.total_net,2),0n);
  const cost=rows=>rows.reduce((sum,row)=>sum+row.lines.reduce((subtotal,line)=>
    subtotal+(line.line_cost_total==null?costTotal(scaled(line.qty,3),scaled(line.unit_cost,6)):scaled(line.line_cost_total,2)),0n),0n);
  const salesNet=net(sales),returnedNet=net(returns),costNet=cost(sales)-cost(returns);
  return {invoices:sales.length,returns:returns.length,sales_net:fmt(salesNet),returned_net:fmt(returnedNet),
    net_revenue:fmt(salesNet-returnedNet),net_cost:fmt(costNet),margin:fmt(salesNet-returnedNet-costNet)};
}
