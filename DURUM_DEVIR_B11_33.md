# DURUM_DEVIR_B11_33 — Haftalık dağıtım rutları ve ziyaret sıklığı

## Kaynak ve güvenlik
- Repository: https://github.com/osmaneriss-hub/EFE_ERP
- Branch: `development/panorama-ilk-toplu`
- Kod commit: `2f0f95360327e375c142f7bd2f69a212fdead509`
- SQLite şema: 060
- Main, canlı kurulum ve dağıtım değiştirilmedi.

## Tamamlanan geliştirme
1. Rota çalışma günleri ISO standardında 1=Pazartesi…7=Pazar olarak normalize edilir; tekrar eden/1–7 dışı değerler reddedilir. Başlangıç ve bitiş tarihleri doğrulanır. Boş çalışma günü dizisi eski rotalar için her gün anlamını korur.
2. Durak bazında 1–365 gün ziyaret sıklığı ve ilk ziyaret tarihi saklanır. Sıklık tanımlandığında başlangıç tarihi zorunludur.
3. `distributionRouteDayPlan` servisi ve `getDistributionRouteDayPlan` GET uç noktası seçilen tarihe göre rota/ziyaret planını hesaplar. Rota ve distribütör filtresi; sıralı duraklar; bir sonraki ziyaret tarihi ve gecikme günü; açık/onaylı sipariş satırları ve kalan miktarları sunulur.
4. Başarılı/kısmi teslimat teyidi, irsaliyenin `route_stop_id` bağlantısından durağın son ziyaret tarihini, teslimat belgesini, sonucu ve aktörü günceller. Aynı irsaliye için tekrar teyit engeli korunur.
5. Rota ve durak ana veri formlarına çalışma günleri, geçerlilik, ziyaret sıklığı ve ilk ziyaret alanları eklendi. Opsiyonel alanlar düzenlemede temizlenebilir.
6. Migration `060_distribution_route_visit_schedule.sql` günlük rota ve ziyaret vadesi sorguları için iki indeks ekler.

## Değişen kaynaklar
- `src/lib/distribution-route-planning.server.js` (yeni)
- `src/lib/master-data.server.js`
- `src/lib/sales-docs.server.js`
- `src/lib/server-fns.js`
- `src/components/erp/record-screens.js`
- `src/lib/master-grid.js`
- `schemas/DistributionRoute.jsonc`
- `schemas/DistributionRouteStop.jsonc`
- `migrations/060_distribution_route_visit_schedule.sql`
- `tests/logistics-masters.test.js`
- `tests/backup.test.js`, `tests/product-definitions.test.js` (şema 060 kabulü)

## Test kanıtı
- Workflow: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47926117138
- Job: 147001812699 — SUCCESS
- 382/382 yerel test PASS, 0 FAIL
- Lint PASS
- Üretim derlemesi PASS
- HTTP kabulü 1/1 PASS
- Artifact ID: 16107902368
- Artifact ZIP SHA-256: `c6d3a5bbdceb78d0b51b981e9bc5f259bd1feaa3205512ae4d82cd363dd87427`

## Sınırlar ve açık işler
- Günlük rota planı sunucu servisi/API olarak hazır; kullanıcıya dönük günlük plan/ziyaret geçmişi ekranı henüz yapılmadı.
- Resmi Panorama referans ekranı ile alan, işlem ve görsel yoğunluk karşılaştırması yapılmadı. Ekranlar TAM değildir.
- Gerçek Chrome/masaüstü çözünürlük kabulü bu pakette çalıştırılmadı.
- Harita sağlayıcısı, gerçek yol mesafesi/süre optimizasyonu ve GPS takibi eklenmedi; planlanan mesafe/süre mevcut ana veri alanlarından gelir.
- Sıradaki toplu iş: günlük rota planının sevkiyat manifestosu, sipariş ve teslimat teyidiyle uçtan uca bağlanması; aynı müşteri için çoklu adresli durak eşleştirmesi ve tekrar/çakışma senaryoları.

## Kurulum
Canlı kurulum yapılmadı. Migration 060 yalnız geliştirme dalına eklendi; mevcut canlı veritabanına uygulanmadı.
