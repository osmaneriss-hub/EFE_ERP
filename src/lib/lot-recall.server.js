import { fmt, scaled } from "./money.server.js";

export async function lotRecall(store, {product_id,lot,direction="forward"}, includeParties = false, includeSuppliers = false) {
  const product=await store.entities.Product.get(product_id);
  const moves=await store.entities.StockMovement.filter();
  const key=(id,number)=>JSON.stringify([id,number]);
  const workReceipts=new Map(), workIssues=new Map(), byLot=new Map(), returnsByIssue=new Map(),unlinkedReturns=new Set();
  const unlinkedByDocument=new Map(),repack=new Map();
  for (const move of moves) {
    for (const number of new Set([move.lot_no,move.serial_no,move.source_lot_no].filter(Boolean))) {
      const id=key(move.product_id,number);
      if (!byLot.has(id)) byLot.set(id,[]);
      byLot.get(id).push(move);
    }
    if(move.doc_type==="lot_repack"&&move.doc_no&&!move.serial_no){
      const legs=repack.get(move.doc_no)??{input:[],output:[]};
      legs[move.qty<0?"input":"output"].push(move);
      repack.set(move.doc_no,legs);
    }
    if (move.doc_type==="work_order"&&move.doc_no) {
      const map=move.movement_type==="production_receipt"&&move.qty>0?workReceipts
        :move.movement_type==="production_issue"&&move.qty<0?workIssues:null;
      if(map){if(!map.has(move.doc_no))map.set(move.doc_no,[]);map.get(move.doc_no).push(move);}
    }
    if (["customer_return_in","sales_return_reversal_out"].includes(move.movement_type)) {
      const id=move.source_issue_id;
      if (id) returnsByIssue.set(id,(returnsByIssue.get(id)??0n)+scaled(move.qty,3));
      else if (move.serial_no) unlinkedReturns.add(key(move.product_id,move.serial_no));
      else if (move.doc_no) {
        const doc=key(move.doc_type,move.doc_no);
        if (!unlinkedByDocument.has(doc)) unlinkedByDocument.set(doc,new Set());
        unlinkedByDocument.get(doc).add(move.product_id);
      }
    }
  }
  const backward=direction==="backward";
  const sources=backward?workIssues:workReceipts;
  const trigger=backward?"production_receipt":"production_issue";
  const queue=[[product.id,lot,false]],seen=new Map(),matched=new Map(), jobs=new Set(), mixedLots=new Set();
  for (let index=0;index<queue.length;index++) {
    const [productId,lotNumber,mixed]=queue[index];
    const id=key(productId,lotNumber);
    if (seen.get(id)===true||seen.has(id)&&!mixed) continue;
    seen.set(id,Boolean(mixed));
    if(mixed)mixedLots.add(id);
    for (const move of byLot.get(id)??[]) {
      matched.set(move.id,move);
      if (move.serial_no && move.lot_no) queue.push([move.product_id,move.lot_no,mixed]);
      const legs=move.doc_type==="lot_repack"?repack.get(move.doc_no):null;
      if(legs&&(backward?move.qty>0:move.qty<0)){
        const linked=backward?legs.input:legs.output;
        for(const next of linked)queue.push([next.product_id,next.lot_no,mixed||legs.input.length>1]);
      }
      if (move.movement_type==="customer_return_in" && move.source_issue_id && move.source_lot_no) {
        queue.push([move.product_id,backward?move.source_lot_no:move.lot_no,mixed]);
      }
      if (move.doc_type!=="work_order" || !move.doc_no || move.movement_type!==trigger || jobs.has(move.doc_no)) continue;
      jobs.add(move.doc_no);
      for (const output of sources.get(move.doc_no)??[]) queue.push([output.product_id,output.lot_no,mixed]);
    }
  }
  const documents=[...matched.values()].filter(move=>move.movement_type==="sale_issue"&&move.qty<0);
  const uncertain=new Set();
  if (documents.some(move=>!move.serial_no) && unlinkedByDocument.size) {
    const returns=await store.entities.SalesReturn.filter({status:"posted"});
    const invoices=await store.entities.SalesInvoice.filter();
    const notes=await store.entities.DeliveryNote.filter();
    const productsByInvoice=new Map();
    for (const row of returns) {
      const products=unlinkedByDocument.get(key("sales_return",row.doc_no));
      if (!products) continue;
      if (!productsByInvoice.has(row.invoice_id)) productsByInvoice.set(row.invoice_id,new Set());
      for (const productId of products) productsByInvoice.get(row.invoice_id).add(productId);
    }
    const notesById=new Map(notes.map(note=>[note.id,note]));
    const invoiceProducts=(invoice)=>new Set([
      ...(productsByInvoice.get(invoice.id)??[]),
      ...(unlinkedByDocument.get(key("sales_invoice",invoice.doc_no))??[]),
    ]);
    for (const invoice of invoices) {
      const products=invoiceProducts(invoice);
      if (!products.size) continue;
      const noteIds=invoice.delivery_note_ids?.length?invoice.delivery_note_ids:[invoice.delivery_note_id].filter(Boolean);
      for (const productId of products) {
        uncertain.add(key(productId,key("sales_invoice",invoice.doc_no)));
        for (const noteId of noteIds) {
          const note=notesById.get(noteId);
          if (note) uncertain.add(key(productId,key("delivery_note",note.doc_no)));
        }
      }
    }
  }
  const parties=new Map();
  if (includeParties) for (const [type,entity] of [["delivery_note","DeliveryNote"],["sales_invoice","SalesInvoice"]]) {
    const ids=[...new Set(documents.filter(row=>row.doc_type===type).map(row=>row.doc_no))];
    if (!ids.length) continue;
    for (const row of await store.entities[entity].filter({doc_no:{$in:ids}})) parties.set(key(type,row.doc_no),row.party_name);
  }
  const purchaseIds=[...new Set([...matched.values()].filter(row=>row.doc_type==="purchase_order"&&row.movement_type==="goods_receipt")
    .map(row=>row.doc_no).filter(Boolean))];
  const purchase=includeSuppliers&&purchaseIds.length?await store.entities.PurchaseOrder.filter({doc_no:{$in:purchaseIds}}):[];
  const summarize=move=>({id:move.id,date:move.movement_date,product:move.product_name,lot:move.lot_no,
    serial:move.serial_no,warehouse:move.warehouse_name,qty:move.qty,type:move.movement_type,
    document:move.doc_no,document_type:move.doc_type});
  const shipments=documents.map(move=>{
      const returned=returnsByIssue.get(move.id)??0n;
      const shipped=-scaled(move.qty,3);
      const unverified=move.serial_no?unlinkedReturns.has(key(move.product_id,move.serial_no)):
        uncertain.has(key(move.product_id,key(move.doc_type,move.doc_no)));
      const mixed=mixedLots.has(key(move.product_id,move.lot_no));
      const proven=!mixed&&!unverified&&returned>=0n&&returned<=shipped;
      return {...summarize(move),customer:parties.get(key(move.doc_type,move.doc_no)),
        quantity_status:proven?"Mutabık":mixed?"Kaynak lot karışık":"İnceleme gerekli",linked_return_qty:proven?fmt(returned,3):null,net_qty:proven?fmt(shipped-returned,3):null};
  });
  const quantities=new Map();
  const lotPositions=new Map();
  const holds=await store.entities.StockHold.filter({status:"active"});
  const blocked=new Set(holds.map(hold=>key(hold.product_id,hold.lot_no)));
  const totalsFor=move=>{
    if (!quantities.has(move.product_id)) quantities.set(move.product_id,{
      product_id:move.product_id,product:move.product_name??product.name,
      produced:0n,physical:0n,quarantined:0n,disposed:0n,shipped:0n,returned_verified:0n,net_verified:0n,unresolved_shipped:0n,
    });
    return quantities.get(move.product_id);
  };
  for (const move of matched.values()) {
    const totals=totalsFor(move);
    const qty=scaled(move.qty,3);
    if (["production_receipt","production_receipt_reversal"].includes(move.movement_type)) totals.produced+=qty;
    if (move.doc_type==="stock_disposal"&&qty<0n) totals.disposed-=qty;
    const position=JSON.stringify([move.product_id,move.lot_no,move.warehouse_id,move.location_id??null,move.expiry_date??null]);
    const balance=lotPositions.get(position)??{move,qty:0n};
    balance.qty+=qty;
    lotPositions.set(position,balance);
  }
  for (const {move,qty} of lotPositions.values()) {
    const totals=totalsFor(move);
    totals.physical+=qty;
    if (blocked.has(key(move.product_id,move.lot_no))) totals.quarantined+=qty;
  }
  for (const shipment of shipments) {
    const totals=totalsFor(matched.get(shipment.id));
    const qty=-scaled(shipment.qty,3);
    totals.shipped+=qty;
    if (shipment.net_qty==null) totals.unresolved_shipped+=qty;
    else {
      totals.returned_verified+=scaled(shipment.linked_return_qty,3);
      totals.net_verified+=scaled(shipment.net_qty,3);
    }
  }
  return {product:product.name,lot,direction,found:matched.size>0,
    purchase_sources:purchase.map(row=>({id:row.id,document:row.doc_no,supplier:row.party_name,invoice:row.invoice_no})),
    movements:[...matched.values()].map(summarize),
    shipments,quantities:[...quantities.values()].map(row=>Object.fromEntries(Object.entries(row)
      .map(([field,value])=>[field,typeof value==="bigint"?fmt(value,3):value]))),
    unresolved_jobs:[...jobs].filter(job=>!sources.has(job)),
  };
}
