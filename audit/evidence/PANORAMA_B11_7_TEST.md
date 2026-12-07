# B11.7 — Ankara teslimat filtresi net satış beklentisi düzeltmesi

Tarih: 7 Aralık 2026
Kaynak commit: aff454459c2607929e5e9d59722702cbc0396740
Önceki commit: 40ee281a5af5b3a6b746cfc36c6db14e858b3fba
GitHub Actions: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47783561992
Job: 146508106959

## Düzeltme
- `tests/product-definitions.test.js` içindeki Ankara teslimat şehri raporunun net satış beklentisi 50 TL'den 40 TL'ye düzeltildi.
- Aynı beklenti rapor CSV dışa aktarım testinde de 40 TL olarak düzeltildi.
- Üretim hesaplama kodu, şema ve migration değiştirilmedi.
- İade/ters kayıt fixture'ındaki 5 TL satış, 2 TL iade ve 1 TL iade ters hareketinin mevcut netleştirme kuralı ile 40 TL beklenir; testin önceki 50 TL beklentisi tutarsızdı.

## Gerçek CI kanıtı
- 346/346 yerel test PASS; 0 FAIL, 0 SKIP.
- Lint PASS.
- Üretim derlemesi PASS.
- HTTP kabulü 1/1 PASS.
- Rol matrisi: 15 rol × 7 sunucu okuma kontrolü loglandı.
- İzole sentetik fixture; canlı dağıtım/üretim verisi kullanılmadı.
- Actions artifact: panorama-acceptance-aff454459c2607929e5e9d59722702cbc0396740
- Artifact SHA256: 8b4928f989b875d61f5d562427d4cc6ca13c80d413c5d125089e7ebec2a143b9

## Sınırlar
Bu, test beklentisi onarımı ve teknik CI kabulüdür. Panorama 5934 raporunun kalan veri ilişkileri, gerçek tarayıcı ekran görüntüleri, 1366×768 / 1440×900 / 1920×1080 görsel karşılaştırmaları NOT_RUN. Ekran TAM değildir. Şema 054; migration yok. Main ve canlı sistem korunmuştur; kurulum/deploy yapılmadı.
