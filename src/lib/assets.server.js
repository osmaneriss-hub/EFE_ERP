import {passengerTaxMetadata} from "./passenger-tax.server.js";
import {resolveAssetSchedule} from "./asset-schedule.server.js";
// Sabit kıymet kartı, aylık amortisman ve elden çıkarma işlemleri.
// Tüm hesaplamalar BigInt sabit noktalı aritmetik ile yapılır, kayıtlar muhasebeye işlenir.
import { scaled, fmt, divRound } from "./money.server.js";
import { istanbulToday, nextNo } from "./stock.server.js";
import { postJournal, ensureCodes } from "./accounting.server.js";

const ASSET_ACCOUNTS = [
  { code: "254", name: "Taşıtlar", type: "asset" },
  { code: "255", name: "Demirbaşlar", type: "asset" },
  { code: "257", name: "Birikmiş Amortismanlar", type: "asset" },
  { code: "679", name: "Diğer Olağandışı Gelir ve Kârlar", type: "revenue" },
  { code: "689", name: "Diğer Olağandışı Gider ve Zararlar", type: "expense" },
];

const monthOf = (d) => String(d || "").slice(0, 7);

function addMonth(ym) {
  const [y, m] = ym.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

function monthEnd(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

export async function createAssetImpl(sr, input) {
  await ensureCodes(sr, ASSET_ACCOUNTS);
  const cost = scaled(input.acquisition_cost, 2);
  if (cost <= 0n) throw new Error("Edinme maliyeti sıfırdan büyük olmalıdır.");
  const salvage = scaled(input.salvage_value || 0, 2);
  if (salvage >= cost) throw new Error("Hurda değeri edinme maliyetinden küçük olmalıdır.");
  const method=input.depreciation_method??"monthly_internal";
  const annual=method!=="monthly_internal";
  const passenger=method==="passenger_prorata";
  if (passenger && (input.category!=="vehicle" || input.schedule_id || scaled(input.vat_rate,4)!==0n || !(input.useful_life_years>1))) {
    throw new Error("Binek kıst yöntemi için taşıt kategorisi, bir yıldan uzun ömür ve indirilecek KDV içermeyen aktifleştirilmiş tutar gerekli.");
  }
  if (input.schedule_id&&!annual) throw new Error("Cetvel satırı yalnız yıllık yöntemle kullanılabilir.");
  const hasTaxMetadata=[input.passenger_acquisition_type,input.passenger_tax_treatment,input.passenger_tax_reference].some(v=>v!=null);
  const taxMetadata=hasTaxMetadata?passengerTaxMetadata({...input,depreciation_method:method},input):{};
  const schedule=input.schedule_id?await resolveAssetSchedule(sr,input):null;
  const life=schedule?.useful_life_years??input.useful_life_years;
  const months = Math.round(Number(life) * 12);
  if (!Number.isFinite(months) || months < 1 || months > 600) throw new Error("Faydalı ömür 1 ay ile 50 yıl arasında olmalıdır.");
  if (annual && ((input.category==="vehicle"&&!passenger) || salvage!==0n || !Number.isInteger(life) || (!schedule&&!input.statutory_reference?.trim()))) {
    throw new Error("Genel yıllık yöntemde taşıt dışı kıymet, tam yıl faydalı ömür, sıfır hurda değeri ve VUK cetvel referansı gerekli.");
  }
  if (annual && input.acquisition_date>istanbulToday()) throw new Error("İleri tarihli kıymet kaydedilemez.");
  const monthly = divRound(cost - salvage, BigInt(months));
  const vatRate = passenger?0:(input.vat_rate ?? 20);
  const asset_account=passenger?"254":"255";
  const vat = divRound(cost * scaled(vatRate, 4), 1000000n);
  const gross = cost + vat;
  const party = input.party_id ? await sr.entities.Party.get(input.party_id) : null;
  const code = await nextNo(sr, "FixedAsset", `SK-${input.acquisition_date.slice(0, 4)}-`, 4, "code");
  const asset = await sr.entities.FixedAsset.create({
    code,asset_account,...taxMetadata,
    name: input.name,
    category: input.category,
    acquisition_date: input.acquisition_date,
    acquisition_cost: fmt(cost),
    vat_rate: vatRate,
    salvage_value: fmt(salvage),
    useful_life_years: life,
    monthly_depreciation: annual?undefined:fmt(monthly),depreciation_method:method,
    statutory_reference:schedule?schedule.schedule_code+" · "+schedule.source_reference:annual?input.statutory_reference.trim():undefined,
    schedule_id:schedule?.id,statutory_rate:schedule?.normal_rate,
    accumulated_depreciation: 0,
    party_id: party?.id,
    party_name: party?.legal_name,
    status: "active",
    note: input.note || undefined,
  });

  const creditCode = party ? "320" : input.counter_code || "100";
  const lines = [{ account_code: asset_account, debit: fmt(cost), credit: 0 }];
  if (vat > 0n) lines.push({ account_code: "191", debit: fmt(vat), credit: 0 });
  lines.push({ account_code: creditCode, debit: 0, credit: fmt(gross) });

  await postJournal(sr, {
    entry_date: input.acquisition_date,
    source: "asset",
    source_id: `${asset.id}-acquisition`,
    description: `Sabit kıymet edinimi ${code} - ${input.name}`,
    lines,
  });
  return { id: asset.id, code };
}

export async function depreciateImpl(sr, { id, upto }) {
  const asset = await sr.entities.FixedAsset.get(id);
  if (asset.status === "disposed") throw new Error("Elden çıkarılmış kıymet için amortisman ayrılamaz.");
  if (["annual_linear","annual_declining","passenger_prorata"].includes(asset.depreciation_method)) return depreciateAnnual(sr,asset,upto);
  const monthly = scaled(asset.monthly_depreciation, 2);
  if (monthly <= 0n) throw new Error("Aylık amortisman tutarı tanımlı değil.");
  const cost = scaled(asset.acquisition_cost, 2);
  const salvage = scaled(asset.salvage_value || 0, 2);
  const limit = cost - salvage;
  let acc = scaled(asset.accumulated_depreciation || 0, 2);
  if (acc >= limit) throw new Error("Kıymet tamamen amorti edilmiş.");

  const target = monthOf(upto || istanbulToday());
  let month = asset.last_depreciation_date
    ? addMonth(monthOf(asset.last_depreciation_date))
    : addMonth(monthOf(asset.acquisition_date));
  let accNew = acc;
  let applied = 0n;
  let created = 0;
  let last = asset.last_depreciation_date;

  while (month <= target && accNew < limit) {
    const amount = limit - accNew < monthly ? limit - accNew : monthly;
    const entry = await postJournal(sr, {
      entry_date: monthEnd(month),
      source: "depreciation",
      source_id: `${asset.id}-${month}`,
      description: `Amortisman ${asset.code} ${month} - ${asset.name}`,
      lines: [
        { account_code: "770", debit: fmt(amount), credit: 0 },
        { account_code: "257", debit: 0, credit: fmt(amount) },
      ],
    });
    if (entry) created += 1;
    accNew += amount;
    applied += amount;
    last = monthEnd(month);
    month = addMonth(month);
  }

  if (applied === 0n) {
    throw new Error("Henüz amortisman dönemi gelmedi: edinme ayını takip eden aydan itibaren ayrılır.");
  }

  await sr.entities.FixedAsset.update(id, {
    accumulated_depreciation: fmt(accNew),
    last_depreciation_date: last,
    status: accNew >= limit ? "fully_depreciated" : "active",
  });
  return { periods: created, total: fmt(applied), accumulated: fmt(accNew) };
}

function annualCharge(asset,cost,accumulated,year,acquisitionYear,finalYear) {
  const remaining=cost-accumulated;
  if (year===finalYear) return remaining;
  const rate=asset.statutory_rate==null?null:scaled(asset.statutory_rate,4);
  const years=asset.useful_life_years;
  let amount;
  if (asset.depreciation_method==="annual_declining") {
    amount=rate==null?divRound(remaining*2n,BigInt(Math.max(years,4))):
      divRound(remaining*(rate>250000n?500000n:rate*2n),1000000n);
  } else {
    const firstMonths=asset.depreciation_method==="passenger_prorata"?13-Number(asset.acquisition_date.slice(5,7)):12;
    const months=BigInt(firstMonths+(year-acquisitionYear)*12);
    const target=rate==null?divRound(cost*months,BigInt(years)*12n):divRound(cost*rate*months,12000000n);
    amount=target-accumulated;
  }
  return amount>remaining?remaining:amount;
}

async function depreciateAnnual(sr,asset,upto) {
  const today=istanbulToday();
  const cutoff=upto??today;
  if (cutoff>today) throw new Error("İleri tarihli amortisman ayrılamaz.");
  const acquisitionYear=Number(asset.acquisition_date.slice(0,4));
  const years=asset.useful_life_years;
  const finalYear=acquisitionYear+years-1;
  const firstYear=asset.last_depreciation_date?Number(asset.last_depreciation_date.slice(0,4))+1:acquisitionYear;
  const targetYear=Number(cutoff.slice(0,4))-(cutoff.endsWith("-12-31")?0:1);
  if (firstYear>targetYear || firstYear>finalYear) throw new Error("İşlenecek tamamlanmış amortisman yılı yok.");
  const cost=scaled(asset.acquisition_cost,2);
  const previous=scaled(asset.accumulated_depreciation,2);
  let accumulated=previous;
  let periods=0;
  let last=asset.last_depreciation_date;
  for (let year=firstYear;year<=Math.min(targetYear,finalYear);year++) {
    const amount=annualCharge(asset,cost,accumulated,year,acquisitionYear,finalYear);
    last=year+"-12-31";
    if (amount>0n) {
      const entry=await postJournal(sr,{entry_date:last,source:"depreciation",source_id:asset.id+"-annual-"+year,
        description:`Yıllık amortisman ${asset.code} · ${year} · ${asset.statutory_reference}`,
        lines:[{account_code:"770",debit:fmt(amount)},{account_code:"257",credit:fmt(amount)}],
      });
      if (!entry) throw new Error("Amortisman fişi var, sabit kıymet kartı mutabakat gerektiriyor.");
      periods++;
      accumulated+=amount;
    }
  }
  await sr.entities.FixedAsset.update(asset.id,{last_depreciation_date:last,accumulated_depreciation:fmt(accumulated),
    status:accumulated===cost?"fully_depreciated":"active"});
  return {periods,total:fmt(accumulated-previous),accumulated:fmt(accumulated)};
}

export async function disposeImpl(sr, { id, disposal_date, disposal_amount, counter_code }) {
  await ensureCodes(sr, ASSET_ACCOUNTS);
  const asset = await sr.entities.FixedAsset.get(id);
  if (asset.status === "disposed") throw new Error("Kıymet zaten elden çıkarılmış.");
  if (asset.depreciation_method==="passenger_prorata") throw new Error("Binek otomobilin elden çıkarma vergi kaydı ayrı muhasebe incelemesi gerektirir.");
  if (disposal_date<asset.acquisition_date || disposal_date<(asset.last_depreciation_date??asset.acquisition_date)) throw new Error("Elden çıkarma tarihi edinim veya amortisman tarihinden önce olamaz.");
  const cost = scaled(asset.acquisition_cost, 2);
  const acc = scaled(asset.accumulated_depreciation || 0, 2);
  const proceeds = scaled(disposal_amount || 0, 2);
  const book = cost - acc;
  const diff = proceeds - book;

  const lines = [{ account_code: "257", debit: fmt(acc), credit: 0 }];
  if (proceeds > 0n) lines.push({ account_code: counter_code || "100", debit: fmt(proceeds), credit: 0 });
  if (diff < 0n) lines.push({ account_code: "689", debit: fmt(-diff), credit: 0 });
  lines.push({ account_code: "255", debit: 0, credit: fmt(cost) });
  if (diff > 0n) lines.push({ account_code: "679", debit: 0, credit: fmt(diff) });

  await postJournal(sr, {
    entry_date: disposal_date,
    source: "asset",
    source_id: `${asset.id}-disposal`,
    description: `Sabit kıymet elden çıkarma ${asset.code} - ${asset.name}`,
    lines,
  });
  await sr.entities.FixedAsset.update(id, {
    status: "disposed",
    disposal_date,
    disposal_amount: fmt(proceeds),
    gain_loss: fmt(diff),
  });
  return { gain_loss: fmt(diff), book_value: fmt(book) };
}