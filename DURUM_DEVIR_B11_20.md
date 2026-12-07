# B11.20 — araç yükleme fiili transfer adayı

## B11.20 — araç yükleme fiili transfer adayı
- Önceki B11.19 CI 47829450794: 356/356, lint, build, HTTP PASS.
- Taslak planı tekrar kullanılabilir hale getirildi; fiili onayda güncel FEFO, kapasite, araç/depo ilişkisi yeniden doğrulanır. Raf kimliği tahsise eklenir.
- Onay dispatch:write VE warehouse:write gerektirir; mevcut warehouseTransfer fonksiyonu ile aynı transaction içinde lot bazlı giriş/çıkış, maliyet ve denetim izi. Tekrar onay ikinci hareket üretmez. Boş araç deposu ve aynı gün manifesto şartı geçici koruma; kapanmamış yükleme engellenir.
- Yeni testler: transfer, tekrar onay, maliyet dengesi, yetki ve kapasite değişimi. CI NOT_RUN; UI onayı, gerçek araç stoğu satış izolasyonu, iade/kapanış ve Panorama görsel kabulü açık. Main/canlı değişmedi.
