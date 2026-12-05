# EFE ERP R74 durum ve devir

SQLite 043 · Etiket `r74`. Başlangıç `r73`.

Ürün ve cari kartlarının sınıflandırma seçicilerindeki 500 kayıt sınırı kaldırıldı. Tanım türü ve varsa üst kategori sunucuda sayfalama öncesi uygulanır. Kod ve adla arama desteklenir.

Chrome ürün formunda 5.001. markayı buldu ve seçti. Yerel test tür, üst tanım ve şirket kapsamını doğruladı. 169/169 yerel test, HTTP, lint ve derleme geçti. Kanıtlar audit/evidence/r74-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.
