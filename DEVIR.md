# EFE ERP geliştirme devri

## R93 toplu kabul düzeltmesi — ikinci commit

R92 gerçek Mac kanıtı: 188 yerel test, 186 PASS / 2 FAIL / 0 SKIP; lint FAIL (tek ayrıştırma hatası), build PASS, HTTP 0/1 (ayrıştırma hatası). R90 HTTP değişken çakışması önceki R93 commit 719acdd ile giderildi. R89 testinde mevcut SQLite bank_matched_once benzersizlik kısıtının doğrudan mükerrer kayıt girişini reddetmesi artık açıkça sınanıyor; ardından ayrı hatalı tutar senaryosunda raporun geçersiz bağlantıyı tespit etmesi doğrulanıyor. Eski satın alma testinde yeni iş kuralı hata mesajı ve kayıt sayısı doğrulaması kullanılır. Üretim kodu, şema, indeks ve test adedi değiştirilmedi. R93 tekrar kabul NOT_RUN; beklenen 188 yerel ve 1 HTTP. R86 ana dal/canlı korunur. F PARTIAL, SQLite 043. R92 log: R92_KABUL_20261206_002427/acceptance.log ve R92_HATA_ANALIZI.md. DURUM_DEVIR_R93.md.


## R93 düzeltme adayı — R92 kabul sonucu

Mac üzerindeki R92 izole kabulü (6 Aralık 2026, R92_KABUL_20261206_002427): yerel FAIL, lint FAIL, build PASS, HTTP FAIL. HTTP dosyasında reverseInput aynı kapsamda iki kez tanımlanmış; R90 değişkeni r90ReverseInput olarak ayrıldı. Eski üretim ters kayıt testleri korunur. Yerel ve lint hatalarının tam ayrıntısı mevcut terminal özetinde yok; R93 tekrar kabulü henüz yapılmadı. R86 ana dal ve Mac canlı kaynak korunuyor. F PARTIAL; SQLite 043. DURUM_DEVIR_R93.md.


## R90–R92 toplu finans adayı

- R90 c71f9c1: gerçekleşmiş virman geri dönüşü, asıl fiş korunur, tek yeni ters fiş; tarih/bakiye/yetki/dönem/tekrar kontrolü.
- R91 b8ddfb5: TL banka dönem bakiyesi ve belge satır sayısı karşılaştırması; tutar, tarih, mükerrer ve eksik ekstre bağlantısı denetimi.
- R92 734f877: ayrı sentetik şirketle pozitif HTTP finans zinciri; brüt virman hacmi etiketleri ve ters kayıt testi düzeltildi.
- R87–R92 teknik kabul NOT_RUN; beklenen 188 yerel test (183 doğrulanmış R86 + 5 yeni). HTTP ve Chrome NOT_RUN. Gerçek kabul kanıtı henüz yok.
- SQLite 043; 57/32/10/15 ve F PARTIAL değişmedi. Döviz/same GL virman, kısmi geri dönüş, tarihli açılış, belge doğruluğu ve kayıtlı dönem onayı, performans, Chrome ve canlı geçiş açık.
- R86 main ve Mac kaynağı korunur. Sonraki kapı: ayrı geçici GitHub kopyasında tüm testler, lint, build, HTTP; sonra CRM/ürün paketine devam. Üretim ve bağlı işçilik son sırada.
- DURUM_DEVIR_R90.md, DURUM_DEVIR_R91.md, DURUM_DEVIR_R92.md.


## R87–R89 toplu finans adayı · GitHub geliştirme dalı

- GitHub başlangıcı R86: 6bfaf4d; Mac başlangıcı R86: 6671efc. R87 fa37e9e, R88 ef58302 + 6961c83, R89 c8a5de2. Ana dal R86 korunur.
- R87: nakit gerçekleşmeleri için sunucuda cash:read; bütçe hedefi okuma ayrı. R88: iki hareket/tek dengeli fiş üreten TL virman, bakiye/dönem/referans kontrolü, doğrulanmış virman ayrımı, ekstre hareket tekilliği, kasa/bütçe/nakit planı ve CSV. R89: bugünkü alt kayıt–yevmiye farkı, banka bağlantı denetimi, çift okuma yetkisi ve CSV.
- R86 Mac kabulü 183/183, lint/build/HTTP PASS; R87–R89 henüz çalıştırılmadı (3 yeni yerel senaryo, toplam beklenen 186; HTTP ve Chrome açık).
- F PARTIAL; 57 ana işlev / 32 tamam / 10 kısmi / 15 açık, değişmedi. SQLite 043. Virman ters kaydı, geçmiş manuel virmanlar, aynı kodlu/dövizli virman, tarihli açılış ve gerçek banka kapanış bakiyesi, büyük veri ölçümü açık. Yeni raporlar mevcut şirket kayıtlarının tamamını tarar; sabit toplam kayıt tavanı eklenmedi, performans ve bellek kabulü açık.
- Canlı geçiş/ara ERP kurulumu yapılmadı. Sonraki adım: izole toplu teknik kabul; sonra finansın kalan kapsamı, CRM/ürün, İK, AI, lot izlenebilirliği. Üretim ve bağlı işçilik son sırada.
- Ayrıntılar DURUM_DEVIR_R87.md, DURUM_DEVIR_R88.md, DURUM_DEVIR_R89.md. R86 test kanıtları Mac'te korunur; yeni kabul kanıtı henüz yok.


## R87 aday — GitHub üzerinden nakit bütçesi yetki ayrımı

R86 temiz GitHub başlangıcı: 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce. Bütçe okuma yetkisi korunur; nakit gerçekleşmesi ve hareket sayıları yalnız cash:read izniyle döner. Aylık/yıllık API, ekran/CSV ve regresyon/HTTP senaryoları güncellendi. R87 testleri henüz çalıştırılmadı. Önceki R86 yerel kabulü 183/183, lint/build/HTTP PASS; eski loglar Mac'te. Chrome, iç transfer, banka/mizan mutabakatı açık. F PARTIAL; 57/32/10/15 sayımı değişmedi. SQLite 043; canlı geçiş yok. Ayrıntı: DURUM_DEVIR_R87.md.


5 Aralık 2026 · R83 · SQLite 043 · Git etiketi `r83`.

[R83 durum ve devir](DURUM_DEVIR_R83.md) · [Modül matrisi](ERP_COMPLETION_MATRIX.md).

## R85-R86 toplu finans teknik kabulü

Nakit bütçesi, bağımsız onay, revizyon, dönem kilidi ve yıllık entegrasyon teknik kabulden geçti. Chrome, iç transfer ayrımı ve tam banka/mizan mutabakatı açık. F PARTIAL. Ayrıntılar DURUM_DEVIR_R86.md; kanıt audit/evidence/r85-r86-20261205_153536/acceptance.log.gz.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Mevcut geliştirme dalı development/panorama-ilk-toplu. Kaynak 7 dosya; 5/5 hedefli test, 6/6 SHA. Ana veri çoklu filtre, kayıtlı görünüm, CSV kapsamı ve sayısal aralık. Tam ERP ve gerçek ekran kabulü NOT_RUN. 11 zorunlu MD, paket ve toplu liste güncellendi. Aday şema 047, main/canlı korunur; kurulum yok. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_18_TEST.md.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Mevcut development/panorama-ilk-toplu dalında 6 kaynak/test dosyası, 8/8 hedefli test, 8/8 SHA. Ortak kolon düzeni ve gerçek detay id bağlamı adaylandı. 11 zorunlu MD + paket, toplu liste, devir ve kanıt güncellendi. Main/canlı korunur, aday 047, ara kurulum yok. Tam kabul ve görüntü NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_19_TEST.md.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

development/panorama-ilk-toplu dalı. 7 kaynak/model/test dosyası, 2/2 hedefli test ve SHA 6/6. Seçili ürün/cari toplu sınıflandırma. 11 zorunlu MD + paket, toplu liste, devir ve kanıt güncellendi. Aday 047, main/canlı korunur, ara kurulum yok. Tam kabul ve gerçek görüntü NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_20_TEST.md.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

development/panorama-ilk-toplu dalı. 5 kaynak/test dosyası; 10/10 gerçek SQLite ve SHA 5/5. Ürün/cari kart belge sekmeleri ve ürün satır kapsamı. 11 zorunlu MD, paket, toplu liste, devir ve kanıt güncellendi. Aday 047; main/canlı korunur; ara kurulum yok. Tam uygulama/görsel NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_21_TEST.md.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

development/panorama-ilk-toplu dalı. 4 kaynak/test dosyası, 11/11 SQLite ve SHA 5/5. Alış iadesi ve kaynak belge gezinmesi. 11 zorunlu MD + paket, toplu liste, devir, kanıt güncellendi. Aday 047; main/canlı korunur, ara kurulum yok. Tam kabul ve görsel NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_22_TEST.md.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

development/panorama-ilk-toplu dalı. 4 kaynak/test dosyası, 12/12 SQLite, SHA 5/5. Cari kasa/iade/fiş ilişkileri, 11 zorunlu MD + paket, toplu liste, devir, kanıt güncellendi. Aday 047; main/canlı korunur; ara kurulum yok. Tam kabul ve gerçek görüntü NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_23_TEST.md.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

development/panorama-ilk-toplu dalı. 9 kaynak/model/test dosyası; 13/13 hedefli test, SHA 6/6. Tedarikçi ödeme/fatura bağları. 11 zorunlu MD + paket, toplu liste, devir, kanıt güncellendi. Aday 047; main/canlı korunur, ara kurulum yok. Tam ödeme, ERP ve görsel kabul NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_24_TEST.md.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

development/panorama-ilk-toplu dalı. 5 kaynak/test dosyası; 14/14 SQLite, SHA 6/6. Çek/ciro/döviz bağlantıları. 11 zorunlu MD + paket, toplu liste, devir ve kanıt güncellendi. Aday 047, main/canlı korunur; ara kurulum yok. Tam mali ve görsel kabul NOT_RUN. Ayrıntı EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_25_TEST.md.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

development/panorama-ilk-toplu. 7 kaynak/test/paket dosyası, 5/5 JS ve SHA 5/5. Ortak bakiye/yaşlandırma, CSV ve belge ilişkileri. 11 zorunlu MD + paket, toplu liste, devir, ana plan, eksikler ve kanıt güncellendi. Aday 047; main/canlı korunur; ara kurulum yok. Tam kabul NOT_RUN.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

development/panorama-ilk-toplu dalı. 6 kaynak/test/paket dosyası; 4/4 Node birim testi, SHA 2/2. Ekstre ödeme bağları ve uyarılar. 11 zorunlu MD + paket, toplu liste, devir, kanıt güncellendi. Main/canlı korunur, aday 047, ara kurulum yok. Tam kabul ve görsel NOT_RUN.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

development/panorama-ilk-toplu; 6 kaynak/test dosyası, 3/3 fixture testi, 4/4 SHA. Tedarikçi açık borç/vade/iade alacağı. 11 zorunlu MD + paket, toplu liste, devir ve kanıt. Aday 047; tam ERP ve görsel NOT_RUN; ara kurulum yok.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

development/panorama-ilk-toplu dalı. 7 kaynak/model/test/paket dosyası; 3/3 gerçek birim testi, SHA 3/3. Aynı ürün ambalaj hiyerarşisi. 11 zorunlu MD + paket, toplu liste, devir ve kanıt. Aday 047; tam ERP/ekran NOT_RUN. Main/canlı korunur, ara kurulum yok.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

development/panorama-ilk-toplu. 9 kaynak/model/migration/test dosyası, 3/3 hedefli test, SHA 4/4. Depozito ve karma koli ana veri, aday SQLite 048. 11 zorunlu MD + paket, toplu liste, devir ve kanıt. Tam entegrasyon/görsel NOT_RUN. Main/canlı korunur; ara kurulum yok.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

development/panorama-ilk-toplu. 7 kaynak/test dosyası; 17/17 hedefli test, SHA 9/9. Belge bileşen snapshot; aday 048. 11 zorunlu MD + paket, toplu liste, devir ve kanıt. Tam ERP ve görsel NOT_RUN; main/canlı korunur, ara kurulum yok.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Aşama 31 ek: 7 dosya, 18/18 hedefli, SHA 9/9. Mevcut dalın snapshot biçimi korunarak beş şema ve teklif görünümü. 11 zorunlu MD + paket/liste/devir/ek kanıt. Aday 048; main/canlı korunur, ara kurulum yok.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Aşama 32: 9 dosya, 4/4 gerçek SQLite/companyStore, SHA 7/7, aday 049. Fiziksel ambalaj emanet kaydı; 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık. Main/canlı korunur; ara kurulum yok.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Aşama 33: 6 dosya, 7/7 gerçek SQLite, SHA 8/8, aday 050. Gerekçeli değişmez ters kayıt. 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık, ara kurulum yok.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Aşama 34: 9 kaynak/model/test dosyası, 10/10 gerçek SQLite, SHA 11/11, aday 051. Emanet teslimi–mevcut stok çıkışı bağlantısı; 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Aşama 35: 11 benzersiz kaynak/model/test dosyası, 3/3 hedefli test, SHA 3/3, aday 052. Geri alma stok bağı ve iptal geçmişi; eksik API export onarımı. 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Aşama 36: 9 dosya, 4/4 gerçek hedefli test, SHA 3/3, aday 052. Ürün tipleri ve depozito rehber altyapısı; 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Aşama 37: 11 dosya, 8/8 hedefli test, SHA 6/6, aday 053. Bağımsız depozito iade taslak ekranı; 11 zorunlu MD + paket/liste/devir/kanıt. Tam mali/ERP/görsel kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Aşama 38: 7 dosya, 12/12 hedefli test, SHA 9/9, aday 053. Birim ve TL ön hesap; 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Aşama 39: 7 dosya, 16/16 hedefli test, SHA 11/11, aday 053. Fiziksel stok ve TL fiyat rehberi. 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

A40: 7 dosya, 19/19 hedefli, SHA 14/14, aday 053. Vade ve iade depo ürünleri. 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

A41: 5 dosya, 23/23 hedefli, SHA 16/16, aday 053; kesinti sonrası gerçek tekrar. 11 zorunlu MD + paket/liste/devir/kanıt. Tam kabul açık; ara kurulum yok.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

A42 kaynak adayı: sevkiyat adresi ve uyumlu ödeme varsayılanı; 3/3 hedefli fixture testi, SHA 2/2. Aday 053; main/canlı korunur. Tam kabul/görsel NOT_RUN. Ara kurulum yok. EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_42_TEST.md.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

A43: 10 kaynak/model/test/paket dosyası; hareket tipi tanımı ve taslak ödeme hesabı, 3/3 fixture, 2/2 SHA. Aday 053; main/canlı korunur. Tam kabul/görsel NOT_RUN. Ara kurulum yok. EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_43_TEST.md.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

A44: 11 kaynak/model/test/paket dosyası; üretici kapsamlı ürün seçimi ve sevk tarihi; 3/3 hedefli, SHA 2/2. Aday 053; main/canlı korunur. Tam kabul/görsel NOT_RUN. Hedef simülasyonu ayrı. Ara kurulum yok. EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_44_TEST.md.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

A45: banka ana veri türü ve CashAccount bağlantı paneli, depozito taslak banka hesabı seçimi; 14 kaynak/model/test/paket, 3/3 fixture, 2/2 SHA. Aday 053; canlı ve ara kurulum yok. Tam kabul/görsel NOT_RUN. EFE_ERP_DURUM_DEVIR.md ve audit/evidence/PANORAMA_ASAMA_45_TEST.md.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

A46: müşteri banka hesabı atama paneli, gerekçe ve revision, DBS seçili hesap kontrolü. 10 kaynak/model/test/paket, 3/3 hedefli, A45 3/3 tekrar, 2/2 SHA. Aday 053, tam kabul NOT_RUN. Main ve canlı korunur. MD kanıt: audit/evidence/PANORAMA_ASAMA_46_TEST.md.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

B01: kullanıcı onaylı toplu çalışma modeli. 11 kaynak/test dosyası, 9 mevcut liste, ortak kolon yönetimi, DBS filtre. 7/7 hedefli, 13/13 SHA. Aday 053; main/canlı korunur. Tam kabul NOT_RUN. 32 paket planı PANORAMA_TOPLU_GELISTIRME_MODELI.md; audit/evidence/PANORAMA_B01_TEST.md.

## B01 — GitHub Actions toplu kabul

CI tanımı commit `94498ea8ebf27e23ee5cc342d8cedf6ebca2a298`, `.github/workflows/panorama-toplu-kabul.yml`. Sadece development/panorama-ilk-toplu kaynak değişiklikleriyle tetiklenen, salt okunur depo erişimli, Ubuntu/Node 22, npm ci ve npm run acceptance; canlı dağıtım ve üretim erişimi yok. Önceki çalışmayı iptal eden concurrency, 25 dakika üst sınır, kabul logu artifact 14 gün. İlk push sorgusunda workflow run dönmedi: CI sonucu NOT_VERIFIED, tam kabul NOT_RUN. İş akışı yapılandırıldı ancak tetiklenme/runner/izinler henüz doğrulanmadı. GitHub Actions kullanımı depo planının runner dakika kotasına tabidir. CI veya gerçek ekran kabulü olmadan TAM yok.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B02: CI gerçek hata analizi, 053 test uyarlaması, ilişki test aktörü, fixture ve lint; 16 liste profili ortak filtre adayı, 3 yeni test. İlk CI 297/322, 25 FAIL, 5 lint hata, build/HTTP PASS. Tekrar henüz doğrulanmadı; main/canlı korunur, ara kurulum yok.

## B02 — onarımın gerçek kabul sonucu (7 Aralık 2026)

Onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6: GitHub Actions run 47701697012, job 146246961963. Gerçek job logu doğrulandı: 322 test, 322 PASS, 0 FAIL, 0 SKIP; lint PASS; üretim derlemesi PASS; HTTP 1/1 PASS. 25 önceki test hatası ve 5 lint hatası yeniden çalıştırmada giderilmiş olarak doğrulandı. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701697012 . Bu sonuç onarım commitine aittir; sonraki 16 profil filtre genişletmesi ve 3 yeni test için aynı PASS iddia edilmez. Yeni kaynak/devir commit 84c55bf1ab8cdfc5d4903866ece7ffabe30cdaeb CI sorgusu: [{"id":47701985417,"status":"in_progress","conclusion":null}]. Görsel kabul NOT_RUN. Ana dal/canlı korunur.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B03 T01: 8 organizasyon kart türü, hiyerarşi, 10 hedef kaynak adayı, 6 mevcut bağlantı. 22 benzersiz dosya; B02 325/325 tam teknik PASS, B03 3 yeni SQLite ve HTTP senaryosu CI bekliyor. Aday 053, main/canlı korundu. MD audit/evidence/PANORAMA_B03_TEST.md.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04: 17 dosya, 12 ürün paneli, kimlik ve distribütör, audit. B03 328/328 gerçek teknik PASS, B04 CI bekliyor. 053, main/canlı korunur. MD audit/evidence/PANORAMA_B04_TEST.md.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

B05 T03: 20 dosya, 9 tanım türü ve dinamik grup, bağlı ürün listesi, seviyeli grup, denetim. B04 331/331 PASS; B05 CI 47708028924. Aday 053, main/canlı korunur, ara kurulum yok. MD audit/evidence/PANORAMA_B05_TEST.md.

## B05 — gerçek teknik kabul sonucu (7 Aralık 2026)

Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738, GitHub Actions run 47708028924/job 146266955981: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708028924 . Gerçek job logu doğrulandı: 334/334 yerel test PASS, 0 FAIL, 0 SKIP. Üç yeni ürün tanımı testi 285–287 PASS. Lint PASS, üretim derlemesi PASS, mevcut HTTP regresyon kabulü 1/1 PASS. Yeni ekrana özel HTTP/tarayıcı senaryosu yok; gerçek ekran ve Panorama karşılaştırması NOT_RUN. Önceki 60/446 genel, 38/88 ürün/cari kısmi sayımı korunur; kesin 0. Ana dal ve canlı veri korunur.


## O01 — otomatik geliştirme protokolü (7 Aralık 2026)

Taban `7d8b2c2cd732467215aa354fc37c52595d8ba689`. OTOMATIK_GELISTIRME.md eklendi; sıradaki T04, mevcut CI ve tek yazıcı/ana dal koruma protokolü. Uygulama/migration değişmedi; yeni test NOT_RUN, eski B05 kanıtı değişmedi. Otomatik görev aktivasyonu ve ilk çalışma ayrı doğrulanacak. Kesin ekran kabulü ve mevcut sayımlar değişmedi.


## B06.1 — Ürün bileşim bütünlüğü adayı (7 Aralık 2026)

Taban `7e21bfbcc8f3a707b7d955f7cebc943b427b62f9`; dal `development/panorama-ilk-toplu`. B05 gerçek CI 334/334, lint/build/HTTP PASS. B06.1: bağlı karma koli/depozito tanımları varken temel birim değişikliği (pasif tarihçe dahil) engellenir; etkin kesirli bileşen miktarı zorunlu seri takibine geçişi engeller. Şirket kapsamı mevcut store üzerinden korunur; kaynak ilişki satırları değiştirilmez. İki yeni SQLite regresyon senaryosu mevcut test dosyasına eklendi. B06.1 CI ve görsel kabul NOT_RUN; beklenen yerel 336, kesin ekran tamam sayısı artmadı. Şema 053, migration yok, main ve canlı veri korunur, ara kurulum yok. Resmi referans https://yardim.univera.com.tr/Help/tr-TR/Urun.html ürün tipi, birim, karma koli ve depozito işlevlerini doğrular; bu bütünlük kilitleri EFE'nin özgün güvenli tasarım kararıdır. B06'nın barkod/ambalaj, ürün özellik/eşdeğer, demirbaş/hizmet/rakip, fiyat ve rapor kapsamı halen açık; mevcut modüllerle ekran bazında karşılaştırılacak. Kanıt: audit/evidence/PANORAMA_B06_1_TEST.md.


## B06.1 gerçek kabul — 7 Aralık 2026
Kaynak f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; run 47708875989/job 146269639360: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Gerçek job logu: 336/336 yerel PASS, 0 FAIL, 0 SKIP, yeni testler 291–292 PASS; lint/build/HTTP 1/1 PASS. Ekran ve görsel NOT_RUN.


## B06.2 / T04 ürün çalışma alanları — 7 Aralık 2026
Taban f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; /urunler mevcut rota korunarak 15 sekmeli ürün çalışma alanı. URN-031 barkod, 032 birim/ambalaj, 033 depozito tür kartları, 034 karma koli, 035 paket, 036 hizmet, 037 demirbaş, 038 rakip, 039 fiziksel özellik, 040 muadil, 041–042 fiyat kartı/simülasyon, 043 hareket, 044 mevcut toplu sınıflandırma, 045 stok inceleme. Mevcut gerçek paneller yeniden kullanılır; alt kayıtların şirket geneli ayrı listesi/CSV ve dinamik özellik, tam raporlar, depozito ilişki ana ürünlerinin bağımsız sorgusu açık. Depozito tür listesi yalnız Depozito kartlarını kapsar; tüm ana ürünlerin ilişkileri genel ürün kartında korunur. Tür kapsamı sunucu ve CSV'de admin/allowlist/şirket ile sabit, özel tür formu türü sabit yazar; kapsamlı toplu işlem yalnız genel ve toplu sekmede. CSV ürün kartlarını içerir, alt satırları değil. Katalog 15 REFERANS.md incelendi; 13 doğrulanamayan resmi eşleşme, URN-041/042 fiyat kılavuzu bağlantısı mevcut (https://yardim.univera.com.tr/Help/tr-TR/Fiyat.html), bu tur dış sayfa/görsel yeniden erişimi yok. Özgün EFE çalışma alanı seçimi, Panorama birebir ekran iddiası yok. 1 yeni SQLite test; beklenen 337; yeni CI, ekran, 3 çözünürlük, görsel NOT_RUN. Aday şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 sayımı yeniden yapılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


## B06.2 gerçek teknik kabul
Kaynak 89c707091e08330a416ec99e1273b5e020102a74; run 47709843861/job 146272710662 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Gerçek log: 337/337 yerel PASS, 0 FAIL, 0 SKIP; yeni test 288 PASS, lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B06.3 şirket geneli ürün tanım kayıtları — 7 Aralık 2026
Taban f8f9c892212c788e76da4d1a4d21f23d6a8fcb91. URN-031/032/033/034/035/040/041/042: mevcut ürün üzerinden işlem korunarak 5 gerçek alt kayıt listesi (alternatif barkod, birim, fiyat, eşdeğer, depozito/paket bileşimi) eklendi. Şirket kapsamlı SQL bağlantıları, admin, izinli kolon, sayfa, filtre, sıralama, aynı kapsam CSV; kayıp bağlantı boş gösterilir. Detay mevcut ana ürün panelini açar; yeni kayıt ürün üzerinden yapılır; seçili alt kayıt doğrudan tek tıkla düzenlenmez. Ana barkod mevcut ürün kartı alanındadır. Bileşim listesi her üç sekmede tüm iki türü gösterir. Dinamik özellikler, tam raporlar, resmi Panorama görselleri ve tarayıcı kabulü açık. 1 yeni SQLite regresyonu, beklenen 338; yeni CI NOT_RUN. Şema 053, migration yok; önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.


## B06.3 gerçek teknik kabul
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47; run 47710309833/job 146274214361 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Gerçek log 338/338 PASS, 0 FAIL, 0 SKIP; yeni test 289 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Taban b35afef8a83ec692927b2a9c06fd21daec541010. URN-018/039 ve şartname 18: 6 veri tipi, ayrı tanım/değer, yönetici yetkisi, şirket kapsamı, gerekçe/denetim, seçenek ve tür koruması, ürün kartı sayfalı değer paneli, şirket geneli filtre/sıralama/CSV. Migration 054, iki benzersiz indeks ve tanım lookup; mevcut kayıtlar değiştirilmez. İsteğe bağlı özellik, zorunluluk/otomatik iş kuralı/diğer modül entegrasyonu henüz yok; tanım seçenekleri değer varsa değişmez, pasif değer tarihçede kalır, referans yalnız ürün. Yeni test adayı 339, CI/görsel NOT_RUN. Panorama özel ekranı doğrulanamadı; özgün şartname çözümü. Main ve canlı korunur, kurulum yok. Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B07_TEST.md.


## B07.1 — 7 Aralık 2026: başarısız kabul onarımı
B07 kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932; run 47710798642/job 146275744934 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710798642 . Gerçek log: 339 yerel, 316 PASS, 23 FAIL, 0 SKIP; lint/build/HTTP 1/1 PASS; genel FAIL. Kök neden 22 yedek/restore ve güncelleme provasında ortak CURRENT_SCHEMA=53 (054 migration ile uyuşmuyor); 1 özellik testinde yanlış varsayılan sortKey=code (ProductAttributeValue için attribute_code geçerli). B07.1: ortak beklenen şema 54; diğer doğrulamalar ve yanlış hedef reddi korunur; yabancı şirket boş liste testinde izinli sortKey, yetkisiz kolon reddi değişmez. Yeni 053→054 gerçek yedek/geri yükleme regresyonu: eski kayıt/audit aynı, kaynak ve yedek 053, hedef 054, benzersiz tanım ve ürün-değer çifti, şirket ayrımı. Beklenen 340 test, yeni CI NOT_RUN. Üretim kodu/migration değiştirilmedi; main ve canlı korunur; ürün raporlarına geçiş kabul sonrasına bırakıldı. Görsel NOT_RUN. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.


## B07.1 gerçek teknik kabul
Kaynak 464e21f368109ed54f9615d2d62cc99e7f2b9c9b; run 47712453616/job 146281059655 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . Gerçek log 340/340 PASS, 0 FAIL, 0 SKIP; 053→054 test 23 ve özellik test 291 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B08 — ürün raporları, 7 Aralık 2026
Taban 9053c9db21b7232d216e24db168d4a6059a48822. URN-045 özgün EFE çözümü, URN-043 ilişkili inceleme. İki salt okunur sanal grid: şirket geneli ürün fiziksel stok defteri dengesi (mili birim işaretli toplam, hareket sayısı, son tarih, minimum/maksimum uyarısı, sıfır/negatif, kategori/marka; pasif ve hareketsiz kart dahil), şirket geneli hareket defteri (dahil başlangıç/bitiş, ürün/depo/raf/lot/seri/SKT/belge/maliyet). Admin, şirket kapsamı, filtre/sıralama/sayfa, aynı kapsam tüm CSV, mevcut kart stok/iz/maliyet ve hareket paneli. Fiziksel miktar rezervasyonlu satışa uygun stok değildir; farklı birimler toplanmaz. Güncel ad/birim tarihsel snapshot değildir; maliyet boşsa hesaplanmaz. Yeni test 341 beklenir; CI ve görsel NOT_RUN. Tarihsel stok bakiyesi, stok değerleme, satış/alış kârlılık raporları, resmi Panorama ekranı açık. Şema 054 değişmedi, ana dal/canlı korunur. Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B08_TEST.md.


## B08 gerçek teknik kabul
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a; run 47713162144/job 146283322506 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . Gerçek log 341/341 PASS, 0 FAIL/SKIP; yeni test 292 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Taban 6408cae658ea743eb96b3581ca63211dbc40fa11. URN-045: salt okunur ProductPeriodReport, iki tarih zorunlu; açılış < başlangıç, dönem iki sınır dahil, kapanış <= bitiş. İşaretli hareket, giriş/pozitif sunulan çıkış, kapanış; BigInt sabit nokta dönüşümleri ve SQL tam sayı toplamları, taşma hatası kapalı; kayıtlı signed total_cost kuruş toplamı, eksik maliyet ilgili tutarı NULL bırakır, geçersiz/boş tarih sayılır ve tutar güvenilmez (miktar yalnız bilinen tarih). Aktif/pasif, sıfır, şirket/admin, filtre/sayfa/sıralama, tarih kolonları dahil bütün eşleşmeler CSV. Güncel kart birimi/tanımı; geçmiş kart snapshot, finansal değerleme, tarihsel karantina/rezervasyon, kârlılık değil. Resmi Panorama ekranı DOĞRULANAMADI; özgün çözüm, gerçek görsel NOT_RUN. Yeni test 342 beklenir; CI NOT_RUN. Şema 054 değişmedi. Main/canlı korunur, ara kurulum yok; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B09_TEST.md.


## B09 gerçek teknik kabul
Kaynak a4eb5b7cab0effde473601d4d759788487544824; run 47713512914/job 146284451931 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . Gerçek log 342/342 PASS, 0 FAIL/SKIP; yeni test 293 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B10 — ürün fatura performansı (7 Aralık 2026)
Taban b8ef617d2d9823bd782519056ab929e1566a406c. URN-045: iki salt okunur sanal grid, tarih aralığı zorunlu. Ürün bazlı kesinleşmiş satış/alış fatura miktar ve KDV hariç kayıtlı TL tutarları, açıkça kayıtlı line_cost_total ile iade öncesi brüt fark/marj, eksik alan sayısı; cari ve belge anı temsilci adı filtrelenebilen fatura kalemleri. SQL sabit nokta tam sayı toplamları, eksik maliyet/tutar NULL, company/admin, sayfa/sıralama/filtre/tarih dahil tüm CSV. Döviz yeniden çevrilmez. Yalnız güncel posted faturalar; iadeler, iptal/reversal olaylarının dönemsel muhasebesi, kârlılık netleştirmesi, geçersiz tarihli/kalemsiz belgeler kapsam dışı; mevcut ürün özeti kayıp kartı dışlar, kalem listesi gösterir. Temsilci/cari gruplanmış özet değil, filtrelenebilir detay. Net dönem kârı değil. Resmi Panorama ekranı DOĞRULANAMADI, görsel NOT_RUN. Şema 054 aynı; yeni test 343 beklenir, CI NOT_RUN. Main/canlı korunur, ara kurulum yok. 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B10_TEST.md.


## B10 gerçek kabul ve kalıcı çalışma optimizasyonu — 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87; run 47714141854/job 146286367205 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47714141854. Gerçek log: 343/343 PASS, 0 FAIL/SKIP, test 294 PASS; lint/build/HTTP 1/1 PASS. Panorama gerçek ekranı NOT_RUN; önceki kapsam sınırlamaları geçerli. Kullanıcının yeni kalıcı çalışma ve sohbet kapasitesi optimizasyonu AGENTS.md dosyasına eklendi: 5–6 satır sonuç, tüm teknik ayrıntılar MD, SHA doğrulaması, zorunlu inceleme/test/görsel/kapsam aynı, main ve mevcut işlevler korunur. Bu belge turunda üretim kaynak kodu veya şema değişmez. B11 sonraki iş: iade/iptal olayları, cari/temsilci ürün performansı. Yeni CI gerekmez; B10 gerçek kabul yukarıda. 60/446 kısmi, kesin 0 yeniden sayılmadı.


## B11 — kabul hatası ve onarım kaydı (7 Aralık 2026)
B11 ilk kaynak 916c1743d971752183579e5e4aaa6eb9ceb1b3a5, son kaynak bf1cf2ae36784f510522eb31a71d12786d582583. Ürün, müşteri×ürün, temsilci×ürün ve fatura/iade/iptal olay defteri adayı. Satış/alış iadesi, satış iade ters kaydı ve tarihli satış iptali olay bazlı; kayıtlı TL tutar/maliyet; eksik alan/tarih/kaynak uyarıları, admin/şirket ve filtre. Şema 054 değişmedi. Önceki gerçek koşu 47716853318/job 146295042812: 345 test, 342 PASS, 3 FAIL (SQLite datatype mismatch), HTTP 1/1 PASS; başarısız sonuç kabul değildir. Tarih parametresi 7 çift olarak düzeltildi, tanılama kaldırıldı, B10 uyumluluk beklentileri güncellendi. Son koşu 47717123255/job 146295994498 kaynak bf1cf2ae36784f510522eb31a71d12786d582583 halen çalışıyor; nihai sonuç yok. B10 son kabul 343/343. Görsel kabul NOT_RUN; resmi Panorama ekranı doğrulanamadı. İncelemede eski B10 senaryosunda eksik iptal tarihi nedeniyle net kâr/marj NULL olmalıdır; güncel beklenti 40 olabilir, yeni log ile doğrulanacak. Ayrıca ürün özetindeki >32 kolonun CSV API sınırı, tarih seçilmemiş hareket defteri ve Detay bağlantısı regresyon riski açık. Kapsam 60/446 kısmi, kesin 0 değişmedi. Main/canlı korunur; ara kurulum yok. Ayrıntı audit/evidence/PANORAMA_B11_TEST.md.


## B11.1 — 7 Aralık 2026
B11 taban 5ed49e745e858974a72bf39ed64d387a29a95a03 gerçek kabul 345/345 PASS, lint/build/HTTP PASS: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717651004 . B11.1: ürün özetinde veri durumu/etkinlik ve 32 üzeri yetkili CSV kolonları (yalnız bu rapor 64, diğerleri 32); tarih olmadan/tek sınırla hareket defteri ve Detay geri getirildi. Yeni HTTP ve mutabakat doğrulamaları eklendi, yeni CI NOT_RUN. Şema 054 aynı, migration yok. Main/canlı korunur; ara kurulum yok. Görsel ve resmi Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Sonraki iş yeni CI, dönem/grup raporları ve gerçek görsel kabul.


## B11.2 — 7 Aralık 2026
B11.1 gerçek kabul 345/345 yerel, lint/build PASS, HTTP FAIL (tırnaklı CSV başlığı beklentisi). B11.2 HTTP beklentisi ve hareket defteri tarih/CSV regresyon kontrolleri güncellendi. Üretim kodu/şema 054 değişmedi. Yeni kabul NOT_RUN; görsel/Panorama eşleşmesi DOĞRULANAMADI. Main ve canlı veri korunur, ara kurulum yok. Sonraki iş: yeni CI, dönemsel satış ve gruplandırılmış performans. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — 7 Aralık 2026
Günlük/aylık satış raporu adayı: ProductSalesPeriodReport. Cari × belge anı temsilcisi × ürün boyutları; satış/iade/iade ters kaydı/iptal ayrı metrikleri; net satış, kayıtlı maliyet, brüt kâr ve veri kalite sayaçları. Günlük/aylık gruplama; __undated__ ayrı. B11.2 taban kabulü 345/345 PASS, run 47719254772. B11.3 yeni CI NOT_RUN. Şema 054 değişmedi. Panorama 5934 referansındaki çoklu kriter ve Excel (Gruplu) kapsamı eksik, görsel doğrulama NOT_RUN. Main ve canlı korunur; kurulum gerekmez. Kanıt: audit/evidence/PANORAMA_B11_3_TEST.md.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama (7 Aralık 2026)
ProductSalesPeriodReport dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar açık toplu etiketle gösterilir; grid ve CSV aynı parametreyi kullanır. Sadece bu rapor entity'sinde kabul edilir. B11.3 önceki CI 346/346 PASS, lint/build/HTTP PASS (47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi; migration yok. Panorama'nın tüm filtreleri, Excel (Gruplu) ve gerçek görsel kabul KISMİ/NOT_RUN. Main/canlı korunur.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Geliştirme dalı: development/panorama-ilk-toplu. Kod commit: f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Aktif dal development/panorama-ilk-toplu. Son kod commit f1ecd6203f6cafa60aad841e292a2a918e512126.

## B11.7 kabul onarımı — 7 Aralık 2026

Kaynak commit: aff454459c2607929e5e9d59722702cbc0396740. Önceki commit: 40ee281a5af5b3a6b746cfc36c6db14e858b3fba. GitHub Actions run 47783561992/job 146508106959: 346/346 yerel test PASS, 0 FAIL/SKIP; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Gerçek log ve artifact doğrulandı. Ankara teslimat şehri raporu ile aynı filtreli CSV testindeki net satış beklentisi 50 TL'den 40 TL'ye düzeltildi; üretim hesaplama kodu/şema/migration değişmedi. Kanıt: audit/evidence/PANORAMA_B11_7_TEST.md. Şema 054; migration yok. Main/canlı korunur; kurulum/deploy yapılmadı.

Sıradaki iş: 5934 satış raporunun ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtrelerinde güvenilir olay/kaynak belge ilişkilerini tek tek doğrulamak; doğrulanmayan alanı uydurmamak. Sonrasında gerçek tarayıcı ekranı ve resmi Panorama karşılaştırması (1366×768, 1440×900, 1920×1080). Bu raporun görsel kabulü NOT_RUN ve ekran TAM değildir.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 satış raporuna kaynak depo kod/ad filtresi eklendi; doğrudan fatura ve kaynak irsaliye stok hareketleri, iade/ters kayıt/iptal kaynak fatura bağlantısı şirket kapsamında doğrulanır. UI, Zod ve sunucu sorgusu güncellendi. CI run 47784664046: 346/346 test, lint, build ve HTTP 1/1 PASS. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. Şema 054, migration yok; main/deploy yok. Araç/rut/tahsilat yöntemi ilişkileri henüz doğrulanmadı; ekranın üç çözünürlükte görsel Panorama kabulü NOT_RUN. Ekran TAM değildir.

### Ek HTTP sözleşme testi — 7 Aralık 2026

Commit `9fe1304c0adc316cb3513d1fa2638e6a574e28fc`, run 47785229775: geçerli `warehouse` kriteri HTTP üzerinden kabul edildi; sayısal tip HTTP 400 ile reddedildi. 346/346 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Artifact SHA256: `c0e1071564dea699e201c3a466e41ab4b76b0c4e34ff0ef6a98cb91f7461fc6d`. Ayrıntı: audit/evidence/PANORAMA_B11_8_TEST.md.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak 15996fa668d95a41db897149bd211a92e62aef11. Rapor UI/Zod/sunucu filtresine nakit, banka havalesi-EFT, kart, çek ve senet eklendi. Yalnız aynı şirketin kesinleşmiş Collection.allocations dağıtımıyla SalesInvoice eşleşir; invoice_id öncelikli, eski kimliksiz kayıtta invoice_no. İptal ve dağıtılmamış tahsilat hariç; iade/ters/iptal olayları kaynak faturayı izler. Regresyon aynı fatura farklı yöntem, iptal, şirket izolasyonu ve CSV kapsamını sınar. CI run 47785937139: 346/346 PASS, 0 FAIL; lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md. Şema 054, migration yok; main/canlı/deploy korunur. Panorama üç çözünürlük ekran karşılaştırması NOT_RUN; ekran TAM değildir. Araç/şoför/rota veri modelleri ve 5934 filtreleri sonraki iş.


## B11.10 — lojistik ana veri temeli (7 Aralık 2026)
Kaynak 8146bf6f6de7c998265207ef3309b91a656c4347. Vehicle, Driver ve DistributionRoute şemaları, companyStore varlıkları, admin-only master grid/menü/route ekranları, Zod kayıt doğrulaması ve migration 055 eklendi. Şirket bazında araç kodu/plaka, şoför kodu ve rut kodu tekilliği; distribütör/depo/şoför/araç/bölge etkinliği ve aynı distribütör kontrolleri; rut durak müşteri/adres sahipliği ve sıra tekilliği doğrulanır. 054→055 eski kayıt yedeği yükseltme ve izolasyon testi dahil 349/349 yerel PASS, lint/build/HTTP 1/1 PASS. CI 47788611483; kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç stok/dönüş/kapanış, irsaliye snapshot bağlantıları ve 5934 araç/şoför/rut filtreleri. Görsel Panorama karşılaştırması NOT_RUN; ekranlar TAM değildir.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. Sevk anında DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları yazılır; rota varsayılan araç/şoför uygulanır; aktif kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporuna araç plaka/kod, şoför ad/kod, rut kod/ad filtreleri eklendi; iade/ters/iptal olayları kaynak faturanın sevk irsaliyelerini izler; şirket kapsamı ve dışa aktarma korunur. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


## B11.12 — dağıtım rut durakları ve sevk snapshot (7 Aralık 2026)
- `DistributionRouteStop` bağımsız kayıt türü ve migration 056 eklendi; şirket+rota+durak sıra benzersizliği SQL indeksinde korunur.
- Yeni admin-only “Rota durakları” ekranı: rota, sıra, müşteri, müşteriye ait etkin teslimat adresi, HH:MM planlanan varış, hizmet süresi, not ve etkinlik. Müşteri/adres/rota ilişkileri sunucuda doğrulanır.
- Sevk, ilişkisel etkin durakları esas alır; rota seçilmişse en az bir etkin durak ve sipariş müşterisi eşleşmesi zorunludur. Eski gömülü rota durakları geriye uyumluluk için desteklenir.
- İrsaliyeye rota durağı ID/sıra, planlanan varış ve adres/il/ilçe snapshot alanları yazılır; irsaliye listesinde bu alanlar görünür.
- CI run 47800777099: 351/351 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Kanıt: `audit/evidence/PANORAMA_B11_12_TEST.md`; devir: `DURUM_DEVIR_B11_12.md`.
- Main/canlı/deploy değişmedi. Panorama ekran görüntüsüyle üç çözünürlükte karşılaştırma NOT_RUN; ekran TAM/PASS ilan edilmez.
- Açık: rota gün seçimi UI'si, harita/optimizasyon/araç konumu, araç yükleme ve araç içi stok-kapanış, teslimat kanıtı akışları.


## B11.13 — sevk sonrası teslimat teyidi ve geçmişi (7 Aralık 2026)
- İrsaliye oluşturulması stok çıkışını kaydeder, teslimat sonucunu `in_transit` başlatır; fiziksel teslimat ayrı teyit edilir.
- İrsaliye ekranına Teslim edildi / Kısmi teslimat / Teslim edilemedi aksiyonları eklendi. Teslim alan kişi ve kısmi/başarısız teslimat gerekçesi zorunlulukları sunucuda doğrulanır; `dispatch:write` gerekir.
- Teyit olayları zaman damgası, sonuç, teslim alan, açıklama ve authenticated actor_id ile geçmiş dizisine eklenir; delivered terminaldir.
- CI run 47801629858: 352/352 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Kanıt `audit/evidence/PANORAMA_B11_13_TEST.md`, devir `DURUM_DEVIR_B11_13.md`.
- Açık: teslimat fotoğraf/imza/konum kanıtı, başarısız teslimat için araç/depoya iade ve araç dönüş mutabakatı, ayrı geçmiş ekranı. Main/canlı/deploy değişmedi; Panorama görsel kabulü NOT_RUN.


## B11.14 — araç yükleme manifestosu ve kapasite ön kontrolü (7 Aralık 2026)
- Kaynak aday: 91ba2d58040ad2f3f176785a311ae772a2fe7ed3 (devir dosyası commit'i); manifest servis/API/test/migration ve şirket kayıt modeli eklendi. Araç/sürücü/rota/kaynak depo ilişkileri, FEFO lot ön tahsisi, ürün fiziksel ölçülerinden ağırlık/hacim ve araç kapasite sınırları doğrulanır.
- Manifesto yalnız `draft` oluşturur; bu aşamada fiili stok hareketi oluşturulmaz. Stok çıkışı/araç deposu girişi yükleme teyidi aşamasına bırakıldı.
- Yeni test `tests/vehicle-load.test.js` ve `test:local` kapsamına eklendi. CI, lint, build, HTTP ve tarayıcı kabulü bu devir anında NOT_RUN; PASS ilan edilmez.
- SQLite migration 057; `VehicleLoadManifest` şirket kapsamlı kayıt modeli. `main`, canlı ve deploy korunur.
- Açık: Panorama manifest ekranı, yükleme teyidi ile atomik stok transferi, araç içi stok, teslimat bazlı iade/başarısız teslimat dönüşü, araç kapanış mutabakatı ve üç çözünürlük görsel kabulü.
- Ayrıntı: `DURUM_DEVIR_B11_14.md`.


B11.14 devam notu: test fixture stok miktarı, ağırlık kapasitesi sınırını stok yetersizliği hatasından bağımsız sınayacak şekilde 2.000 birime çıkarıldı; yetersiz stok testi 2.001 birim olarak ayrıştırıldı. Son kod/test commit'i `d0174cf76bd9f793c783ed80165fcfdebbcac0fb`. Commit için push-event Actions sorgusunda henüz workflow run dönmedi; yerel test, lint, build, HTTP ve browser sonucu NOT_RUN. Önceki B11.14 devir notu geçerlidir.


B11.14 CI hata incelemesi (7 Aralık 2026):
- GitHub Actions run 47803872646 / Panorama toplu kabul başarısızdı. Lint PASS, üretim derlemesi PASS, HTTP kabulü PASS; yalnız yerel test aşaması FAIL.
- Tek kök neden: `tests/backup.test.js` içindeki `CURRENT_SCHEMA=56` sabiti, migration 057 eklendiği halde güncellenmemişti. Birden fazla yedek/geri yükleme testi aynı nedenle `57 !== 56` verdi; ayrı ayrı ürün hataları değildi.
- Düzeltme commit'i `19d0e9a537cbe568d5bceb71564cb3620adc51bc`: sabit 57 yapıldı. Bu düzeltme için yeni Actions run henüz sorguda görünmedi; tekrar CI doğrulaması bekleniyor.
- Uyarılar: SQLite experimental ve GitHub Actions Node 20 deprecation uyarıları testin başarısızlık nedeni değil. Main/canlı/deploy etkilenmedi.


B11.15 CI devam incelemesi (7 Aralık 2026):
- Run 47804934319'da önceki yedekleme testleri artık geçti. Yeni yerel test aşamasında iki test beklentisi kaldı:
  1. `tests/product-definitions.test.js`: ürün özellik testi eski şema 56 bekliyordu; güncel migration 057 nedeniyle beklenen değer 57 olmalı. Test beklentisi güncellendi.
  2. `tests/vehicle-load.test.js`: FEFO tahsis miktarı kayıt modeli tarafından sayısal 12.5 olarak döndürülüyor; test metin "12.500" bekliyordu. Test, gerçek sayısal sözleşmeye göre 12.5 olarak düzeltildi. Üretim hesaplaması değiştirilmedi.
- İlgili test dosyaları güncellendi. Son commitlerin Actions sonuçları henüz doğrulanmadı; PASS iddiası yok.
- Lint, üretim derlemesi ve HTTP kabulü önceki run'da PASS. Main/canlı/deploy korunuyor.


B11.15 kabul sonucu (7 Aralık 2026 11:05 UTC):
- Düzeltme commit zinciri: ürün test düzeltmesi `ecd0aa4c64ceb66c4405c4c5545a5466e680eb3e`; FEFO tip beklentisi `4a1cc6e08a84b2815336f875b42e913f8a7afd80`; CI inceleme/devir `7f3fc93924dd25395f38e60da51ecdf0b58238b3`; B11.15 MD `1c5a876878f30475c2617dbd4b13d9277a8c54f2`.
- GitHub Actions run 47806454346 / job 146585535862: **SUCCESS**. Yerel test 355/355 PASS, lint PASS, üretim derlemesi PASS, HTTP kabulü 1/1 PASS.
- Bu run, test dosyalarındaki iki düzeltmeyi içeren commit `4a1cc6e08a84b2815336f875b42e913f8a7afd80` üzerinde çalıştı.
- Tarayıcıda gerçek ekran/görsel kabulü bu workflow kapsamında çalıştırılmıyor; bu nedenle Panorama ekran benzerliği veya araç yükleme ekranı tamamlandı sayılmaz.
- Araç yükleme backend manifestosu oluşturma katmanı mevcut; `araclar.jsx` ve dağıtım rota sayfaları RecordScreen tanımları kullanıyor. Açık geliştirme: manifest liste/detay/oluşturma ekranı, onayla birlikte kaynak depodan araç deposuna atomik lot-seri transferi, teslimat/iadeler ve mutabakat. Bunlar ayrı gerçek testlerle tamamlanmalıdır.


## B11.16 — lojistik araç yükleme ekranı kaynak/şartname eşleştirmesi (7 Aralık 2026)

### Referans tasarım
- Tasarım dalı `design/panorama-ekran-katalogu`, `PANORAMA_TASARIM/09_LOJISTIK/LOJ-009_ARAC_YUKLEME`, LOJ-010 işlem kartı ve LOJ-011 yükleme listeleri.
- LOJ-009 liste filtreleri: araç, şoför, rut, sevk tarihi, durum; kolonlar kod, araç yükleme, araç, şoför, rut, sevk tarihi, durum.
- LOJ-009 liste eylemleri: Yeni, Düzenle, İzle, Yenile, Filtrele/temizle, kolon ayarları, Excel aktar, Yardım, Kapat.
- LOJ-010 kart alanları: yükleme kodu, araç, şoför, sevk tarihi, kaynak depo, rut, siparişler, ürün toplamları, mevcut stok, yüklenen/eksik miktar, ağırlık/hacim. Kart eylemleri: Kaydet, Kaydet ve Yeni/Kapat, Kopyala, İzle, Yazdır, Dosya Ekle, Geçmiş, Kapat.
- LOJ-011 ayrı yükleme listesi görünümüdür; aynı temel filtre ve liste eylemlerini gerektirir.

### Mevcut kodla karşılaştırma
- `VehicleLoadManifest` entity kaydı ve migration 057 yalnız belge numarası benzersizliğini sağlar.
- `createVehicleLoadManifest` etkin araç/şoför/ana depo, araç içi depo, rota uyumu, ürün ölçüleri, ağırlık-hacim kapasitesi ve FEFO lot tahsisini kontrol ederek **draft** manifesto kaydeder.
- Bu işlem stok hareketi üretmez; dolayısıyla yükleme onayı/fiilî transfer olarak kullanılamaz.
- `araclar.jsx`, `dagitim-rutlari.jsx`, `dagitim-rut-duraklari.jsx` RecordScreen tanımlarına yönleniyor. Ayrı LOJ-009/010/011 rotaları ve manifest liste/kart ekranı bulunmuyor.
- Şartname veri/API eşleştirme tabloları da bu ekranlarda mevcut rota/model/API'yi EKSİK işaretliyor; yeni backend fonksiyonu bu boşluğu henüz tamamlamıyor.

### Uygulama sırası ve zorunlu güvenlik kapıları
1. Manifesto liste/filtre/detay ve kart API'si; şirket kapsamı, pagination, read/write permissions.
2. Taslak düzenleme ve yeniden hesaplama: kaynak stok, FEFO/SKT, seri, lot, ürün ölçüleri ve kapasite sunucu tarafında yeniden doğrulanmalı.
3. Onay/fiilî yükleme: tek transaction içinde manifesto durum kilidi + kaynak depo çıkışı + araç deposu girişi + lot/seri kimliği ve maliyetin korunması. Çift onay idempotent reddedilmeli; kısmi yazım imkânsız olmalı.
4. Siparişten yükleme ve sipariş satırı tahsislerinin fazla yüklemeyi engellemesi.
5. Teslimat/eksik teslimat/başarısız teslimat, araçtan iade ve araç dönüş sayımı; farklar gerekçeli, izlenebilir ve ters kayıtla düzeltilebilir olmalı.
6. LOJ-009/010/011 görsel ve işlev kabulü: gerçek uygulama, gerçek API, rol/durum kombinasyonları ve 1366×768, 1440×900, 1920×1080 ekran görüntüleri.

### Kabul durumu
- Backend draft manifesto birimi: mevcut testler kapsamında kısmi.
- Manifesto liste/kart UI: NOT_RUN / henüz yok.
- Fiilî stok transferi/onay: EKSİK.
- Araç dönüş mutabakatı: EKSİK.
- Panorama gerçek ekran görsel karşılaştırması: NOT_RUN.
- Son genel CI kanıtı B11.15 run 47806454346: 355/355 yerel test, lint, build ve HTTP kabul PASS. Bu sonuç araç yükleme modülünün tamamlandığı anlamına gelmez.
- Main, canlı DB ve deployment değiştirilmedi.


## B11.17–B11.18 — araç yükleme liste API ve ilk çalışan liste ekranı (7 Aralık 2026)

- `listVehicleLoadManifests`: şirket kapsamlı store üzerinden araç/şoför/rota/durum/tarih filtreleri, toplam kayıt ve offset/limit sayfalaması.
- `getVehicleLoadManifests`: GET server function; `dispatch:read` middleware, filtre şeması ve başlangıç/bitiş tarihi doğrulaması.
- `tests/vehicle-load.test.js`: filtre, tarih ve sayfalama testi eklendi.
- `VehicleLoadScreen.jsx`: manifesto liste tablosu, filtreler, sayfalama ve satır detayında ürün/FEFO tahsis bilgileri. AppShell menüsü, route ve `dispatch:read` route yetkisi eklendi.
- Bu ilk UI, taslak/ön tahsis okuma ekranıdır; yeni manifesto oluşturma/düzenleme, onay veya stok hareketi yapmaz. ID alanları şimdilik teknik filtrelerdir; Panorama ana veri rehberleri henüz bağlanmadı.
- Son CI run 47807919634, head `79cc7b0bc17f24ddff9859dbe9444c035cc5f6a4`, bu yazı hazırlanırken **in_progress**; PASS/FAIL sonucu henüz iddia edilmez.
- Panorama 1366×768, 1440×900 ve 1920×1080 gerçek tarayıcı ekran kanıtı henüz üretilmedi. Main/canlı DB/deployment değişmedi.

## B11.19 — CI düzeltmesi
- Run 47807919634: yerel test ve lint FAIL; tests/vehicle-load.test.js satır 27 mükerrer listVehicleLoadManifests importu nedeniyle SyntaxError. HTTP testi geçti. Üretim davranışı değiştirilmeden mükerrer import kaldırıldı: `88cb6735fb09cc7df8f6f4b57d5e5ba4d6062a53`.
- Yeni CI ve gerçek Panorama görsel kabulü doğrulanmadı. Manifesto düzenleme/onay, gerçek stok transferi ve dönüş mutabakatı açık. Main ve canlı sistem değiştirilmedi.

## B11.20 — araç yükleme fiili transfer adayı
- Önceki B11.19 CI 47829450794: 356/356, lint, build, HTTP PASS.
- Taslak planı tekrar kullanılabilir hale getirildi; fiili onayda güncel FEFO, kapasite, araç/depo ilişkisi yeniden doğrulanır. Raf kimliği tahsise eklenir.
- Onay dispatch:write VE warehouse:write gerektirir; mevcut warehouseTransfer fonksiyonu ile aynı transaction içinde lot bazlı giriş/çıkış, maliyet ve denetim izi. Tekrar onay ikinci hareket üretmez. Boş araç deposu ve aynı gün manifesto şartı geçici koruma; kapanmamış yükleme engellenir.
- Yeni testler: transfer, tekrar onay, maliyet dengesi, yetki ve kapasite değişimi. CI NOT_RUN; UI onayı, gerçek araç stoğu satış izolasyonu, iade/kapanış ve Panorama görsel kabulü açık. Main/canlı değişmedi.

## B11.21 — araç depo tahsis izolasyonu
- B11.20 CI 47830316924: 358/358 yerel, lint/build/HTTP PASS.
- issueLots ve warehouseByKind(main) araç kartına bağlı depoları (pasif araç dahil) merkez stok tahsisinden çıkarır. Araç yükleme kaynağı araç deposu olamaz, ortak araç deposu reddedilir. İki regresyon testi eklendi.
- Bu kısmi izolasyondur: doğrudan depo seçen diğer stok işlemleri, araç-depo bağlantısının değiştirilmesi, araçtan satış/iade/kapanış ve UI onayı ayrı açık işlerdir. Yeni CI ve görsel kabul NOT_RUN. Main/canlı değişmedi.

## B11.22 — araç depo kartı bağlantı güvenliği
- B11.21 CI 47832461366: 360/360 yerel test; lint, build, HTTP PASS.
- Araç ana veri kaydında depo değişikliği: eski depo bakiyesi veya açık manifesto varsa engellenir; bakiyeli depo araç deposuna atanamaz; etkin ana depo ve benzersiz araç bağlantısı zorunlu. Regresyon testi eklendi.
- Yeni CI NOT_RUN. Araçtan satış, doğrudan stok işlemleri, iade/kapanış ve Panorama görsel kabulü açık. Main ve canlı sistem değişmedi.

## B11.23 — yükleme onayı ekran bağlantısı
- Mevcut LOJ-009/011 liste detayına çift yetkili fiili onay, kullanıcı teyidi, işlem hatası ve tekrar tıklama koruması; kesinleşmiş transfer belgeleri tablosu eklendi. Sunucu yetkisi ve transaction korunur.
- Araç hedef deposunun main türü planlama aşamasında doğrulanır; taslak sonrasında bloke edilen lotun onayda reddedilmesi testi eklendi.
- B11.22 CI 47835432626 son sorguda in_progress; B11.23 CI NOT_RUN. Görsel kabul, siparişten yükleme, kart oluşturma/düzenleme, araç iade/kapanış açık. Main/canlı değişmedi.

## B11.24 — araç yükleme kartı oluşturma
- B11.23 CI 47835821465: 362/362 yerel, lint/build/HTTP PASS.
- dispatch:write korumalı şirket kapsamlı ana veri seçenekleri; aktif araç/şoför/rut/ürün ve merkez depo seçimi. LOJ-010 yeni kartta çoklu ürün satırı, miktar, kapasite bilgisi, taslak kaydetme ve yeni/kapat işlemleri. Sunucu FEFO ve kapasite kontrolü korunur.
- Seçenekler regresyon testi eklendi. Büyük katalog için aramalı/sayfalı rehber, taslak düzenleme, siparişten yükleme, dönüş ve görsel kabul açık. Kaydet seçeneği kayıt sonrası kartı kapatıp detay seçer. Yeni CI NOT_RUN. Main/canlı değişmedi.

## B11.25 — araç yükleme ana veri rehberleri
- B11.24 CI 47865040147: 363/363 yerel test, lint, üretim derlemesi ve HTTP kabul PASS.
- LOJ-010 araç, şoför, rota, kaynak depo ve ürün seçim alanlarına Türkçe büyük/küçük harf uyumlu anlık arama eklendi; kod/ad eşleşmesi ve boş sonuç mesajı var. Ana veri kaynağı ve sunucu doğrulamaları değişmedi.
- Büyük hacimli kataloglarda sunucu tarafı arama/sayfalama sonraki aşama; sipariş bağlantısı, taslak düzenleme, teslimat/iade ve Panorama gerçek ekran karşılaştırması açık. Yeni CI NOT_RUN. Main/canlı değişmedi.

## B11.26 — satış siparişinden araç yükleme
- B11.25 CI 47865560861: 363/363 test, lint/build/HTTP PASS.
- LOJ-010 sipariş seçimi eklendi. Yalnız approved/partially_delivered siparişler listelenir; kalan miktarlar hesaplanıp ürün satırlarına aktarılır. Sunucu sipariş durumu, kalan miktar ve aynı sipariş için açık manifesto tekrarını doğrular; belgeye sipariş/cari snapshot kaydeder.
- Tek manifesto tek satış siparişiyle sınırlıdır; çoklu sipariş konsolidasyonu ve sipariş satırı bazlı teslimat bağlama sonraki kapsamdır. Yeni CI NOT_RUN. Main/canlı değişmedi.

- B11.26 doğrulama düzeltmesi: sipariş bağlantısı testleri satış siparişi fixture'ını doğrudan izole oluşturur; test fixture'ında bulunmayan cari/satış fiyatı bağımlılığı kullanılmaz. CI run 47866087342 (head 6b531b1) çalışıyor; bu test düzeltme commit'i 44e4445 için ayrıca yeni CI bekleniyor.

## B11.27 — araç deposundan satış sevki
- B11.26 test düzeltmeli CI 47866204278: success.
- Siparişe bağlı, yüklemesi kesinleşmiş manifesto üzerinden araçtan sevk eklendi. Sunucu manifestonun loaded durumunu, sipariş/araç/şoför eşleşmesini doğrular; stok tahsisi yalnız ilgili araç deposundan yapılır. İrsaliyeye yükleme belge bağlantısı ve snapshot yazılır; manifesto in_transit olur.
- Araçtan sevk regresyonu: araç deposu sale_issue hareketi ve merkez depo bakiyesinin değişmemesi doğrulanır. Yeni CI NOT_RUN. Teslimat teyidi/kısmi/başarısız akışın araç mutabakatına bağlanması, iade ve görsel kabul açık. Main/canlı değişmedi.

## B11.28 — teslimat teyidi ve araç dönüş mutabakatı
- B11.27 CI import eksikliği saptandı; regresyon testi importu düzeltildi, yeni CI bekleniyor.
- Araç manifestolu sevklerde teslim teyidi tek seferlik hale getirildi. Başarısız teslimatta tüm sevk miktarı, kısmi teslimatta teslim edilmeyen miktar orijinal lot/seri referanslarıyla araç deposundan kaynak depoya transfer edilir; siparişin fiili teslim bakiyesi geri alınır ve manifesto tamamlanır. İrsaliye yalnız fiilen teslim edilen miktarı faturalanabilir bırakır.
- Legacy manifestosuz irsaliyelerde teyit stok hareketi yapmaz; mevcut davranış korunur. Seri numaralı ürünlerde kısmi seri birim bölünmesine izin verilmez.
- CI yeni commit için bekleniyor; canlı/main değişmedi. Panorama görsel kabulü ve gerçek senaryo testi açık.

## B11.28 CI düzeltmesi — legacy teslimat teyidi
- 6a8f7cc kabul koşusu 368 testten 367 PASS / 1 FAIL: `commercial.test.js` eski (manifestosuz) irsaliyede kısmi teyitten sonra teslim edildi teyidini tekrar işleyemedi.
- Tekrar teyit kilidi yalnız araç yükleme manifestosuna bağlı yeni akışta uygulanacak şekilde daraltıldı. Eski manifestosuz irsaliyelerin geçmiş davranışı ve teslimat geçmişi korunuyor; yeni araçlı sevklerde tek seferlik teyit kuralı devam ediyor.
- Ekran aksiyon görünürlüğü de aynı kurala bağlandı. Yeni commit için CI tekrar bekleniyor.

## B11.28 ek kontrol — seri numaralı araç yüklemesi
- Kaynak incelemesinde FEFO tahsisinin seri numarasını manifestoya yazdığı, fakat kesin depo transferi çağrısına aktarmadığı saptandı. Transfer çağrısına seri numarası eklendi; kaynak lot/seri eşleşmesi warehouseTransfer içinde doğrulanıyor.
- B11.29 için araç dönüşünde eksik/fazla, hasarlı, yakıt ve kilometre kayıtları ayrı ayrı ele alınacak; fiziksel sayım ve onay olmadan otomatik stok düzeltmesi yapılmayacak.

## B11.28 şema kontrolü
- Araçtan dönen teslim edilmeyen stok hareketinin `delivery_return_in` tipi StockMovement şemasına eklendi.
- Seri numarası, SKT ve raf konumları WarehouseTransfer şemasına eklendi; seri izlenebilirliği belge doğrulamasında kaybolmuyor.

## CI regresyon düzeltmesi
- 7 Aralık CI: 368 testten 367 PASS / 1 FAIL. `commercial.test.js` legacy irsaliyede ikinci teslimat teyidinin reddedilmesini bekliyordu. Tek-sefer teyit koruması manifestolu ve eski irsaliyeler için ortak hale getirildi; stok iade/transfer mantığı yalnız manifestolu akışta kalır.
- Lint, üretim derlemesi ve HTTP kabulü PASS; yerel testteki tek regresyon giderilmek üzere commit edildi. Yeni CI sonucu bekleniyor.

## B11.28 CI ikinci regresyon düzeltmesi
- 0052dc5 CI sonucu: 368 testten 367 PASS / 1 FAIL. Mevcut senaryo eski irsaliyede kısmi teslimat teyidinden sonra kalan teslimatın `delivered` olarak teyit edilmesine izin verilmesini, bu son teyitten sonra üçüncü teyidin reddedilmesini bekliyor.
- Koruma artık önceki sonuç `partial` ise bir tamamlayıcı teyide izin verir; `delivered` veya `failed` kesin teyidinden sonra tekrar işlemi engeller. Araç manifestolu akışın stok iade kontrolü ayrıca manifestonun durumunu denetlemeye devam eder.
- Yeni CI sonucu bekleniyor; test çalıştırılmadan PASS beyan edilmeyecek.


## B11.29 — araç dönüş kontrolü
- Commit `e43cf388faac48a7e5749b9d047d56d2477db5c0`: `VehicleReturnCheck` şirket kapsamlı kaydı, 058 benzersiz manifesto indeksi, `recordVehicleReturn` sunucu fonksiyonu ve LOJ-012 dönüş kontrol paneli eklendi.
- Yükleme kilometresi manifesto snapshot'ına alınır. Yalnız teslimat ve araçtan kaynak depoya iade hareketleri tamamlanmış manifestoda dönüş kaydı açılır. Dönüş kilometresi geriye gidemez; hasar/bakım seçildiyse açıklama zorunludur.
- Araç deposundaki sıfır dışı lot/seri bakiyesi `review_required` olarak kaydedilir; stok otomatik düzeltilmez. Yakıt tutarı kaydı gider/muhasebe fişi değildir; `expense_posted=false`. Nakit gider bağlantısı, tahsilat ve depozito mutabakatı açık.
- B11.28 CI regresyonu: kısmi teslimattan sonra bir tamamlayıcı teslimat teyidi mümkün; final teyit sonrası tekrar engellenir.
- Yeni 057→058 yedek/geri yükleme testi eklendi. CI, lint, build, HTTP ve tarayıcı/Panorama görsel kabulü henüz NOT_RUN.

- CI 47882576004: 368 testten 367 PASS / 1 FAIL; tek fark, üçüncü teslimat teyidi testinin beklediği `yeniden teyit edilemez` hata metniydi. İş kuralı doğruydu; hata metni test/işlem diliyle uyumlu hale getirildi. Yeni CI bekleniyor.

- Ek veri bütünlüğü: dönüş sayımı lot + seri + SKT + raf bazında ham stok hareketlerini ayrı toplar; aynı lot altındaki farklı seri numaraları birleştirilmez. Hasarlı/bakım gerekli dönüşte araç durumu `maintenance` yapılır ve sonraki yükleme seçeneğinden çıkarılır.

- CI run 47883684654: 372 testten 370 PASS / 2 FAIL; lint, build ve HTTP PASS. Kök nedenler: 057→058 testinde mükerrer aynı-şirket kaydının beklenmeden eklenmesi ve ürün özellik regresyonunda eski `user_version=57` beklentisi. İkisi test beklentisi olarak 058'e göre düzeltildi; üretim iş mantığı değişmedi. Yeni CI bekleniyor.

- CI 47884179638 kök nedenleri: şirket izolasyonu testinde `other` şirketinin FK kaydı eksikti; seri stok testinde seri takip protokolüne uymayan genel lot/seri hareketi kullanılmıştı. Testler gerçek şirket ve `SER-<seri>` giriş akışına göre düzeltildi. Üretim kodunda bu iki test hatası nedeniyle değişiklik yapılmadı.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`; çok müşterili rota yükleme önizlemesi ve pasif/mükerrer durak koruması. Önizleme stok/manifesto yazmaz. 385/385 PASS, lint/build/HTTP PASS; CI 48015012352. Ayrıntılar `DURUM_DEVIR_B11_35.md` ve `audit/evidence/PANORAMA_B11_35_TEST.md`. Açık: fiili çok siparişli manifesto, sevk, teslimat/iade/maliyet mutabakatı; gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
