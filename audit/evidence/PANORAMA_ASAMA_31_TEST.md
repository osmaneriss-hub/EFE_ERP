# Panorama Paket 01 — aşama 31 gerçek hedefli test kanıtı

Kod: `76055d22ea60fcfbfed405cbe32833b56115486a`; taban: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`. Node v22.16.0, /tmp/efe-a31 izole ES module dizini. Üç yeni gerçek Node birim testi sentetik store fixture ile; önceki 14 gerçek in-memory SQLite sorgu regresyonu yeniden çalıştırıldı. Dokuz dosyanın git hash-object değerleri GitHub adayındaki blob SHA ile eşleştirildi. İlk ek SHA kontrolünde beklenen purchase-payment-context hash'i yanlış yazıldı, test başlatılmadı; doğru GitHub hash'i ile yeniden doğrulandı.

```
da4789c3d51e7b0857c694aaf29ab46b7d69c30d src/lib/composition-snapshot.server.js
f5b3af9705c0bee6c8150f7cd34f44290b01ad26 tests/composition-snapshot.test.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
0c81fd603fc4dadbde76f62e356e3866007759f8 src/lib/related-records.server.js
f692dcf3accb257aff1c2046d70b2cd08bc56d33 scripts/panorama-related-smoke.mjs
8a4e4ad4a109d80d2331c5193a06033390960b0b src/lib/related-records.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
f56f9dfbeaf0dccb1b67067ca1008fda2c2a3ec2 src/lib/purchase-payment-context.js
SHA_MATCH=3/3
ADDITIONAL_SHA_MATCH=6/6
```

İlk komut: node --test tests/composition-snapshot.test.js; 3/3, duration_ms 114.666781, NODE_EXIT=0.

Birleşik komut: node --disable-warning=ExperimentalWarning --test tests/composition-snapshot.test.js scripts/panorama-related-smoke.mjs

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
ok 15 - capture stores direct ratios and status without amounts or reasons
ok 16 - quote order shipment and return inherit unchanged ratios, legacy remains unknown
ok 17 - empty snapshot is explicit; invalid definition is rejected
1..17
# tests 17
# suites 0
# pass 17
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 157.715545
NODE_EXIT=0
```

Yeni testler yardımcı fonksiyon düzeyindedir: doğrudan bileşen tanımının sunucu kaydı, kod/ad/birim/oran/etkinlik, değiştirilen ana veriye rağmen kaynak kaydın korunması, boş yeni snapshot ile snapshot'sız eski belge ayrımı, izinli yanıtta iç kimlik/gerekçenin yer almaması, geçersiz miktar reddi. Teklif, sipariş, sevk, fatura ve iade için örnek fixture zinciri; gerçek belge yazma fonksiyonları uçtan uca çalıştırılmadı. Önceki SQLite testleri ilişki ve rol sorgusu regresyonudur; yeni snapshot alanının gerçek SQLite belge entegrasyonu testi değildir. Yeni doğrudan sipariş ve teklif yazımlarında capture; kabul edilmiş tekliften sipariş, sevk ve iade source snapshot kopyası; siparişten tam/kısmi fatura mevcut spread ve billCurrencyLine yoluyla aktarım kaynak incelemesinde görüldü. Otomatik bileşen stoğu, depozito tahsilat/iade hesabı, mali fiş, çok seviyeli açılım, POS/diğer bağımsız belge yolları ve geçmiş belge onarımı bu aşamada YOK. Pasif bileşen durumu bilgi olarak saklanır; stok uygunluk kararı değildir. Gerçek store, tüm belge yazma/rollback/idempotency, quote/order entegrasyon regresyonu, migration 001–048, Zod/HTTP, JSX/Chrome, build/lint, performans ve gerçek ekran kabulü NOT_RUN. Proje Node >=22.22.0; izole test 22.16.0. Yeni migration yok; aday 048. Gerçek EFE ekran görüntüsü 0, yeni Panorama referans görüntüsü yok, DOĞRULANAMADI. Bu tur şartname §1–6 metni ve 25 bölüm başlıkları kontrol edildi; önceki aşamada tamamı açılmış olsa da bu tur tamamı yeniden okunmadı. Kesin ekran kabulü yok. Main ve canlı veri değiştirilmedi.
