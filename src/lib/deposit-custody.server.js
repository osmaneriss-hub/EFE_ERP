import {scaled,fmt} from "./money.server.js";
import {permits} from "./permissions.js";

const key=(invoice,line,component)=>JSON.stringify([invoice,line,component]);
const units=n=>{if(typeof n!=="number"||!Number.isSafeInteger(n)||n<1||n>10000000)throw Error("Miktar pozitif tam sayı olmalı.");return BigInt(n);};
function sourceRows(invoice,issues){
 const rows=[];
 for(const [line_index,line] of (invoice.lines??[]).entries()){
  const snap=line.composition_snapshot;
  if(snap?.version!==1||!Array.isArray(snap.entries))continue;
  const seen=new Set();
  for(const e of snap.entries){
   if(e.kind!=="deposit")continue;
   if(!e.component_id||seen.has(e.component_id)||!Number.isSafeInteger(e.qty_per_base)||e.qty_per_base<1)throw Error("Depozito kaynak tanımı mutabakat gerektiriyor.");
   seen.add(e.component_id);
   const milli=scaled(line.qty,3)*BigInt(e.qty_per_base);
   if(milli<=0n||milli%1000n!==0n||milli/1000n>10000000n){issues?.push({invoice_no:invoice.doc_no,reason:"Depozito kaynak miktarı tam sayı veya izinli sınırda değil."});continue;}
   rows.push({invoice_id:invoice.id,invoice_no:invoice.doc_no,invoice_status:invoice.status,line_index,component_id:e.component_id,code:e.code,name:e.name,unit:e.unit,source_active:e.active===true,maximum:fmt(milli/1000n,0)});
  }
 }
 return rows;
}
function totals(rows){
 let issued=0n,returned=0n;
 for(const r of rows){
  if(r.kind==="issue")issued+=units(r.qty);
  else if(r.kind==="return")returned+=units(r.qty);
  else if(r.kind==="reverse_issue")issued-=units(r.qty);
  else if(r.kind==="reverse_return")returned-=units(r.qty);
  else throw Error("Ambalaj hareketi geçersiz.");
 }
 if(issued<0n||returned<0n||returned>issued)throw Error("Ambalaj bakiyesi mutabakat gerektiriyor.");
 return {issued,returned};
}
export async function depositCustodyReport(store,user,partyId){
 if(!permits(user,"system:admin"))throw Error("Yetki gerekli.");
 await store.entities.Party.get(partyId);
 const [invoices,movements]=await Promise.all([store.entities.SalesInvoice.filter({party_id:partyId}),store.entities.DepositCustody.filter({party_id:partyId})]);
 const groups=new Map();
 for(const m of movements){const k=key(m.invoice_id,m.line_index,m.component_id);const list=groups.get(k)??[];list.push(m);groups.set(k,list);}
 const sources=[],issues=[];
 let legacy=0;
 for(const invoice of invoices){
  if(invoice.status==="posted")legacy+=(invoice.lines??[]).filter(l=>l.composition_snapshot?.version!==1).length;
  let candidates;
  try{candidates=sourceRows(invoice,issues);}catch(error){issues.push({invoice_no:invoice.doc_no,reason:error.message});continue;}
  for(const source of candidates){
   const k=key(source.invoice_id,source.line_index,source.component_id),list=groups.get(k)??[];
   if(invoice.status!=="posted"&&!list.length)continue;
   if(list.some(m=>m.unit!==source.unit)){issues.push({invoice_no:invoice.doc_no,reason:"Kaynak birimi değişmiş; yeni hareket kapalı, geçmiş korunuyor."});continue;}
   const {issued,returned}=totals(list);groups.delete(k);
   const outstanding=issued-returned;
   const room=BigInt(source.maximum)-issued;
   const canIssue=invoice.status==="posted"&&source.source_active&&room>0n;
   sources.push({...source,issued:fmt(issued,0),returned:fmt(returned,0),outstanding:fmt(outstanding,0),available:canIssue?fmt(room,0):0});
   if(invoice.status!=="posted"&&outstanding>0n)issues.push({invoice_no:invoice.doc_no,reason:"Kesin olmayan/iptal kaynakta açık fiziksel bakiye."});
   if(room<0n)issues.push({invoice_no:invoice.doc_no,reason:"Kaynak miktarı aşılmış; mutabakat gerekli."});
  }
 }
 for(const list of groups.values())issues.push({invoice_no:list[0].invoice_no,reason:"Kaynak satır doğrulanamadı; hareket geçmişi korunuyor."});
 const balances=new Map();
 for(const m of movements){
  const k=JSON.stringify([m.component_id,m.unit]),entry=balances.get(k)??{component_id:m.component_id,code:m.code,name:m.name,unit:m.unit,issued:0n,returned:0n};
  if(m.kind==="issue")entry.issued+=units(m.qty);else if(m.kind==="return")entry.returned+=units(m.qty);else if(m.kind==="reverse_issue")entry.issued-=units(m.qty);else if(m.kind==="reverse_return")entry.returned-=units(m.qty);else throw Error("Ambalaj hareketi geçersiz.");
  balances.set(k,entry);
 }
 const reversed=new Map(movements.filter(m=>m.reversal_of).map(m=>[m.reversal_of,m.id]));
 return {sources,issues,legacy,movements:movements.map(m=>({...m,reversed_by:reversed.get(m.id)??null})),balances:[...balances.values()].map(r=>({...r,issued:fmt(r.issued,0),returned:fmt(r.returned,0),outstanding:fmt(r.issued-r.returned,0)}))};
}
export async function recordDepositCustody(store,user,input,today){
 if(!permits(user,"system:admin"))throw Error("Yetki gerekli.");
 const {party_id,invoice_id,line_index,component_id,kind,qty,reason,request_id}=input;
 if(!["issue","return"].includes(kind)||!Number.isSafeInteger(line_index)||line_index<0||typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240||typeof request_id!=="string"||!/^[a-zA-Z0-9_-]{16,100}$/.test(request_id))throw Error("İşlem bilgileri geçersiz.");
 const n=units(qty);
 const party=await store.entities.Party.get(party_id);
 if(party.party_type==="supplier")throw Error("Müşteri cari gerekli.");
 const invoice=await store.entities.SalesInvoice.get(invoice_id);
 if(invoice.party_id!==party_id)throw Error("Fatura seçili cariye ait değil.");
 const c=store.entities.DepositCustody;
 const [existing]=await c.filter({request_id});
 if(existing){
  if([party_id,invoice_id,line_index,component_id,kind,qty,reason.trim()].some((v,i)=>v!==[existing.party_id,existing.invoice_id,existing.line_index,existing.component_id,existing.kind,existing.qty,existing.reason][i]))throw Error("İşlem anahtarı farklı kayıtla kullanıldı.");
  return existing;
 }
 const source=sourceRows(invoice).find(r=>r.line_index===line_index&&r.component_id===component_id);
 if(!source)throw Error("Doğrulanmış depozito kaynak satırı gerekli.");
 const rows=await c.filter({party_id,invoice_id,line_index,component_id});
 if(rows.some(m=>m.unit!==source.unit))throw Error("Kaynak birimi değişmiş; mutabakat gerekli.");
 const {issued,returned}=totals(rows);
 if(kind==="issue"){
  if(invoice.status!=="posted"||!party.is_active||!source.source_active||issued+n>BigInt(source.maximum))throw Error("Kaynak fatura, etkinlik veya teslim sınırı uygun değil.");
  const component=await store.entities.Product.get(component_id);
  if(!component.is_active||component.serial_required||component.unit!==source.unit)throw Error("Güncel bileşen birimi/seri takibi uygun değil.");
 }else if(n>issued-returned)throw Error("İade miktarı açık ambalaj bakiyesini aşıyor.");
 return c.create({party_id,invoice_id,invoice_no:invoice.doc_no,line_index,component_id,code:source.code,name:source.name,unit:source.unit,kind,qty,reason:reason.trim(),request_id,movement_date:today,actor_id:user.id});
}

export async function reverseDepositCustody(store,user,input,today){
 if(!permits(user,"system:admin"))throw Error("Yetki gerekli.");
 const {party_id,movement_id,reason,request_id}=input;
 if(typeof reason!=="string"||reason.trim().length<5||reason.trim().length>240||typeof request_id!=="string"||!/^[a-zA-Z0-9_-]{16,100}$/.test(request_id))throw Error("Düzeltme bilgileri geçersiz.");
 await store.entities.Party.get(party_id);
 const c=store.entities.DepositCustody;
 const original=await c.get(movement_id);
 if(original.party_id!==party_id||!["issue","return"].includes(original.kind))throw Error("Seçili cariye ait asıl hareket gerekli.");
 const [existing]=await c.filter({request_id});
 if(existing){
  if(existing.reversal_of!==movement_id||existing.party_id!==party_id||existing.reason!==reason.trim())throw Error("İşlem anahtarı farklı kayıtla kullanıldı.");
  return existing;
 }
 if((await c.filter({reversal_of:movement_id})).length)throw Error("Hareket daha önce düzeltilmiş.");
 const rows=await c.filter({party_id,invoice_id:original.invoice_id,line_index:original.line_index,component_id:original.component_id});
 const sameUnit=rows.filter(m=>m.unit===original.unit);
 const reversal={party_id,invoice_id:original.invoice_id,invoice_no:original.invoice_no,line_index:original.line_index,component_id:original.component_id,code:original.code,name:original.name,unit:original.unit,kind:original.kind==="issue"?"reverse_issue":"reverse_return",qty:original.qty,reason:reason.trim(),request_id,movement_date:today,actor_id:user.id,reversal_of:original.id};
 // Validate against remaining original quantities, even if the invoice was cancelled or removed.
 totals([...sameUnit,reversal]);
 return c.create(reversal);
}
