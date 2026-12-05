# EFE ERP R79 durum ve devir

SQLite 043 · Etiket `r79`. Başlangıç `r78`.

Kesinleşmiş gider için gerçekleşen geri ödeme, referans ve gerekçeyle kaydedilebilir. Kaynak gider, kasa ve fiş doğrulanır. Kasa girişi ile ters yevmiye aynı işlemde oluşur. Giderin masraf merkezi korunur. Kilitli dönem ve üretim maliyeti yüklemesi bulunan gider engellenir.

174/174 yerel test, HTTP, lint ve derleme geçti. Chrome gider iadesini kaydetti ve ters fiş bağlantısı doğrulandı. Yerel testte 100 TL bütçede 45 TL rezervasyon giderleşti. İade sonrası kullanılabilir tutar 100 TL oldu ve eşzamanlı tekrar tek kez işlendi. Kanıtlar audit/evidence/r79-* altında.

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde manuel kasa ve yevmiye bütçe kontrolü ile gelir ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.
