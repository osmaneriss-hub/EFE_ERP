# EFE ERP R71 durum ve devir

SQLite 043 · Etiket `r71`. Başlangıç `r70`.

Ürün kartı stok hareketlerindeki 100 kayıt sınırı kaldırıldı. 50 satırlık sunucu sayfaları ürün ve şirket kapsamında çalışır. Hareket sayısı ve net miktar tüm hareketler üzerinden hesaplanır.

166/166 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. hareketi açtı ve tam bakiyeyi gösterdi. Yerel test kesirli miktar, şirket ayrımı ve ilk/son sayfa bakiyesini doğruladı. Kanıtlar audit/evidence/r71-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.
