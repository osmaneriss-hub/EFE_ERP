# B11.21 — araç depo tahsis izolasyonu

## B11.21 — araç depo tahsis izolasyonu
- B11.20 CI 47830316924: 358/358 yerel, lint/build/HTTP PASS.
- issueLots ve warehouseByKind(main) araç kartına bağlı depoları (pasif araç dahil) merkez stok tahsisinden çıkarır. Araç yükleme kaynağı araç deposu olamaz, ortak araç deposu reddedilir. İki regresyon testi eklendi.
- Bu kısmi izolasyondur: doğrudan depo seçen diğer stok işlemleri, araç-depo bağlantısının değiştirilmesi, araçtan satış/iade/kapanış ve UI onayı ayrı açık işlerdir. Yeni CI ve görsel kabul NOT_RUN. Main/canlı değişmedi.
