# B11.30 — araç dönüş stok mutabakatı

Kaynak kabul SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f

Araç dönüşünde fiziki teslim teyidi sunucu tarafında zorunludur. Dönüş sayımıyla canlı stok lot/seri/SKT/raf/miktar bazında eşleştirilir; değişmiş, bloke veya negatif bakiyeli stok aktarılmaz. Pozitif bakiye ana depoya standart transferle alınır; gerekçe, kullanıcı ve transfer belgeleri kaydedilir. Mükerrer mutabakat engellenir. Seri numarası transfer_out/transfer_in hareketlerinde mevcut seri defterinden devralınır; transfer belgesinde korunur.

## Otomatik kabul
- GitHub Actions run 47905726372: SUCCESS
- Yerel testler: 375 PASS / 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS / 0 FAIL
- Artifact: panorama-acceptance-67547ec3cfd83d65f958cdb17bbf5f94a059f39f, ID 16097397877

Gerçek tarayıcıda 1366×768, 1440×900, 1920×1080 testleri ve Panorama görsel/işlevsel karşılaştırması henüz yapılmadı. Bu nedenle ekran TAM değil. Main/canlı/deploy korunur.
