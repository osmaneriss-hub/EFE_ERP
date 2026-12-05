# EFE ERP R70 durum ve devir

SQLite 043 · Etiket `r70`. Başlangıç `r69`.

CRM satış fırsatlarında ilk 100 kayıt sınırı kaldırıldı. Arama, filtre ve sıralama sunucuda yetkili kayıtların tamamına uygulanır. Satış temsilcisi kendi fırsatlarını, yöneticiler şirket fırsatlarını görür. CSV mevcut sayfayı içerir.

165/165 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. fırsatı doğrudan aramayla buldu. Yerel test şirket ayrımını, kullanıcı kapsamını, toplamı, Türkçe aramayı ve son sayfayı doğruladı. Kanıtlar audit/evidence/r70-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.
