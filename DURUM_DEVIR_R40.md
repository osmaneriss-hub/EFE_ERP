# EFE ERP R40 durum ve devir

3 Aralık 2026 · SQLite 032 · Git etiketi `r40`

## Kalıcı kaynak

`/Users/osman/Documents/Codex/EFE_ERP`. Başlangıç, doğrulanmış R39 teslim arşivinden bir kez alındı. R39 geri dönüş etiketi `r39`, commit `399eaab679ba13ea80922c95392f9c19dee11f2b`. Aktif kaynak Git kontrolünde, önceki kabul arşivleri ve kanıtları kalıcı klasörde duruyor. Veritabanı, bağımlılıklar ve yerel derleme çıktıları Git dışında. R23, 3001 ve işletme verisine dokunulmadı. Ara ERP kurulumu, yeni ZIP veya dış servis çağrısı yapılmadı.

## Tamamlanan kapsam

- Teklif talebi açılırken şirkete ait stok alım masraf merkezi seçilebiliyor. Merkez ve kaynak teklif bağı taslak alış siparişine taşınıyor. Önceki teklifler ve merkez seçilmeyen talepler aynı yoldan çalışıyor. Teklif kararı bağımsız yetkili tarafından veriliyor, bütçe rezervi sipariş onayında açılıyor.
- Teslim performansı, kısmi kabulden sonra kalanı iptal edilmiş siparişleri ayrı sınıfta gösteriyor. Satırda teslim, açık bakiye ve iptal edilen miktar ayrılıyor. Bu siparişler zamanında tamamlanma yüzdesinin payına veya paydasına girmiyor.
- Proje kuralları, devir, durum, açık işler, test geçmişi, ana plan ve değişiklik geçmişi güncellendi.

## Doğrulama

| Kontrol | Gerçek sonuç |
| --- | --- |
| R39 başlangıç / R40 hedefli / R40 tam yerel | 104/104, 4/4, 105/105 başarılı. Alan testi teklif → sipariş → bütçe → kabul/iptal/fatura, şirket izolasyonu ve performans mutabakatını kapsadı. |
| Şema ve veri | Yeni göç eklenmedi. SQLite 032, mevcut göç ve kayıt koruma testleri tekrar geçti. |
| Lint, üretim derlemesi, HTTP | Başarılı. HTTP 1/1, oturum ve rol denetimleri dahil. |
| Chrome | Masraf merkeziyle teklif talebi kaydedildi. İptal edilmiş siparişte 2 kabul, 0 açık, 3 iptal görüldü. |
| Sentetik eşzamanlı yük denemesi | Teklif ve teslim performansı uç noktalarına 32 eşzamanlı HTTP okuması, 32 başarılı, toplam 72 ms. Küçük veri setinde ölçüldü. |
| Yedek ve R39 kaynak dönüşü | R39 Git etiketinden geçici ayrı kopya çıkarıldı. Sentetik geri yükleme ve şema dahil 10/10 yedek testi geçti. |

Kanıtlar `audit/evidence/r40-baseline.log`, `r40-targeted.log`, `r40-acceptance.log`, `r40-chrome.log` ve `r40-r39-rollback.log`.

## Bekleyen işler

Şirket çapında satın alma bütçesi politikası, eski siparişlerin bütçeye alınması, dövizli/seri ve dönemler arası senaryolar, yarı mamul ve maliyet muhasebesi, İK/bordro ve diğer kurumsal ekranlar açık. Büyük veriyle yük, tam tarayıcı/rol matrisi, gerçek işletme verisiyle geçiş ve canlı geri dönüş provası yapılmadı. Sonraki öncelikler şirket politikası ve eski sipariş ataması, ortak tablolarda sunucu sayfalama/filtreleme, ardından yarı mamul muhasebesi. Ayrıntılar `ERP_MASTER_PLAN.md` ve `ERP_MISSING_FEATURES.md`.
