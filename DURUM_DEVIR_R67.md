# EFE ERP R67 durum ve devir

5 Aralık 2026 · SQLite 043 · Git etiketi `r67`. Başlangıç `r66`.

I zinciri PASS. Bayiye özel 40 TL birim fiyatla iki adet ürün sipariş edildi. 50 TL cari limitine karşı 96 TL sipariş bağımsız onaya düştü. Rezervasyon ikinci siparişi engelledi. Sevk ve fatura sonrası 96 TL açık sipariş, çift sayım olmadan açık faturaya geçti. Bayi yalnızca kendi siparişine bağlı belgeleri açabildi.

Yerel 162/162, derleme, lint, HTTP ve Chrome geçti. Chrome 5.001 siparişlik geçmişin son kaydına ulaştı ve bayi, yönetici, aynı cariye bağlı ikinci kullanıcı ile diğer şirket oturumlarını doğruladı. İlk denemelerde testin fatura onay penceresi ve sunucu hata yanıtı değerlendirmesi düzeltildi. Kanıtlar audit/evidence/r67-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Kullanıcının talimatıyla üretim ve üretime bağlı işçilik en sona alındı. Üretim hesap politikası taslağı ayrı Git saklama kaydında korunuyor.
