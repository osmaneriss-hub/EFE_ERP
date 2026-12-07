# B11.34 kabul kanıtı — çok adresli rota sevki

- Repository: https://github.com/osmaneriss-hub/EFE_ERP
- Branch: `development/panorama-ilk-toplu`
- Source SHA: `d805d91f4b55007c027c34511a8735ab14c8bf6f`
- Workflow: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47927083355
- Job ID: 147005379224 — SUCCESS
- Yerel testler: 383 PASS / 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS / 0 FAIL
- Artifact ID: 16108197995
- Artifact ZIP SHA-256: `ec2614af42c2e624927cb27eae33c5dde49d7ae706ac0805179263111407234e`

## Doğrulanan senaryolar
- Siparişin seçili teslimat adresiyle doğru rota durağına eşleşmesi.
- Aynı müşterinin iki farklı adres durağında adres kimliğine göre doğru durak seçimi.
- Çok adresli müşteri için sipariş adresi belirtilmediğinde sevkin reddedilmesi.
- Günlük rota planında açık siparişlerin adres kimliğine göre doğru durağa bağlanması.
- 382 önceki kabul testinin korunması; toplam 383/383 test PASS.

## Kabul sınırları
CI gerçek Chrome arayüzü veya Panorama görsel eşdeğerliği değildir. Kullanıcı ekranı/manifesto seçim akışı henüz tamamlanmamıştır.
