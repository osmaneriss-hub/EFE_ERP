# DURUM_DEVIR_B11_32 — Teslimat kanıtı

## B11.32 — teslimat kanıtı altyapısı (8 Aralık 2026)
Kaynak SHA `573145e5e95bf1db91e23c29b945ef8f71f899a4`; branch `development/panorama-ilk-toplu`; SQLite şema 059. İrsaliye teslimat teyidine bağlı, actor/zaman damgalı ve değiştirilemez DeliveryEvidence kaydı; imza çizgisi SHA-256 özeti; sınırları doğrulanmış cihaz bildirimi GPS; JPEG/PNG/WebP içerik doğrulaması ve 1 MiB sınırı; şirket kapsamlı BLOB saklama/okuma; dosya UPDATE/DELETE trigger koruması eklendi. Fotoğraf ve kanıt metadatası aynı transaction'da yazılır. CI run 47922863094 SUCCESS: 379/379 test PASS, lint/build PASS, HTTP 1/1 PASS. Artifact ID 16103609803; SHA-256 `6596f2493eacc713b51acce840f333d50905a626cbec2b96ce34e92892d1472b`. Kanıt `audit/evidence/PANORAMA_B11_32_TEST.md`; devir `DURUM_DEVIR_B11_32.md`. Chrome/Panorama görsel kabulü yapılmadı; teslimat ekranı TAM değildir. UI kanıt yakalama/geçmiş ekranı, cihaz izinleri ve sevkiyat→teslimat→araç dönüş/stok mutabakatı uçtan uca kabulü açık. Main/canlı/deploy korunur.


## Değişen teknik dosyalar
- `src/lib/delivery-proof.js`
- `src/lib/sales-docs.server.js`
- `src/lib/server-fns.js`
- `schemas/DeliveryEvidence.jsonc`
- `migrations/059_delivery_evidence_files.sql`
- `tests/commercial.test.js`, `tests/backup.test.js`, `tests/product-definitions.test.js`

## Kabul
- Workflow: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47922863094
- Job: 146990278607 — SUCCESS
- 379/379 yerel test, lint, üretim derlemesi, HTTP kabulü PASS.
- Artifact: `panorama-acceptance-573145e5e95bf1db91e23c29b945ef8f71f899a4`, ID 16103609803.
- Artifact SHA-256: `6596f2493eacc713b51acce840f333d50905a626cbec2b96ce34e92892d1472b`.

## Açık / NOT_RUN
- Kanıt yakalama/görüntüleme kullanıcı ekranları.
- Gerçek cihaz kamera/GPS izinleri ve Chrome tarayıcı testi.
- Resmi Panorama ekran/işlev eşleştirmesi ve 1366×768, 1440×900, 1920×1080 karşılaştırmaları.
- Sevkiyat → kısmi/başarısız teslimat → araç/ana depo dönüş → seri/lot/maliyet mutabakatı uçtan uca kabul.

Canlı kurulum, deploy veya main dalı değişikliği yapılmadı. Migration 059 yalnız geliştirme dalı kaynaklarına eklendi.
