# Panorama aşama 15 — ekran kanıtı altyapısı

Aşama 14 satış hesapları yeniden çalıştırıldı. Node v22.16.0, /tmp/efe-a13:
git hash-object ile 5/5 eşleşme:
80b5b79ce44b90e05af0edfcb986dd0f4fb7c59c src/lib/sales-unit.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
c126357fed3a4ba962013e201ae479227d529154 tests/sales-unit.test.js
99487026b16f01df60aea75b8be385a42ab8af8b src/lib/sales-partition.js
69f574c9a18b95366d72fb08ab29ecb7b65a8ca9 tests/sales-partition.test.js
Komut: node --test tests/sales-unit.test.js tests/sales-partition.test.js
```
# tests 7
# pass 7
# fail 0
# skipped 0
# duration_ms 145.024081
```
Yeni ekran aracı capture_screen fonksiyonunun metni ayrı /tmp/efe_screen_helper_smoke.py dosyasına kopyalandı. Chromium 144.0.7559.96 gerçek açıldı. Sentetik HTML (ERP değil) üzerinde iki navigasyon denendi; ikisi de ERR_BLOCKED_BY_ADMINISTRATOR (file:/// ve http://127.0.0.1:43431/fixture.html). Ekran yakalama helper smoke = BLOCKED, 0 PNG. Güvenlik politikasını aşma denenmedi. Bu deneme yeni scriptin tamamının veya gerçek ERP'nin testi değildir. Gerçek fixture seed, tam migration/ERP entegrasyonu, build/lint/HTTP, Chromium gerçek ERP ekranları NOT_RUN; Node >=22.22.0 ve tam kilitli checkout gerekli.

| Ekran | Rota | Kanıt hedefi | Gerçek EFE ERP görüntüsü |
|---|---|---|---|
| URN-002 | /urunler | Birim dönüşümleri ve ürün kartı | NOT_RUN |
| CRM-002 | /cariler | Adres ve yetkili kişiler | NOT_RUN |
| SAT-004 | /siparisler | Kaynak sipariş birimi | NOT_RUN |
| SAT-006 | /irsaliye | Temel sevk miktarı | NOT_RUN |
| SAT-008 | /faturalar | Kaynak sipariş birimi | NOT_RUN |
| SAT-010 | /iadeler | Temel iade miktarı | NOT_RUN |
| FIN-009 | /tahsilatlar | Fatura eşleştirmeleri | NOT_RUN |

Üç çözünürlük 1366×768, 1440×900, 1920×1080; 21 ekran/çözünürlük çifti, liste ve detay toplam 42 PNG hedefi. CAPTURED yalnız görüntü üretildiği anlamına gelir, 20 maddeli ekran kabulü değildir. Panorama resmi referansları aşama 14 kanıtında kayıtlı; bu tur yeni referans doğrulaması yapılmadı.
