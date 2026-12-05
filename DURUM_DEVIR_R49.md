# EFE ERP R49 durum ve devir

3 Aralık 2026 · Kalıcı Git kaynak dizini `/Users/osman/Documents/Codex/EFE_ERP` · Etiket `r49` · SQLite 038.

Başlangıç R48 `e7bd762027fee829a439835283c96409f5b785f3`, SQLite 037. R48 kanıtları ve ilk başarısız Chrome denemesi Git geçmişinde korunur. İşletme verisine, R23 uygulamasına ve 3001 portuna müdahale edilmedi. Ara kurulum, ZIP, gerçek e-belge işlemi, banka bağlantısı ve ücretli API çağrısı yapılmadı.

## Değişiklikler

- Tek doğrulanmış serisiz kaynak çıkışı bulunan kısmi ve tam satış iadeleri sevke bağlanır. İrsaliye ve fatura stok hareketi üzerinden tek sayılır. Birden fazla olası çıkışı olan eski veya yeni iadenin etkilediği sevkler miktar incelemesine ayrılır. Fatura iptali kayıtları kaynak hareketi kimliğini taşır. Yeni bağlantılar lot izleme ekranında ve CSV'de görünür.
- Satın alma sözleşmesine gerekçeli askı eklenmiştir. Yeni bağlı sipariş ve bağlı taslak onayı engellenir. Önceden onaylanan sipariş kendi fiyatı ve vadesiyle kabul ve faturaya devam eder.
- Bordro taslağı bağımsız iç incelemeye açılır. Kendi taslağını onaylama, mükerrer etkin taslak ve değişen puantaj veya masraf merkeziyle onay engellenir. Ret gerekçesi ve inceleyen saklanır. Reddedilen taslak kaydı korunarak aynı döneme yeni taslak açılabilir. İşlem resmî bordro kesinleştirmesi veya muhasebe tahakkuku üretmez.
- İK listelerindeki 200 kayıt sınırı ile satışa uygun ana depo listesindeki 100 kayıt sınırı kaldırılmıştır. Diğer ekranlardaki toplam sınırların denetimi sürüyor.

## Teknik kabul ve performans

| Kontrol | Gerçek sonuç | Kanıt |
| --- | --- | --- |
| Yerel regresyon, lint ve üretim derlemesi | 137/137, lint ve derleme başarılı | `r49-acceptance.log` |
| Üretim maliyeti | 100 adetlik 40/35/25 zinciri ve dönemler arası 151, ret, normal/anormal fire regresyonu başarılı | `r49-acceptance.log` |
| HTTP | 15 rol × 6 okuma ve 15 rol × 3 yazma. 6 izinli ve 39 engelli yazma senaryosu. 32/32 eşzamanlı okuma. | `r49-acceptance.log`, `r49-role-matrix.md` |
| Chrome | Bağımsız bordro incelemesi, sözleşmeden sipariş, sözleşme askısı, karantina transferi ve bırakma, üretim kalite onayı, model yokken stok özeti | `r49-chrome.log` |
| Şema geçişi ve geri dönüş | Sentetik 037 → 038 kayıt koruması ve tek etkin taslak, başarısız adaydan ayrı geri dönüş, R48 Git arşivi yedek grubu 16/16 | `r49-acceptance.log`, `r49-r48-rollback.log` |

İlk tam kabulde eski şema beklentileri ve karantina test verisi güncellendi. İkinci koşuda HTTP tekrar testi, rol matrisi için eklenen sentetik ürünü de saydı. Tekrar testi kendi ürün koduna bağlandı ve üçüncü koşu geçti. İlk iki koşunun kanıtları saklanmıştır.

Her sürüm ayrı Git arşivinden derlendi. Aynı 500.000 satırlı sentetik veri, kolon ve HTTP istemcisi kullanıldı. Tablo her sürümde ilk indirmeyi ve aynı süreçte iki tekrarı içerir. Birinci indirmede sunucu hazırdı, işletim sistemi dosya önbelleği sıfırlanmadı. Her indirme 14.000.031 bayt doğruladı.

| Sürüm | İlk / tekrar 1 / tekrar 2 | Medyan | En kötü | Örneklenen sunucu tepe belleği |
| --- | --- | --- | --- | --- |
| R47 | 4,828 / 4,433 / 4,144 sn | 4,433 sn | 4,828 sn | 123–127 MiB |
| R48 | 4,520 / 4,161 / 4,192 sn | 4,192 sn | 4,520 sn | 120–149 MiB |

R48'in önceki 8,019 saniyelik aktarımı bu çalışmada tekrarlanmadı. R47 ve R48 arasında CSV yolu, servis rotası ve benchmark betiği aynı. R48'in örneklenen en yüksek belleği 22 MiB daha yüksek. Bu ölçümler önceki yavaşlığın veya bellek farkının nedenini belirlemiyor. Tarayıcı belleği, sorgu ve CSV üretim süresinin ayrıştırılması, iptal sonrası kaynak bırakma, eşzamanlı CSV ve karma yazma yükü açık. Ham kanıtlar `r49-r47-csv.log` ve `r49-r48-csv.log`.

## Uçtan uca kapsam ve sonraki sıra

| Zincir | Kanıtlanan kapsam | Açık kapsam |
| --- | --- | --- |
| Satıştan tahsilata | Satış, kısmi sevk, fatura, iade ve önceki tahsilat regresyonları | Tek senaryoda CRM teklifinden tahsilata belge ve denetim zinciri |
| Satın almadan ödemeye | Sözleşme, sipariş, askı, kabul, fatura, fiyat ve iptal sonrası miktar; mevcut bütçe testleri | Talep, RFQ, kalite, ödeme ve muhasebenin tek zincir kabulü |
| Hammaddeden mamule | 151 kısmi maliyet çözümü, dönemli devir, normal/anormal fire ve mevcut 153 değerleme | Kısmi 151 sarfı ve ters kayıt, yeniden açma, 150/152 eşleme, yeniden işleme |
| Kalite ve geri çağırma | Kaynak lot, sevk, doğrulanabilir iade, belirsiz kaynak, karantina hareketi | Tasfiye ve ters fiş, kısmi kalite, lot bölme/birleştirme ve yeniden sevkin gerçek uçtan uca provası |
| Bütçeden gerçekleşene | Mevcut rezervasyon, gerçekleşen ve muhasebe mutabakatı regresyonları | Tüm harcama yolları ve tek uçtan uca uygulama kabulü |
| Personelden maliyete | Puantaj, masraf merkezi, taslak ve bağımsız inceleme | Bordro tahakkuku, üretim işçiliği ve resmî mevzuat kabulü |

Sonraki öncelik karantina ret tasfiyesi ve ters kaydın, 151 kısmi sarf/ters kaydın ve çok kaynaklı lot geri çağırmanın belge bazında eklenmesidir. İşletme muhasebe eşlemeleri güncel resmî kaynaklarla doğrulanmadan mevcut 153 uygulaması değiştirilmez. Sonra sözleşme revizyonu, personelden üretim maliyetine bağlantı ve rol kabulünün tüm yazma/silme/onay durumlarına genişletilmesi gelir. Canlı geri dönüş, işletme verisiyle stok/yevmiye karşılaştırması ve geçiş sonrası kayıt mutabakatı bekliyor.
