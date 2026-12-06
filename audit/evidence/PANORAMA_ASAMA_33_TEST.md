# Aşama 33 — gerçek SQLite ters kayıt test kanıtı

Kaynak: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`. Node v22.16.0; ayrı /tmp/efe-stage33-* dizini. Gerçek companyStore ve in-memory SQLite, sentetik kayıtlar; minimal records/audit_log/closed_periods tabloları. 049 ve 050 migration doğrudan çalıştırıldı. GitHub blob SHA değerleri yerel git hash-object ile testten önce birebir karşılaştırıldı:

```
f47cde33c5ce498d047b809f9bd683bf3741474d src/lib/deposit-custody.server.js
565441c2f1990cfcb34c519c27cd396115f7e6b6 src/lib/database.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
af218ce0360ed07a391b9482c21b5d60267473dc src/lib/stock-serial.server.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
48ae126452bf609d784920707e100523d9b2eebd tests/deposit-custody.test.js
e30cde86235e2231dd4f4beaff5736647302b76d migrations/049_deposit_custody.sql
dc44cdd00dd5e7015553815eec64c63472d77a61 migrations/050_deposit_custody_reversal.sql
SHA_MATCH=8/8
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-custody.test.js

```
TAP version 13
ok 1 - real company store persists physical issue and partial return with audit and no financial or stock posting
ok 2 - overissue, excess return, wrong scope, replay mismatch and read-only or role violations are rejected
ok 3 - cancelled source keeps balance, permits return but no further issue; explicit rollback removes movement and audit
ok 4 - unique migration prevents duplicate request within company
ok 5 - correction reverses a return then issue, retains originals and prevents repeated correction
ok 6 - correction uses original identity even after invoice cancellation, rollback and tenant checks
ok 7 - migration makes original records immutable and reversal identity unique within company
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 192.890953
NODE_EXIT=0
```

Dört önceki regresyon ve üç yeni test. Teslim 4, geri alma 1; teslimin önce ters kaydı negatif bakiye nedeniyle reddedilir. Önce geri alma ters kaydı, sonra teslim ters kaydı ile net teslim/geri alma/açık 0, kalan kaynak kapasitesi 10. Dört tarihsel kayıt ve dört audit korunur. Tekrar idempotent; farklı istek içeriği ve ikinci ters kayıt reddedilir; ters kaydın tekrar ters kaydı yasak. İptal faturasında hareket kimliğine dayalı düzeltme, şirket/cari/rol denetimi ve transaction rollback; SQLite trigger asıl hareket update/delete işlemini engeller, unique indeks ikinci ters kayıt engeller. Birim değişmiş kaynakta yeni normal hareket engeli ve rapor uyarısı kaynak düzeyinde eklendi; birim değişikliği, kayıp kaynak, geniş veri ve eşzamanlı HTTP bu tur ayrı test edilmedi. Ters kayıt tamamı içindir; kısmi düzeltme ve ters kaydın iptali yok. Düzeltme güncel fiziksel teyit defterine aittir; gerçek stok/mali hareket veya depozito iade faturası üretmez. Eski kayıtlara veri güncellemesi uygulanmadı; migration 050'de yalnız indeks/trigger. Triggerın yedek geri yükleme, veri düzeltme/taşıma prosedürleriyle uyumluluğu ve tam 001–050 zinciri NOT_RUN. Gerçek API/Zod/middleware, UI/CSV, build/lint, tarayıcı, performans ve tam ERP kabulü NOT_RUN. Proje Node >=22.22.0; hedefli ortam 22.16.0. Ana şartname 25 bölüm üç parçada açılarak okundu. Önceki resmi DepozitoIade.html referansı korunur, bu tur yeniden görsel alınmadı. EFE gerçek ekran görüntüsü 0, Panorama görsel karşılaştırması DOĞRULANAMADI. Kesin ekran kabulü 0. Aday SQLite 050, son bilinen canlı 043. Canlı veri kullanılmadı.
