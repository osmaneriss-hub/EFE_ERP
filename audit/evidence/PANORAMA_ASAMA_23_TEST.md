# Panorama Paket 01 — aşama 23 gerçek hedefli test kanıtı

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`, taban: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`. Node v22.16.0, /tmp/efe-a23 izole ES module dizini, gerçek in-memory SQLite ve sentetik kayıtlar. Aşama 22 yerel kaynakları ile yeni değişiklikler GitHub blob SHA değerlerine karşı git hash-object ile doğrulandı.

```
ebe123cddf0cf5572a95f28b8ecde3b671928ab3 src/lib/related-records.js
d9217c376bfdb056516570d728182c7470bd15f7 src/lib/related-records.server.js
aed8f6baa29c93a0bd9a130a35423078ca395783 scripts/panorama-related-smoke.mjs
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
```

Komut: node --disable-warning=ExperimentalWarning --test scripts/panorama-related-smoke.mjs

```
TAP version 13
ok 1 - partial shipment and page boundaries
ok 2 - invoice links both directions
ok 3 - collection and exact accounting source
ok 4 - product line membership
ok 5 - owner mask and permission
ok 6 - company isolation
ok 7 - warehouse mask and invoice sensitive fields
ok 8 - invalid page and unrelated entity rejected
ok 9 - product context restricts permitted document lines and never changes document totals
ok 10 - purchase history returns only allowed line data for the product and party context
ok 11 - purchase chain uses exact company, party and invoice line identity
ok 12 - return settlement and journal navigation use exact source, party and company
1..12
# tests 12
# suites 0
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 121.404138
NODE_EXIT=0
```

11 önceki gerçek SQLite regresyonu + 1 yeni birleşik test. Cari kimliğiyle kayıtlı kasa hareketleri, satış iadesi kaynak faturası, iade ve ters kayıt fişleri, satış iadesi geri ödeme/tahsilat hareketleri, alış iadesi kısmi geri ödemeleri, alış faturasının muhasebe fişi ve kasa hareketinden fişe geçiş. Yanlış kaynak, şirket, cari ve geçersiz sayısal ek reddedilir; rol erişimleri doğrulanır. Kimliksiz eski tedarikçi ödemesi cari kasa sekmesinde tahminle eşleştirilmez. Mevcut ticari ekstre hesaplaması değişmedi; eski ödeme kimliği ve döviz/çek/senet bağlamı ayrı açık işlerdir.

Bu test sorgu motoru testidir; mali kayıt üretimi veya tam mutabakat testi değildir. JSX, Zod/HTTP, gerçek ERP store/yazma/geri alma, tam build/lint, tarayıcı, migration zinciri ve performans NOT_RUN. Proje Node >=22.22.0, hedefli ortam 22.16.0. EFE gerçek ekran görüntüsü 0, yeni resmi Panorama görseli alınmadı, görsel/işlevsel eşdeğerlik DOĞRULANAMADI. Ana şartname bu turun başında başlıkları ve ilgili kayıt zincirleri üzerinden kontrol edildi; tüm metin bu tur yeniden okunmadı. Kaynak adaydır, kesin ekran kabulü yok. SQL migration ve canlı veri değişikliği yok.
