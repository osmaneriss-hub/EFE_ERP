# Panorama aşama 14 — gerçek hedefli test ve ekran referansı

Node v22.16.0, /tmp/efe-a13 geçici ES module dizini. Aşağıdaki 5 dosya git hash-object ile GitHub kaynak SHA değerlerine birebir eşleşti:
- src/lib/sales-unit.server.js 80b5b79ce44b90e05af0edfcb986dd0f4fb7c59c
- src/lib/money.server.js 41a87a605f2b955d204f711c778cabe3d71b1580
- tests/sales-unit.test.js c126357fed3a4ba962013e201ae479227d529154
- src/lib/sales-partition.js 99487026b16f01df60aea75b8be385a42ab8af8b
- tests/sales-partition.test.js 69f574c9a18b95366d72fb08ab29ecb7b65a8ca9
Komut: node --test tests/sales-unit.test.js tests/sales-partition.test.js
```
TAP version 13
ok 1 - partial shipment cents conserve original total across all partitions
ok 2 - alternative sales unit and partial invoice amounts reconcile
ok 3 - previous actual amounts are considered and invalid partitions rejected
ok 4 - two boxes become 48 base units without changing money
ok 5 - rounding and incompatible units are rejected
ok 6 - serial fraction rejected and base path unchanged
ok 7 - unit options are scoped and snapshot is independent
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 123.159246
```
3 yeni + 4 önceki hedefli test; ilk test 20 miktar * 42 tutar = 840 kombinasyonda birer alt miktarlık birikimli dilimlerin toplamını doğrular (bütün olası bölümler olduğu iddia edilmez). Test 2: 2 paket × 6 = 12 temel birim, 720 TL brüt, 5 ve 7 temel birimlik fatura payları 300 ve 420 TL, 2 temel birim iade 120 TL. Gerçek store senaryosu commercial.test.js içine yazıldı: 20 stok, 12 çıkış, 2 dönüş, 60 TL tahsilat ve 4 dengeli yevmiye beklentisi; NOT_RUN. Önceki olmayan sipariş kimliği testinin beklentisi bulunamadı hatası olarak düzeltildi. Gerçek ERP auth/API, stok ve yevmiye, migration zinciri, lint/build/HTTP/Chrome NOT_RUN. Hedefli saf iş mantığı ve fixture store testleri tüm ERP kabulü değildir.

Resmi Panorama kılavuzunda 6 Aralık 2026 tarihinde doğrulanan görsel kaynaklar (yayımlanan eski ekran görüntüleri, canlı Panorama oturumu değildir):
- SAT-004: https://yardim.univera.com.tr/Help/tr-TR/Siparis2.html ; başlık/detay https://yardim.univera.com.tr/Help/tr-TR/lib/NewItem2084.png ; sonuç https://yardim.univera.com.tr/Help/tr-TR/lib/NewItem2085.png
- SAT-008: https://yardim.univera.com.tr/Help/tr-TR/Fatura1.html ; başlık/detay https://yardim.univera.com.tr/Help/tr-TR/lib/2022-12-14_17h04_29.png ; sonuç https://yardim.univera.com.tr/Help/tr-TR/lib/2022-12-14_17h04_45.png
- SAT-010/011: https://yardim.univera.com.tr/Help/tr-TR/IadeFaturasiSaglam.html ; kılavuzdaki başlık/detay https://yardim.univera.com.tr/Help/tr-TR/lib/2022-12-16_15h56_4243.png ; görselin altındaki oluşturulma yeri iade irsaliyesi olarak göründüğünden fatura ve irsaliye görsel ayrımı kesin doğrulanamadı.
- SAT-006: katalog yolu PANORAMA_TASARIM/05_SATIS/SAT-006_SATIS_IRSALIYELERI_BELGE_KARTI/EKRAN_TASARIMI.png (design/panorama-ekran-katalogu); bu bir tasarım çizimidir, resmi satış irsaliyesi görseli bu tur alınmadı.
EFE ERP gerçek çalışma zamanı görüntüsü: NOT_RUN. Tam checkout ve kilitli bağımlılık ortamı yok; mevcut çalışma ortamı Node 22.16.0, proje >=22.22.0 gerektiriyor. Chromium mevcut olması tek başına ekran kabulü değildir. Üretim ortamına bağlanılmadı.

| Ekran | Referans kapsamı | Bu tur kaynak geliştirmesi | Açık fark / kabul |
|---|---|---|---|
| SAT-004 Sipariş | Çok sütunlu başlık, birim/fiyat/stok, sonuç paneli | Önceki alternatif birim ve fiyat doğrulama korunur; gerçek store zincir testi yazıldı | Ayrıntılı başlık, birim fiyat hassasiyeti, dip iskonto, ödeme/vade, hızlı giriş, tam UI; KISMİ |
| SAT-006 İrsaliye | Kısmi sevk ve belge bağlantısı | Temel birim miktarı ve kaynak sipariş snapshot korunur; yeni bütünleşik test | Resmi satış irsaliyesi görseli ve gerçek sevk kabulü eksik; KISMİ |
| SAT-008 Fatura | Belge, birim, vergi, tutarlar, toplamlar | Kısmi fatura tutarı ortak sabit nokta fonksiyonuyla dağıtılır | Çoklu iskonto, ödeme planı, çıktı/e-belge, gerçek muhasebe ve görsel kabul; KISMİ |
| SAT-010 İade | Birim, iade nedeni, kaynak, miktar, vergi, sonuç | Kaynak sipariş birimi kopyası, temel iade miktarı etiketi, ilişkili iade satır ayrıntısı; kümülatif tutar kontrolü | Sağlam/bozuk ayrımı, parametrik iade nedeni, ayrı depo seçimi, kapsamlı form ve gerçek görsel; KISMİ |
| FIN-009 Tahsilat | Cari, tutar, yöntem, fatura eşleştirmesi | Yeni gerçek store senaryosuna kısmi tahsilat ve yevmiye mutabakatı dahil | Gerçek test NOT_RUN; KISMİ |
