# Panorama Paket 01 — aşama 24 hedefli test kanıtı

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`, taban: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`. Node v22.16.0, /tmp/efe-a24 izole ES module dizini. Önceki SHA doğrulanmış aşama 23 kaynak kopyası aday değişikliklerle güncellendi. Altı dosya git hash-object ile GitHub blob SHA karşılaştırmasından sonra test edildi. Gerçek in-memory SQLite; sentetik kayıtlar.

```
81ea1811e7e9158a52a0e9a25ccf3d3cce91e1b5 src/lib/related-records.js
cb527b8b6be6fb0c10bd41323ece8d7be09be63e src/lib/related-records.server.js
2e0314a9395cf0d640e25eebf679bab321a45c32 scripts/panorama-related-smoke.mjs
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
f56f9dfbeaf0dccb1b67067ca1008fda2c2a3ec2 src/lib/purchase-payment-context.js
GITHUB_BLOB_SHA_MATCH=6/6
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
ok 13 - purchase payment context preserves distinct invoice and cash posting identities
1..13
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 108.949648
NODE_EXIT=0
```

12 önceki regresyon ve yeni birleşik test: ödeme kimliği yardımcı fonksiyonu, aynı faturaya iki ayrı ödeme, döviz mahsup örneği, fatura-kasa çift yönü, kasa-fiș bağı, kimliksiz eski ödeme, yanlış cari/şirket/kaynak/yön ve rol kontrolü. Yeni testte kasa ve fiş örnek kayıtları SQLite'a sentetik olarak eklenmiştir. payPurchaseInvoiceImpl, settleForeignInvoice ve recordCash gerçek yazma yolları, JSON model entegrasyonu, idempotency, transaction rollback, muhasebe mutabakatı, ekstre, Zod/HTTP, JSX, build/lint, tarayıcı, migration ve performans NOT_RUN. Mevcut ekstre hesaplaması değişmedi; belge numarası üzerinden tarihsel eşleştirmesinin ayrıca incelenmesi gerekir. Proje Node >=22.22.0; hedefli ortam 22.16.0. Yeni SQL migration yok, eski veriler değiştirilmedi. Gerçek EFE görseli 0; yeni resmi Panorama görseli yok; görsel ve tam işlev eşdeğerliği DOĞRULANAMADI. Kesin ekran kabulü yok.
