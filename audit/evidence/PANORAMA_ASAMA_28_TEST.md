# Panorama Paket 01 — aşama 28 hedefli test kanıtı

Kod: `5365ba8d26eef2704787777df878799d920349c4`; taban: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`. Node v22.16.0, /tmp/efe-a28 izole ES module dizini. GitHub adayına karşı yerel git hash-object doğrulaması 4/4; karşılaştırma test sonrasında yapıldı. Gerçek Node testleri, sentetik store fixture; SQLite/gerçek ERP store kullanılmadı.

```
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
7b0755150b0c79601afe6341ccd87f189ea3e73c src/lib/receivable-aging.js
f5a037d5e0b038deb232ce3e654e93895a45ea42 src/lib/supplier-payables.server.js
454f0d3a626fb67b1528fab7290584fdeb34cb80 tests/supplier-payables.test.js
```

Komut: node --test tests/supplier-payables.test.js

```
TAP version 13
ok 1 - purchase refund entitlement and actual refund remain separate
ok 2 - supplier report separates debts, refund claims, unknown dates and wrong parties
ok 3 - customer-only card is rejected
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 159.319957
NODE_EXIT=0
```

Mevcut satın alma ödeme ve iade kuralı incelendi: açık borç = brüt - ödenen - iade + iade alacağı; bekleyen iade alacağı = iade alacağı - geri alınan. Eski alan için mevcut refund_due_amount ?? refunded_amount fallback korunur; geçmiş kaydın doğruluğunu ispatlamaz. Negatif tutarlar uyarılır, pozitif borç ve alacak ayrı toplanır. Vadesi belirsiz borç ayrı dilim. Fixture yanlış cari ve iptal edilmiş kaydı dışlar, müşteri-only kartı reddeder. Gerçek şirket izolasyonu, store/SQL, yetki middleware, HTTP, JSX/CSV/Chrome, build/lint, ödeme yazma, 320 muhasebe mutabakatı, performans ve migration NOT_RUN. Önceki testler bu tur yeniden çalıştırılmadı. Aday Node proje gereksinimi >=22.22.0, hedefli ortam 22.16.0. Yeni SQL migration yok. EFE gerçek görseli 0, yeni resmi Panorama görseli yok, görsel kabul DOĞRULANAMADI. Ana şartnamenin güncel 25 bölüm başlıkları ve ilgili kapsamı kontrol edildi, tamamı yeniden okunmadı. Kesin ekran kabulü yok.
