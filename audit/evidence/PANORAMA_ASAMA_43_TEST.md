# Aşama 43 — hareket tipi ve taslak finans hesabı

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`. Node v22.16.0, izole /tmp/efe-a43; komut: node --test tests/deposit-draft-finance.test.js.

```
ok 1 - admin choices return only eligible master rows and minimal account fields
ok 2 - canonical movement and legacy transition
ok 3 - account type and currency are revalidated on save
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 134.61676
```

Yerel git hash-object ve GitHub blob SHA eşleşti:
- ddc8b9c8fee75b40006f06f55ad4f34c87589995 src/lib/deposit-draft-finance.js
- 29579e70b8fe8897ed1da477f212192e9cb3f6ad tests/deposit-draft-finance.test.js

SHA_MATCH=2/2. Gerçek Node çalıştırması fixture store kullanır, gerçek SQLite şirket izolasyonu testi değildir. Önceki testler tekrar çalıştırılmadı. Kaynak bağlama adaydır.

Resmi kılavuz https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html 06.12.2026 yeniden incelendi. Zorunlu hareket tipi, banka kodu ve DBS/havale için banka hesabı doğrulandı. Mevcut ERP CashAccount modeline dayanır; gerçek banka ana kartı veya DBS entegrasyonu olarak gösterilmez. Kredi kartında POS hesabı referansı EFE tasarım kararıdır; banka kodu değildir. Hesaplar isteğe bağlı, etkin ve TL (mevcut ERP gibi boş currency TRY), ödeme tipi ile uyumlu. DBS yetkinliği doğrulanmaz. Yeni tanım deposit_return_movement mevcut ana veri yönetiminde. Etkin tanım varsa yeni taslakta seçim, eski değişmeyen serbest metin korunur; etkin tanım yoksa taslak metni mümkün. Tanımlı hareket tipi kaldırılamaz, pasif veya yanlış tür reddedilir. Kod/ad sunucudan alınır. Tanımın belgeye mali/stock etkisi yok. Ödeme tipi veya müşteri değişiminde hesap temizlenir. Liste seçenekleri büyük veri performansı açık. Hareket tipi varsayılanı, banka kartı/hiyerarşi, gerçek mali entegrasyon açık.

NOT_RUN: tam store ve gerçek şirket izolasyonu, önceki tüm testler, migration, HTTP, JSX, build, lint, Chrome, 3 çözünürlük, gerçek ekran ve Panorama görsel karşılaştırması. Ana şartname ilgili bölümleri tekrar incelendi, tamamı bu tur yeniden okunmadı. Aday SQLite 053, yeni migration yok. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı. Canlı/ara kurulum yok.
