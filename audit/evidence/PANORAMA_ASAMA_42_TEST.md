# Aşama 42 — müşteri sevkiyat adresi ve ödeme varsayılanları

Kaynak commit: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; önceki teslim: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Node v22.16.0, ayrı sentetik fixture kopyası. Yerel komut: `node --test tests/deposit-draft-header.test.js`.

```
ok 1 - compatible payment defaults only
ok 2 - scope and active delivery type, unique default
ok 3 - canonical snapshot and invalid addresses
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 135.027366
```

Yerel Git blob hash ve GitHub dosya SHA eşleşmesi:

- c4e205624e27d9c8fb15a1ff6db66209ee2ef1b9 src/lib/deposit-draft-header.js
- 78abbe77585ad91cbe2b6a4efd3c1ea9b53aef08 tests/deposit-draft-header.test.js

SHA_MATCH=2/2. Testler fixture kullanır; gerçek SQLite/store/HTTP değildir. Önceki A41 23/23 bu tur tekrar çalıştırılmadı.

Resmi referans: https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html (06.12.2026). Müşteriye bağlı sevkiyat adresleri ve müşteri kartından gelen değiştirilebilir ödeme tipi doğrulandı. Kararlar: sadece açıkça aktif delivery türü; tek işaretli varsayılan, belirsiz durumda seçilmez. card → credit_card; bank_transfer → transfer yalnız ilgili izin false değilse; cash ve bilinmeyen değer eşleştirilmez. Elle ödeme seçimine eski kural uygulanır, yeni ödeme işlemi oluşturulmaz. Adres isteğe bağlı, kayıtta sunucu tarafından yeniden çözülür; iptal edilmiş belge metni korunur. Aktif taslağı kaydetmek adresi güncel ana veriden yeniden doğrular. Eski adrese erişim kesilirse yeniden seçim/temizleme gerekir. Tam adres ülke/posta kodu projeksiyonu, eski tip alanı olmayan adresler ve adres listesi büyük veri performansı açık. Şirket kapsamı mevcut store ve admin middleware'e dayanır, fixture ile gerçek şirket izolasyonu ispatlanmadı. Hareket tipi, banka/hesap, mali ve stok kesinleştirmesi açık.

NOT_RUN: gerçek store/audit/migration, API, JSX, tam regresyon, build, lint, Chrome, üç çözünürlük, ERP/Panorama referans ekranı karşılaştırması (Panorama görseli). Yeni migration yok; aday 053. Main SHA doğrulandı: 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce. Canlı veri ve ara kurulum yok. SONRAKI_SOHBET_TALIMATI.md 404; mevcut AGENTS ve devir kullanıldı.
