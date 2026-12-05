# EFE ERP R60 durum ve devir

4 Aralık 2026 · SQLite 042 · Git etiketi `r60`. Başlangıç `r59`, `c8e29b10d94b041806c4b91aab992cc7e8f5e424`.

B satın alma zinciri teknik kabulü PASS. İki tedarikçinin teklifleri arasından seçilen teklif, bağımsız onaylı çok ürünlü sözleşmeye ve tek siparişe bağlandı. Aynı anda yapılan iki dönüşümün yalnız biri sipariş açtı. Teklifteki ürün birimi değişince işlem yazma yapmadan durdu.

80 TL net taahhüt iki teslimat ve iki faturaya dönüştü. İlk kalemden bir adet tedarikçiye iade edildi. 48 TL ve 24 TL ödeme sonunda 320 bakiyesi ve bütçe rezervasyonu sıfır, gerçekleşen bütçe 60 TL oldu. Her iki kalemde net stok artışı ikişer adet. Yevmiye borç ve alacakları eşit. Ayrı sözleşmede fiyat değişirken eski siparişin fiyatı korundu. İptal edilen siparişin miktarı tekrar kullanılabildi.

Chrome’da satın alma talebi, bağımsız onay, tekliften sözleşme ve sipariş doğrulandı. Ayrı tarayıcı senaryosunda iki kalemli sözleşme açıldı, birim fiyatlardan biri 20 TL’den 24 TL’ye güncellendi. Diğer fiyat ve önceki sürümün iki fiyatı korundu. Yerel regresyon 153/153. Yetki HTTP testi, lint ve derleme geçti. Genel Chrome koşusunun ilk denemesi tasfiye onayı beklerken zaman aşımına uğradı. Önceki pencerenin kapanması beklendikten sonra tekrar geçti. Kanıtlar `audit/evidence/r60-*` altında.

Şema 042. Mevcut tek kalemli kayıtlar okuma sırasında kalem listesine uyarlanır. Geri dönüşte önceki uygulama ile sürüm öncesi yedek birlikte kullanılmalıdır.

57 ana işlev, 31 tamamlanan, 8 kısmi, 18 açık. A, B, D, H PASS. C, E, F, G, I, J PARTIAL. Sıradaki kayıt sınırı işi yerel e-belge listesinin ilk 100 taslaktan sonrasına erişimdir. Üretimde 150/152 sentetik yapılandırması, yeniden işleme ve ters kayıt kabulü de açıktır.
