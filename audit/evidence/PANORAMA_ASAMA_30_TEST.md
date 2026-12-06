# Panorama Paket 01 — aşama 30 gerçek hedefli test kanıtı

Kod: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`; taban: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`. Node v22.16.0, /tmp/efe-a30 izole ES module dizini. İki gerçek Node birim testi sentetik store fixture ile, üçüncü test gerçek in-memory SQLite ile. Dört dosya testten önce git hash-object ile GitHub blob SHA değerlerine karşı doğrulandı.

```
ad3c7a90d8609b56e9d854ad4d00bac384a53e71 src/lib/product-composition.server.js
72f0b4806ad818fb80a5974ed69ca39a8e21d769 tests/product-composition.test.js
129c10bf597ebcce189e73f87ae2889a1e869fec migrations/048_product_composition.sql
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
GITHUB_BLOB_SHA_MATCH=4/4
```

Komut: node --disable-warning=ExperimentalWarning --test tests/product-composition.test.js

```
TAP version 13
# Subtest: composition saves and exposes forward and reverse identity
ok 1 - composition saves and exposes forward and reverse identity
  ---
  duration_ms: 3.374863
  type: 'test'
  ...
# Subtest: cycles, invalid quantities and missing products are rejected
ok 2 - cycles, invalid quantities and missing products are rejected
  ---
  duration_ms: 1.294077
  type: 'test'
  ...
# Subtest: migration enforces unique company and relation pair
ok 3 - migration enforces unique company and relation pair
  ---
  duration_ms: 5.277319
  type: 'test'
  ...
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 113.112158
NODE_EXIT=0
```

Fixture: ileri ve ters ilişki, güncelleme, mükerrer ve kimlik değişikliği reddi; farklı ilişki türlerini kapsayan döngü, kendine bağ, kesirli depozito miktarı, bulunamayan/pasif ürün. SQLite: 048 migration indeksleri minimal records tablosunda uygulandı; aynı şirket ve ilişki üçlüsü mükerrer reddedildi, farklı şirket ve farklı tür ayrı kayıt kabul edildi. Gerçek şirket store yazması, audit, rollback/idempotency, tam 001–048 migration zinciri, API/Zod, JSX/Chrome, build/lint ve performans NOT_RUN. Önceki regresyonlar bu tur yeniden çalıştırılmadı. Node proje şartı >=22.22.0; izole test 22.16.0. Yeni model sadece ana veri tanımıdır; otomatik fatura, depozito tahsilatı/iadesi, stok sarfı, paket üretimi, muhasebe, tarihsel belge snapshot ve cari depozito bakiyesi YOK. Ürün tipleri ayrı model olarak eklenmedi. Etkinlik kontrolü yalnız iki bağlı kart ve ilişki durumudur, tam operasyonel uygunluk değildir. Ana şartname 25 bölümünün metni üç parçada açılıp incelendi. EFE gerçek görseli 0; yeni resmi Panorama görseli alınmadı; görsel ve tam işlev kabulü DOĞRULANAMADI. Kesin ekran kabulü yok. Canlı kayıt değiştirilmedi.
