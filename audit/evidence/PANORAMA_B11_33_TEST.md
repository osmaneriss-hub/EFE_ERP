# B11.33 kabul kanıtı — dağıtım rut takvimi ve ziyaret sıklığı

- Repository: https://github.com/osmaneriss-hub/EFE_ERP
- Branch: `development/panorama-ilk-toplu`
- Source SHA: `2f0f95360327e375c142f7bd2f69a212fdead509`
- Workflow: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47926117138
- Job ID: 147001812699 — SUCCESS
- SQLite migration: `060_distribution_route_visit_schedule.sql`
- Yerel testler: 382 PASS / 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS / 0 FAIL
- Artifact ID: 16107902368
- Artifact ZIP SHA-256: `c6d3a5bbdceb78d0b51b981e9bc5f259bd1feaa3205512ae4d82cd363dd87427`

## Doğrulanan senaryolar
- Haftalık gün dizisinin metin girişinden ISO hafta günlerine normalizasyonu.
- 1–7 dışı/tekrarlı gün ve geçersiz geçerlilik tarihi reddi.
- Seçilen güne göre rota, geçerlilik ve ziyaret sıklığı filtreleri.
- Açık siparişlerin kalan miktarlarının duraklara bağlanması.
- Başarılı teslimat teyidinde son ziyaret bilgisinin tek sefer güncellenmesi.
- Şema 057 yedeğinin 060'a yükseltilmesi; önceki kayıtların korunması; 059/060 indekslerinin ve dosya değişmezliği korumalarının varlığı.

## Kabul sınırları
CI otomatik kabulü gerçek Chrome UI testi, Panorama ekran görsel eşdeğerliği, harita/yol optimizasyonu veya gerçek cihaz GPS doğrulaması değildir. Günlük rota planı API düzeyinde tamamlandı; kullanıcı ekranı açık iş olarak tutulur.
