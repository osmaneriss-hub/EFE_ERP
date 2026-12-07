# B11.3 — Günlük / aylık satış performansı kabul kaydı

## Kaynak ve referans
- Kaynak taban: 245c273bec8c4c2cfdd39fc8b0cd87265be4e964
- Panorama: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html
- Önceki kabul: B11.2, run 47719254772, 345/345 PASS, lint/build/HTTP PASS.

## Yeni işlev
- ProductSalesPeriodReport: günlük/aylık gruplama, cari × belge anı temsilcisi × ürün.
- Satış, satış iadesi, iade ters kaydı ve iptal; net mikt, net TL, net maliyet, brüt kâr/marj.
- Tarihi belirsiz olay ayrı __undated__ grubu; güvenilir olmayan net kârlılık NULL.
- Sunucu taraflı filtre/sıralama/sayfalama ve CSV.
- Sadece admin rapor yetkisi; şirket izolasyonu.

## Test kapsamı — yeni CI bekleniyor
- [ ] Günlük/aylık satır sayısı ve olay tarihi gruplaması
- [ ] Satış/iade/ters kayıt/iptal mutabakatı
- [ ] Belirsiz tarih satırı ve NULL kârlılık
- [ ] Şirket izolasyonu ve rol reddi
- [ ] CSV kolon/başlık, kolon sınırı ve granularity doğrulaması
- [ ] Lint, üretim derlemesi, HTTP kabulü

## Açık kabul
- Yeni kaynak CI: NOT_RUN
- Gerçek tarayıcı görüntüleri (1366×768, 1440×900, 1920×1080): NOT_RUN
- Panorama tüm filtreleri ve Excel (Gruplu) eşdeğerliği: KISMİ
- Şema/migration: 054 değişmedi, migration yok
- Main/canlı sistem: değiştirilmedi
- Önceki envanter: 60/446 kısmi, kesin tamamlanan 0; yeni sayım yapılmadı

## Sonraki adım
CI sonucunu doğrula; ardından eksik Panorama kriterlerini ve gerçek görsel kabulü tamamla.

## Gerçek kabul sonucu
- [x] Günlük/aylık satır sayısı ve olay tarihi gruplaması
- [x] Satış/iade/ters kayıt/iptal mutabakatı
- [x] Belirsiz tarih satırı ve NULL kârlılık
- [x] Şirket izolasyonu ve rol reddi
- [x] CSV kolon/başlık, kolon sınırı ve granularity doğrulaması
- [x] Lint, üretim derlemesi, HTTP kabulü

Run 47721126608 / job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608

Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Panorama 5934 tam kriter ve Excel (Gruplu) eşdeğerliği KISMİ.
