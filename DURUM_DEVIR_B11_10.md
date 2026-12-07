# B11.10 — lojistik ana veri temeli
Tarih: 7 Aralık 2026
Dal: `development/panorama-ilk-toplu`
Kaynak commit: `8146bf6f6de7c998265207ef3309b91a656c4347`

- Vehicle, Driver, DistributionRoute modelleri ve üç admin-only master ekran rotası eklendi.
- Migration 055: şirket kapsamlı benzersiz araç kodu/plaka, şoför kodu ve rut kodu indeksleri.
- Sunucu doğrulaması: aktif ve şirket içi referanslar, distribütör uyumu, müşteri/durak ve adres sahipliği, sıra tekilliği.
- CI run 47788611483: 349/349 yerel test PASS, lint PASS, build PASS, HTTP 1/1 PASS. [CI](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47788611483)
- Kanıt: [PANORAMA_B11_10_TEST.md](audit/evidence/PANORAMA_B11_10_TEST.md); artifact ID 16045362538.
- Main/canlı/deploy korunur. Şema 055 yalnız geliştirme dalında.
- Açık: rut durak editörü, araç yükleme/araç stok/dönüş/kapanış, DeliveryNote araç/şoför/rut snapshot ilişkileri, 5934 filtreleri.
- Görsel Panorama kabulü NOT_RUN; lojistik ekranları TAM değildir.
