# EFE ERP R63 durum ve devir

4 Aralık 2026 · Git etiketi `r63` · SQLite 043. Başlangıç `r62`, `67d276571cc4cd16642bb286ddea0e10706a81fc`.

Teklif, satış siparişi ve alış siparişi formlarında müşteri/tedarikçi ve ürün seçimi için uygulanan altı adet 500 kayıt tavanı kaldırıldı. 50 satırlık sunucu sayfaları ad veya kodla aramayı ve indeksli tam kod eşleşmesini destekler. Alış maliyeti yalnız satın alma yetkisiyle okunur. Belge kaydı seçilen ürünleri şirket ve kimlik üzerinden okur.

Chrome kabulünde üç form da 5.001. ürün ve cariyi kullanarak belge oluşturdu. İki adet için satış fiyatı 37 TL ve yüzde 10 iskonto ile teklif ve sipariş neti 66,60 TL oldu. 19 TL alış birim fiyatıyla sipariş neti 38 TL oldu. İlk tarayıcı denemesinde sentetik ürün satışa yeterli stok içermiyordu. Stok girişi yapıldıktan sonra üç kayıt doğrulandı. Yerel regresyon 157/157, yedek/geçiş/geri dönüş kontrolleri, lint, derleme ve HTTP rol denetimleri geçti. Kanıtlar `audit/evidence/r63-*` altında. Şema değişmedi.

57 ana işlev, 31 tamamlanan, 8 kısmi, 18 açık. A, B, D, H PASS. C, E, F, G, I, J PARTIAL. Satış iadesi, kapasite, toplama ve diğer ekranlarda kayıt erişim tavanları açık. Ad içinde arama şirket kapsamını tarar. Tam kod araması mevcut ana veri indeksini kullanır.
