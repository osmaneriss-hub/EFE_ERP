# B11.8 — 5934 satış raporu kaynak depo filtresi

Tarih: 7 Aralık 2026
Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b
Önceki geliştirme commitleri: d466505db1f4a77ff724e8898e35dc7630e5707f, 92333445807a5ad47088103fcf059f002a89ac64, cf179d8732de603ccb6fac9bd5e853fcb2e1623d
GitHub Actions: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47784664046
Job: 146511812821

## Uygulanan geliştirme
- 5934 Günlük/Aylık Satış kırılımı kriterlerine kaynak depo (kod/ad) filtresi eklendi.
- Filtre, SalesInvoice kaynak belgesini ve satır ürününü şirket kapsamındaki StockMovement kayıtlarıyla eşleştirir.
- Doğrudan fatura stok hareketlerini (doc_type=sales_invoice) ve kaynak DeliveryNote bağlantıları üzerinden irsaliye stok hareketlerini (doc_type=delivery_note) destekler.
- İade, iade ters kaydı ve iptal satırları kaynak fatura numarası üzerinden aynı depo kapsamına alınır.
- Depo kodu veya adı eşleşmesi kullanılır. EXISTS kullanımı olay satırlarını çoğaltmadan filtreler.
- Filtre Zod şemasına ve rapor ekranına bağlandı.
- Araç ve rut filtreleri eklenmedi: mevcut DeliveryNote/SalesInvoice olay modelinde doğrulanmış araç/rut ilişkisi bulunmuyor. Tahsilat yöntemi de fatura niteliği değildir; ayrı tahsilat hareketi ve fatura dağıtımı üzerinden modellenmelidir. Bu alanlar kaynak ilişkisi doğrulanmadan tahmin edilmedi.

## Gerçek CI kabul kanıtı
- GitHub Actions run 47784664046: success.
- Yerel testler: 346 PASS, 0 FAIL, 0 SKIP.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü: 1/1 PASS, 0 FAIL, 0 SKIP.
- Acceptance süresi: yerel testler 47.85 sn; HTTP kabulü 5.32 sn.
- İzole sentetik test verisi kullanıldı; üretim/canlı verisine erişilmedi.
- Actions artifact: panorama-acceptance-3a44e63b4aceaff21f5601ec4f0b5beedfefa00b
- Artifact SHA256: 84227f50cd7595a7bf3a8ded6f3325eef314b4e01f0a6692174cc41fa252c948

## Şema, dağıtım ve kabul sınırları
- Şema 054 değişmedi; migration eklenmedi.
- Main dalına aktarım ve canlı dağıtım yapılmadı.
- Gerçek Chrome ekran görüntüsü ve Panorama karşılaştırması 1366×768, 1440×900, 1920×1080 için NOT_RUN.
- Bu kabul teknik ve veri ilişkisi testidir; 5934 raporunun tüm alanları veya ekranı TAM değildir.
- Araç/rut/tahsilat yöntemi kriterleri açık eksik olarak kalır.

## Ek HTTP sözleşme testi — commit 9fe1304c0adc316cb3513d1fa2638e6a574e28fc

- HTTP rapor kabulü geçerli `warehouse` kriterini kabul etti.
- Sayısal tipte `warehouse` kriterini HTTP katmanı 400 ile reddetti.
- GitHub Actions run 47785229775: success; job 146513692604.
- 346/346 yerel test PASS; 0 FAIL, 0 SKIP.
- Lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS.
- Artifact: panorama-acceptance-9fe1304c0adc316cb3513d1fa2638e6a574e28fc
- Artifact SHA256: c0e1071564dea699e201c3a466e41ab4b76b0c4e34ff0ef6a98cb91f7461fc6d
