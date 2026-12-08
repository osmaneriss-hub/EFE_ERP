# B11.35 — Günlük sevkiyat ve çok müşterili yükleme hazırlığı

Tarih: 8 Aralık 2026. Dal: development/panorama-ilk-toplu. Kaynak: a130ad4645db6e9e3d55e12bab06acc3ab133c30. Şema: 060.
- 40b4943311da8a35be5525fbb8ebc0d86692202a: pasif ilişkisel durakların gömülü duraklara geri dönüşü ve genel/adresli duraklarda mükerrer sipariş eşleştirmesi engellendi; eski adres snapshot kimliği kullanılır.
- a130ad4645db6e9e3d55e12bab06acc3ab133c30: prepareRouteVehicleLoad ve getRouteVehicleLoadPreview API. 1–100 farklı sipariş, günün rotası, açık manifesto kontrolü, sabit noktalı ürün toplamları, sipariş/satır/durak bağlantısı, mevcut FEFO ve ağırlık/hacim kapasite doğrulaması. Önizleme stok veya manifesto kaydetmez.
- Test: iki müşterinin 4 ve 8 birimlik kalan miktarlarının 12 birime birleştirilmesi; kaynak sipariş ilişkilerinin korunması; stok/manifesto yazılmaması; mükerrer, rotaya uygun olmayan ve açık manifestolu sipariş reddi.
- Önceki CI 48014616317: 384/384 PASS. Son CI 48015012352 / job 147301837069: 385/385 PASS, 0 FAIL; lint/build PASS, HTTP 1/1 PASS. Artifact 16147386094; ZIP SHA256 e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533.
- CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/48015012352
- Açık: gerçek çok siparişli manifesto kaydı ve fiili yükleme, çok duraklı irsaliye sevki, teslimat/iade ve maliyet mutabakatı. Chrome ve Panorama ekran karşılaştırması NOT_RUN; ekran TAM değildir. Main, canlı veri ve deploy değiştirilmedi; ara kurulum yapılmadı.
- Sonraki aşama: çok siparişli manifesto veri sözleşmesi ve işlem bütünlüğü; önce mevcut tek siparişli akışı koru, sonra yükleme ve sevk bağlarını aynı transaction içinde güvenli hale getir.
