# Aşama 38 — depozito iade taslak birimleri ve TL ön hesap test kanıtı

Kaynak: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`. Node v22.16.0, /tmp/efe38 izole ES module dizini. Önceki sekiz test yeniden çalıştırıldı; dört yeni test (üç saf hesaplama, bir fixture store ön hesap/kayıt testi). Gerçek in-memory SQLite önceki ürün rehberi ve 053 minimal migration testlerinde kullanıldı. Yerel kaynakların git hash-object değerleri testten sonra GitHub aday bloblarıyla karşılaştırıldı:

```
03b2aedcf8f01f59451366924703b6361c49dd29 src/lib/deposit-draft-amounts.js
75f3bccb8fc9de1fd8705248fdfc67b483ef9baa tests/deposit-draft-amounts.test.js
627da7ae6f80336df830f780bf690d4bf38984a8 src/lib/deposit-return-draft.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
4b2acb2fa67ea306fa231e06740d1f20d4c78798 src/lib/product-types.js
fe107503fcce8e415bc98a9db5867505d737a1c8 tests/deposit-return-draft.test.js
301a896716f2485e7805f0b2b3a39768caa04739 migrations/053_deposit_return_draft.sql
bcc4c2a5a422fd52369065e75b539c884700040c src/lib/deposit-product-picker.server.js
1b6b2a34ba733ed80cccddf8eacca1d1121b31a3 tests/deposit-product-picker.test.js
SHA_MATCH=9/9
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-product-picker.test.js tests/deposit-return-draft.test.js tests/deposit-draft-amounts.test.js

```
TAP version 13
ok 1 - selected unit price and base quantity are independent; amounts reconcile in kuruş
ok 2 - unknown price remains null and blocks a complete total, explicit zero stays zero
ok 3 - stale or foreign units, invalid precision and serial quantities fail closed
ok 4 - preview does not write, save recomputes rather than trusting client totals
ok 5 - classification preserves unknown legacy type and never infers deposit
ok 6 - guide filters company, explicit active deposit type and Turkish search
ok 7 - code and active alternate barcode search does not match other companies or normal products
ok 8 - all eligible rows remain reachable by server pagination
ok 9 - independent draft saves canonical references and due date, edits and cancellation use revision
ok 10 - rejects invalid references, normal products, quantity, type and permissions
ok 11 - draft list can reach every filtered record
ok 12 - SQLite draft numbers are unique per company and drafts cannot be deleted
1..12
# tests 12
# suites 0
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 92.012598
NODE_EXIT=0
```

Resmi referans: https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html (06.12.2026 yeniden açıldı). Satır birim fiyatı, temel miktar, brüt/net, iskonto, KDV ve kaydetmeden Hesapla işlevi referansla doğrulandı. Kılavuzun sonuç bölümündeki brüt tutar açıklaması satır tanımıyla tutarsız; bu tur mevcut EFE sabit noktalı lineAmounts motorunun satır kuralı kullanıldı. Panorama ile yuvarlama/çoklu iskonto eşdeğerliği iddia edilmez. Yalnız TL, elle girilen seçili birim fiyatı, tek yüzde iskonto ve ürün kartı KDV oranı ile varsayımsal ön hesap; mevzuat açısından kesin vergi hesabı değildir. Alternatif birim aynı ürüne ait ve aktif olmalı, seçilen katsayı güncel kayıtla eşleşmeli; temel miktar üç ondalıkta kayıpsız, seri takipli temel miktar tam sayı. Birim değişiminde fiyat temizlenir; eski unpriced veri sıfır yapılmaz. Örnekte 2 koli × 6 adet, 100 TL/koli, %10 iskonto, %20 KDV => 200 brüt, 20 iskonto, 180 matrah, 36 KDV, 216 toplam. Ürün kartı KDV oranı eksikse fiyatlı satır hesaplanmaz; açık hata. Fiyatı boş satır varken tüm belge toplamı null. Sunucu ön hesap ile kayıt aynı doğrulama ve hesaplama kodunu kullanır; istemci toplamı yok sayılır. Hesapla salt okunur middleware ile POST; gerçek HTTP kabulü yapılmadı. Satırda seçili birim qty ve ayrı base_qty saklanır; eski taslaklar temel birim kabul edilerek yeniden hesaplanabilir, fiyatları otomatik atanmaz. Eski veri toplu değiştirilmedi. Satır fiyatı elle girilir, fiyat rehberi/kriter motoru henüz bağlı değil. DI/DS ayrımı, muafiyet, ÖTV/ÖİV, komisyon, tevkifat, çoklu/dip iskonto, döviz, stok miktarı, lot/seri seçimleri, gerçek iade faturası ve mali kayıtlar açık.

NOT_RUN: gerçek companyStore yazma/audit/transaction ve tam şirket izolasyonu bu yeni yazma yolunda, Zod/HTTP, route tree, JSX, derleme/lint, tarayıcı, ekran çözünürlükleri, tam migration zinciri, performans ve diğer regresyonlar. Proje Node >=22.22.0, izole ortam 22.16.0. Ana şartname 25 bölümü üç parça halinde yeniden okundu. Gerçek EFE ve Panorama ekran görüntüleri karşılaştırılmadı. Yeni SQL migration yok; aday 053, son bilinen canlı 043. Canlı veri kullanılmadı.
