# Panorama Paket 01 — aşama 29 hedefli gerçek test kanıtı

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`; taban: `5cb6272b88620e434e0529fadc31d283d32579cf`. Node v22.16.0, /tmp/efe-a29 izole ES module dizini. Gerçek Node birim testi; sentetik birim tanımları. Test sonrası yerel git hash-object ile GitHub blob SHA karşılaştırması 3/3.

```
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
dc67bbf4c27a2b15af5110fb988f48378677f1c5 src/lib/product-package-hierarchy.js
507ad1f0fe26e5f9ae87ba494f603e9f493cb98c tests/product-package-hierarchy.test.js
```

Komut: node --test tests/product-package-hierarchy.test.js

```
TAP version 13
ok 1 - package case pallet hierarchy reconciles exact base conversion
ok 2 - cross-product inactive and cyclic links are rejected
ok 3 - active parent protects child identity and factor while physical edits preserve link
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 121.931939
NODE_EXIT=0
```

Gerçek sabit nokta hesaplama ve hiyerarşi doğrulama yardımcısı: paket 6 temel, koli 4 paket =24, palet 20 koli =480; yanlış katsayı ve kesirli adet reddi, kendi/çapraz ürün ve döngü kontrolü, etkin alt birimin pasifleştirilmesini veya katsayı/ad değişikliğini üst ambalaj kullanırken engelleme, fiziksel düzenlemede mevcut ilişkiyi koruma ve isteğe bağlı bağımsız birime dönüş. Bu test saveProductTrade entegrasyonu veya gerçek veri tabanı yazma testi değildir. Önceki testler bu tur yeniden çalıştırılmadı. UI formu, Zod, adminWrite, şirket store, migration/model, build/lint, HTTP, Chrome, satış/stok entegrasyon regresyonu ve performans NOT_RUN. Proje Node >=22.22.0, test 22.16.0. Gerçek ERP görseli 0; yeni resmi Panorama görseli alınmadı. Ana şartname §7–8 ve AGENTS ilgili kuralları okundu; tamamı bu tur yeniden okunmadı. Kesin ekran kabulü 0. Depozito, karma koli ve ayrı ürün stok/finans hareketleri eklenmedi; hiyerarşi yalnız aynı ürünün mevcut birim dönüşümleri için. SQL migration yok; eski veri değişmez.
