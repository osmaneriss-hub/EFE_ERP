import {addDays} from "./stock.server.js";
import {divRound,scaled} from "./money.server.js";

export async function addAssetSchedule(sr,input) {
  if (input.valid_to && input.valid_to<input.valid_from) throw new Error("Cetvel tarih aralığı geçersiz.");
  const rate=scaled(input.normal_rate,4);
  const implied=divRound(1000000n,BigInt(input.useful_life_years));
  if (rate<implied-100n || rate>implied+100n) throw new Error("Oran ve faydalı ömür uyuşmuyor.");
  const previous=await sr.entities.AssetSchedule.filter({schedule_code:input.schedule_code});
  const overlaps=previous.filter(row=>(!row.valid_to || row.valid_to>=input.valid_from)&&(!input.valid_to || input.valid_to>=row.valid_from));
  if (overlaps.length) {
    const [prior]=overlaps;
    if (overlaps.length!==1 || prior.valid_to || prior.valid_from>=input.valid_from) {
      throw new Error("Bu cetvel kodunda çakışan geçerlilik tarihleri var.");
    }
    const used=await sr.entities.FixedAsset.filter({schedule_id:prior.id,acquisition_date:{$gt:addDays(input.valid_from,-1)}},{limit:1});
    if (used.length) throw new Error("Yeni başlangıç tarihi mevcut kıymetin cetvel seçimiyle çakışıyor.");
    await sr.entities.AssetSchedule.update(prior.id,{valid_to:addDays(input.valid_from,-1)});
  }
  return sr.entities.AssetSchedule.create({...input,name:input.schedule_code+" · "+input.description+" · "+input.valid_from});
}

export async function resolveAssetSchedule(sr,{schedule_id,category,acquisition_date}) {
  const row=await sr.entities.AssetSchedule.get(schedule_id);
  if (row.category!==category || acquisition_date<row.valid_from || (row.valid_to && acquisition_date>row.valid_to)) {
    throw new Error("Edinim tarihi veya kıymet kategorisi cetvel satırıyla uyuşmuyor.");
  }
  return row;
}
