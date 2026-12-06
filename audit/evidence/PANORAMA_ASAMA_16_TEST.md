# Aşama 16 — gerçek test kanıtı

Node v22.16.0, /tmp/efe-a16-tmI3FU, GitHub blob SHA 2/2 eşleşti: src/lib/customer-preferences.js 0e646bd81138600f55a0ab841ecc2723e8bd73f7; tests/customer-preferences.test.js 21918b0f0a4c98f825c5ab5369bfc9bae31be561. Komut: node --test tests/customer-preferences.test.js

```
# tests 7
# pass 7
# fail 0
# skipped 0
# duration_ms 130.781535
``
4 eski + 3 yeni hedefli saf fonksiyon testi. Gerçek companyStore ile yasaklı yöntemlerin Collection/CashMovement/JournalEntry oluşturmadığını ve havaleye izin verildiğini sınayan commercial.test.js testi yazıldı, NOT_RUN. POS/HTTP, lint/build, gerçek ERP Chrome ve görsel kabul NOT_RUN. Önceki tarayıcı engeli nedeniyle bu tur gerçek ERP PNG yok.

CRM-004 mali bilgiler: nakit/havale/kart TL tahsilat izinleri ve varsayılan uyumluluğu. FIN-009 manuel tahsilat: yalnız izinli yöntemler, sunucu kontrolü. FIN-013 POS: ödeme tutarı pozitif olan yöntemler sipariş açılmadan doğrulanır. CRM-026: üç izin alanı denetim görünümünde. CRM-002 cari kartta düzenleme. Tümü KISMİ, gerçek ekran kabulü yok. Döviz, çek/senet ve iade yöntemleri bu politika kapsamı dışında; eski kayıtlarda varsayılan izinli. Tüm izinler kapatılabilir (varsayılan boş olmalı).
