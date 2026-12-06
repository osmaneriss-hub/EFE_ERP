# Aşama 35 — hedefli gerçek test kanıtı

Kaynak: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`. İlk kaynak aday: c239405ffbb254712cd3c79e32ed0f857a7f1d02. Node v22.16.0, /tmp/efe35 izole ES module dizini. Aşağıdaki üç dosya yerelde oluşturuldu ve gerçekten çalıştırıldı; sonrasında GitHub blob SHA ile karşılaştırıldı. Son kaynak commit yalnız sunucu hata mesajı uyumluluğunu değiştirir; test edilen üç blob değişmez.

```
94076751bb8ba20d5f280ebbe1a33c8ec471d39f src/lib/deposit-stock-policy.js
4165ab04e63130742bb8efcbc70d6cea0630dad6 tests/deposit-stock-policy.test.js
201a23e96dc044552f9bf7ff99dddc1c9999b736 migrations/052_deposit_stock_link_cancel.sql
SHA_MATCH=3/3
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-stock-policy.test.js

```
TAP version 13
# Subtest: return needs exact posted return, source issue, line and quantity
ok 1 - return needs exact posted return, source issue, line and quantity
  ---
  duration_ms: 2.261885
  type: 'test'
  ...
# Subtest: remaining quantity and dependent cancellation guard
ok 2 - remaining quantity and dependent cancellation guard
  ---
  duration_ms: 0.641055
  type: 'test'
  ...
# Subtest: SQLite cancellation keeps history and releases only cancelled active pairs
ok 3 - SQLite cancellation keeps history and releases only cancelled active pairs
  ---
  duration_ms: 6.088407
  type: 'test'
  ...
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 102.643155
```

İki saf iş kuralı testi ve bir gerçek in-memory SQLite migration testi (minimal records tablosu ve 051'deki iki eski unique indeksin eşdeğeri). Gerçek companyStore, mevcut tam 051 migration, HTTP ve eski 10 test bu tur çalıştırılmadı. Yeni SQL, aktif bağlantıda emanet/stok tekilliğini korur; ayrı, değişmez iptal kaydıyla tarihsel bağlantı saklanır ve aktif çift serbest kalır. Aktif bağlı geri alma ilişkisi varken çıkış bağlantısı iptal edilemez. Geri alma adayı yalnız aynı fatura/cari/ürün/birim ve mevcut aktif çıkış bağlantısı, kaynak çıkış kimliği, kesin iade, tekil iade belge no, ayrı fatura satırı, eşit tam miktar ve bağlı çıkışın kalan kapasitesi üzerinden seçilir. Depo/raf/lot kontrolü mevcut sunucu akışında korunur; seri, irsaliye ve çoklu lot kapsam dışı. Kaynak stok çıkışının sonraki değişikliği veya iptali otomatik mutabakat kapsamında değil. İptal mali veya stok ters kaydı değildir, ambalaj emanet bakiyesini değiştirmez. 051'in eski değişmezlik triggerları ve request unique indeksi korunur. 052 iptal/aktif çift korumaları test edildi; tüm migration ve yedek geri yükleme kabulü yok.

Tespit edilen önceki entegrasyon hatası: DepositCustodyPanel, correctDepositCustody fonksiyonunu import ediyordu fakat güncel deposit-custody-fns.js bu adı export etmiyordu. Bu adayda adminWrite ve Zod doğrulamalı dışa aktarım geri eklendi. Eski stok çıkış hata mesajı sözleşmesi de korundu. Bunlar kaynak düzeyinde düzeltmelerdir; tarayıcı veya build kabulü değildir.

NOT_RUN: gerçek companyStore/API yazma zinciri, önceki 10 regresyon, gerçek satış/iade stok üretimi, concurrency, gerçek fatura iptali mutabakatı, tam 001–052 migration, Zod/HTTP, JSX/Chrome, build/lint, CSV, performans, yedek/geri yükleme, mali entegrasyon. Proje Node >=22.22.0; hedefli ortam 22.16.0. Ana şartname tekrar açıldı ve 25 bölüm başlıkları doğrulandı; tam metin yeniden okunmadı. Yeni resmi Panorama görseli ve gerçek EFE ekran görüntüsü yok, ekran eşdeğerliği DOĞRULANAMADI. Aday 052, son bilinen canlı 043; canlı veri kullanılmadı.
