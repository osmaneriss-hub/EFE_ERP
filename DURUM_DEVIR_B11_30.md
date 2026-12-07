# B11.30–B11.31 — araç dönüş ve yakıt muhasebesi

Güncel kaynak SHA: 64993c7c05c214e273c2ee46992b60c9042e1bad

## LOJ-013 — araç dönüş stok mutabakatı
- Fiziki teslim teyidi sunucu tarafında zorunludur.
- Dönüş sayımıyla canlı stok lot/seri/SKT/raf/miktar bazında eşleştirilir; değişmiş, bloke veya negatif bakiyeli stok aktarılmaz.
- Pozitif bakiye ana depoya standart transferle alınır; gerekçe, kullanıcı ve transfer belgeleri saklanır. Mükerrer işlem engellenir.
- Seri kimliği transfer_out/transfer_in hareketlerinde mevcut seri defterinden devralınır; transfer belgesinde korunur.

## LOJ-014 — yakıt gideri finansal entegrasyonu
- Yakıt tutarı girilirse aktif kasa/banka hesabı ve cash:write yetkisi gerekir.
- `Expense` transport kategorisi / 770 hesabı, `CashMovement` çıkışı ve `JournalEntry` aynı transaction içinde oluşturulur.
- Bütçe kontrolü etkinse masraf merkezi zorunludur; mevcut gider bütçesi kontrolü uygulanır.
- Gider fiş numarası araç dönüş kontrolüne bağlanır ve detay ekranında gösterilir.
- Eksik hesap/izin halinde işlem bütünüyle geri alınır.

## Otomatik kabul
- GitHub Actions run 47907890394: SUCCESS
- Yerel testler: 376 PASS / 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS / 0 FAIL
- Artifact: panorama-acceptance-64993c7c05c214e273c2ee46992b60c9042e1bad, ID 16099338556

Gerçek tarayıcı 1366×768, 1440×900, 1920×1080 ekran testleri ve Panorama görsel/işlevsel karşılaştırması henüz yapılmadı. Bu nedenle ekran TAM değildir. Main/canlı/deploy korunur.
