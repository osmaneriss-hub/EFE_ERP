# B01 gerçek hedefli test kanıtı

Kaynak b5e314a8f31f7d12b9080015e80a3d84ae42f48b; taban 65a3e16dd15bc92a989d5e41980725efd489490b. İzole /tmp/efe-b01, Node v22.16.0; node --test tests/shared-record-grid.test.js tests/customer-bank.test.js.

```
ok 1 - assignment lifecycle, duplicate and stale revision
ok 2 - invalid customer, account, bank and user rejected
ok 3 - DBS requires explicit active matching assignment; transfer remains unchanged
ok 4 - nine shared profiles are explicit and existing role scope remains enforced
ok 5 - SQLite search, total, clamped page and role-safe full export
ok 6 - common saved views preserve column order without adding unsupported advanced filters
ok 7 - DBS guide excludes other customers, transfer assignments and stale bank bindings
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 269.737554
```

13/13 yerel git hash-object / GitHub blob eşleşmesi:

- 3489a9bc7eacec4e6afa592ad1cfbd92f0ed280a src/lib/catalog-groups.js
- 02cc5f88de31dfe0d1306ba286f18a980423e56d src/lib/customer-bank.js
- 22e551758f108fb0b00869608c04d45f723e2d4f src/lib/format.js
- 9b4c1a738dec848a6e2abe227ccc9bca9e50c96f src/lib/grid-column-layout.js
- 1f2e329d75a4b7d9f7e720bd75b6afbcf54f11f9 src/lib/grid-tools.js
- 0e8944972ae68622448c741305da44f154fef397 src/lib/master-grid.js
- 617ed621578aa006f64b7d78215fa539b53f864a src/lib/permissions.js
- bb84acb8366654c8ce4d1bcd07c0570a656b040a src/lib/purchase-grid.js
- e688c38d20848348c7aa166d0217855cb2628675 src/lib/purchase-grid.server.js
- 0f06af5c2e347a0ad21bbe64283ab9ad4b119004 src/lib/sales-grid.js
- be897114ae4c1143bcd42ea7e15f790ea7991d55 src/lib/shared-record-grid.js
- 85adaa7d2d961336d7b512c1c36687519066474c tests/shared-record-grid.test.js
- ec059a47d9f68fb7c0edcdfb44557137fa50c3ac tests/customer-bank.test.js

Test gerçek minimal SQLite veritabanında 2200 aynı şirket satırı ve 1 diğer şirket satırı ile sorgu/aktarımı sınar. 2048+152 satır, yanlış şirket hariç, gizli kolon export edilmiyor. HTTP CSV akışı, UI ve gerçek ERP schema testi değildir. Diğer fixture testler gerçek iş kuralı fonksiyonlarını kullanır. 9 model profilinin rol alanları, 2 yanlış rol, Türkçe IŞIK, Evet filtresi, sayfalama, izinli kolon ve DBS filtre sınanır. 9 rota kaynakta RecordScreen üzerinden bağlanmış olarak kontrol edildi. Ana veri dışındaki gelişmiş çoklu filtre, özel ekranlar, kartların tüm işlevleri açık. Kaynakta yeni liste profilleri mevcut liste/CSV API'sinin salesGridFields genişletmesiyle yeniden kullanılır, veri erişim yetkisi genişletilmez. Kullanıcı tarafından özel kolon düzeni seçilmezse ana veri dışı önceki layout korunur. Gerçek tarayıcı uyumluluğu doğrulanmadı. Ana şartnamenin tümü bu tur yeniden okunmadı; mevcut envanter ve ilgili ortak ekran/liste şartları esas. Resmi web referansı yeniden açılmadı.

NOT_RUN: tam ERP regresyonu, build, lint, HTTP, migration, React, ekran görüntüsü ve Panorama görsel karşılaştırması; GitHub Actions henüz doğrulanmadı. Aday 053; main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı. Canlı veri/ara kurulum yok.

## B01 — GitHub Actions toplu kabul

CI tanımı commit `94498ea8ebf27e23ee5cc342d8cedf6ebca2a298`, `.github/workflows/panorama-toplu-kabul.yml`. Sadece development/panorama-ilk-toplu kaynak değişiklikleriyle tetiklenen, salt okunur depo erişimli, Ubuntu/Node 22, npm ci ve npm run acceptance; canlı dağıtım ve üretim erişimi yok. Önceki çalışmayı iptal eden concurrency, 25 dakika üst sınır, kabul logu artifact 14 gün. İlk push sorgusunda workflow run dönmedi: CI sonucu NOT_VERIFIED, tam kabul NOT_RUN. İş akışı yapılandırıldı ancak tetiklenme/runner/izinler henüz doğrulanmadı. GitHub Actions kullanımı depo planının runner dakika kotasına tabidir. CI veya gerçek ekran kabulü olmadan TAM yok.
