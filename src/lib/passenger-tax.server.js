import { scaled, fmt, divRound } from "./money.server.js";

// GVK 40/7, 311 sayılı Tebliğ md. 15 ve edinim yılı genel tebliğleri.
// 2019 geçiş rejimi ve 2027+ doğrulanmamış yıllar otomatik hesaplanmaz.
export const PASSENGER_LIMITS = Object.freeze({
  2020:[160000,300000],2021:[170000,320000],2022:[230000,430000],
  2023:[500000,950000],2024:[790000,1500000],2025:[1100000,2100000],2026:[1380000,2600000],
});

export function passengerTaxMetadata(asset,input) {
  const {passenger_acquisition_type:type,passenger_tax_treatment:treatment,passenger_tax_reference:reference}=input;
  if (asset.depreciation_method!=="passenger_prorata") throw new Error("Vergi sınıfı yalnız binek kıst kartına girilebilir.");
  if (!["new","used"].includes(type)||!["excluded","capitalized"].includes(treatment)||typeof reference!=="string"||reference.trim().length<2||reference.trim().length>160) {
    throw new Error("Edinim türü, ÖTV/KDV maliyet durumu ve belge referansı birlikte gerekli.");
  }
  return {passenger_acquisition_type:type,passenger_tax_treatment:treatment,passenger_tax_reference:reference.trim()};
}

export async function classifyPassengerAsset(sr,input) {
  const asset=await sr.entities.FixedAsset.get(input.id);
  if (asset.passenger_tax_reference) throw new Error("Belgeli vergi sınıfı zaten kayıtlı; düzeltme ayrı denetim gerektirir.");
  return sr.entities.FixedAsset.update(asset.id,passengerTaxMetadata(asset,input));
}

function eligibleLimit(asset) {
  const date=asset.acquisition_date;
  if (typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed=new Date(date+"T00:00:00Z");
  if (!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date) return null;
  const year=Number(date.slice(0,4));
  const limits=PASSENGER_LIMITS[year];
  if (!limits||asset.useful_life_years!==5||asset.statutory_rate!=null||scaled(asset.salvage_value,2)!==0n) return null;
  try { passengerTaxMetadata(asset,asset); } catch { return null; }
  return scaled(limits[asset.passenger_acquisition_type==="used"||asset.passenger_tax_treatment==="capitalized"?1:0],2);
}

// Only posted, reconciled accounting charges are reported, never an additional journal.
export async function passengerTaxReport(sr,{year}) {
  const assets=await sr.entities.FixedAsset.filter({depreciation_method:"passenger_prorata"},{sort:"code"});
  const journals=await sr.entities.JournalEntry.filter({source:"depreciation",status:"posted"});
  const bySource=new Map();
  for (const journal of journals) {
    const group=bySource.get(journal.source_id)??[];
    group.push(journal); bySource.set(journal.source_id,group);
  }
  const report=[];
  for (const asset of assets) {
    const entries=bySource.get(`${asset.id}-annual-${year}`)??[];
    if (!entries.length) continue;
    const amount=entries.reduce((sum,j)=>sum+scaled(j.total_debit,2),0n);
    const row={id:asset.id,code:asset.code,name:asset.name,year,acquisition_date:asset.acquisition_date,
      acquisition_type:asset.passenger_acquisition_type??null,tax_treatment:asset.passenger_tax_treatment??null,
      reference:asset.passenger_tax_reference??null,accounting_expense:fmt(amount),tax_limit:null,deductible:null,kke_g:null,
      review:"Belge, edinim tarihi veya desteklenen 5 yıllık normal yöntem teyidi gerekli."};
    const cap=eligibleLimit(asset);
    if (cap===null) { report.push(row); continue; }
    const first=Number(asset.acquisition_date.slice(0,4)), last=first+4;
    const cost=scaled(asset.acquisition_cost,2);
    const months=BigInt(13-Number(asset.acquisition_date.slice(5,7)));
    const base=cost<cap?cost:cap;
    row.tax_limit=fmt(cap);
    const actualThrough=Number(asset.last_depreciation_date?.slice(0,4));
    let previous=0n, verified=true, deductible=0n;
    for (let y=first;y<=Math.min(actualThrough,last);y++) {
      const current=bySource.get(`${asset.id}-annual-${y}`)??[];
      const cumulative=y===last?cost:divRound(cost*(months+BigInt(y-first)*12n),60n);
      const expected=cumulative-previous;
      const j=current[0];
      const lines=j?.lines??[];
      if (current.length!==1||j.entry_date!==`${y}-12-31`||lines.length!==2||
          scaled(j.total_debit,2)!==expected||scaled(j.total_credit,2)!==expected||
          !lines.some(l=>l.account_code==="770"&&scaled(l.debit,2)===expected&&scaled(l.credit,2)===0n)||
          !lines.some(l=>l.account_code==="257"&&scaled(l.credit,2)===expected&&scaled(l.debit,2)===0n)) { verified=false; break; }
      if (y===year) {
        // First-year capped prorata; final year: ordinary capped charge + full deferred BOOK charge.
        const cappedFirst=divRound(base*months,60n);
        if (y===first) deductible=cappedFirst;
        else if (y===last) deductible=expected-(divRound(cost*(months+48n),60n)-previous)+(divRound(base*(months+48n),60n)-divRound(base*(months+36n),60n));
        else deductible=divRound(base*(months+BigInt(y-first)*12n),60n)-divRound(base*(months+BigInt(y-first-1)*12n),60n);
        // For uncapped assets rounding must never create artificial KKEG.
        if (base===cost) deductible=expected;
        if (deductible>expected) deductible=expected;
      }
      previous=cumulative;
    }
    if (!verified||year<first||year>last||!Number.isInteger(actualThrough)||year>actualThrough||actualThrough>last||previous!==scaled(asset.accumulated_depreciation,2)||deductible<0n) {
      row.review="Kart ve kesinleşmiş amortisman fişleri mutabakat gerektiriyor.";
    } else { row.deductible=fmt(deductible); row.kke_g=fmt(amount-deductible); row.review="Hesaplandı (yerel rapor)"; }
    report.push(row);
  }
  return report;
}
