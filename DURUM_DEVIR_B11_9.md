# B11.9 — 5934 tahsilat yöntemi filtresi
Tarih: 7 Aralık 2026
Dal: `development/panorama-ilk-toplu`
Kaynak commit: `15996fa668d95a41db897149bd211a92e62aef11`

- UI: nakit, banka havalesi/EFT, kart, çek ve senet kontrollü filtresi.
- Veri ilişkisi: yalnız aynı şirketin kesinleşmiş Collection.allocations -> SalesInvoice bağlantısı; invoice_id öncelikli, kimliksiz eski kayıt için invoice_no.
- İptal/dağıtılmamış tahsilat hariç; iade/ters/iptal olayları kaynak faturanın tahsilat kapsamını izler.
- Regresyon: tahsilat yöntemi, iptal, şirket izolasyonu ve CSV kapsamı.
- CI run 47785937139: 346/346 yerel test PASS, 0 FAIL; lint/build/HTTP 1/1 PASS. [CI](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47785937139)
- Kanıt: [PANORAMA_B11_9_TEST.md](audit/evidence/PANORAMA_B11_9_TEST.md); artifact ID 16044347749.
- Şema 054, migration yok. Main/canlı/deploy korunur.
- Panorama ekran karşılaştırması NOT_RUN; 5934 ekranı TAM değildir. Araç/şoför/rota modelleri ve filtreleri açık.
