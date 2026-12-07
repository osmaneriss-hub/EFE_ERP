# B11.11 — sevk snapshot ve 5934 lojistik filtreleri
Tarih: 7 Aralık 2026
Dal: `development/panorama-ilk-toplu`
Kaynak commit: `f79e8b470aaca6b15b2d040a952bf71b34b9b617`

- Sevk sırasında DeliveryNote'a araç/şoför/rut ID ve belge anı snapshot alanları yazılır; rota varsayılan araç/şoför seçimi uygulanır.
- Etkin kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu server-side doğrulanır.
- 5934 raporu araç plaka/kod, şoför ad/kod, rut kod/ad filtrelerini irsaliye snapshot'larından uygular; iade/ters/iptal ve dışa aktarma kapsamı kaynak faturaya bağlıdır.
- CI run 47790697892: 351/351 yerel test PASS, lint PASS, build PASS, HTTP 1/1 PASS. [CI](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47790697892)
- Kanıt: [PANORAMA_B11_11_TEST.md](audit/evidence/PANORAMA_B11_11_TEST.md); artifact ID 16047110401.
- Main/canlı/deploy korunur. Migration 055 yalnız geliştirme dalında.
- Açık: rut durak editörü, araç yükleme/araç stok/araç dönüş-kapanış ve teslimat kanıtı akışları.
- Panorama görsel kabulü NOT_RUN; ekran TAM değildir.
