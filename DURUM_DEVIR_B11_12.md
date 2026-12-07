# B11.12 — dağıtım rut durakları ve sevk snapshot
Tarih: 7 Aralık 2026
Dal: `development/panorama-ilk-toplu`
Kaynak commit: `de81342a7b8436bf5e492bddd6f1c0dd3be99d39`

- Bağımsız rota durak kartı/ekranı, müşteri ve etkin teslimat adresi ilişkisi, sıra/varış/hizmet süresi/not alanları eklendi.
- Migration 056: şirket+rota bazında durak sıra benzersizliği.
- Sevk sırasında etkin durak ve sipariş müşterisi eşleşmesi zorunlu; rota durağı ve teslimat adresi belge anı snapshot'ı irsaliyeye yazılır.
- İrsaliye listesinde araç/şoför/rut yanında durak sırası, planlanan varış ve teslimat adresi görünür.
- CI run 47800777099: 351/351 yerel test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. [CI](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47800777099)
- Kanıt: [PANORAMA_B11_12_TEST.md](audit/evidence/PANORAMA_B11_12_TEST.md); artifact ID 16051375873, SHA-256 `30cb91fe33846abda7b70d1591d5a0517b42e14fe5ffb16ab65109a52d22d040`.
- Main/canlı/deploy korunur. Panorama görsel kabulü NOT_RUN; ekran TAM değildir.
- Açık: rota gün seçimi UI'si, harita/optimizasyon/araç konumu, araç yükleme ve araç içi stok-kapanış, teslimat kanıtı akışları.
