# B11.27 — araç deposundan satış sevki

## B11.27 — araç deposundan satış sevki
- B11.26 test düzeltmeli CI 47866204278: success.
- Siparişe bağlı, yüklemesi kesinleşmiş manifesto üzerinden araçtan sevk eklendi. Sunucu manifestonun loaded durumunu, sipariş/araç/şoför eşleşmesini doğrular; stok tahsisi yalnız ilgili araç deposundan yapılır. İrsaliyeye yükleme belge bağlantısı ve snapshot yazılır; manifesto in_transit olur.
- Araçtan sevk regresyonu: araç deposu sale_issue hareketi ve merkez depo bakiyesinin değişmemesi doğrulanır. Yeni CI NOT_RUN. Teslimat teyidi/kısmi/başarısız akışın araç mutabakatına bağlanması, iade ve görsel kabul açık. Main/canlı değişmedi.
