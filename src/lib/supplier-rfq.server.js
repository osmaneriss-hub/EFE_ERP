import {permits} from './permissions.js';
import {fmt,scaled,lineAmounts} from './money.server.js';
import {istanbulToday,nextNo} from './stock.server.js';
import {replenishmentOverview} from "./replenishment.server.js";
import {createPurchaseContract,createPurchaseOrderImpl,validateBidProducts} from './purchase.server.js';
const dateValid=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
function guard(user,p){if(!permits(user,p))throw new Error('Tedarikçi teklif işlem yetkisi gerekli.');}
function validAmount(v,scale,min,max){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||fmt(scaled(v,scale),scale)!==v)throw new Error('Miktar veya fiyat hassasiyeti geçersiz.');return v;}
function text(v,max,min=1){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)throw new Error('Metin alanı geçersiz.');return v.trim();}
function checkOpen(r,revision){if(r.revision!==revision)throw new Error('Talep güncellendi. Yenileyin.');if(r.status!=='open')throw new Error('Talep kapanmış.');}
export async function rfqBoard(store,user){
  guard(user,'purchase:read');
  const [requests,purchaseRequests]=await Promise.all([store.entities.SupplierRFQ.filter(),store.entities.PurchaseRequest.filter()]);
  if(!permits(user,'purchase:create'))return {today:istanbulToday(),requests,purchaseRequests,products:[],vendors:[],centers:[]};
  const [products,vendors,centers]=await Promise.all([store.entities.Product.filter({is_active:true}),store.entities.Party.filter({is_active:true,party_type:{$in:['supplier','both']}}),store.entities.CostCenter.filter({}, {sort:'code'})]);
  return {today:istanbulToday(),requests,purchaseRequests,centers:centers.map(({id,code,name})=>({id,code,name})),products:products.map(({id,code,name,unit})=>({id,code,name,unit})),vendors:vendors.map(({id,code,legal_name})=>({id,code,name:legal_name}))};
}
async function requestDetails(store,user,{title,required_date,lines,note='',budget_center_id}){
  guard(user,'purchase:create');const today=istanbulToday();
  if(!dateValid(required_date)||required_date<today)throw new Error('İhtiyaç tarihi bugün veya sonrası olmalıdır.');
  if(!Array.isArray(lines)||!lines.length||lines.length>100)throw new Error('1–100 talep satırı gerekli.');
  const center=budget_center_id ? await store.entities.CostCenter.get(budget_center_id) : null;
  const seen=new Set(),items=[];
  for(const l of lines){if(seen.has(l.product_id))throw new Error('Ürün yalnız bir kez seçilebilir.');seen.add(l.product_id);const p=await store.entities.Product.get(l.product_id);if(p.is_active!==true)throw new Error('Etkin ürün seçin.');items.push({product_id:p.id,code:p.code,product:p.name,unit:p.unit??'—',qty:validAmount(l.qty,3,.001,10000000),vat_rate:validAmount(p.vat_rate??20,4,0,100)});}
  return {title:text(title,120,2),note:text(note,300,0),required_date,budget_center_id:center?.id,
    budget_center_code:center?.code,created_on:today,created_by:user.id,lines:items};
}

export async function startRFQ(store,user,input) {
  const details=await requestDetails(store,user,input);
  const doc_no=await nextNo(store,'SupplierRFQ',`RFQ-${details.created_on.slice(0,4)}-`,6);
  return store.entities.SupplierRFQ.create({...details,doc_no,status:'open',revision:1,currency:'TRY',bids:[]});
}

export async function startPurchaseRequest(store,user,input) {
  const details=await requestDetails(store,user,input);
  const doc_no=await nextNo(store,"PurchaseRequest",`STA-${details.created_on.slice(0,4)}-`,6);
  return store.entities.PurchaseRequest.create({...details,doc_no,status:"pending",revision:1});
}

export async function reviewPurchaseRequest(store,user,{id,revision,decision,reason}) {
  const request=await store.entities.PurchaseRequest.get(id);
  if (request.status!=="pending" || request.revision!==revision) throw new Error("Bekleyen güncel satın alma talebi gerekli.");
  if (decision==="cancel") {
    guard(user,"purchase:create");
    if (request.created_by!==user.id) throw new Error("Talebi yalnız talep sahibi iptal edebilir.");
  } else {
    guard(user,"purchase:approve");
    if (request.created_by===user.id) throw new Error("Satın alma talebi için bağımsız onay gerekir.");
  }
  const status={approve:"approved",reject:"rejected",cancel:"cancelled"}[decision];
  if (!status) throw new Error("Geçersiz talep kararı.");
  return store.entities.PurchaseRequest.update(id,{status,revision:revision+1,
    decision_reason:text(reason,300,5),reviewer_id:user.id,decided_on:istanbulToday()});
}

export async function requestToRFQ(store,user,{id,revision}) {
  guard(user,"purchase:create");
  const request=await store.entities.PurchaseRequest.get(id);
  if (request.status!=="approved" || request.revision!==revision || request.rfq_id) {
    throw new Error("Güncel ve teklife açılmamış onaylı talep gerekli.");
  }
  const rfq=await startRFQ(store,user,request);
  if (rfq.lines.some((line,index)=>line.unit!==request.lines[index].unit ||
      scaled(line.vat_rate,4)!==scaled(request.lines[index].vat_rate,4))) {
    throw new Error("Ürün birimi veya vergi oranı değişti. Talebi yeniden değerlendirin.");
  }
  await store.entities.SupplierRFQ.update(rfq.id,{purchase_request_id:id,purchase_request_no:request.doc_no,
    purchase_requested_by:request.created_by});
  await store.entities.PurchaseRequest.update(id,{status:"rfq_opened",rfq_id:rfq.id,rfq_no:rfq.doc_no,revision:revision+1});
  return rfq;
}
export async function startReplenishmentRFQ(store,user,{product_id,expected_qty,required_date,budget_center_id}) {
  guard(user,"purchase:create");
  guard(user,"inventory:plan:read");
  const report = await replenishmentOverview(store);
  const item = report.rows.find(row => row.id === product_id);
  if (!item || !(item.needAfter > 0) || item.needAfter !== expected_qty) {
    throw new Error("İkmal ihtiyacı değişti veya onaya uygun değil. Raporu yenileyin.");
  }
  const existing = await store.entities.SupplierRFQ.filter({ replenishment_product_id: product_id,
    status: { $in: ["open", "awarded"] } });
  for (const request of existing) {
    if (request.status === "open" || (request.order_id && (await store.entities.PurchaseOrder.get(request.order_id)).status === "draft")) {
      throw new Error("Bu ürün için zaten açık ikmal talebi veya taslak ikmal siparişi var.");
    }
  }
  const request = await startRFQ(store,user,{
    title: `İkmal · ${item.code}`.slice(0,120), required_date, budget_center_id,
    lines: [{ product_id, qty: item.needAfter }],
  });
  return store.entities.SupplierRFQ.update(request.id, {
    replenishment_product_id: product_id,
    replenishment_snapshot: { date: report.today, free: item.free, inbound: item.inbound, proposed_qty: item.needAfter },
  });
}

export async function addRFQBid(store,user,{id,revision,party_id,reference,valid_until,promised_date,prices}){
  guard(user,'purchase:create');const r=await store.entities.SupplierRFQ.get(id);checkOpen(r,revision);const today=istanbulToday();
  if(!dateValid(valid_until)||valid_until<today||!dateValid(promised_date)||promised_date<today)throw new Error('Geçerli teklif ve termin tarihi gerekli.');
  const party=await store.entities.Party.get(party_id);if(!party.is_active||!['supplier','both'].includes(party.party_type))throw new Error('Etkin tedarikçi seçin.');
  reference=text(reference,80);if(r.bids.some(b=>b.party_id===party_id&&b.reference.toLocaleLowerCase('tr-TR')===reference.toLocaleLowerCase('tr-TR')))throw new Error('Aynı teklif referansı tekrar kullanılamaz.');
  if(r.bids.length>=100||!Array.isArray(prices)||prices.length!==r.lines.length)throw new Error('Tüm talep satırlarına teklif fiyatı gerekli.');
  const byProduct=new Map();for(const p of prices){if(byProduct.has(p.product_id))throw new Error('Teklif satırı tekrar edilmiş.');byProduct.set(p.product_id,validAmount(p.unit_cost,2,.01,1000000000));}
  let net=0n,vat=0n;const lines=r.lines.map(l=>{if(!byProduct.has(l.product_id))throw new Error('Teklif ürünü talepte yok veya eksik.');const unit_cost=byProduct.get(l.product_id),a=lineAmounts({qty:l.qty,unit_price:unit_cost,discount_rate:0,vat_rate:l.vat_rate});net+=a.net;vat+=a.vat;return {...l,unit_cost,line_net:fmt(a.net),line_vat:fmt(a.vat),line_gross:fmt(a.gross)};});
  const bid={bid_no:r.bids.length+1,party_id,party:party.legal_name,reference,valid_until,promised_date,entered_by:user.id,entered_at:new Date().toISOString(),lines,total_net:fmt(net),total_vat:fmt(vat),total_gross:fmt(net+vat)};
  return store.entities.SupplierRFQ.update(id,{bids:[...r.bids,bid],revision:revision+1});
}
export async function rfqAction(store,user,{id,revision,action,bid_no,reason='',payment_term_days=30}){
  guard(user,'purchase:approve');const r=await store.entities.SupplierRFQ.get(id);checkOpen(r,revision);
  if(action==='cancel')return store.entities.SupplierRFQ.update(id,{status:'cancelled',reason:text(reason,300,5),closed_by:user.id,revision:revision+1});
  if(!['award','contract'].includes(action))throw new Error('Geçersiz işlem.');
  if(r.created_by===user.id||r.purchase_requested_by===user.id)throw new Error('Kendi talebinizi sonuçlandıramazsınız.');
  const bid=r.bids.find(b=>b.bid_no===bid_no),today=istanbulToday();if(!bid||bid.valid_until<today||bid.promised_date<today)throw new Error('Süresi geçmemiş teklif seçin.');
  if(bid.entered_by===user.id)throw new Error('Kendi girdiğiniz teklifi sonuçlandıramazsınız.');
  await validateBidProducts(store,bid.lines);
  if (action==="contract") {
    const contract=await createPurchaseContract(store,user,{party_id:bid.party_id,valid_from:today,valid_to:bid.valid_until,
      lead_days:0,payment_term_days,lines:bid.lines.map(row=>({product_id:row.product_id,unit_cost:row.unit_cost,
        min_qty:row.qty,max_qty:row.qty}))},{rfq_id:r.id,rfq_bid_no:bid_no,rfq_no:r.doc_no,purchase_request_id:r.purchase_request_id});
    return store.entities.SupplierRFQ.update(id,{status:"contract_pending",selected_bid_no:bid_no,
      contract_id:contract.id,contract_no:contract.doc_no,reason:text(reason,300,5),closed_by:user.id,revision:revision+1});
  }
  const order=await createPurchaseOrderImpl(store,{party_id:bid.party_id,budget_center_id:r.budget_center_id,lines:bid.lines.map(({product_id,qty,unit_cost})=>({product_id,qty,unit_cost})),note:`${r.doc_no} / teklif ${bid.reference}`});
  if(order.total_gross!==bid.total_gross||order.total_net!==bid.total_net)throw new Error('Teklif ve sipariş tutarı uyuşmuyor.');
  await store.entities.PurchaseOrder.update(order.id,{rfq_id:r.id,rfq_bid_no:bid_no,purchase_request_id:r.purchase_request_id,purchase_request_no:r.purchase_request_no,promised_date:bid.promised_date,required_date:r.required_date});
  return store.entities.SupplierRFQ.update(id,{status:'awarded',selected_bid_no:bid_no,order_id:order.id,order_no:order.doc_no,reason:text(reason,300,5),closed_by:user.id,closed_at:new Date().toISOString(),revision:revision+1});
}
