# EFE ERP R72 durum ve devir

SQLite 043 · Etiket `r72`. Başlangıç `r71`.

Kasa ekranı arama, filtreleme ve sıralamayı şirketin yetkili hareketlerinin tamamında uygular. Kasa özetinin son 100 hareket önizlemesi korunur ve toplam hareket sayısı yanıta eklenir. CSV mevcut liste sayfasını içerir.

167/167 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. kasa hareketini aramayla buldu. Yerel test 5.001 adet bir kuruşluk hareketin toplam 50,01 TL bakiye verdiğini ve diğer şirket kayıtlarının ayrıldığını doğruladı. Kanıtlar audit/evidence/r72-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.
