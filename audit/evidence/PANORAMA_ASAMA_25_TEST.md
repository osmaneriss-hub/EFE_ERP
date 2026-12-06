# Panorama Paket 01 — aşama 25 hedefli gerçek test kanıtı

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Taban: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`. Node v22.16.0; /tmp/efe-a25 izole ES module dizini, gerçek in-memory SQLite, sentetik kayıtlar. Önceki aşama kaynakları aday değişikliklerle güncellendi ve git hash-object ile GitHub blob SHA karşılaştırması yapıldı.

```
8a4e4ad4a109d80d2331c5193a06033390960b0b src/lib/related-records.js
ee2a255ddff85b10e273d38685635ab131f9f875 src/lib/related-records.server.js
f692dcf3accb257aff1c2046d70b2cd08bc56d33 scripts/panorama-related-smoke.mjs
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
f56f9dfbeaf0dccb1b67067ca1008fda2c2a3ec2 src/lib/purchase-payment-context.js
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
ok 14 - cheque history and foreign movement links preserve recorded identities
1..14
# tests 14
# suites 0
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 136.410636
NODE_EXIT=0
```

13 önceki regresyon ve 1 yeni birleşik gerçek SQLite sorgu testi. Cari/ciro geçmişi, eski tek ciro kaydı, boş geçmiş dizisinin eski alanı geçersiz kılması, çift yönlü alış faturası, kesin çek kaynak kimliği, ciro ve ters kayıt fişi, yanlış ciro sıra numarası, iki yönlü döviz/kasa bağlantısı, yanlış cari/şirket ve yetki kontrolü. Çek ve döviz kayıtları sentetik olarak SQLite'a eklenmiştir. Çek tahsil/ödeme yazma yolunda party_id aktarımı kaynak düzeyinde değiştirildi; gerçek yazma ve muhasebe mutabakatı test edilmedi.

Gerçek store, rollback/idempotency, JSON model, ekstre ve risk hesaplaması, Zod/HTTP, JSX/Chrome, build/lint, migration zinciri, büyük veri performansı NOT_RUN. Node proje gereksinimi >=22.22.0; izole test 22.16.0. Yeni SQL migration yok; eski veri değiştirilmedi. EFE gerçek ekran görüntüsü 0; resmi Panorama görseli bu tur alınmadı; görsel/işlevsel eşdeğerlik DOĞRULANAMADI. Ana şartname yeniden açıldı, ilgili bölümler incelendi; tüm metnin bu tur yeniden okunduğu doğrulanmadı. Kesin ekran kabulü 0.
