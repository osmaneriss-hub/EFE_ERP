# B11.30 — araç dönüş stok mutabakatı

Kaynak: ee8042634b810fc642c43a08f7af8f606cb56e01

Araç dönüş kontrolünde fark bulunan pozitif lot/seri bakiyeleri için kullanıcı fiziki teslim teyidi ve gerekçe vererek ana depoya standart transfer yapabilir. Fiziki teslim onayı yalnız arayüzde değil, sunucu doğrulamasında da zorunludur. İşlem öncesi canlı bakiye sayım snapshot'ıyla eşleştirilir; sayımdan sonra değişen, bloke edilmiş veya negatif stok reddedilir. Transfer belgeleri ve denetim izi saklanır.

CI henüz doğrulanmadı; önceki run 47900440620 eski SHA'da QUEUED kaldı ve yeni commit için run kaydı oluşmadı. PASS iddiası yoktur. Görsel Panorama kabulü NOT_RUN. Main/canlı/deploy korunur.
