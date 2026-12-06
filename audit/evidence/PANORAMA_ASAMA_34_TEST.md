# Panorama Paket 01 — aşama 34 gerçek SQLite test kanıtı

Kaynak: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`. Node v22.16.0, ayrı /tmp/efe-stage34-* ES module dizini. Gerçek companyStore ve in-memory SQLite, sentetik kayıtlar. 049–051 migration minimal records/audit_log/closed_periods tablolarında. Önceki aşamanın yerel kaynakları kopyalandı, adayla karşılaştırıldı. Testten önce git hash-object değerleri GitHub blob SHA ile birebir doğrulandı:

```
8fbda6c5c899d81e5aab445f0095f7aed4762846 src/lib/database.server.js
7abc38d0d82af929c021833460596ab8586085c1 src/lib/deposit-stock-link.server.js
2bda47047833a70c6e79ced45cc5a650d03e8d2d tests/deposit-stock-link.test.js
98b8213a4566d1230f503c9d972c54f90175e302 migrations/051_deposit_stock_link.sql
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
af218ce0360ed07a391b9482c21b5d60267473dc src/lib/stock-serial.server.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
f47cde33c5ce498d047b809f9bd683bf3741474d src/lib/deposit-custody.server.js
48ae126452bf609d784920707e100523d9b2eebd tests/deposit-custody.test.js
e30cde86235e2231dd4f4beaff5736647302b76d migrations/049_deposit_custody.sql
dc44cdd00dd5e7015553815eec64c63472d77a61 migrations/050_deposit_custody_reversal.sql
SHA_MATCH=11/11
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-custody.test.js tests/deposit-stock-link.test.js

```
TAP version 13
ok 1 - real company store persists physical issue and partial return with audit and no financial or stock posting
ok 2 - overissue, excess return, wrong scope, replay mismatch and read-only or role violations are rejected
ok 3 - cancelled source keeps balance, permits return but no further issue; explicit rollback removes movement and audit
ok 4 - unique migration prevents duplicate request within company
ok 5 - correction reverses a return then issue, retains originals and prevents repeated correction
ok 6 - correction uses original identity even after invoice cancellation, rollback and tenant checks
ok 7 - migration makes original records immutable and reversal identity unique within company
ok 8 - direct exact stock evidence links once, with audit, without stock or accounting writes
ok 9 - ambiguous invoice, wrong party, role, reversed custody and rollback are rejected or preserved
ok 10 - immutable link remains historical after custody reversal, unique constraints protect both sides
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 147.667288
NODE_EXIT=0
```

7 önceki regresyon, 3 yeni test. Gerçek companyStore yazma ve audit, elle BEGIN IMMEDIATE/ROLLBACK. Sentetik stok kayıtlarından doğru şirket/cari/fatura/satır/ürün/birim/miktar ve depo/raf/lot alanlarıyla aday çıkar; farklı satır, miktar, irsaliye türü, raf, seri ve şirket dışlanır. Aynı fatura numarası birden fazla belgede bulunursa eşleştirme yok. Tam stok çıkışı tek emanet teslimine bağlanır. İstek tekrarı idempotent; stok kimliği başka emanet kaydında tekrar kullanılamaz. Kaynak emanet ters kayıt olursa tarihsel bağ korunur. Unique indeks ve update/delete trigger test edildi. Yeni stok, kasa ve fiş kaydı üretilmedi. Gerçek stok üretim yolu bu testte çalışmadı; sentetik stok satırları kullanıldı. Bu bir mutabakat/izleme bağlantısıdır; fiziksel teslimin bağımsız kanıtı veya parasal depozito değildir.

Karar ve açık işler: yalnız doğrudan satış faturası çıkışı, aynı kesin faturada ayrı ambalaj satırı ve tarihsel birim bilgisi, tam tekil miktar, yönetici, elle gerekçeli seçim. İrsaliye, geri alma stok girişi, seri takipli, çoklu lot/taksimli eşleştirme, hatalı bağlantıyı denetimli iptal/yeniden bağlama ve sonraki fatura/stock iptali durumunun otomatik doğrulaması henüz yok. Eski kaynak ve birim bilinmiyorsa eşleştirme yapılmaz. Kaydedilen bağlantı silinmez; ters emanet kaydından sonra bile tekrar kullanılamaz. Depo ve raf adları kaynak kayıttan, eksikse mevcut rehberden okunur. Yeni depozito iade faturası, depo stoğu sarfı, mali depozito ve muhasebe entegrasyonu YOK. Gerçek API/Zod/adminWrite middleware, JSX, tarayıcı, build/lint, tam 001–051 migration zinciri, yedek/geri yükleme, performans ve gerçek satış entegrasyonu NOT_RUN. Proje Node >=22.22.0; izole test 22.16.0. Ana şartnamenin güncel 25 bölüm başlıkları kontrol edildi; tamamı bu tur yeniden okunmadı. Resmi DepozitoIade.html referansı önceki çalışmadan korunur; yeni resmi görsel/gerçek EFE ekranı yok; kesin ekran kabulü DOĞRULANAMADI. Aday SQLite 051, son bilinen canlı 043. Canlı veri kullanılmadı.
