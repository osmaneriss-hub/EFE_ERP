# EFE ERP R87 aday devir

## R87 aday — GitHub üzerinden nakit bütçesi yetki ayrımı

R86 temiz GitHub başlangıcı: 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce. Bütçe okuma yetkisi korunur; nakit gerçekleşmesi ve hareket sayıları yalnız cash:read izniyle döner. Aylık/yıllık API, ekran/CSV ve regresyon/HTTP senaryoları güncellendi. R87 testleri henüz çalıştırılmadı. Önceki R86 yerel kabulü 183/183, lint/build/HTTP PASS; eski loglar Mac'te. Chrome, iç transfer, banka/mizan mutabakatı açık. F PARTIAL; 57/32/10/15 sayımı değişmedi. SQLite 043; canlı geçiş yok. Ayrıntı: DURUM_DEVIR_R87.md.

## Kabul durumu

- Yerel regresyon: NOT_RUN
- Lint: NOT_RUN
- Build: NOT_RUN
- HTTP: NOT_RUN
- Chrome: NOT_RUN
- Şema değişikliği: yok
- Ana dal ve Mac kaynakları değiştirilmedi.
- Sonraki kabul: izole kopyada npm run acceptance, ardından Chrome rol/CSV ve finans iç transfer mutabakatı.
