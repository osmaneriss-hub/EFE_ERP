# A45 — banka ana verisi ve hesap bağlantısı

Kaynak: 9517ebb5b435e33122de530fcef55ce323784bfd; taban: 8acb589201c287fa98e5eecb3ba8b62ed5c87cd1.

İzole /tmp/efe-a45, Node v22.16.0; gerçek komut node --test tests/bank-master.test.js.

```
ok 1 - master link changes only bank metadata and rejects stale or invalid requests
ok 2 - bank snapshots reject mismatch, disabled bank and invalid payment
ok 3 - choices expose only eligible accounts and no financial secrets
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 158.350257
```

Yerel git hash-object ile GitHub fetch_file SHA karşılaştırması:
- c112791dbb45ca1b2ae3464a15f95915a0097f15 src/lib/bank-master.js
- 2c5530b3b0b831c919f6cb74dfc90c7f0cbc187d tests/bank-master.test.js

SHA_MATCH=2/2. Fixture store, gerçek SQLite veya uçtan uca test değil. Kapsam: yanlış yetki, eski bağlantı, pasif banka, banka-hesap uyumsuzluğu, geçersiz ödeme tipi, eski ilişkisiz hesap, TL ve POS/banka seçimleri, gizli finans alanlarının döndürülmemesi. Gerçek şirket izolasyonu, ana veri deaktive kontrolü, zod endpoint, React panel, tüm eski testler NOT_RUN.

Resmi kaynak 06.12.2026 açıldı: https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html . Banka kodu kredi kartı, DBS, havale; banka hesabı DBS/havale seçili bankaya bağlı. EFE kararı: kredi kartı için önceki isteğe bağlı POS hesabı korunur; CashAccount mevcut finans hareketlerini değiştirmeden bankaya bağlanır. Banka ve hesap taslakta isteğe bağlı, eski bağlantısız hesap kullanılabilir. Hesap bağlama yöneticiye açık, companyStore audit yazar; mali hareket oluşmaz. Eski taslak yeni hesap bağı nedeniyle uyumsuzsa yeniden banka/hesap seçmek gerekir. Bağlı aktif hesap varsa banka pasifleştirilemez. Kaydedilmiş iptal belgesindeki banka kod/ad görüntüsü korunur. DBS yetkinliği, şube, müşteri ataması ve tüm ortak belge entegrasyonu açık. Listeler bellekte filtrelenir; büyük veri sunucu sayfalaması açık.

NOT_RUN: tam build, lint, migration, HTTP, SQLite şirket izolasyonu ve audit, React/tarayıcı, ekran çözünürlükleri, Panorama görsel kabulü. Ana şartname getirildi fakat çıktı kesildi; tamamı eksiksiz yeniden okunmuş sayılmadı. Aday 053, yeni migration yok. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı. Canlı ve ara kurulum yok.
