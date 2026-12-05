import { createOrderImpl,exposure } from "./sales.server.js";
import { fmt, scaled } from "./money.server.js";
import { istanbulToday } from "./stock.server.js";

async function customer(sr, id) {
  const party = await sr.entities.Party.get(id);
  if (!party.is_active || !["customer","both"].includes(party.party_type)) throw new Error("Etkin müşteri seçin.");
  return party;
}
export async function createOpportunity(sr, user, data) {
  const party = await customer(sr, data.party_id);
  return sr.entities.Opportunity.create({
    ...data, party_name:party.legal_name, owner_id:user.id, status:"qualified",
    estimated_amount:fmt(scaled(data.estimated_amount,2)),
  });
}
async function ownedOpportunity(sr, user, id) {
  const deal = await sr.entities.Opportunity.get(id);
  if (deal.owner_id !== user.id && !["admin","sales_manager"].includes(user.role)) throw new Error("Fırsata erişim yetkiniz yok.");
  return deal;
}
export async function opportunityAction(sr, user, { id, action, quote_id, reason }) {
  const deal = await ownedOpportunity(sr,user,id);
  if (action === "link") {
    if (deal.status !== "qualified") throw new Error("Yalnız açık fırsata teklif bağlanabilir.");
    const quote = await sr.entities.Quote.get(quote_id);
    if (quote.party_id !== deal.party_id || quote.opportunity_id) throw new Error("Teklif aynı cariye ait ve bağlantısız olmalıdır.");
    if (["cancelled","rejected"].includes(quote.status)) throw new Error("Teklif etkin olmalıdır.");
    await sr.entities.Quote.update(quote.id,{opportunity_id:id});
    return sr.entities.Opportunity.update(id,{status:"quoted",quote_id:quote.id,quote_no:quote.doc_no});
  }
  if (!["qualified","quoted"].includes(deal.status)) throw new Error("Fırsat kapalı.");
  if (action === "lost") return sr.entities.Opportunity.update(id,{status:"lost",reason});
  if (!deal.quote_id) throw new Error("Önce bir teklif bağlayın.");
  const quote = await sr.entities.Quote.get(deal.quote_id);
  if (quote.status !== "converted" || !quote.order_id) throw new Error("Kazanım için teklif siparişe dönüşmüş olmalı.");
  const order = await sr.entities.SalesOrder.get(quote.order_id);
  if (["cancelled","rejected"].includes(order.status)) throw new Error("Sipariş etkin değil.");
  return sr.entities.Opportunity.update(id,{status:"won",order_id:order.id,order_no:order.doc_no});
}
export async function createProject(sr, data) {
  const party = await customer(sr,data.party_id);
  return sr.entities.Project.create({...data,party_name:party.legal_name,status:"active",certified_amount:0});
}
export async function submitProgress(sr,user,data) {
  const project = await sr.entities.Project.get(data.project_id);
  if (project.status !== "active") throw new Error("Proje kapalı.");
  const amount = scaled(data.amount,2);
  if (amount <= 0n || amount > scaled(project.contract_amount,2)) throw new Error("Sözleşme tutarını kontrol edin.");
  return sr.entities.ProjectProgress.create({...data,amount:fmt(amount),project_name:project.name,author_id:user.id,status:"pending"});
}
export async function certifyProgress(sr,user,id) {
  const progress = await sr.entities.ProjectProgress.get(id);
  if (progress.author_id === user.id) throw new Error("Hazırlayan kendi hakedişini onaylayamaz.");
  if (progress.status !== "pending") throw new Error("Hakediş zaten işlenmiş.");
  const project = await sr.entities.Project.get(progress.project_id);
  const total = scaled(project.certified_amount,2) + scaled(progress.amount,2);
  if (project.status !== "active" || total > scaled(project.contract_amount,2)) throw new Error("Sözleşme bakiyesi yetersiz.");
  await sr.entities.Project.update(project.id,{certified_amount:fmt(total)});
  return sr.entities.ProjectProgress.update(id,{status:"certified",approved_by:user.id,approved_date:istanbulToday()});
}
export async function scopeDealer(db,sr,user) {
  const link = db.prepare("SELECT party_id FROM dealer_accounts WHERE user_id=? AND company_id=?").get(user.id,user.company_id);
  if (!link) throw new Error("Hesabınıza bayi carisi atanmamış.");
  return customer(sr,link.party_id);
}
export async function dealerCatalog(sr,party) {
  const prices = new Map((await sr.entities.DealerPrice.filter({party_id:party.id})).map(p=>[p.product_id,p.unit_price]));
  return (await sr.entities.Product.filter({is_active:true})).flatMap(p=>{
    const unit_price = prices.get(p.id) ?? p.selling_price ?? p.sale_price;
    return unit_price == null ? [] : [{id:p.id,code:p.code,name:p.name,unit:p.unit,unit_price,vat_rate:p.vat_rate}];
  });
}
export function cartProductPage(db, company, party, {search, offset}) {
  db.function("cart_fold", {deterministic:true}, value=>String(value??"").toLocaleLowerCase("tr"));
  const pageSize=48;
  const rows=db.prepare(`
    SELECT p.id, json_extract(p.data,'$.code') AS code, json_extract(p.data,'$.name') AS name,
      json_extract(p.data,'$.vat_rate') AS vat_rate,
      coalesce(json_extract(d.data,'$.unit_price'),json_extract(p.data,'$.selling_price'),json_extract(p.data,'$.sale_price')) AS unit_price
    FROM records p
    LEFT JOIN records d ON d.company_id=p.company_id AND d.entity='DealerPrice'
      AND json_extract(d.data,'$.party_id')=? AND json_extract(d.data,'$.product_id')=p.id
    WHERE p.company_id=? AND p.entity='Product' AND json_extract(p.data,'$.is_active')=1
      AND unit_price IS NOT NULL
      AND (?='' OR instr(cart_fold(code || ' ' || name),cart_fold(?))>0 OR json_extract(p.data,'$.barcode')=?)
    ORDER BY code,p.id LIMIT ? OFFSET ?
  `).all(party,company,search,search,search,pageSize+1,offset);
  const next=rows.length>pageSize ? offset+pageSize : null;
  return {rows:rows.slice(0,pageSize),next};
}

export async function dealerOrder(sr,user,party,lines,{retail=false}={}) {
  const products = retail ? (await sr.entities.Product.filter({is_active:true})).map(p=>({id:p.id,unit_price:p.selling_price??p.sale_price})) : await dealerCatalog(sr,party);
  const catalog = new Map(products.filter(p=>p.unit_price!=null).map(p=>[p.id,p]));
  const priced = lines.map(line => {
    const product = catalog.get(line.product_id);
    if (!product || scaled(product.unit_price,2) !== scaled(line.expected_price,2)) throw new Error("Katalog fiyatı değişmiş. Sepeti güncelleyin.");
    return {product_id:product.id,qty:line.qty,unit_price:product.unit_price,discount_rate:0};
  });
  const order = await createOrderImpl(sr,user,{party_id:party.id,lines:priced});
  return {id:order.id,doc_no:order.doc_no,status:order.status,total_gross:order.total_gross};
}
export async function assignDealer(db,sr,user,{user_id,party_id}) {
  await customer(sr,party_id);
  if (!db.prepare("SELECT 1 FROM users u JOIN user_roles r ON r.user_id=u.id WHERE u.id=? AND u.company_id=? AND r.role='dealer'").get(user_id,user.company_id)) {
    throw new Error("Şirketin bayi rolüne sahip kullanıcısını seçin.");
  }
  const previous = db.prepare("SELECT party_id FROM dealer_accounts WHERE user_id=? AND company_id=?").get(user_id,user.company_id);
  db.prepare("INSERT OR REPLACE INTO dealer_accounts VALUES (?,?,?)").run(user_id,user.company_id,party_id);
  db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,before_json,after_json,created_date) VALUES(?,?,?,?,?,?,?,?)")
    .run(user.company_id,user.id,"User",user_id,"dealer_assignment",previous?JSON.stringify(previous):null,JSON.stringify({party_id}),new Date().toISOString());
  return { assigned:true };
}
export async function setDealerPrice(sr,{party_id,product_id,unit_price}) {
  await customer(sr,party_id);
  const product=await sr.entities.Product.get(product_id);
  if(!product.is_active) throw new Error("Etkin ürün seçin.");
  const [price]=await sr.entities.DealerPrice.filter({party_id,product_id},{limit:1});
  const values={party_id,product_id,unit_price:fmt(scaled(unit_price,2))};
  return price ? sr.entities.DealerPrice.update(price.id,values) : sr.entities.DealerPrice.create(values);
}
export async function posSale(sr,user,{party_id,lines}) {
  const party=await customer(sr,party_id);
  const order=await dealerOrder(sr,user,party,lines,{retail:true});
  return order;
}

export async function projectsWithExpenses(sr) {
  const projects=await sr.entities.Project.list("-created_date",100);
  const expenses=await sr.entities.Expense.filter({status:"posted",project_id:{$in:projects.map(row=>row.id)}});
  const totals=new Map();
  for(const expense of expenses) totals.set(expense.project_id,(totals.get(expense.project_id)??0n)+scaled(expense.amount,2));
  const invoices=await sr.entities.SalesInvoice.filter({status:"posted",project_id:{$in:projects.map(row=>row.id)}});
  const issued=new Map();
  for (const invoice of invoices) {
    const balance=issued.get(invoice.project_id)??{billed:0n,collected:0n};
    balance.billed+=scaled(invoice.total_net,2);
    balance.collected+=scaled(invoice.paid_amount,2);
    issued.set(invoice.project_id,balance);
  }
  return projects.map(row=>({...row,expense_total:fmt(totals.get(row.id)??0n),
    billed_amount:fmt(issued.get(row.id)?.billed??0n),collected_amount:fmt(issued.get(row.id)?.collected??0n)}));
}

export function dealerOrderPage(db,user,partyId,{offset,search}) {
  const params=[user.company_id,partyId,user.id];
  let scope="company_id=? AND entity='SalesOrder' AND json_extract(data,'$.party_id')=? AND json_extract(data,'$.created_by_user_id')=?";
  if(search.trim()) {
    scope+=" AND entity<>'StockMovement' AND json_extract(data,'$.doc_no') IS NOT NULL AND json_extract(data,'$.doc_no')=?";
    params.push(search.trim());
  }
  const size=50;
  const total=db.prepare("SELECT count(*) AS n FROM records WHERE "+scope).get(...params).n;
  const start=Math.min(Math.floor(offset/size)*size,Math.max(0,Math.ceil(total/size)-1)*size);
  const rows=db.prepare(`SELECT id,json_extract(data,'$.doc_no') AS doc_no,json_extract(data,'$.status') AS status,
    json_extract(data,'$.order_date') AS order_date,json_extract(data,'$.total_gross') AS total_gross
    FROM records WHERE ${scope} ORDER BY created_date DESC,id LIMIT ? OFFSET ?`).all(...params,size,start);
  return {rows,total,start,size};
}

export async function dealerCreditSummary(store,party) {
  const risk=await exposure(store,party.id,istanbulToday());
  const limit=scaled(party.credit_limit,2);
  return {limit:limit>0n?fmt(limit):null,available:limit>0n?fmt(limit-risk.open):null,
    orders:fmt(risk.orderOpen),invoices:fmt(risk.invoiceOpen)};
}

export async function dealerOrderDocuments(store,user,party,id) {
  const order=await store.entities.SalesOrder.get(id);
  if(order.party_id!==party.id||order.created_by_user_id!==user.id) throw new Error("Sipariş bulunamadı.");
  const scope={order_id:id,party_id:party.id};
  const [notes,invoices]=await Promise.all([store.entities.DeliveryNote.filter(scope),store.entities.SalesInvoice.filter(scope)]);
  return {order_no:order.doc_no,deliveries:notes.map(row=>({id:row.id,doc_no:row.doc_no,date:row.delivery_date,qty:row.total_qty,status:row.status})),
    invoices:invoices.map(row=>({id:row.id,doc_no:row.doc_no,date:row.invoice_date,gross:row.total_gross,status:row.status}))};
}
