# Panorama aşama 12 — hedefli gerçek test kanıtı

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
