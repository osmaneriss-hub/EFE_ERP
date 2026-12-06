# Panorama aşama 10 — hedefli test kanıtı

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
