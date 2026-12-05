import { fmt, scaled, divRound } from './money.server.js';
import { istanbulToday } from './stock.server.js';

// Belge anı ataması: eski belgelere güncel cari atamasını geriye yürütme.
export async function representativeSnapshot(sr, party, date=istanbulToday()) {
  if (!party.representative_id) return { representative_id:null, representative_name:null, captured_on:date };
  const rep=await sr.entities.CatalogDefinition.get(party.representative_id);
  if(rep.kind!=='representative'||!rep.is_active) throw new Error('Cari temsilci tanımı etkin ve geçerli olmalıdır.');
  return {representative_id:rep.id,representative_name:rep.name,captured_on:date};
}

export async function saveRepresentativePlan(sr,{representative_id,month,target_net,commission_rate,reference,expected_revision=0}) {
  if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Dönem geçersiz.');
  if(!Number.isFinite(target_net)||target_net<=0||target_net>1e9||scaled(target_net,2)<=0n||!Number.isFinite(commission_rate)||commission_rate<0||commission_rate>100) throw new Error('Hedef veya prim oranı geçersiz.');
  if(typeof reference!=='string'||reference.trim().length<3||reference.length>200) throw new Error('Plan referansı/gerekçesi gerekli.');
  const rep=await sr.entities.CatalogDefinition.get(representative_id);
  if(rep.kind!=='representative'||!rep.is_active) throw new Error('Etkin temsilci seçin.');
  const existing=(await sr.entities.RepresentativePlan.filter({representative_id,month}))[0];
  if((existing?.revision??0)!==expected_revision) throw new Error('Plan başka işlemde değişti; yenileyin.');
  const data={representative_id,month,target_net:fmt(scaled(target_net,2)),commission_rate:fmt(scaled(commission_rate,4),4),reference:reference.trim(),revision:expected_revision+1};
  return existing?sr.entities.RepresentativePlan.update(existing.id,data):sr.entities.RepresentativePlan.create(data);
}

export async function representativePerformance(sr,month) {
  if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Dönem geçersiz.');
  const [definitions,plans,invoices,returns]=await Promise.all([
    sr.entities.CatalogDefinition.filter({kind:'representative'}),sr.entities.RepresentativePlan.filter({month}),
    sr.entities.SalesInvoice.filter({status:{$in:['posted','cancelled']}}),sr.entities.SalesReturn.filter({status:{$in:['posted','reversed']}}),
  ]);
  const sources=new Map(invoices.map(i=>[i.id,i]));
  const defs=new Map(definitions.map(d=>[d.id,d]));
  const rows=new Map(), movements=[], issues=[];
  function row(id,name) {
    if(!rows.has(id)) rows.set(id,{id,name,sales:0n,returns:0n,reversals:0n,cancels:0n,count:0});
    return rows.get(id);
  }
  for(const rep of definitions) if(rep.is_active||plans.some(p=>p.representative_id===rep.id)) row(rep.id,rep.name);
  function event(doc,source,date,kind) {
    if(!date||!date.startsWith(month+'-')) return;
    const snapshot=source?.representative_snapshot;
    const id=snapshot?.representative_id??(snapshot?'unassigned':'legacy');
    const name=defs.get(id)?.name??snapshot?.representative_name??(id==='unassigned'?'Temsilci atanmamış':'Eski / doğrulanmamış belge');
    const amount=scaled(doc.total_net,2);
    const item=row(id,name);item[kind]+=amount;item.count++;
    movements.push({id:doc.id+':'+kind,representative_id:id,representative_name:snapshot?.representative_name??name,date,kind,doc_no:doc.doc_no,party_name:doc.party_name,net:fmt(['returns','cancels'].includes(kind)?-amount:amount)});
  }
  for(const inv of invoices) {
    if(inv.status==='cancelled'&&!inv.cancel_date) {
      if(inv.invoice_date?.startsWith(month+'-')) issues.push({doc_no:inv.doc_no,reason:'İptal tarihi eksik; hesap dışında.'});
      continue;
    }
    event(inv,inv,inv.invoice_date,'sales');
    if(inv.status==='cancelled') event(inv,inv,inv.cancel_date,'cancels');
  }
  for(const ret of returns) {
    if(ret.status==='reversed'&&!ret.reversal_date) {
      if(ret.return_date?.startsWith(month+'-')) issues.push({doc_no:ret.doc_no,reason:'Ters kayıt tarihi eksik; hesap dışında.'});
      continue;
    }
    const source=sources.get(ret.invoice_id);
    if(!source&&ret.return_date?.startsWith(month+'-')) issues.push({doc_no:ret.doc_no,reason:'Kaynak fatura bulunamadı; prim hesaplanmaz.'});
    event(ret,source,ret.return_date,'returns');
    if(ret.status==='reversed') event(ret,source,ret.reversal_date,'reversals');
  }
  const planMap=new Map(plans.map(p=>[p.representative_id,p]));
  return {month,representatives:definitions.filter(d=>d.is_active).map(({id,name,code})=>({id,name,code})),issues,
    rows:[...rows.values()].map(r=>{
      const net=r.sales-r.returns+r.reversals-r.cancels,plan=planMap.get(r.id);
      return {id:r.id,name:r.name,sales:fmt(r.sales),returns:fmt(r.returns),reversals:fmt(r.reversals),cancels:fmt(r.cancels),net:fmt(net),count:r.count,plan:plan??null,
        achievement:plan?fmt(divRound(net*10000n,scaled(plan.target_net,2))):null,
        commission:plan?fmt(divRound((net>0n?net:0n)*scaled(plan.commission_rate,4),1000000n)):null};
    }).sort((a,b)=>b.net-a.net||a.name.localeCompare(b.name,'tr')),
    movements:movements.sort((a,b)=>b.date.localeCompare(a.date)||a.doc_no.localeCompare(b.doc_no))};
}
