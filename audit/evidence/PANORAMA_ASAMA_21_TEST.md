# Panorama Paket 01 — aşama 21 gerçek hedefli test kanıtı

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Taban: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`. Node v22.16.0, izole geçici ES module dizini, gerçek in-memory SQLite. Sentetik veri kullanıldı. GitHub blob SHA ile yerel dosyalar git hash-object üzerinden birebir doğrulandı; fark olsaydı test duracaktı.

```
27607d411942868a8bc0fa411851f6ead12677bd src/lib/related-records.server.js
e2dbb227dd3f534d02e8bdba4512355da8f2ce86 src/lib/related-records.js
a926a849caf58f18abc386541958443a6aa3d4dc src/lib/sales-grid.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
a890daed67f2be71b86bc8c00a2e5347d301d2a1 scripts/panorama-related-smoke.mjs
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
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 151.165058
```

Sekiz mevcut SQLite regresyonu ve iki yeni SQLite bağlam testi. Seçili ürün kalemleri diğer ürünlerden ayrıldı; belge toplamı değişmedi; cari bağlamında izinli bütün kalemler korundu; satın alma yetkisi olmayan satış kullanıcısı reddedildi; tedarikçi snapshot'ında yalnız izinli alanlar döndü. Bu testler gerçek veritabanı sorgu motorunu kullanır, tam ERP HTTP / JSX / Chrome / store / yazma işlemi / migration / build / lint kabulü değildir. Node proje gereksinimi >=22.22.0; izole ortam 22.16.0.

Resmi Panorama ürün ve müşteri yardım sayfaları metin düzeyinde yeniden erişildi: https://yardim.univera.com.tr/Help/tr-TR/Urun.html ve https://yardim.univera.com.tr/Help/tr-TR/Musteri.html. Gerçek ERP görseli 0; resmi görselin piksel/yerleşim karşılaştırması NOT_RUN. EFE ekran ve bağlam eşdeğerliği henüz DOĞRULANAMADI. Ürün ve cari kartındaki bağımsız belge sekmeleri mevcut sorgu ve izinlere bağlandı. İzinli belge detayları ürün id'si ile ayrılır; kaynak belge toplamları aynen gösterilir. Bağımsız kart rotası, gerçek belge açma ve modüller arası yazma zinciri bu aşamada eklenmedi. Kesin ekran kabulü 0/446.
