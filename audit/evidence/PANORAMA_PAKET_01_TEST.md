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
