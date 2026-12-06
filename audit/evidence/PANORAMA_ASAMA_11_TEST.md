# Panorama aşama 11 — hedefli test kanıtı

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
