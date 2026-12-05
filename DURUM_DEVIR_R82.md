# EFE ERP R82 durum ve devir

SQLite 043 · Etiket `r82`. Başlangıç `r81`.

Gelir bütçesi sekmesi şirket düzeyinde aylık hesap hedefi, bağımsız onay ve ret geçmişi sunar. Kesinleşmiş yevmiyeden alacak eksi borç olarak net gelir hesaplanır. Hedef ve gerçekleşme mevcut gider bütçesiyle aynı dönemde sunulur.

177/177 yerel test, HTTP, lint ve derleme geçti. Yerel test 120 TL gelir ve 25 TL satış iadesinin 100 TL hedefe karşı 95 TL net ve -5 TL sapma verdiğini doğruladı. Şirket ayrımı ve kendi hedefini onaylama engeli geçti. Chrome hedefi açtı ve bağımsız karar sunucu üzerinden işlendiğinde ekranda 100 TL hedefe karşı 95 TL net gelir gösterildi. Kanıtlar audit/evidence/r82-* altında.

57 ana işlev, 31 tamamlanan, 11 kısmi, 15 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Gelir bütçesinde şirket düzeyinde aylık hedef teslim edildi. Yıllık gelir toplamı ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.
