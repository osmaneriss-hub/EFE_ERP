# B11.30–B11.31 kabul kanıtı

- Kabul edilen kaynak SHA: 64993c7c05c214e273c2ee46992b60c9042e1bad
- GitHub Actions run: 47907890394 — SUCCESS
- Yerel testler: 376 PASS, 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS, 0 FAIL
- Artifact: `panorama-acceptance-64993c7c05c214e273c2ee46992b60c9042e1bad`
- Artifact ID: 16099338556

## Test kapsamı
- Araç dönüş sayımı ve odometre/fuel validation
- Kalan stok için fiziki teslim teyidi, sayım snapshot eşleşmesi ve standart depo transferi
- Seri numaralarının transfer defterinde korunması
- Negatif/stale stok bakiyesinin reddi ve transfer oluşturmaması
- Yakıt tutarı için kasa/banka hesabı zorunluluğu
- Expense + CashMovement + JournalEntry atomik oluşturulması
- Gider fişinin VehicleReturnCheck ile ilişkilendirilmesi
- Lint, üretim derlemesi ve HTTP session/permission/idempotency/isolation kabulü

## Açık kabul
Gerçek tarayıcıda 1366×768, 1440×900, 1920×1080 ekran doğrulaması ve Panorama referans ekranlarıyla piksel/alan/işlev karşılaştırması.
