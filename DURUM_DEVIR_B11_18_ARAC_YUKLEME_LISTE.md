# EFE ERP — B11.18 Araç yükleme liste ekranı

Tarih: 7 Aralık 2026  
Dal: `development/panorama-ilk-toplu`

## Kod değişiklikleri
- `src/lib/vehicle-load.server.js`: şirket store kapsamlı filtreleme/sıralama/sayfalama fonksiyonu.
- `src/lib/server-fns.js`: `dispatch:read` yetkili GET API; araç, şoför, rota, durum, tarih ve pagination parametreleri.
- `tests/vehicle-load.test.js`: liste filtre ve sayfalama kabul testi.
- `src/components/erp/VehicleLoadScreen.jsx`: liste, filtre, sayfalama ve satır detay görünümü.
- `src/routes/_authed/arac-yukleme.jsx`, AppShell menü bağlantısı ve route yetkisi.

## Kullanım sınırı
Bu ekran mevcut draft manifesto kayıtlarını ve FEFO ön tahsis snapshot'ını okur. Manifesto oluşturmaz, düzenlemez, onaylamaz ve stok transferi yapmaz. Filtrelerde araç/şoför/rota ID girişleri geçici teknik alanlardır; Panorama ana veri seçim rehberleri sonraki geliştirmede bağlanacaktır.

## CI
Run: [47807919634](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47807919634)  
Head: `79cc7b0bc17f24ddff9859dbe9444c035cc5f6a4`  
Durum, bu belge hazırlanırken `in_progress`; sonuç doğrulanmadan PASS denmeyecektir.

## Açık işler
1. Araç/şoför/rota rehberleri ve arama.
2. LOJ-010 kartı: manifesto oluşturma/düzenleme, siparişlerden ürün toplama, stok/FEFO/seri/kapasite önizleme.
3. Tek transaction içinde idempotent onay ve kaynak depodan araç deposuna lot/seri/maliyet korumalı transfer.
4. Teslimat, eksik/başarısız teslimat, iade, araç dönüş sayımı ve mutabakat.
5. Gerçek tarayıcı görsel kabulü: 1366×768, 1440×900, 1920×1080.

Main, canlı veritabanı ve deployment değiştirilmedi.
