# Test kanıtları

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

R93 kod commit 30e03c4764c8a14b9121553314c44c59a42bd8fb: kullanıcı iki Mac terminal kabul çıktısı gönderdi; her ikisinde 188/188 yerel, 0 fail, 0 skip, lint/build/HTTP 1/1 PASS. Kanıt dizinleri R93_KABUL_20261206_002848 ve R93_KABUL_20261206_003355, acceptance.log ve R93_DEVIR.md. Ham dosyalar bu depoya yüklenmedi. Chrome NOT_RUN. R93 teknik kabul Panorama eşdeğerliği kanıtı değildir.

Yeni Panorama aşaması: uygulama kodu/migration değişmedi; yeni statik envanter aracı NOT_RUN. Tüm §22 kabul kontrolleri, 3 çözünürlük ve performans NOT_RUN.

| API kaynak modülü | Statik createServerFn sayısı |
|---|---:|
| accounts-admin-fns.js | 2 |
| budget-fns.js | 15 |
| capacity-fns.js | 7 |
| catalog-fns.js | 10 |
| commercial-fns.js | 31 |
| governance-fns.js | 48 |
| marketplace-fns.js | 3 |
| operations-fns.js | 17 |
| picking-fns.js | 4 |
| product-trade-fns.js | 3 |
| representative-fns.js | 2 |
| server-fns.js | 72 |
| session-fns.js | 6 |
| stock-count-fns.js | 4 |
| supplier-rfq-fns.js | 9 |
| warehouse-scan-fns.js | 3 |
| workforce-fns.js | 11 |
| workspace-fns.js | 4 |
| Toplam | 251 |

Bu sayı 18 modüldeki kaynak deklarasyonlarını içerir, bağımsız REST rota dosyaları hariç; yetki ve çalışır API kabul sayısı değildir.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

Yeni aday: tests/commercial.test.js içine ürün temsilcisi kayıt, zenginleştirme, yanlış tür, şirket dışı referans, pasifleştirme engeli, temizleme testi eklendi. Testler çalıştırılmadı (NOT_RUN): yeni regresyon, lint, build, HTTP, Chrome, rol, şirket izolasyonu, gerçek kayıt, kısmi işlem, mükerrer işlem ve mali mutabakat. R93 geçmiş kabulü yeni adayın kabulü değildir. Yerel çalışma ortamı sağlanmadığından yeni PASS yok.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Yeni short_name sentetik kalıcılık/temizleme/şirket izolasyonu regresyon testi yazıldı. Yerel test, lint, build, HTTP, Chrome, mali mutabakat ve yeni ekran kabulü NOT_RUN; test çalıştırma ortamı kullanılmadı. R93 geçmiş 188/188 sonucu bu aday için geçerli değildir.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Yeni sentetik regresyon: 55 sahip siparişi, ayrı şirket, yetkisiz rol, depo maskesi, sıralama/sayfalama, CSV kapsamı. Test yazıldı, yürütülmedi. Yerel/lint/build/HTTP/Chrome/mali mutabakat NOT_RUN. R93 188/188 geçmiş kanıttır, bu adayın sonucu değildir. Yerel mevcut Node v22.16.0, kabul betiğinin istediği 22.22+ altında; tam repo ve kilitli bağımlılıklar yürütme ortamında mevcut değil.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

Yerel hedefli çalışma: Node v22.16.0, node:sqlite, :memory: sentetik records tablosu; uygulama DB'si ve migration zinciri açılmadı. Kaynaklar Git blob SHA birebir eşleşti:
- related-records.server.js 289bf2237d1191fa67891792a800609278c84276
- related-records.js e2dbb227dd3f534d02e8bdba4512355da8f2ce86
- sales-grid.js a926a849caf58f18abc386541958443a6aa3d4dc
- permissions.js 0df403696afd75ad2a93a48c80e2e521d6c6ac93

Komut: node --disable-warning=ExperimentalWarning --test check.mjs (izole kopyada; depo tekrar çalıştırma betiği scripts/panorama-related-smoke.mjs aynı senaryoları kaynak import yolu ile içerir).

TAP sonucu: 
```
ok 1 - partial shipment and page boundaries
ok 2 - invoice links both directions
ok 3 - collection and exact accounting source
ok 4 - product line membership
ok 5 - owner mask and permission
ok 6 - company isolation
ok 7 - warehouse mask and invoice sensitive fields
ok 8 - invalid page and unrelated entity rejected
1..8
# tests 8
# suites 0
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 93.446851
```
Bu sonuç yalnız ilişkili kayıt okuma/SQL/sayfalama ve rol filtrelerine aittir. Gerçek kısmi sevk ve mali kayıt oluşturma işlemi çalıştırılmadı; sentetik kayıt ilişkileri kullanıldı. Depoya eklenen commercial.test.js entegrasyon testi NOT_RUN. Tam npm regresyon/lint/build/HTTP/Chrome/gerçek mali mutabakat NOT_RUN.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

Node v22.16.0, node:sqlite :memory:, sentetik records tablosu ve şirket kapsamlı fixture veri adaptörü. Tam ERP companyStore, auth middleware, gerçek migration zinciri ve HTTP çalıştırılmadı. Tarih sabit 2026-12-06, stock.server.js saat fonksiyonu stub (çağrılırsa hata). Yerelde iki gerçek GitHub dosyası git hash-object ile birebir doğrulandı:
- receivables.server.js 5bc95f72c689d58f524f851cbed47e0cc99bcdc5
- money.server.js 41a87a605f2b955d204f711c778cabe3d71b1580

Komut: node --disable-warning=ExperimentalWarning --test check.mjs; izole /tmp/efe-crm-a5 dizininde. Gerçek TAP özeti:
```
ok 1 - scoped and global calculations agree
ok 2 - partial collection and return balances
ok 3 - unknown due date is separate
ok 4 - risk and limit
ok 5 - aging reconciles to open invoice total
ok 6 - customer and company isolation in fixture store
1..6
# tests 6
# suites 0
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 121.442888
```
Bu 6 PASS yalnız hesaplama ve fixture adaptörü kapsamıdır. Ticari test dosyasındaki gerçek store entegrasyon testi yazıldı, yürütülmedi. Tam regresyon/lint/build/HTTP/Chrome ve ekran kabulü NOT_RUN.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

Gerçek hedefli test, izole geçici dizin, Node v22.16.0. GitHub kaynak ve test dosyaları git hash-object ile doğrulandı (2/2):
- src/lib/receivable-aging.js: 7b0755150b0c79601afe6341ccd87f189ea3e73c
- tests/receivable-aging.test.js: 38a015a96431cee73e7cb16bdd3261293a1370b7
Komut: node --test tests/receivable-aging.test.js
```
ok 1 - vade dilimleri ve sınır günleri
ok 2 - eksik ve hatalı vade bilinmiyor; eski veya uydurma vade yok
1..2
# tests 2
# suites 0
# pass 2
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 80.716431
```
9 geçerli sınır günü ve 7 geçersiz/eksik tarih girdisi iki test içinde doğrulandı. commercial.test.js gerçek store entegrasyon senaryosu eklendi ancak çalıştırılmadı. Tam proje kaynak checkout, kilitli bağımlılıklar, kabul gerektirdiği Node 22.22+ ortamı, gerçek UI/HTTP/build/lint ve mali mutabakat sağlanmadı. PASS yalnız iki hedefli birim testine aittir.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

Node v22.16.0; geçici izole ES module dizini /tmp/efe-preferences-MIfGvw. GitHub blob SHA eşleşmesi git hash-object ile doğrulandı ve komut hash farkında duracak şekilde çalıştırıldı:
- src/lib/customer-preferences.js 585240af6c42c278ff5aa7fe01a19bbedffcff5b
- tests/customer-preferences.test.js bfbc502d2b816e0322bf8db519ebc922c19bb7b8
Komut: node --test tests/customer-preferences.test.js
```
ok 1 - legacy customer defaults stay TRY cash zero
ok 2 - valid configured preferences
ok 3 - invalid preferences rejected
ok 4 - manual zero and list discount take precedence
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 93.024728
```
Bu sadece yardımcı fonksiyonların gerçek birim testi, gerçek sipariş ve muhasebe transaction testleri değil. commercial.test.js entegrasyon senaryosu eklendi ancak NOT_RUN. Tam kaynak/bağımlılık ortamı yok; lint, build, HTTP, Chrome ve ekran kabulü NOT_RUN.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Gerçek çalışma: Node v22.16.0, node:sqlite :memory:, /tmp/efe-directory-rihyJc, sentetik records tablosu ve şirket kapsamlı fixture store. Kaynak dosyası ve SQL migration git hash-object doğrulandı (2/2):
- src/lib/customer-directory.server.js: b6a950ed512086207493635aa6f39fedf5d52680
- migrations/044_customer_directory.sql: 87e7b4be27b75958de54af027c3ab2d6b18ccf45
Komut: node --disable-warning=ExperimentalWarning --test check.mjs
```
GITHUB_BLOB_MATCH=2/2
ok 1 - default address switch and unique index
ok 2 - primary contact switch and unique index
ok 3 - wrong party and company denied
ok 4 - snapshot independent of edits and inactive excluded
ok 5 - legacy fallback and no fabricated address
ok 6 - validation and active-only options
1..6
# tests 6
# suites 0
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 101.274231
```
Bu gerçek hedefli test sadece doğrulanan domain kaynak dosyası ve 044 SQL'i, gerçek SQLite indeksleri, fixture store ve sentetik veriler kapsamındadır; gerçek ERP companyStore/audit/auth/transaction, tüm migration zinciri ve sipariş→irsaliye→fatura testi çalıştırılmadı. commercial.test.js gerçek store ve işlem zinciri entegrasyon senaryosu yazıldı, NOT_RUN. Önceki iki hedefli test dosyası test:local komutuna eklendi. Tam checkout/Node 22.22+/bağımlılık, lint/build/HTTP/Chrome ve görsel kabul NOT_RUN.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Gerçek çalışma: Node v22.16.0, geçici ES module dizininde üç GitHub dosyası birebir kopyalanıp git hash-object ile doğrulandı; SHA farkı olursa komut durur.
- src/lib/product-inventory-summary.js abbf6ef7dfabb61f78454b717a3e3c93a66cc621
- tests/product-inventory-summary.test.js 8a3e5579a68291fbee2741d4dd1793bcf1a6ae0b
- src/lib/money.server.js 41a87a605f2b955d204f711c778cabe3d71b1580

Komut: node --test tests/product-inventory-summary.test.js
```
ok 1 - physical, held, expired and eligible stock are distinct
ok 2 - partial shipment reservation only once at product level
ok 3 - negative lots and shortage remain visible
ok 4 - expiry boundary, foreign product and missing warehouse
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 106.206392
```
Bunlar yalnız saf stok özeti ve sabit nokta hesaplama birim testleri; sentetik lot/sipariş girdileri kullanılır. productInventoryView gerçek store entegrasyonu, productTracePage SQL sorgusu, API/rol, mali mutabakat, tam regresyon/lint/build/HTTP/Chrome NOT_RUN. Yeni test test:local listesine eklendi ancak test:local çalıştırılmadı.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

Gerçek Node v22.16.0 çalışması: /tmp/efe-links-GI7Hup geçici ES module dizini. Git hash-object ile GitHub kaynak ve test dosyaları eşleşti, ayrıca migration SQL SHA eşleşti:
- src/lib/product-links.server.js 255a19e112e0998b3afd10d8b83365035aa5c39e
- tests/product-links.test.js dd2aa1faa6eb7f4e3c10b482bfb4265e9ac12501
- migrations/045_product_alternatives.sql c50848c2fdc39e47d283cf49ddf886d35d8c1a16
Komut: node --test tests/product-links.test.js
```
ok 1 - directional alternative and duplicate/self/unit validation
ok 2 - inactive alternatives are visible but not usable
ok 3 - recipe and contract only selected product; invoice counted once
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 87.209752
```
Ardından gerçek node:sqlite :memory: sentetik records tablosunda SHA doğrulanmış 045 SQL çalıştırıldı. Aynı şirkette aynı yönlü bağlantının tekrar eklenmesi reddedildi; diğer şirkette aynı çift ve ters yön kabul edildi; toplam 3 satır assert edildi.
```
SHA_MATCH=3/3
SQLITE_INDEX=PASS (duplicate rejected; cross-company and reverse direction allowed)
```
Birim testlerinde fixture store ve fixture sözleşme yükleyici kullanıldı. Gerçek companyStore, listPurchaseContracts, yetki/HTTP, audit, tüm migration zinciri, lint/build/Chrome ve mali mutabakat NOT_RUN. Bu nedenle 3 birim PASS ve 1 bağımsız indeks kontrolü dışında kabul iddiası yok. Test dosyası test:local kapsamına eklendi.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Gerçek Node v22.16.0 çalışması, geçici /tmp/efe-a11-* ES module dizini. GitHub dosyaları birebir kopyalanıp git hash-object ile eşleşme kontrolü yapıldı; farklı SHA'da komut durur.
- src/lib/product-physical.js d531b71f7cb57d4f0698805e68a46f319f312e70
- tests/product-physical.test.js 2e4ce591cb3101d0e76e0ce042a40786aeb5a246
- src/lib/product-supplier.server.js 090fcf730a7c77321d1dae5bc599761fa2c68917
- tests/product-supplier.test.js 872d81878a0025cbd99dd3341000b9cc0556d26a
- migrations/046_product_suppliers.sql 3e9b797d0ce7038c259d6daf6eff18614b664d3f

Komut: node --test tests/product-physical.test.js tests/product-supplier.test.js
```
ok 1 - physical clear and partial edit preserve meaning
ok 2 - physical validation and net gross relationship
ok 3 - volume litres from millimetres, missing dimensions unknown
ok 4 - supplier code unique and customer excluded
ok 5 - historical snapshot remains independent of master edit
ok 6 - inactive, unit mismatch and invalid lead time
1..6
# tests 6
# suites 0
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 104.8122
```
Ayrı gerçek node:sqlite :memory: kontrolünde sentetik records tablosunda 046 SQL çalıştırıldı. Aynı şirket/ürün/tedarikçi çifti ve aynı tedarikçi ürün kodu tekrarları reddedildi; ayrı şirket ve ayrı tedarikçi kabul edildi (3 kayıt assert).
```
SQLITE_INDEX=PASS: duplicate pair and duplicate supplier code rejected; independent company and supplier allowed
```
5/5 blob SHA eşleşmesi. Tedarikçi birim testleri fixture store kullanır, gerçek ERP store veya alış siparişi/fatura zinciri değildir. Tam migration zinciri, auth/HTTP, gerçek satın alma ve muhasebe, lint/build/Chrome ve ekran karşılaştırması NOT_RUN. İki hedefli test test:local kapsamına eklendi ancak test:local tamamı çalıştırılmadı.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

Gerçek çalıştırma, Node v22.16.0, /tmp/efe-a12-AUPPrQ geçici ES module dizini. GitHub kaynak ve test dosyaları git hash-object ile doğrulandı; hash farkında komut durdu. SHA 6/6:
- src/lib/card-audit.server.js d7a2794239c4c891636ed3fe4fcd835d90d2c099
- tests/card-audit.test.js f1b08ae614e7c572fad84187a74a836e29ccb1eb
- src/lib/product-trade.server.js 667426c5e06da2e1483944d30073ee7d515be124
- src/lib/product-physical.js d531b71f7cb57d4f0698805e68a46f319f312e70
- src/lib/money.server.js 41a87a605f2b955d204f711c778cabe3d71b1580
- tests/product-unit-physical.test.js 267f444368bc515c5b79ec0f1a72fd5512f66449

Komut: node --disable-warning=ExperimentalWarning --test tests/card-audit.test.js tests/product-unit-physical.test.js

```
TAP version 13
# Subtest: product and linked rows scoped, old values and deleted links
ok 1 - product and linked rows scoped, old values and deleted links
  ---
  duration_ms: 5.441185
  type: 'test'
  ...
# Subtest: party private fields masked and actor name stays scoped
ok 2 - party private fields masked and actor name stays scoped
  ---
  duration_ms: 0.950811
  type: 'test'
  ...
# Subtest: cursor pages have no overlap and action filters apply
ok 3 - cursor pages have no overlap and action filters apply
  ---
  duration_ms: 8.085294
  type: 'test'
  ...
# Subtest: five alternative units and independent physical measurements
ok 4 - five alternative units and independent physical measurements
  ---
  duration_ms: 5.077929
  type: 'test'
  ...
# Subtest: linked unit physical edit preserves barcode and factor guard
ok 5 - linked unit physical edit preserves barcode and factor guard
  ---
  duration_ms: 1.403121
  type: 'test'
  ...
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 101.776995
```

İlk üç test gerçek node:sqlite :memory: üzerinde sentetik audit_log/users tablolarını kullanır; 111 kayıt 50/50/11, şirket/alan kapsamı, silinmiş bağlı kayıt ve maskelenmiş kişisel alanlar doğrulandı. Son iki test gerçek saveProductTrade ve previewProductPrice fonksiyonları ile fixture store kullanır: beş alternatif birim, 2 koli=48 temel birim, barkod bağlı birimde ölçü düzenleme ve çevrim koruması. İki test dosyası test:local kapsamına eklendi. Tam gerçek ERP store, auth/API, UI, mali mutabakat, migration zinciri, build/lint/HTTP/Chrome ve ekran karşılaştırması NOT_RUN.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

Gerçek Node v22.16.0, /tmp/efe-a13, üç kaynak/test dosyası git hash-object ile GitHub blob SHA eşleşmesi doğrulandı:
- src/lib/sales-unit.server.js 80b5b79ce44b90e05af0edfcb986dd0f4fb7c59c
- src/lib/money.server.js 41a87a605f2b955d204f711c778cabe3d71b1580
- tests/sales-unit.test.js c126357fed3a4ba962013e201ae479227d529154
Komut: node --test tests/sales-unit.test.js
```
ok 1 - two boxes become 48 base units without changing money
ok 2 - rounding and incompatible units are rejected
ok 3 - serial fraction rejected and base path unchanged
ok 4 - unit options are scoped and snapshot is independent
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 108.237495
```
İzole sabit nokta hesapları ve fixture store; gerçek ERP store, sipariş/sevk/fatura/iade/muhasebe işlemleri, tam fiyat listesi yetki/API, build/lint/HTTP/Chrome ve görsel kabul NOT_RUN.

### Zorunlu ekran görseli teslimi — kullanıcı talimatı, 6 Aralık 2026
Her geliştirme tesliminde ve her tamamlanan ekranda kullanıcıya gerçek çalışan EFE ERP ekran görüntüsü ve erişilebilen resmi Panorama referans ekran görüntüsü yan yana veya ayrı eşleştirilmiş bağlantılarla paylaşılır. Ekran ID, çözünürlük, kaynak commit, rota, test ortamı ve çekim tarihi belirtilir. Alanlar, kolonlar, butonlar, sekmeler, ekran doluluğu, veri/API bağlantısı, yetki ve iş kuralları ile test kanıtı karşılaştırılır. Görseller audit/evidence altında sürüme özel saklanır; gerçek işletme verisi veya sırlar gösterilmez. Resmi referans erişilemiyorsa veya gerçek ERP ekranı çalıştırılamıyorsa durum açıkça DOĞRULANAMADI olarak kaydedilir. Tasarım kataloğu çizimleri gerçek ekran görüntüsü yerine geçmez. KISMİ veya NOT_RUN ekranı tamamlandı/PASS olarak gösterme. Her teslimin kullanıcıya gösterilen sonucunda görsel teslim durumu mutlaka yer alır.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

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


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Aşama 14 satış hesapları yeniden çalıştırıldı. Node v22.16.0, /tmp/efe-a13:
git hash-object ile 5/5 eşleşme:
80b5b79ce44b90e05af0edfcb986dd0f4fb7c59c src/lib/sales-unit.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
c126357fed3a4ba962013e201ae479227d529154 tests/sales-unit.test.js
99487026b16f01df60aea75b8be385a42ab8af8b src/lib/sales-partition.js
69f574c9a18b95366d72fb08ab29ecb7b65a8ca9 tests/sales-partition.test.js
Komut: node --test tests/sales-unit.test.js tests/sales-partition.test.js
```
# tests 7
# pass 7
# fail 0
# skipped 0
# duration_ms 145.024081
```
Yeni ekran aracı capture_screen fonksiyonunun metni ayrı /tmp/efe_screen_helper_smoke.py dosyasına kopyalandı. Chromium 144.0.7559.96 gerçek açıldı. Sentetik HTML (ERP değil) üzerinde iki navigasyon denendi; ikisi de ERR_BLOCKED_BY_ADMINISTRATOR (file:/// ve http://127.0.0.1:43431/fixture.html). Ekran yakalama helper smoke = BLOCKED, 0 PNG. Güvenlik politikasını aşma denenmedi. Bu deneme yeni scriptin tamamının veya gerçek ERP'nin testi değildir. Gerçek fixture seed, tam migration/ERP entegrasyonu, build/lint/HTTP, Chromium gerçek ERP ekranları NOT_RUN; Node >=22.22.0 ve tam kilitli checkout gerekli.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

Node v22.16.0, /tmp/efe-a16-tmI3FU, GitHub blob SHA 2/2 eşleşti: src/lib/customer-preferences.js 0e646bd81138600f55a0ab841ecc2723e8bd73f7; tests/customer-preferences.test.js 21918b0f0a4c98f825c5ab5369bfc9bae31be561. Komut: node --test tests/customer-preferences.test.js

```
# tests 7
# pass 7
# fail 0
# skipped 0
# duration_ms 130.781535
``
4 eski + 3 yeni hedefli saf fonksiyon testi. Gerçek companyStore ile yasaklı yöntemlerin Collection/CashMovement/JournalEntry oluşturmadığını ve havaleye izin verildiğini sınayan commercial.test.js testi yazıldı, NOT_RUN. POS/HTTP, lint/build, gerçek ERP Chrome ve görsel kabul NOT_RUN. Önceki tarayıcı engeli nedeniyle bu tur gerçek ERP PNG yok.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

# Paket 01 — hedefli gerçek test kanıtları (aşama 17)

Kod commitleri: a1eaecf30327444e3d28e9a49eebcd5204719769, 04cecda174700dc2097fd31c1e5969e4a3b92e94, c8fbfc89df4bf0467bb5cfa1dbfab41e9ea73404, c1388067c671ef2ebce4e5b472a8432a9fd7741e. Node v22.16.0, /tmp/efe-a17-hxi8b3, izole ES module dizini. GitHub blob SHA 15/15 son kaynak/test/dependency/migration dosyası eşleşti; hash farkında komut durdu. İlk blokta 3/3, ikinci blokta 7/7; final aynı testler ve yeni grup testleri ile 9/9. Son ek commit yalnız UI/JSON model uyumu değişiklikleri; aşağıdaki test edilen kaynaklar değişmedi.

```
b1f15db3a9caca7a632b9f09ba3d15dcd9a10c17 src/lib/master-grid.js
430afb77b947ad91ad72e49c2a2a86ac72ae1c9f src/lib/master-grid.server.js
2d4b45cc54a80c9d3a1b7d942eb07d6faf827997 tests/master-grid.test.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
ee35f6dde900acb186bd1a3977122b6a8c6fc315 src/lib/customer-directory.server.js
9ecdca32f012898463c06e7f2b0219f72dcec297 tests/customer-directory-types.test.js
b21ab9c5b91a5f8c6f4c452f04f582f63678ce65 src/lib/customer-prices.server.js
114e4116c914abe43ca8f0f7ea017d70ab4db05a tests/customer-prices.test.js
19b413f7ab7d447d222264a707d33bd771993f78 src/lib/product-trade.server.js
d531b71f7cb57d4f0698805e68a46f319f312e70 src/lib/product-physical.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
3489a9bc7eacec4e6afa592ad1cfbd92f0ed280a src/lib/catalog-groups.js
f2d3c3a7b42d6b6f6d50f8d9154e86143a3cfa48 src/lib/catalog-groups.server.js
6f8e4218af4118a31b375e017a3ab1aa5fd89314 tests/catalog-groups.test.js
68f8cc60fd415b7c1477b259a52770a3ebb020b5 migrations/047_catalog_dynamic_groups.sql
```

Komut: node --disable-warning=ExperimentalWarning --test tests/master-grid.test.js tests/customer-directory-types.test.js tests/customer-prices.test.js tests/catalog-groups.test.js

```
ok 1 - dynamic group combines conditions, scopes company and validates rules
ok 2 - bulk rejects changed membership and wrong type before write, records selected changes
ok 3 - billing and other types excluded from delivery; legacy remains
ok 4 - delivery type transitions clear default without modifying earlier snapshot
ok 5 - customer price edit uses real price engine, ownership and conflict
ok 6 - SQL customer price search and scope
ok 7 - full master search, joined definitions, stable pages and company isolation
ok 8 - sales scope excludes inactive, cost, hidden classifications and secret data
ok 9 - party filters and admin edit data, definition parents, invalid SQL keys
1..9
# tests 9
# suites 0
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1647.973884
MIGRATION_047_INDEX=PASS; duplicate rejected, cross-company and target type allowed
```

3 gerçek SQLite ana veri grid testi (5205 kayıt, 2048 parçalı dışa aktarım veri akışı, şirket/rol ve izinli alanlar), 2 fixture adres testi, 1 fixture gerçek fiyat motoru testi, 1 gerçek SQLite fiyat sorgusu, 2 gerçek SQLite grup üyeliği/fixture store testleri. Bulk writer fixture; gerçek saveCatalogMaster/transaction rollback entegrasyonu henüz NOT_RUN. Ayrı gerçek in-memory SQLite 047 indeks testi (mükerrer aynı şirket/tür kodu engellendi, diğer şirket/tür kabul edildi, iki indeks mevcut). Gerçek CSV HTTP akışı, tam migration zinciri, gerçek ERP store ve auth, lint/build/HTTP/Chrome, tam ekran kabulü NOT_RUN; gerçek ERP görseli 0. Bir kaynak marker eşleştirmesi ikinci blok ilk denemesinde yazma öncesi durdu, düzeltildi ve sonraki commit başarılı. İşletme verisi açılmadı.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

5/5 hedefli test, GitHub blob SHA 6/6. Dört gerçek in-memory SQLite testi, bir görünüm normalizasyon testi. [Ayrıntılı kanıt](audit/evidence/PANORAMA_ASAMA_18_TEST.md). Tam ERP/HTTP/Chrome/build/lint NOT_RUN; gerçek ekran görüntüsü 0.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

8/8 hedefli test, GitHub blob SHA 8/8. 3 yeni JS testi + 5 önceki regresyon, 4 gerçek SQLite. [Ayrıntılı kanıt](audit/evidence/PANORAMA_ASAMA_19_TEST.md). JSX/Chrome/HTTP/build/lint NOT_RUN; gerçek ERP görüntüsü 0.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

2/2 hedefli gerçek SQLite + fixture test; GitHub blob SHA 6/6. [Kanıt](audit/evidence/PANORAMA_ASAMA_20_TEST.md). Önceki testler yeniden çalıştırılmadı. Gerçek ERP store/transaction, API, build/lint/Chrome ve görsel NOT_RUN.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

10/10 gerçek SQLite testi, GitHub blob SHA 5/5. [Ayrıntılı kanıt](audit/evidence/PANORAMA_ASAMA_21_TEST.md). 8 önceki regresyon + 2 yeni. Tam HTTP/JSX/Chrome/build/lint ve gerçek görsel NOT_RUN.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

11/11 gerçek SQLite test, 5/5 SHA, doğrudan Node tekrar çıkışı 0. [Kanıt](audit/evidence/PANORAMA_ASAMA_22_TEST.md). 10 önceki regresyon + 1 yeni birleşik kaynak bağı testi. İlk shell pipeline çıkış anomalisi tekrar ile doğrulandı. HTTP, build/lint, JSX/Chrome, canlı ERP ve görsel NOT_RUN.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

12/12 gerçek SQLite sorgu testi, GitHub SHA 5/5, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_23_TEST.md). 11 önceki regresyon + 1 yeni birleşik test. Gerçek ERP/HTTP/JSX/Chrome/build/lint/mali yazma ve mutabakat NOT_RUN.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

13/13 hedefli test, SHA 6/6, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_24_TEST.md). Gerçek sorgu ve yardımcı fonksiyon test edildi; yeni ödeme yazma, mutabakat, model, HTTP, build/lint, Chrome NOT_RUN.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

14/14 gerçek SQLite sorgu testi; SHA 6/6, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_25_TEST.md). 13 regresyon + 1 yeni birleşik test. Gerçek mali yazma, mutabakat, HTTP, build/lint, Chrome NOT_RUN.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

5/5 hedefli gerçek JS birim testi, SHA 5/5, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_26_TEST.md). 3 yeni + 2 regresyon; SQLite bu tur kullanılmadı. ERP/HTTP/build/lint/Chrome NOT_RUN.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

4/4 Node birim testi, fixture store; SHA 2/2, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_27_TEST.md). Gerçek ERP store, SQLite, HTTP, CSV, build/lint/Chrome, mali mutabakat NOT_RUN.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

3/3 Node birim testi (fixture), 4/4 GitHub blob SHA, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_28_TEST.md). Gerçek store/SQL/HTTP/Chrome/build/lint NOT_RUN.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

3/3 gerçek Node birim testi; SHA 3/3; NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_29_TEST.md). Gerçek ERP store/SQL/API/JSX/Chrome/build/lint/entegrasyon NOT_RUN.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

3/3 hedefli gerçek Node testi: 2 fixture + 1 gerçek SQLite migration. SHA 4/4, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_30_TEST.md). Tam store, migration, HTTP/Chrome/build/lint ve mali/stok entegrasyonu NOT_RUN.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

17/17 hedefli gerçek Node testi, 3 yeni fixture + 14 gerçek SQLite regresyon; SHA 9/9, NODE_EXIT=0. İlk yanlış yazılmış beklenen SHA düzeltildi; test eşleşme sonrasında çalıştırıldı. [Kanıt](audit/evidence/PANORAMA_ASAMA_31_TEST.md). Tam ERP, HTTP/Chrome/build/lint NOT_RUN.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

18/18 (15 gerçek SQLite + 3 fixture), SHA 9/9, NODE_EXIT=0. [Ek kanıt](audit/evidence/PANORAMA_ASAMA_31_EK_TEST.md). İlk geçici dizin SHA uyuşmazlığı ve GitHub yazım hatası sonrası dalın mevcut teslimi korunarak ayrı aday oluşturuldu.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

4/4 gerçek SQLite ve companyStore yazma/audit/rollback testi; SHA 7/7, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_32_TEST.md). İlk seri dosyası SHA uyuşmazlığı test öncesi düzeltildi. Gerçek API/UI/full migration NOT_RUN.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

7/7 gerçek SQLite/companyStore (4 regresyon, 3 yeni), SHA 8/8, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_33_TEST.md). Tam API/JSX/Chrome/build/lint/migration NOT_RUN.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

10/10 gerçek SQLite/companyStore (7 regresyon, 3 yeni), SHA 11/11, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_34_TEST.md). Gerçek stok üretim yolu, API/Chrome/build/lint/tam migration NOT_RUN.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

3/3 gerçek hedefli test, 3/3 SHA. [Kanıt](audit/evidence/PANORAMA_ASAMA_35_TEST.md). Test edilen iki iş kuralı ve minimal migration; API, companyStore, önceki 10 regresyon, derleme/Chrome NOT_RUN.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

4/4 gerçek hedefli test, SHA 3/3. [Kanıt](audit/evidence/PANORAMA_ASAMA_36_TEST.md). Önceki regresyon, gerçek master store, HTTP/JSX/Chrome/build/lint NOT_RUN.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

8/8 hedefli test (4 yeni + 4 önceki), SHA 6/6, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_37_TEST.md). Gerçek store yazma, API, build/Chrome NOT_RUN.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

12/12 hedefli test (4 yeni+8 regresyon), SHA 9/9, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_38_TEST.md). Gerçek SQLite önceki sorgu/migration, yeni fixture/saf hesaplama. Tam ERP kabulü yok.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

16/16 Node testleri (4 yeni + 12 regresyon), SHA 11/11. İlk dış araç durum uyuşmazlığı sonrası temiz tekrar exit 0. [Kanıt](audit/evidence/PANORAMA_ASAMA_39_TEST.md). Gerçek entegrasyon NOT_RUN.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

19/19 hedefli test (3 yeni, 16 regresyon), SHA 14/14. [Kanıt](audit/evidence/PANORAMA_ASAMA_40_TEST.md). Yeni 1 saf tarih+2 fixture store testi; gerçek API/UI NOT_RUN.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

23/23 hedefli test, SHA 16/16; kesinti sonrası temiz tekrar, NODE_EXIT=0. [Kanıt](audit/evidence/PANORAMA_ASAMA_41_TEST.md). HTTP/JSX/Chrome ve tam kabul NOT_RUN.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

3/3 hedefli Node fixture testi, 2/2 blob SHA eşleşmesi. Önceki 23/23 test bu tur tekrar çalıştırılmadı. [Kanıt](audit/evidence/PANORAMA_ASAMA_42_TEST.md). Tam test/HTTP/lint/build/Chrome NOT_RUN.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

3/3 gerçek Node fixture testi ve 2/2 GitHub blob SHA eşleşmesi. Tam ERP regresyonu, HTTP, lint/build ve gerçek ekran NOT_RUN. [Kanıt](audit/evidence/PANORAMA_ASAMA_43_TEST.md).

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

3/3 hedefli Node testi (1 gerçek minimal SQLite, 2 saf/fixture); 2/2 test edilen dosya Git blob SHA eşleşmesi. Önceki testler, tüm entegrasyon, React, lint/build, gerçek Chrome kabulü NOT_RUN. Ayrı simülasyon tarayıcı temel etkileşimi PASS; ERP testi değildir. [Kanıt](audit/evidence/PANORAMA_ASAMA_44_TEST.md).

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Node v22.16.0 gerçek çalıştırma 3/3 fixture PASS, iki test edilen dosya SHA 2/2. Tam şirket SQLite, API, UI, lint/build, migration ve regresyon NOT_RUN. [Kanıt](audit/evidence/PANORAMA_ASAMA_45_TEST.md).

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

A46 3/3 gerçek Node fixture, A45 3/3 tekrar PASS. A46 test edilen iki dosya yerel/GitHub blob SHA eşleşmesi. Tam uygulama, API, SQLite, lint/build, HTTP ve ekran NOT_RUN. Kanıt audit/evidence/PANORAMA_ASAMA_46_TEST.md.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

7/7 hedefli Node testi, 13/13 GitHub blob SHA eşleşmesi; SQLite 2200 satır tam aktarım yardımcı sorgusu (2048+152), rol/şirket izolasyonu, Türkçe arama, izinli kolon, görünüm ve DBS filtreleri. Tam CI/React/HTTP/lint/build/migration NOT_RUN. Kanıt audit/evidence/PANORAMA_B01_TEST.md.

## B01 — GitHub Actions toplu kabul

CI tanımı commit `94498ea8ebf27e23ee5cc342d8cedf6ebca2a298`, `.github/workflows/panorama-toplu-kabul.yml`. Sadece development/panorama-ilk-toplu kaynak değişiklikleriyle tetiklenen, salt okunur depo erişimli, Ubuntu/Node 22, npm ci ve npm run acceptance; canlı dağıtım ve üretim erişimi yok. Önceki çalışmayı iptal eden concurrency, 25 dakika üst sınır, kabul logu artifact 14 gün. İlk push sorgusunda workflow run dönmedi: CI sonucu NOT_VERIFIED, tam kabul NOT_RUN. İş akışı yapılandırıldı ancak tetiklenme/runner/izinler henüz doğrulanmadı. GitHub Actions kullanımı depo planının runner dakika kotasına tabidir. CI veya gerçek ekran kabulü olmadan TAM yok.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B01 CI run 47700655531/job 146243703437: 297/322 PASS, 25 FAIL, lint 5 hata, build PASS, HTTP PASS. B02 onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6, yeni filtre commit e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353. Yeni 3 test eklenmiş ancak CI sonucu henüz alınmadı. audit/evidence/PANORAMA_B02_TEST.md.

## B02 — onarımın gerçek kabul sonucu (7 Aralık 2026)

Onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6: GitHub Actions run 47701697012, job 146246961963. Gerçek job logu doğrulandı: 322 test, 322 PASS, 0 FAIL, 0 SKIP; lint PASS; üretim derlemesi PASS; HTTP 1/1 PASS. 25 önceki test hatası ve 5 lint hatası yeniden çalıştırmada giderilmiş olarak doğrulandı. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701697012 . Bu sonuç onarım commitine aittir; sonraki 16 profil filtre genişletmesi ve 3 yeni test için aynı PASS iddia edilmez. Yeni kaynak/devir commit 84c55bf1ab8cdfc5d4903866ece7ffabe30cdaeb CI sorgusu: [{"id":47701985417,"status":"in_progress","conclusion":null}]. Görsel kabul NOT_RUN. Ana dal/canlı korunur.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B02 gerçek CI run 47701985417/job 146247870236: 325/325, 0 fail/skip, lint/build/HTTP 1/1 PASS. B03 3 yeni gerçek SQLite testi ve HTTP organizasyon senaryosu eklendi. B03 run 47703399125/job 146252321040 son sorguda in_progress; yeni PASS iddiası yok. Kanıt audit/evidence/PANORAMA_B03_TEST.md.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B03 328/328 tam teknik PASS temel. B04 3 yeni SQLite test senaryosu: takip/şirket/rol/CSV, distribütör pasifleştirme/temizleme, iki yönlü bileşen audit. CI 47704784706 in_progress; PASS sayılmadı. Gerçek UI NOT_RUN. audit/evidence/PANORAMA_B04_TEST.md.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

B04 331/331 teknik PASS temel. B05 üç yeni SQLite testi: seviyeli grup/şirket/bağlı kayıt; sabit tür ve bağlı ürün CSV kapsamı/rol/audit; dinamik grup yeni seviye isimleri. CI 47708028924 başlatıldı, bu notta sonuç henüz doğrulanmadı. audit/evidence/PANORAMA_B05_TEST.md.

## B05 — gerçek teknik kabul sonucu (7 Aralık 2026)

Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738, GitHub Actions run 47708028924/job 146266955981: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708028924 . Gerçek job logu doğrulandı: 334/334 yerel test PASS, 0 FAIL, 0 SKIP. Üç yeni ürün tanımı testi 285–287 PASS. Lint PASS, üretim derlemesi PASS, mevcut HTTP regresyon kabulü 1/1 PASS. Yeni ekrana özel HTTP/tarayıcı senaryosu yok; gerçek ekran ve Panorama karşılaştırması NOT_RUN. Önceki 60/446 genel, 38/88 ürün/cari kısmi sayımı korunur; kesin 0. Ana dal ve canlı veri korunur.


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


## B11.2 — kabul düzeltmesi (7 Aralık 2026)
B11.1 kaynak d39fe0d84148be6e1240460c643d49fa55db2749, run 47718144101/job 146299205299: yerel 345/345 PASS, lint/build PASS, HTTP 0/1 FAIL; gerçek CSV 43 kolonun tamamını tırnaklı döndürdü, test tırnaksız başlık bekledi. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47718144101 . B11.2: bağımsız tırnaklı başlık beklentisi düzeltildi; geniş rapor CSV şirket/rol/kolon güvenliği kontrolleri korunuyor, diğer ekran sınırı için tarih kapsamı olmayan istek kullanılıyor. Hareket defteri tüm tarihler, yalnız başlangıç, yalnız bitiş; liste ve CSV eşleşmesi ile kaynak ürün ID regresyonu eklendi. Üretim kaynak kodu, veri ve şema 054 değişmedi. Yeni kabul NOT_RUN; önceki B11.1 FAIL geçerlidir. Main/canlı korunur, ara kurulum yok; gerçek görsel ve Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI. Kapsam 60/446 kısmi, kesin 0 yeniden sayılmadı. Sonraki etap yeni kabul ardından dönem/grup performansı. Kanıt audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — günlük / aylık satış performansı (7 Aralık 2026)
Kaynak taban: 245c273bec8c4c2cfdd39fc8b0cd87265be4e964. Yeni ProductSalesPeriodReport, günlük/aylık gruplama ile cari × belge anı temsilcisi × ürün düzeyinde olay-temelli satış performansı sunar. Net mikt/matrah/maliyet; satış, iade, iade ters kaydı ve iptali ayrı gösterir. Tarihi belirsiz olay ayrı __undated__ satırında, güvenilir olmayan net kârlılık NULL kalır. Günlük/aylık seçim RecordScreen -> listMasterGrid -> master-grid.server -> invoiceReportSource zincirinde taşınır. CSV dışa aktarımında bu rapor için 64 kolon sınırı; diğer ekranlarda 32 sınırı, şirket/rol/izinli kolon/tekrar kolon denetimleri korunur. Şema 054 değişmedi; migration yok. B11.2 gerçek kabul 345/345 PASS (run 47719254772); B11.3 yeni test/CI henüz NOT_RUN, bu nedenle PASS iddiası yok. Resmî Panorama 5934 raporu: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Referanstaki distribütör, araç, depo, rut, ödeme vb. bütün kriterler ve Excel (Gruplu) henüz eşlenmedi; durum KISMİ. Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Main/canlı korunur, ara kurulum yok. Önceki kapsam 60/446 kısmi, kesin tamamlanan 0; yeniden sayım yapılmadı. Kanıt adayı audit/evidence/PANORAMA_B11_3_TEST.md.

B11.3 test adayı: daily/monthly rollup; posted sale, return, reversed return, cancellation; unknown cancel date; net qty/net TL/net cost/gross profit/margin; CSV sırası; şirket izolasyonu; admin-only izin; invalid granularity/date rejection; HTTP CSV başlık/rol/kolon sınırı. Bu testlerin tamamı yeni kaynakta CI çalışmadan doğrulanmış değildir.


## B11.3 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 2d640198dd47a80d33c0797da42718e5f7b455f4. GitHub Actions run 47721126608 / job 146308797885: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık ProductSalesPeriodReport kod ve test kabulü başarılıdır. Şema 054 değişmedi, migration yok. Resmî Panorama 5934 referansında bulunan bütün kriterler ve Excel (Gruplu) birebir karşılanmadı; durum KISMİ. Tarayıcı görselleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
Yeni doğrulanan senaryo: günlük/aylık dönem anahtarı; fatura/iade/ters kayıt/iptal olaylarının kendi tarihlerine yazılması; net mikt, net TL, kayıtlı maliyet, brüt kâr ve marj mutabakatı; belirsiz tarihin ayrı grup ve NULL net kârlılık; şirket izolasyonu; admin-only erişim; geçersiz granularity/tarih reddi; geniş CSV kolon/başlık/rol sınırı.


## B11.4 — seçilebilir gruplama adayı (7 Aralık 2026)
ProductSalesPeriodReport için dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar toplu etiketle sunulur; aynı grup parametresi grid ve CSV sorgusuna aktarılır. Parametre yalnız yeni rapor entity'sinde geçerlidir. B11.3 önceki kabul: 346/346 PASS, lint/build/HTTP PASS (run 47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi, migration yok. Panorama 5934'ün diğer filtreleri, Excel (Gruplu) ve görsel eşdeğerlik henüz TAM değil. Main/canlı korunur.
B11.4 test adayı: ürün grubu farklı müşterileri birleştirir; cari grubu ürün/temsilciyi toplu gösterir; temsilci×ürün grubu carileri toplar; invalid grouping ve başka entity üzerinde grouping reddedilir; HTTP export aynı grubu taşır. Yeni CI bekleniyor.


## B11.4 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 734a2b24e0d27b2590ad36811683379bb2f62f36. GitHub Actions run 47721869156 / job 146311124527: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri CI kabulünden geçti. Şema 054 değişmedi, migration yok. Panorama'nın tüm filtreleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek tarayıcı görüntüleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
Yeni testler: product grouping iki cariyi tek ürün döneminde toplar; customer grouping ürün/temsilciyi 'Tüm...' etiketiyle gösterir; representative_product grubu cari boyutunu toplar; invalid grouping ve başka entity parametresi reddedilir. HTTP CSV geçerli grouping kabul eder, geçersiz grouping reddeder.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
B11.5 testleri: bütün desteklenen kriterlerin birlikte eşleşmesi; cari kodunun tam eşleşmesiyle M-PER2 kaydının M-PER'e karışmaması; cari filtresinin ürün toplamından önce uygulanması; şirket/rol izolasyonu; geçersiz enum ve yanlış entity reddi; CSV HTTP akışı; lint/build.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
B11.6 testleri: workbook PK imzası, ZIP local entry decompress, workbook sheet ilişkileri, Gruplu sayfa alt toplamı ve 140 TL net satış değeri; HTTP XLSX content-type/PK imzası ve yanlış entity reddi.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 Günlük/Aylık Satış kırılımına kaynak depo kod/ad filtresi eklendi. Fatura doğrudan stok hareketi ve kaynak irsaliye/irsaliye stok hareketi ilişkileri şirket kapsamında eşleştirilir; iade, ters kayıt ve iptal olayları kaynak fatura numarasıyla aynı depoya bağlanır. EXISTS sorgusu olay satırlarını çoğaltmaz. UI + Zod şeması + sunucu rapor filtresi + sentetik fixture testleri güncellendi. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. CI run 47784664046: 346/346 test PASS, lint PASS, build PASS, HTTP 1/1 PASS. Şema 054, migration yok; main/deploy yok. Araç, rut ve tahsilat yöntemi filtreleri veri ilişkileri doğrulanmadığı için kapsam dışı ve açık eksiktir. Gerçek tarayıcı/Panorama ekran karşılaştırması üç çözünürlükte NOT_RUN; ekran TAM değildir.

### Ek HTTP sözleşme testi — 7 Aralık 2026

Commit `9fe1304c0adc316cb3513d1fa2638e6a574e28fc`, run 47785229775: geçerli `warehouse` kriteri HTTP üzerinden kabul edildi; sayısal tip HTTP 400 ile reddedildi. 346/346 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Artifact SHA256: `c0e1071564dea699e201c3a466e41ab4b76b0c4e34ff0ef6a98cb91f7461fc6d`. Ayrıntı: audit/evidence/PANORAMA_B11_8_TEST.md.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak commit 15996fa668d95a41db897149bd211a92e62aef11; CI run 47785937139: 346/346 yerel PASS, lint/build/HTTP 1/1 PASS. Filtre nakit/banka havalesi-EFT/kart/çek/senet seçeneklerini kesinleşmiş Collection.allocations → SalesInvoice eşleşmesiyle uygular; iptal/dağıtılmamış tahsilat hariç, şirket kapsamı korunur. CSV ve iade/ters/iptal kaynak faturası regresyonları eklendi. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md; artifact 16044347749. Şema 054; migration yok. Main/canlı korunur. Panorama görsel karşılaştırması NOT_RUN; 5934 ekran TAM değildir.


## B11.10 — 7 Aralık 2026: lojistik ana veri temeli
Vehicle, Driver, DistributionRoute; migration 055. Şirket kapsamlı kod/plaka tekilliği, aktif/şirket içi referans ve rut durak doğrulaması. CI 47788611483: 349/349 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Görsel kabul NOT_RUN; sevk belgesi bağlantısı ve 5934 lojistik filtreleri açık.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları sevk anında yazılır; rota varsayılan araç/şoför, etkin kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporunda araç plaka/kod, şoför ad/kod ve rut kod/ad filtreleri; iade/ters/iptal kaynak fatura ilişkisi; şirket izolasyonu ve CSV/Excel kapsamı eklendi. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- Araç dönüş kontrolünde fark bulunan lot/seri bakiyeleri için LOJ-013 yetkili teslim alma akışı eklendi. Kullanıcı fiziki teslim teyidi ve en az 10 karakterlik gerekçe vermeden işlem yapılamaz.
- İşlem öncesi kayıtlı dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Yalnız doğrulanmış pozitif bakiyeler kaynak ana depoya normal depo transfer belgeleriyle aktarılır; transfer kimlikleri, kullanıcı, zaman ve gerekçe dönüş kontrolüne yazılır. Tekrar çalıştırma engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; bu iş kapsamında gider bağlantısı açılmadı.
- Kaynak commit: 0279f62be2dab8fa2bb4aef6c2897ce4f669fd4d. CI henüz yeni commit için tetiklenmedi; önceki run 47900440620 eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Bu nedenle test kabulü PASS değildir.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM olarak işaretlenmedi. Main/canlı/deploy korunur.


# B11.30 test kanıtı — araç dönüş stok mutabakatı

- Kaynak commit: 0279f62be2dab8fa2bb4aef6c2897ce4f669fd4d
- CI durumu: NOT_RUN / doğrulanmadı. Run 47900440620, önceki commit 22806dcc8d1ae141917f871eeae0ab3089945b31 için QUEUED kaldı. Yeni commit için Actions run kaydı henüz oluşmadı.
- Bu belge PASS sonucu iddia etmez.

## Test kapsamı
- Fiziki teslim teyidi ve gerekçe zorunluluğu
- Kayıtlı dönüş sayımı ile canlı araç depo bakiyesinin lot/seri/SKT/raf/miktar karşılaştırması
- Pozitif bakiyelerin standart depo transfer belgesiyle ana depoya aktarılması
- Transfer kayıtları, kullanıcı/zaman/gerekçe denetim izi
- Mükerrer mutabakat engeli
- Sayımdan sonra değişen stokta işlemin reddi ve stok hareketi oluşturmama

## Açık kabul
Tam test paketi, lint, üretim derlemesi, HTTP kabulü; 1366×768, 1440×900, 1920×1080 gerçek tarayıcı ekranları ve Panorama referans karşılaştırması.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- LOJ-013 yetkili teslim alma akışı eklendi: fiziki teslim teyidi ve gerekçe zorunlu.
- Dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Doğrulanmış pozitif bakiyeler kaynak ana depoya standart transfer belgeleriyle aktarılır; transfer belgeleri, kullanıcı, zaman ve gerekçe dönüş kontrolünde saklanır. Mükerrer işlem engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; gider bağlantısı açık kalır.
- Son kaynak commit: 9906bb18bd0e19063f0e4fcc87a2cfb7ac5670aa. Önceki Actions run 47900440620, eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Yeni commit için Actions run kaydı oluşmadı; CI PASS değildir.
- Kaynak düzeltmeleri: ekran dosyasındaki literal satır sonları gerçek satır sonuna çevrildi; yeni regresyon testinin fonksiyon importu eklendi. Bunlar test kabulünün yerini tutmaz.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM değildir. Main/canlı/deploy korunur.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- LOJ-013 yetkili teslim alma akışı eklendi: fiziki teslim teyidi sunucu tarafında da zorunlu, ayrıca en az 10 karakterlik gerekçe istenir.
- Dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Doğrulanmış pozitif bakiyeler kaynak ana depoya standart transfer belgeleriyle aktarılır; transfer belgeleri, kullanıcı, zaman ve gerekçe dönüş kontrolünde saklanır. Mükerrer işlem engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; gider bağlantısı açık kalır.
- Son kaynak commit: ee8042634b810fc642c43a08f7af8f606cb56e01. Önceki Actions run 47900440620 eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Yeni commit için Actions run kaydı oluşmadı; CI PASS değildir.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM değildir. Main/canlı/deploy korunur.

## B11.30 kabul düzeltme — 7 Aralık 2026

- Gerçek CI logunda Node modül ayracının önünde literal `\\n` bulunduğu kanıtlandı; `src/lib/vehicle-load.server.js` içinde gerçek satır sonuyla düzeltildi. Ekran JSX satır sonları da gerçek satıra çevrildi ve test importu eklendi.
- Negatif araç stok bakiyesinin mutabakatla ana depoya aktarılmaması için ek regresyon testi eklendi.
- Güncel kaynak SHA: 70d4a1231d962627af6426513149abf070e75dd0. Bu SHA için yeni Actions run görünmüyor. Son doğrulanabilir run 47903710880, eski SHA ee8042634b810fc642c43a08f7af8f606cb56e01 üzerinde FAIL; logda modül ayraç hatası saptandı. Son SHA için test/lint/build sonucu NOT_RUN, PASS iddiası yok.
- Test kodu ve ekran kaynak düzeltmeleri GitHub'da; Panorama gerçek tarayıcı karşılaştırması NOT_RUN. Main/canlı/deploy korunur.

## B11.30 — seri transfer defteri düzeltmesi (7 Aralık 2026)

- CI run 47904928068 gerçek hata kanıtı: seri numaralı kalan stok ana depoya transfer edilirken `warehouseTransfer` aynı seri numarasını transfer_out/transfer_in hareketlerine yeniden gönderiyor; `traceStockMovement` bunu mükerrer seri girişi olarak reddediyordu.
- `src/lib/operations.server.js` düzeltildi: transfer hareketlerinde seri kimliği tekrar gönderilmiyor; mevcut seri defterinden `traceStockMovement` tarafından ardışık hareket olarak devralınıyor. Transfer belgesinde seri numarası korunuyor.
- Regresyon testi ana depoda SN-R1/SN-R2 seri kimliklerinin korunmasını doğruluyor. Negatif stok mutabakatının reddi ve transfer üretmemesi de ayrı testte kapsanıyor.
- Güncel kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f. Bu düzeltmenin CI kabulü henüz alınmadı; son run 47904928068 bu düzeltmeden önce FAIL oldu. Son SHA için PASS iddiası yok.
- Main/canlı/deploy korunur; Panorama gerçek tarayıcı karşılaştırması NOT_RUN.

## CI workflow correction — 7 Aralık 2026

- Run 47905783411 failed before job creation because the new `workflow_dispatch` block was accidentally at YAML top level instead of nested under `on:`.
- Indentation corrected. The next workflow run must be inspected before claiming acceptance.
- Source code SHA remains 67547ec3cfd83d65f958cdb17bbf5f94a059f39f; current commit changes workflow configuration only.

## B11.30 kabul sonucu — 7 Aralık 2026

- Kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f
- GitHub Actions run: 47905726372 — SUCCESS.
- Yerel test paketi: 375 PASS, 0 FAIL.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü (oturum, yetki, tekrar, izolasyon ve kaynak denetimi): 1 PASS, 0 FAIL.
- Kabul artifact: `panorama-acceptance-67547ec3cfd83d65f958cdb17bbf5f94a059f39f` (artifact ID 16097397877).
- Kapsanan kritik regresyon: araç dönüş stok mutabakatı, seri numaralarının transfer sırasında korunması ve negatif stokta aktarımın reddi.
- Bu PASS, kaynak/otomatik kabul kanıtıdır; gerçek tarayıcıda 1366×768, 1440×900, 1920×1080 ekran kontrolü ve Panorama ile görsel/işlevsel ekran karşılaştırması henüz yapılmadı. Ekran TAM olarak işaretlenmedi.
- Son dal başı (belge/CI yapılandırma güncellemeleri dahil): 9925ed4bf5c9052ca35550cd3e490e39eff09a2e. Kaynak kabul edilen SHA yukarıdaki 67547... commitidir.
- Main, canlı ve deploy değiştirilmedi.

## B11.31 — araç yakıt giderinin finansal entegrasyonu (7 Aralık 2026)

- Araç dönüş formunda yakıt tutarı girildiğinde aktif kasa/banka hesabı seçilir. Kasa/banka yazma yetkisi sunucu tarafında zorunludur; yetki yoksa UI gönderimi de engeller.
- Yakıt gideri `Expense` kaydına `transport` kategorisi ve 770 gider hesabıyla yazılır. Aynı transaction içinde kasa/banka çıkışı (`CashMovement`) ve yevmiye fişi (`JournalEntry`) oluşturulur.
- Bütçe kontrolü açıksa masraf merkezi zorunlu; merkez ve bütçe kontrolü mevcut `createExpenseImpl` akışından uygulanır. Yakıt gider fiş numarası dönüş kontrolüne bağlanır ve detay ekranında gösterilir.
- Yakıt tutarı pozitif olup hesap seçilmezse işlem hata verir; işlem transaction içinde olduğundan dönüş sayımı/odometre güncellemesi de geri alınır.
- CI run 47907890394 — SUCCESS; kaynak SHA 64993c7c05c214e273c2ee46992b60c9042e1bad. Yerel testler 376 PASS / 0 FAIL; Lint PASS; üretim derlemesi PASS; HTTP kabulü 1 PASS / 0 FAIL.
- Artifact: `panorama-acceptance-64993c7c05c214e273c2ee46992b60c9042e1bad`, ID 16099338556.
- Gerçek tarayıcı 1366×768, 1440×900, 1920×1080 ekran testleri ve Panorama ile görsel/işlevsel karşılaştırma henüz yapılmadı; ekran TAM olarak işaretlenmedi. Main/canlı/deploy korunur.


## B11.33 — Haftalık dağıtım rutları ve müşteri ziyaret sıklığı (8 Aralık 2026)
- Kaynak: `2f0f95360327e375c142f7bd2f69a212fdead509`; branch `development/panorama-ilk-toplu`; SQLite şema 060. Main/canlı sistem değiştirilmedi, deploy/kurulum yapılmadı.
- Dağıtım rutlarında ISO hafta günleri (1=Pazartesi…7=Pazar), geçerlilik başlangıç/bitiş tarihleri doğrulanır. Eski rotalarda boş gün dizisi geriye dönük uyum için her gün anlamına gelir.
- Rut duraklarında 1–365 gün ziyaret sıklığı ve ilk ziyaret tarihi tanımlanır. Günlük rota plan servisi seçilen tarih için aktif/geçerli rotaları ve sıralı, ziyaret zamanı gelmiş durakları hesaplar; ertelenmiş sıklık duraklarını dışarıda bırakır.
- Plan çıktısı müşteri bazında açık/onaylı siparişlerin kalan satır ve miktarlarını içerir. Tarih, rota ve distribütör filtreleri desteklenir; saat/mesafe optimizasyonu veya harita rotası hesaplanmaz.
- Başarılı/kısmi teslimat teyidi, irsaliyedeki `route_stop_id` ile eşleşen durağın `last_visit_date`, `last_visit_delivery_note_id`, `last_visit_result` ve aktör alanlarını günceller. Başarısız teslimat ziyaret sıklığını sıfırlamaz.
- Rota ve durak ana veri formlarına çalışma günleri, geçerlilik, ziyaret sıklığı ve ilk ziyaret alanları eklendi; boş alanlar temizlenebilir. Şema 060 indeksleri günlük rota ve ziyaret vadesi sorgularını destekler.
- CI run 47926117138 / job 147001812699 SUCCESS: 382/382 yerel test PASS, 0 FAIL; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Artifact ID 16107902368; ZIP SHA-256 `c6d3a5bbdceb78d0b51b981e9bc5f259bd1feaa3205512ae4d82cd363dd87427`.
- Açık: günlük rota planı için kullanıcı ekranı, ziyaret geçmişi liste ekranı, resmi Panorama alan/işlev/görsel karşılaştırması, gerçek tarayıcı ekran kabulü ve harita/mesafe sağlayıcısı entegrasyonu. Bu teslim ekran TAM kabulü değildir.


## B11.34 — Çok adresli müşteri duraklarının sevk eşleştirmesi (8 Aralık 2026)
- Kaynak: `d805d91f4b55007c027c34511a8735ab14c8bf6f`; branch `development/panorama-ilk-toplu`. Main/canlı sistem değiştirilmedi; deploy/kurulum yapılmadı.
- Sipariş oluşturulurken seçilmiş veya cari karttan çözümlenmiş varsayılan teslimat adresinin kimliği `delivery_address_id` olarak saklanır; adres anlık görüntüsü korunur. `SalesOrder.jsonc` şeması güncellendi.
- Sevk sırasında rota durağı müşteri + seçilmiş teslimat adresi ile eşleştirilir. Aynı müşterinin birden fazla adres durağı varsa adresi olmayan sipariş sevk edilmez; yanlış adrese otomatik yönlendirme önlenir. Aynı adresin rotada yinelenmesi de reddedilir.
- Günlük rota planı açık siparişleri adres kimliğine göre doğru durağa bağlar; çok adresli müşterinin siparişleri her durağa kopyalanmaz.
- CI run 47927083355 / job 147005379224 SUCCESS: 383/383 yerel test PASS, 0 FAIL; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Artifact ID 16108197995; ZIP SHA-256 `ec2614af42c2e624927cb27eae33c5dde49d7ae706ac0805179263111407234e`.
- Açık: sipariş/manifesto ekranında rota durağı ve adres rehberinin kullanıcı akışı; günlük rota plan ekranı; Panorama görsel/işlev karşılaştırması ve Chrome çözünürlük kabulü. Ekran TAM değildir.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Günlük rota planında pasif durak ve mükerrer sipariş engeli; yetkili çok müşterili yükleme önizleme API'si, sipariş/satır/durak bağlantıları, FEFO ve kapasite doğrulaması. Önizleme stok/manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Şema 060 değişmedi. Açık: çok siparişli fiili manifesto ve sevk, teslimat/iade/maliyet mutabakatı, gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
