# B11.32 test kanıtı

- Repository: https://github.com/osmaneriss-hub/EFE_ERP
- Branch: `development/panorama-ilk-toplu`
- Source SHA: `573145e5e95bf1db91e23c29b945ef8f71f899a4`
- SQLite migration: `059_delivery_evidence_files.sql` (user_version 059)
- Workflow: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47922863094
- Job ID: 146990278607 — SUCCESS
- Yerel test: 379 PASS / 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS / 0 FAIL
- Artifact ID: 16103609803
- Artifact ZIP SHA-256: `6596f2493eacc713b51acce840f333d50905a626cbec2b96ce34e92892d1472b`

Kapsam: imza normalizasyonu ve özeti; GPS koordinat/doğruluk aralıkları (yalnız cihaz bildirimi); JPEG/PNG/WebP dosya içerik doğrulaması ve 1 MiB sınırı; şirket kapsamlı BLOB saklama/okuma; dosya UPDATE/DELETE trigger koruması; DeliveryEvidence update/delete koruması; teslimat geçmişine kanıt kimliği; 058→059 yedek yükseltme ve veri koruma.

Sınır: otomatik CI kabulü gerçek Chrome ekran testi, kamera/GPS cihaz izni veya Panorama görsel eşdeğerliği değildir. Teslimat ekranı TAM değildir.
