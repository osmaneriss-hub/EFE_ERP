# EFE ERP R81 durum ve devir

SQLite 043 · Etiket `r81`. Başlangıç `r80`.

Bağımsız onaylanan harcama talebi birden fazla gider belgesiyle gerçekleşebilir. Her kaydın kasa hareketi ve yevmiye fişi kaynak talebe bağlanır. Bütçe yalnız açık kalanı rezerve eder. İptal açık miktarı serbest bırakır. Kesinleşen giderin iadesi bütçe gerçekleşmesini düzeltir, eski talebi yeniden açmaz.

176/176 yerel test, HTTP, lint ve derleme geçti. Yerel testte 80 TL talep 30 ve 20 TL giderleşti. Kalan 30 TL iptal edilince 50 TL gerçekleşme ve 50 TL kullanılabilir bütçe kaldı. Eski bakiyeyle eşzamanlı tekrar reddedildi. Chrome 80 TL talebin 30 TL tutarını ayrı belgeye kaydetti. Kanıtlar audit/evidence/r81-* altında.

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde gelir ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.
