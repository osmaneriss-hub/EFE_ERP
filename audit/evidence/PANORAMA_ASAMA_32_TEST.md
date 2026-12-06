# Aşama 32 — gerçek hedefli SQLite test kanıtı

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`. Node v22.16.0, ayrı mktemp /tmp/efe-stage32-* dizini. Sentetik şirket ve fatura kayıtları, gerçek SQLite ve üretimde kullanılan companyStore modülü. Minimal records/audit_log/closed_periods tabloları; 049 migration doğrudan uygulandı. Tam migration zinciri kullanılmadı. Yerel stock-serial dosyası kopyalama sırasında iki SHA kontrolünde uyuşmadı; test başlatılmadan gerçek GitHub içeriğiyle düzeltildi. Aşağıdaki 7 blob SHA testten önce doğrulandı.

```
565441c2f1990cfcb34c519c27cd396115f7e6b6 src/lib/database.server.js
f2ef21e5f47859c0cec706f988a769883ef3ecea src/lib/deposit-custody.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
af218ce0360ed07a391b9482c21b5d60267473dc src/lib/stock-serial.server.js
75b6a2d0259bb42a64bc2825be49a6802bc5e0af tests/deposit-custody.test.js
e30cde86235e2231dd4f4beaff5736647302b76d migrations/049_deposit_custody.sql
SHA_MATCH=7/7
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-custody.test.js

```
TAP version 13
# Subtest: real company store persists physical issue and partial return with audit and no financial or stock posting
ok 1 - real company store persists physical issue and partial return with audit and no financial or stock posting
  ---
  duration_ms: 18.60324
  type: 'test'
  ...
# Subtest: overissue, excess return, wrong scope, replay mismatch and read-only or role violations are rejected
ok 2 - overissue, excess return, wrong scope, replay mismatch and read-only or role violations are rejected
  ---
  duration_ms: 3.60495
  type: 'test'
  ...
# Subtest: cancelled source keeps balance, permits return but no further issue; explicit rollback removes movement and audit
ok 3 - cancelled source keeps balance, permits return but no further issue; explicit rollback removes movement and audit
  ---
  duration_ms: 2.73046
  type: 'test'
  ...
# Subtest: unique migration prevents duplicate request within company
ok 4 - unique migration prevents duplicate request within company
  ---
  duration_ms: 1.694753
  type: 'test'
  ...
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 130.220803
NODE_EXIT=0
```

Gerçek store create/audit, 4 teslim 1 geri alma -> 3 açık; kaynak 10, kalan teslim 6. Aynı istek kimliği tekrarında aynı kayıt, farklı içerik reddi; başka şirket ve yanlış cari, rol, salt okunur, fazla teslim/iade ve kesirli adet reddi. İptal faturasına yeni teslim yok; açık emanet korunur, fiziksel geri alma mümkündür. Açık transaction içinde geri alma kaydı ve audit ROLLBACK ile yok oldu. İndeks aynı şirkette mükerrer request id engeller. Testte stok, kasa ve yevmiye kaydı oluşmadığı da kontrol edildi. Önceki testler bu tur yeniden çalıştırılmadı.

Resmi Panorama referansı: https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html (erişilen kılavuz, 6 Aralık 2026). Ayrı depozito iade faturası, depo, hareket tipi, müşteri/temsilci, ürün kod/barkod, miktar, birim, seri no ve iade nedeni işlevleri bulunur. Bu aday yalnız müşteri bazlı elle teyit edilen fiziksel emanet hareketi; kaynak kesin satış faturası ve tarihsel doğrudan depozito ilişkisi, aynı bileşen birimi, tam sayı, kümülatif teslim üst sınırı, iade açık emanetle sınırlı. İade faturası, depo/lot/seri, mali depozito, stok ve cari muhasebe işlemi değildir. Seri takipli bileşene yeni teslim engellenir. Eski snapshot olmayan satır sayısı; iptal/kaynak eksikliği ve geçersiz miktar uyarıları. Hatalı manuel teyidin ayrı ters kayıt düzeltmesi, eski açılış bakiyesi, kaynak satırın sonradan silinmesi/değişmesi halinde düzeltme, diğer belge kanalları ve gerçek Panorama iade faturası işlevleri açık. Ürün birimi veya etkinliği güncel değişirse sunucu teslimi reddeder; liste uygunluk düğmesi bunu önceden tam doğrulamaz. Tarih sunucunun bugünü; bağımsız mali dönem kaydı değil. API adminWrite transaction/idempotency middleware gerçek HTTP üzerinden NOT_RUN; testte gerçek SQLite transaction elle açıldı. Tam 001–049 migration zinciri, Zod/API, UI/CSV, build/lint, Chrome, performans ve tüm ERP kabulü NOT_RUN. Proje Node >=22.22.0, izole test 22.16.0. Ana şartname yeniden açıldı, ilgili ve kalan bölümler üzerinden incelendi; ilk uzun çıktı kesildiğinden tam metnin yeniden okunduğu doğrulanmadı. Gerçek EFE ekran görüntüsü 0, Panorama referans görseli alınmadı; görsel/işlevsel eşdeğerlik DOĞRULANAMADI. Yeni aday 049, son bilinen canlı 043; main ve canlı veriler korunur.
