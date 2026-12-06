# Panorama Paket 01 — aşama 20 hedefli test kanıtı

Kod commit `446405b95c43e206007b8764884a9c2464ffa6eb`, taban `afe0e004b2226cac5656e8a11ebef291be2a96d3`. Node v22.16.0, /tmp/efe-a20 izole ES module dizini, sentetik kayıtlar. Gerçek SQLite liste kapsam sorgusu; store, tanım ve saveCard yazma kısmı fixture. GitHub'dan alınan 6 kaynak/test dosyası yerel git hash-object ile doğrulandı; fark varsa test çalıştırılmayacak şekilde kontrol edildi.

```
ba856d2b70355ade8176f9bdf7cd6a02bd9c01e6 src/lib/master-list-bulk.server.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
3489a9bc7eacec4e6afa592ad1cfbd92f0ed280a src/lib/catalog-groups.js
b1f15db3a9caca7a632b9f09ba3d15dcd9a10c17 src/lib/master-grid.js
1a12d211b3c794853b8ce5b425fba5c339cf9232 src/lib/master-grid.server.js
a288b1af214fc53108ad455bdeb271e1476ec499 tests/master-list-bulk.test.js
```

Komut: node --disable-warning=ExperimentalWarning --test tests/master-list-bulk.test.js

```
GITHUB_BLOB_SHA_MATCH=6/6
TAP version 13
# Subtest: direct list classification verifies filter and version before batch
ok 1 - direct list classification verifies filter and version before batch
  ---
  duration_ms: 5.147721
  type: 'test'
  ...
# Subtest: direct list batch changes only selected cards with audit reason
ok 2 - direct list batch changes only selected cards with audit reason
  ---
  duration_ms: 3.598055
  type: 'test'
  ...
1..2
# tests 2
# suites 0
# pass 2
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 91.325076
```

Gerçek SQLite ve fixture yazma testi: filtre dışı, başka şirket, eski updated_date, mükerrer seçim, satış rolü ve yanlış tanım türü reddedildi; seçilen tek kartın patch'i, batch id ve gerekçe doğrulandı; tekrar aynı tanım no-op reddedildi. Cari yolu, gerçek companyStore ve saveCatalogMaster, adminWrite transaction/rollback/idempotency, gerçek audit kaydı, Zod/HTTP, React ve tam ERP kabulü NOT_RUN. Eski grup testleri bu tur yeniden çalıştırılmadı. İlk marker eşleştirmesi çoklu bulunma nedeniyle yazmadan durdu; düzeltilmiş aday oluşturuldu. Gerçek görsel 0, yeni resmi Panorama görsel karşılaştırması NOT_RUN. Tam proje Node >=22.22.0, hedefli ortam 22.16.0. Canlı veri kullanılmadı.

Bağlam: URN-001/CRM-001, görünür sayfa ve seçilen gerçek id/updated_date → ön inceleme → tanım rehberi ve gerekçe → adminWrite → masterGroupMemberIds → saveCatalogMaster → CatalogBulkChange ve kart denetim metadata. Ürün/cari ekranındaki doluluk, işlev ve iş akışının Panorama eşdeğerliği tam ekran kabulü olmadan ileri sürülmez.
