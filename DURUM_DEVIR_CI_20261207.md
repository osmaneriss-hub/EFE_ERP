# GitHub Actions hata incelemesi — 7 Aralık 2026

## Bulgular
Run: [47803872646](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47803872646)

| Kontrol | Sonuç |
|---|---|
| Yerel testler | FAIL |
| Lint | PASS |
| Üretim derlemesi | PASS |
| HTTP kabulü | PASS |

## Kök neden
Migration `057_vehicle_load_manifest.sql` eklendiği halde `tests/backup.test.js` dosyasındaki `CURRENT_SCHEMA` sabiti 56 kalmıştı. Yedek/geri yükleme testlerinin tamamı beklenen 56 ve gerçek 57 farkından başarısız oldu. Bu, birden fazla bağımsız uygulama arızası değil, ortak test beklentisi güncelleme eksikliğidir.

## Düzeltme
- `tests/backup.test.js`: `CURRENT_SCHEMA=57`.
- Commit: `19d0e9a537cbe568d5bceb71564cb3620adc51bc`.
- Yeni CI sonucu henüz doğrulanmadı; PASS ilan edilmedi.

## Diğer uyarılar
SQLite experimental ve GitHub Actions Node 20 deprecation bildirimleri mevcut run'ın başarısızlık nedeni değil. Lint, build ve HTTP aşamaları geçmiş durumda.

## Koruma
`main`, canlı veritabanı ve dağıtım değiştirilmedi.
