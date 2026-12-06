# Panorama Paket 01 — aşama 18 gerçek hedefli test kanıtı

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`, taban `0f29cd0fc365a237e6b669f9cc15ec403b741fad`. Node v22.16.0; izole geçici ES module dizini; gerçek in-memory SQLite, sentetik kayıtlar. GitHub blob SHA doğrulandı (6/6). İlk aktarımda permissions.js satır sonu/yerleşimi SHA farkı nedeniyle test öncesi durdu; düzeltildi ve 6 dosya birebir eşleşti.

```
b1f15db3a9caca7a632b9f09ba3d15dcd9a10c17 src/lib/master-grid.js
1a12d211b3c794853b8ce5b425fba5c339cf9232 src/lib/master-grid.server.js
3489a9bc7eacec4e6afa592ad1cfbd92f0ed280a src/lib/catalog-groups.js
5ae04119a92afe0ec5f1d065f592da8f87f789ca src/lib/grid-tools.js
f2c22e1379c7809f0a6a8fdf3ca4ee955c4a074a tests/master-grid.test.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
```

Komut: `node --disable-warning=ExperimentalWarning --test tests/master-grid.test.js`

```
TAP version 13
ok 1 - full master search, joined definitions, stable pages and company isolation
ok 2 - sales scope excludes inactive, cost, hidden classifications and secret data
ok 3 - party filters and admin edit data, definition parents, invalid SQL keys
ok 4 - advanced filters combine search, exact filter, numeric range and export scope
ok 5 - saved advanced views retain allowed criteria and drop invalid or out-of-scope rules
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1865.904377
```

İlk dört test gerçek SQLite (önceki üç regresyon + yeni birleşik filtre; 5205 kayıt, şirket/rol kapsamı, yetkisiz maliyet koşulu reddi, filtreli aktarım satırları ve boş metin sayısal aralık dışında). Beşinci test gerçek görünüm normalizasyon kodu. CSV veri batch testi HTTP indirme kabulü değildir. API validator, tarayıcı depolaması, JSX ve gerçek ERP çalıştırılmadı. Node tam proje şartı >=22.22.0; eldeki ortam 22.16.0. Tam lint/build/HTTP/Chrome/migration/iş akışı kabulü NOT_RUN. EFE ERP gerçek görüntüsü 0; yeni resmi Panorama görüntüsü bu tur alınmadı: DOĞRULANAMADI. Kullanıcı verisi kullanılmadı. Kesin ekran kabulü 0/446.
