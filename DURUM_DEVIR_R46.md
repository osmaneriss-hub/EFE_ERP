# EFE ERP R46 durum ve devir

3 Aralık 2026 · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP` · SQLite 035 · `r46`

R45 başlangıç commit’i `73629a8405f7fbc8690ada51beecaa6b9918e497`. Modül bazındaki durum, kaynak, kanıt, bağımlılık ve açık kapsam `ERP_COMPLETION_MATRIX.md` içindedir.

## Tamamlanan paketler

- **WMS izlenebilirlik.** Seçili ürün lotu veya seri, iş emri sarflarına ve iş emrinin ürettiği lotlardan olası sevklere kadar izlenir. Çıkış belgesi ve kaynak hareket görülür. Müşteri adı ek satış/fatura yetkisi gerektirir. Mamulü bulunamayan iş emirleri raporlanır. Rapor olası etkilenmeyi gösterir ve sevk edilmiş miktarı iadelerle netlemez.
- **Yerel yapay zekâ.** Yönetim ekranından model sağlığı ve sabit sentetik çıkarım denetlenir. Sunucuda `EFE_OLLAMA_MODEL` ile kurulu yerel model seçilir. Erişim yöneticiyle, bağlantı loopback ile sınırlıdır. Çıkarım en çok 48 çıktı belirteci ve 30 saniyelik süreç içi deneme aralığı kullanır. Bu işlem ERP verisi göndermez veya iş kaydı oluşturmaz. Kurulu `qwen2.5:1.5b` modelinden 1.628 ms’de doğru `7 units` sonucu alındı. [Ollama model listeleme](https://docs.ollama.com/api/tags) · [Ollama çıkarım](https://docs.ollama.com/api/generate)
- **CSV.** Alış belgelerinin filtreli CSV’si tek SQLite okuma işlemi içinde 2.048 satırlık sorgu parçalarıyla hazırlanır ve tarayıcıya dosya akışı olarak gönderilir. Sabit toplam satır tavanı yoktur. Şirket, izinli sütun ve sıralama kuralları korunur. Bağlantı iptalinde okuma kaynağı kapanır.
- **Güncelleme provası.** `node scripts/rehearse-update.js <kaynak> <yeni-prova-klasörü> <hedef-şema>` doğrulanmış yedek, ayrı aday ve kayıt özeti karşılaştırmasını çalıştırır. Aday başarısız olursa eski şemada ayrı geri dönüş kopyasını doğrular. Kaynak dosyanın yerine yazmaz.

## Kabul ve açık kapsam

118/118 başlangıç, 122/122 final yerel, lint, üretim derlemesi ve HTTP 1/1 geçti. Chrome 5.001 sipariş CSV’si, lot sorgusu ve yerel model durum panelini doğruladı. 5.001 sipariş indirmesinde Chrome JavaScript bellek ölçümü 8 MiB → 9 MiB. Sentetik güncelleme testi başarılı aday, zorlanan hatalı hedef ve ayrı geri dönüşü kapsadı. Yeni şema geçişi eklenmedi, mevcut geçiş testleri çalıştı.

Kısmi üretim, 150/152, karantina ve satış/üretim/transfer uygunluk denetimi tamamlanmadı. Finans, satın alma, İK ve B2B/POS kapsamı matriste. İşletme verisiyle geçiş, gerçek finansal/dönemsel kabul, tam rol matrisi, geniş eşzamanlı kullanıcı yükü ve canlı sürüm değişimi açık. R23, 3001 ve gerçek işletme verisine dokunulmadı. Yeni ZIP ve ara kurulum yapılmadı.

## Sentetik HTTP ölçek ölçümü

| Satır | İlk HTTP başlığı | Toplam süre | Sunucu örneklenen tepe RSS | İstemci örneklenen tepe RSS |
| --- | ---: | ---: | ---: | ---: |
| 100.000 | 30 ms | 431 ms | 124 MiB | 95 MiB |
| 250.000 | 22 ms | 1.338 ms | 118 MiB | 98 MiB |
| 500.000 | 18 ms | 4.146 ms | 138 MiB | 107 MiB |

Üç sütunlu yerel HTTP ölçümünde bütün belge numaraları sıralı ve eksiksiz doğrulandı. İlk ölçek koşularında bağlantı kesildi. Son koşuda parçalı SQLite okuması ve ölçüm bağlantılarının ayrı açılmasıyla üç ölçüm de tekrar deneme olmadan geçti. R45’in bellek içi CSV ölçümü farklı sütun ve çalışma biçimi kullandığı için süre ve bellek sayıları doğrudan kıyaslanmaz. R45 alış sıralama indeksi korunuyor. HTTP 1/1 kapsamında 32 eşzamanlı küçük okuma, geniş CSV ölçeğinde tek indirme ölçüldü.

Kanıtlar `audit/evidence/r46-{baseline,acceptance,chrome,performance,stream,ai,ollama,lot,upgrade}.log`.
