# Panorama Paket 01 — aşama 22 hedefli gerçek test kanıtı

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`, taban: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`. Node v22.16.0, /tmp/efe-a22 izole ES module dizini, gerçek in-memory SQLite ve sentetik kayıtlar. Yerel dosya git hash-object değerleri, GitHub blob SHA değerleri ile karşılaştırıldı; eşleşme 5/5.

```
e37c96809391e0a11eefc6d4f8e6994489373148 src/lib/related-records.js
813740f17f700a9a6e5429f9a92e2fd93f2df90a src/lib/related-records.server.js
5a2cc0825f4f589baa5f0f01203ee042dd942d88 scripts/panorama-related-smoke.mjs
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
```

Komut: node --disable-warning=ExperimentalWarning --test scripts/panorama-related-smoke.mjs

```
GITHUB_BLOB_SHA_MATCH=5/5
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
1..11
# tests 11
# suites 0
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 185.499998
```

İlk komutun shell/pipeline çıkışı 1 olarak raporlandı; Node test özeti 11 PASS idi. Ayrı doğrudan tekrar çalıştırmada Node çıkış kodu kesin olarak doğrulandı:

```
1..11
# tests 11
# suites 0
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 124.935197
NODE_EXIT=0
```

Yeni SQLite testi gerçek kayıt sorgusu kullanır: doğru alış siparişi-fatura-iade-fiș bağı, yanlış cari ve şirket dışlama, yanlış ürün satırı ve geçersiz satır indeksinin ürün bağlamında dışlanması, muhasebe kaynağı ve rol denetimi. Fatura ve cari iade geçmişi mevcut kayıtları gösterir; ürün aidiyeti ispatlanamayan eski iade satırları yalnız ürün geçmişinden dışlanır. Satın alma yetkisi olmayan satış rolü, muhasebe yetkisi olmayan satın alma rolü ve başka şirket erişimi reddedildi. On eski gerçek SQLite regresyonu da geçti.

JSX, gerçek tarayıcı gezinmesi, Zod/HTTP, tam build/lint, gerçek ERP yazma/geri alma, migration zinciri ve performans kabulü NOT_RUN. Tam proje Node >=22.22.0, hedefli ortam 22.16.0. Resmi Panorama referans görselleri bu tur yeniden alınmadı. Gerçek EFE ekran görüntüsü 0; görsel eşdeğerlik DOĞRULANAMADI. Kaynak adaydır; kesin ekran kabulü yok. Yeni SQL migration veya mali kayıt oluşturulmadı, canlı veri kullanılmadı.

Bağlam: ürün/cari kartı → alış iadesi; alış siparişi ↔ alış faturası ↔ alış iadesi → kaynak muhasebe fişi. Mevcut satış zincirinde de bağlı kayıtlar görünümü iki ek seviyeye kadar açılabilir. Alt belge kendi izinli kayıtlarını gösterir; üst ürün filtresi devredilmez ve bu durum UI metninde açıklanır. Ayrı belge düzenleme rotası değil, salt okunur ilişkili kayıt gezinmesidir.
