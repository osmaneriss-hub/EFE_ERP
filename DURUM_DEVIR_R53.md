# EFE ERP R53 durum ve devir

4 Aralık 2026 · SQLite 040 · Git etiketi `r53`. Başlangıç `r52`, `00945bc21c426847c2f16f87c1e8bb14580f59d4`. Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`.

## Teslim

Muhasebe → Yevmiye → Tasfiye gider düzeltmeleri. Kesinleşmiş tasfiye gideri, ilk fiş ve fiziki stok hareketi mutabakatından sonra açık dönemde ayrı denkleştirme fişiyle başka bir etkin gider hesabına alınır. İlk gider hesabına alacak ve yeni hesaba borç yazılır. Stok hesabı ve stok hareketleri değişmez. Muhasebe yazma yetkisi ve ilk talep ile onaydan bağımsız kullanıcı gerekir. Bir tasfiye için düzeltme bir kez kaydedilir.

## Kabul

R52 başlangıç 142/142, R53 yerel 143/143, yedek ve geçiş grubu 19/19. Yeni şema geçişi yok. Lint ve üretim derlemesi geçti. Yerel test kapalı dönemin düzeltmeyi geri aldığını, iki eşzamanlı istekten birinin işlendiğini, 240 TL’nin iki gider hesabı arasında taşındığını ve kalan 8 adet karantina stokunun değişmediğini doğruladı. Chrome 11 akışta geçti. Muhasebe rolü gerçek sentetik gider düzeltmesi yazdı ve stok hareketleri aynı kaldı.

HTTP kanıtı muhasebe rolü, planlama reddi, başka şirket reddi, aynı onaylayan reddi ve ikinci kayıt reddini kapsar. Önceki 15 rol için 105 okuma, 45 yazma ve 32 eşzamanlı okuma kontrolleri korundu. İlk lint koşusu testte yinelenen değişken adı buldu. İlk HTTP koşusunda iş kuralı reddinin durum koduna göre ölçülmesi başarısızdı. Tekrarda yanıt gövdesi, iş kaydı ve yevmiye mutabakatı denetlendi.

## Zincir durumları

| Zincir | Durum | Kalan kabul |
| --- | --- | --- |
| A Satıştan tahsilata | PASS | Mevcut sentetik zincir regresyonda geçti. |
| B Satın almadan ödemeye | PARTIAL | Talep, teklifler, sözleşme revizyonu, kalite ve muhasebeli ödeme tek senaryosu. |
| C Hammaddeden mamule | PARTIAL | Çoklu kısmi sarf, iş emri 151 havuzu, ters kayıt ve yeniden işleme. |
| D Kalite reddinden tasfiyeye | PARTIAL | Gider hesabı düzeltmesi geçti. 70/20/10 bölümü, kısmi serbest bırakma, iade ve yeniden işleme açık. |
| E Lot izinden geri çağırmaya | PARTIAL | Bölme, birleştirme, yeniden sevk ve kaynakların ayrıştırılması. |
| F Bütçeden gidere | PARTIAL | Manuel kasa ve yevmiye kapsamı, ters kayıt ve tek zincir mutabakatı. |
| G Personelden üretim maliyetine | PARTIAL | Onaylı iç ücret ve üretim işçiliği dağıtım bağı. |
| H POS’tan kasa kapanışına | PARTIAL | Kasa oturumu, parçalı tahsilat, iade ve günlük mutabakat. |
| I Bayiden sevkiyat ve cari hesaba | PARTIAL | Kredi, teslim ve cari hesap zinciri ile tam bayi izolasyonu. |
| J ERP verisinden AI analizine | PARTIAL | Kalıcı kullanım, kota ve yetkili yerel model kabulü. |

PARTIAL → PASS geçişi yok. 150/152 işletme eşlemesi, devreden stok ve açılış bakiyesi mutabakatı ile onaylı hesap politikasına bağlı. R53’te 151/153 ve 153/621 üretim ve satış eşlemesi korunuyor. Onay bekleyen politika kısmi sarf geliştirmesinin teknik önkoşulu değildir. R53 bu zincirin kaynak analizini yaptı ve kısmi sarf kodu teslim etmedi.

R53’te kayıt tavanı kaldırılmadı. Tarama ve doğrulanmış bulgular `ERP_RECORD_LIMIT_AUDIT.md` içinde. R53 performans ölçümü yapılmadı. En son karşılaştırmalı CSV kanıtı R51 devir belgesinde. R23 ve 3001 test kapsamı dışında kaldı. Test veritabanları sentetikti.

Kanıtlar `/Users/osman/Documents/Codex/EFE_ERP/audit/evidence/r53-*` altında.
