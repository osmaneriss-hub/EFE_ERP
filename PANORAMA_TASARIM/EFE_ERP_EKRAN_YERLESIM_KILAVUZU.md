# EFE ERP ekran yerleşim kılavuzu

Kaynak dalı `development/r87-finance-security` · sabit commit `74af63f32fd770225e3213bbb28c665e8417c290` · R93 `30e03c4`. Tasarım dalı `design/panorama-ekran-katalogu`. Tarih 6 Aralık 2026.
 
Masaüstü kabuğu 224 px sol menü, 44 px sistem çubuğu, 40 px işlem araç çubuğu ve 28 px durum çubuğuyla başlar. Daraltılmış menü hedef ölçüsü 52 px. Paneller 8 px iç boşluk, alanlar 30 px kontrol yüksekliği, 6–8 px boşluk ve 13 px yazı kullanır. Tablo satırı 28 px, başlığı 32 px. Kapsam seçicileri şirket, şube, distribütör ve mali dönem bağlamını taşır.

Liste varsayılan açılıştır. Seçili kayıttan kart, işlem veya salt okunur görüntüye geçilir. Tablo alanı yatay/dikey kaydırılabilir. Büyük veri görünümünde sayfalama, filtre, yetki ve aktarım kapsamı sunucuda aynı sorgu sözleşmesine bağlanır.

Ürün kartı kimlik, gruplama, birim/barkod/ambalaj, fiziksel özellikler, vergi/ticari ve stok panellerine ayrılır. Birim sekmesi beş örnek birim satırı ve yeni birim ekleme hedefini içerir. Müşteri kartında cari risk özeti formun üstünde kalır ve alt sekmeler ana kayıt bağlamını devralır.

Belge kartı kimlik, tarih/vade ve ödeme/sevk olmak üzere üç sütun kullanır. Ürün tablosunda stok ve birim dönüşümleri, ayrı İskonto 1–8 kolonları, kampanya, vergi, komisyon, seri/lot, SKT ve teslimat alanları bulunur. Belge, lojistik ve mali toplamlar tabloda yapılan işi takip eder.

Mobil görünümde dokunma hedefleri en az 44 px ve form tek sütundur. Çevrimdışı, senkron bekleyen, tamamlanan ve çakışan durumlar gösterilir. İşlem ve gönderim sonuçları tasarım senaryolarıdır.

Her ekran klasöründe `ALANLAR.md` panel konumunu ve ölçüleri, `YERLESIM.json` makineye okunabilir tanımı, `YERLESIM.svg` düzenlenebilir tarayıcı yerleşimini, `PROTOTIP.html` etkileşimli durum seçicisini içerir. Paneller uzun içerikte kendi kaydırma alanını kullanır.
