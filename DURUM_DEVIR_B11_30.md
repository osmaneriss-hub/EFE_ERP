# B11.30 — araç dönüş stok mutabakatı

Kaynak: 9906bb18bd0e19063f0e4fcc87a2cfb7ac5670aa

Araç dönüş kontrolünde fark bulunan pozitif lot/seri bakiyeleri için kullanıcı fiziki teslim teyidi ve gerekçe vererek ana depoya standart transfer yapabilir. İşlem öncesi canlı bakiye, sayım snapshot'ıyla eşleştirilir; sayımdan sonra değişen, bloke edilmiş veya negatif stok reddedilir. Transfer belgeleri ve denetim izi saklanır.

Ekran kaynak satır sonları ve regresyon testi importu düzeltildi. CI henüz doğrulanmadı; önceki run 47900440620 eski SHA'da QUEUED kaldı ve yeni commit için run kaydı oluşmadı. PASS iddiası yoktur. Görsel Panorama kabulü NOT_RUN. Main/canlı/deploy korunur.
