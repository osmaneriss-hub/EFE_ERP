# A46 — müşteri banka ataması ve DBS taslak kontrolü

Kaynak: 6411df0f5937fd80020bb61f0873245a7665d0c4; taban: 5c4c66a24204be4f9fb9350840eb4582eeacc09a.

Node v22.16.0, /tmp/efe-a46, node --test tests/customer-bank.test.js.

```
ok 1 - assignment lifecycle, duplicate and stale revision
ok 2 - invalid customer, account, bank and user rejected
ok 3 - DBS requires explicit active matching assignment; transfer remains unchanged
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 115.313364
```

Yerel git hash-object ve GitHub fetch_file eşleşti:
- 100a41e31fb3dc1ac88ad4974396fb5a800a8c74 src/lib/customer-bank.js
- ec059a47d9f68fb7c0edcdfb44557137fa50c3ac tests/customer-bank.test.js

SHA_MATCH=2/2. Testler fixture store; gerçek SQLite/HTTP/UI testi değildir. A45 /tmp/efe-a45 node --test tests/bank-master.test.js tekrar 3/3 PASS, duration_ms 145.231667, iki A45 blob SHA değerleri de doğrulandı. Diğer önceki testler tekrar çalıştırılmadı.

Resmi referanslar 06.12.2026: https://yardim.univera.com.tr/Help/tr-TR/MusteriHesap.html ; https://yardim.univera.com.tr/Help/tr-TR/DBSTahsilat.html ; https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html .

Kararlar: şirketin bankaya bağlı etkin TL hesabı müşteriye atanır; gerçek müşteri banka hesabı/şube veya DBS sözleşmesi değildir. Yeni atama aktif; pasif/aktif geçişte gerekçe ve revision. Eski atama fiziksel silinmez. DBS taslağında seçili hesap için müşteri/banka/hesap ilişkisi kontrol edilir; hesap yoksa eksik taslak mümkündür. Havale ataması bilgi amaçlı; mevcut ödeme sistemine müdahale edilmedi. Ekranda DBS hesapları henüz müşteriye göre süzülmez, sunucuda reddedilir. Kayıtlar genel records modeline eklenir, transaction/audit middleware mevcut; gerçek entegrasyon test edilmedi. Ayrı Finans menüsü, banka şubeleri, gerçek sözleşme/limit, banka API ve ortak ticari belge entegrasyonu açık. Atama paneli aktif müşterileri listeler, pasif müşteri atamalarının yönetimi açık. Hesap/banka ataması değişirse DBS taslağı yeniden doğrulanır. Ana şartnamenin tamamı bu tur tekrar okunmadı.

NOT_RUN: tam ERP test, lint, build, HTTP, gerçek SQLite şirket izolasyonu, audit, migration, tarayıcı ve görsel kabul. Aday SQLite 053, yeni migration yok. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce. Canlı veya ara kurulum yok.
