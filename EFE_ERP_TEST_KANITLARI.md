# Test kanıtları

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

R93 kod commit 30e03c4764c8a14b9121553314c44c59a42bd8fb: kullanıcı iki Mac terminal kabul çıktısı gönderdi; her ikisinde 188/188 yerel, 0 fail, 0 skip, lint/build/HTTP 1/1 PASS. Kanıt dizinleri R93_KABUL_20261206_002848 ve R93_KABUL_20261206_003355, acceptance.log ve R93_DEVIR.md. Ham dosyalar bu depoya yüklenmedi. Chrome NOT_RUN. R93 teknik kabul Panorama eşdeğerliği kanıtı değildir.

Yeni Panorama aşaması: uygulama kodu/migration değişmedi; yeni statik envanter aracı NOT_RUN. Tüm §22 kabul kontrolleri, 3 çözünürlük ve performans NOT_RUN.

| API kaynak modülü | Statik createServerFn sayısı |
|---|---:|
| accounts-admin-fns.js | 2 |
| budget-fns.js | 15 |
| capacity-fns.js | 7 |
| catalog-fns.js | 10 |
| commercial-fns.js | 31 |
| governance-fns.js | 48 |
| marketplace-fns.js | 3 |
| operations-fns.js | 17 |
| picking-fns.js | 4 |
| product-trade-fns.js | 3 |
| representative-fns.js | 2 |
| server-fns.js | 72 |
| session-fns.js | 6 |
| stock-count-fns.js | 4 |
| supplier-rfq-fns.js | 9 |
| warehouse-scan-fns.js | 3 |
| workforce-fns.js | 11 |
| workspace-fns.js | 4 |
| Toplam | 251 |

Bu sayı 18 modüldeki kaynak deklarasyonlarını içerir, bağımsız REST rota dosyaları hariç; yetki ve çalışır API kabul sayısı değildir.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

Yeni aday: tests/commercial.test.js içine ürün temsilcisi kayıt, zenginleştirme, yanlış tür, şirket dışı referans, pasifleştirme engeli, temizleme testi eklendi. Testler çalıştırılmadı (NOT_RUN): yeni regresyon, lint, build, HTTP, Chrome, rol, şirket izolasyonu, gerçek kayıt, kısmi işlem, mükerrer işlem ve mali mutabakat. R93 geçmiş kabulü yeni adayın kabulü değildir. Yerel çalışma ortamı sağlanmadığından yeni PASS yok.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Yeni short_name sentetik kalıcılık/temizleme/şirket izolasyonu regresyon testi yazıldı. Yerel test, lint, build, HTTP, Chrome, mali mutabakat ve yeni ekran kabulü NOT_RUN; test çalıştırma ortamı kullanılmadı. R93 geçmiş 188/188 sonucu bu aday için geçerli değildir.
