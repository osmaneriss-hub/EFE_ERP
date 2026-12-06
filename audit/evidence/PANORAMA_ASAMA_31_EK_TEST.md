# Aşama 31 ek doğrulama — gerçek test

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`. Node v22.16.0, yeni izole mktemp /tmp/efe-stage31-final-* dizini; gerçek in-memory SQLite ve sentetik store fixture. İlk alternatif aday ad3d01c76b7f4233a71948f506fd2e7f5182ae7c / 6d5d0ba376f6dd8532a90af64fcebe17defe00fa farklı snapshot biçimini kullandı. Geçici dizinde SHA uyuşmazlığı görüldüğünde test durduruldu, ayrı dizinde alternatif aday 18/18 geçti. GitHub devir yazımı GraphQL hatası verdi; dalın 51734de8461e6df476c73d67c3644a36f6c729c6 teslimine ilerlediği doğrulandı. Alternatif aday dala uygulanmadı. Mevcut sürüm-1 nesne biçimi korundu; 5 JSON şema, teklif detay görünümü ve yeni SQLite regresyonu bunun üzerine eklendi. Aşağıdaki dokuz dosya GitHub SHA karşılaştırması sonrası tekrar test edildi.

```
da4789c3d51e7b0857c694aaf29ab46b7d69c30d src/lib/composition-snapshot.server.js
f5b3af9705c0bee6c8150f7cd34f44290b01ad26 tests/composition-snapshot.test.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
0c81fd603fc4dadbde76f62e356e3866007759f8 src/lib/related-records.server.js
73dea71af6cc7b65b8c1ea05e9da1f45f759ab02 scripts/panorama-related-smoke.mjs
8a4e4ad4a109d80d2331c5193a06033390960b0b src/lib/related-records.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
f56f9dfbeaf0dccb1b67067ca1008fda2c2a3ec2 src/lib/purchase-payment-context.js
```

Komut: node --disable-warning=ExperimentalWarning --test tests/composition-snapshot.test.js scripts/panorama-related-smoke.mjs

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
ok 15 - historical composition data follows line scope and masked permissions
ok 16 - capture stores direct ratios and status without amounts or reasons
ok 17 - quote order shipment and return inherit unchanged ratios, legacy remains unknown
ok 18 - empty snapshot is explicit; invalid definition is rejected
1..18
# tests 18
# suites 0
# pass 18
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 136.051729
NODE_EXIT=0
```

15 gerçek SQLite sorgu testi (14 önceki, 1 yeni), 3 fixture store yardımcı fonksiyon testi. Yeni sorgu testi doğru ürün satırı, satış rolü satır maskelemesi ve ilişki/bileşen id ile gerekçenin izinli sunucu projeksiyonunda olmamasını doğrular. Mevcut 17/17 kanıt korunur; bu ek çalışma en güncel testtir. Şema/JSX ve gerçek teklif–sipariş–sevk–fatura–iade yazma zinciri test edilmedi. POS/diğer yollar, stok hareketi snapshot, çok seviyeli açılım, otomatik depozito, paket sarfı, muhasebe, rollback/idempotency, gerçek store, tam migration, Zod/HTTP, build/lint, tarayıcı ve performans NOT_RUN. Ana şartname 25 bölüm metni bu tur açılıp incelendi. EFE gerçek ekran görüntüsü 0; yeni resmi Panorama görseli yok, görsel/işlevsel eşdeğerlik DOĞRULANAMADI. Yeni SQL migration yok, aday 048. Main ve canlı veri korunur.
