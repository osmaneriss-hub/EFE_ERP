# B11.13 — sevk sonrası teslimat teyidi ve geçmişi
Tarih: 7 Aralık 2026
Dal: `development/panorama-ilk-toplu`
Kaynak commit: `c59d384a72de96497627510e73f0230dbbbc167e`

- Sevk irsaliyesi ilk aşamada `in_transit` teslimat sonucu alır; stok sevki ile fiziksel teslimat teyidi ayrıldı.
- İrsaliye ekranında teslim edildi/kısmi/başarısız teslimat aksiyonları; teslim alan, gerekçe ve not alanları eklendi.
- Yetki `dispatch:write`; zorunlu alanlar server-side kontrol edilir.
- Teyit geçmişi zaman, sonuç ve authenticated actor_id ile append-only olarak kaydedilir; delivered terminal durumdur.
- CI run 47801629858: 352/352 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. [CI](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47801629858)
- Kanıt: [PANORAMA_B11_13_TEST.md](audit/evidence/PANORAMA_B11_13_TEST.md); artifact ID 16051556284, SHA-256 `78858fbba925ac3b7f1ae909f3acb62d5eedb4f1904cfc9f73e3bcc481be7087`.
- Açık: teslimat kanıtı fotoğraf/imza/konum, başarısız teslimatta araç/depoya iade ve araç dönüş mutabakatı, ayrı teslimat geçmişi ekranı.
- Main/canlı/deploy korunur; Panorama görsel kabulü NOT_RUN.
