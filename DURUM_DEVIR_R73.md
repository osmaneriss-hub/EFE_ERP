# EFE ERP R73 durum ve devir

SQLite 043 · Etiket `r73`. Başlangıç `r72`.

Pazaryeri içe aktarımında 500 cari ve aktarım geçmişinde 100 kayıt tavanı kaldırıldı. Müşteri seçimi sunucuda sayfalanır, aktarım geçmişi şirket kapsamında aranır ve sıralanır. CSV mevcut sayfayı içerir.

168/168 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. müşteri kartını seçti ve 5.001. aktarım kaydını buldu. Bu senaryo seçim ve geçmiş erişimini doğrular. Aktarım mevcut regresyonda, müşteri seçici rol sınırı HTTP testinde doğrulanır. Kanıtlar audit/evidence/r73-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.
