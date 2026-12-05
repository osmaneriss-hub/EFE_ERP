# EFE ERP R78 durum ve devir

SQLite 043 · Etiket `r78`. Başlangıç `r77`.

Ana depoda seçilen seri numaraları yeni takip lotuna gruplanabilir. Fiziki seri konumu aynı kalır. Çıkış ve giriş hareketleri tek işlemde seri sırasına eklenir ve toplam maliyeti değiştirmez. Yeni gruptan geri çağırma yalnız seçilmiş serileri kapsar. Stok çıkışında fiziksel seri lotu kullanılır.

173/173 yerel test, HTTP, lint ve derleme geçti. Chrome bir seriyi yeni takip lotuna kaydetti. Yerel test iki seri sevk edildiğinde yeni takip lotunun yalnız seçilen seriyi ve bir adet net sevki gösterdiğini doğruladı. İlk testte birim bazlı seri girişi kullanılarak sentetik kurulum düzeltildi. Kanıtlar audit/evidence/r78-* altında.

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Seri takip lotu bir izleme grubudur. Grup bazında fiziki stok blokajı ve üretimde karışan kaynaklar için ihtiyatlı miktar kabulü açık. Üretim sona bırakıldı.
