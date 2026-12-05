# EFE ERP R50 durum ve devir

3 Aralık 2026 · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP` · Git etiketi `r50` · SQLite 039. Başlangıç R49 `5873bf79357f03a771fdcd7b0ccaf980cc394608`, SQLite 038. Başlangıç regresyonu yeniden çalıştırıldı ve 137/137 geçti. R23, 3001 ve işletme verisine müdahale edilmedi. Ara kurulum ve ZIP hazırlanmadı. Gerçek e-belge, otomatik banka ve ücretli API işlemleri çalıştırılmadı.

## İşlevsel kapsam

- Planlama rolü aktif blokajdaki lot veya seri için hurda veya imha talebi açabiliyor. Bağımsız yönetici gerekçeli onayla stok çıkışı ve şirketin seçtiği etkin gider hesabına karşı kayıt oluşturuyor. Mevcut 153 stok hesabı ve ortalama maliyet politikası kullanılıyor. Kapalı dönem ve yetersiz miktar işlemi geri alıyor. Bekleyen talep sahibi tarafından iptal edilebilir. Kesinleşmiş imhanın ters fişi, tedarikçiye iade ve kısmi kalite kararı açık.
- Lot raporu ürün bazında olası mamul miktarını, fiziki ve bloke stok bakiyesini, brüt sevki, doğrulanmış iadeyi, doğrulanmış net sevki, neti bilinmeyen brüt sevki ve onaylı tasfiyeyi gösteriyor. Farklı ürünler arasında miktar toplamı alınmıyor. Çok kaynaklı üretimde kesin etkilenen birimleri belirlemek için parti giriş-çıkış eşlemesi gerekiyor.
- 151 maliyet merkezi doğrulanmış parti için açılış, maliyet çözümü, mamul, fire, kalan tutar ve yevmiye numarasını gösteriyor. 40/35/25 senaryosunda kalan 151 sırasıyla 1.260,01 TL, 525 TL ve sıfır. Bu çalışma hesap eşlemelerini, geçmiş 153 kayıtlarını ve mevcut üretim fişlerini değiştirmedi. Kısmi malzeme sarfı, üretim ters kaydı, yeniden açma, 150/152 politikasının resmî doğrulaması ve yeniden işleme açık.
- Askıdaki satın alma sözleşmesini başka yetkili yeniden etkinleştirebilir. Yetkili sona erdirme ve gerekçe geçmişi eklendi. Kesinleşmiş satın alma belgesi koşulları korunuyor. Revizyon ve çok ürün/kategori kapsamı açık.

## Uçtan uca işletme kabulü

| Zincir | Kanıt ve açık bağlantı |
| --- | --- |
| A · Satıştan tahsilata | Teklif, rezervasyon, sevk, fatura, 720 TL tahsilat, cari yevmiye, denetim ve başka şirket reddi aynı sentetik testte geçti. |
| B · Satın almadan ödemeye | Sözleşme, sipariş, kabul ve fatura ile yaşam döngüsü testleri geçti. Talep, RFQ, kalite ve ödeme tek zincir kabulü açık. |
| C · Üretim | Reçete, 151 sarf, 40/35/25, kalite ret ve onay, normal/anormal fire, maliyet ve fiş doğrulandı. Kısmi malzeme sarfı ve ters fiş açık. |
| D · Kalite ve geri çağırma | İki hammadde lotu, iki üretim seviyesi, sevk, iade, karantina ve 40 TL tasfiye fişi tek sentetik zincirde doğrulandı. 22 mamulün olası kapsamı ile 17 fiziksel, 16 bloke, 3 net sevk ve 2 tasfiye miktarı doğrulandı. Hangi birimlerin ilgili hammaddeyi taşıdığı ve yeniden sevk kabulü açık. |
| E · Bütçe | Mevcut bütçe rezervasyonu ve gerçekleşen gider regresyonları geçti. Tüm harcama yolları açık. |
| F · İK | Puantaj, fazla mesai, izin, masraf merkezi ve bağımsız taslak inceleme regresyonları geçti. Tek zincir kabulü ve resmi hesaplamalar açık. |
| G · POS | Mevcut satış ve karantina engeli regresyonları geçti. Kasa oturumu, parçalı ödeme, iade ve kapanış zinciri açık. |

## Kabul ve kaynaklar

- Başlangıç, son kabul, Chrome ve R49 geri dönüş kanıtları sırasıyla `r50-baseline.log`, `r50-acceptance.log`, `r50-chrome.log`, `r50-r49-rollback.log` dosyalarında. Parti raporunun ilk testinde eksik parametre nedeniyle iki senaryo başarısızdı. İlk kanıt `r50-production-initial.log`, düzeltilen koşu `r50-production.log`.
- Tam regresyon şema 038 → 039, önceki karantina ve bordro kayıtları, belgesiz çıkış engeli, kapalı dönem, eşzamanlı tasfiye ve geri dönüş senaryolarını içerir. R49 arşivinde yedek ve geri dönüş grubu 17/17.
- HTTP 90 okuma, 45 yazma ve 32 eşzamanlı okuma kontrolünü korudu. Tasfiye talebi ve onayında rol ve şirket ayrımı eklendi. Rol kabulü ve 203 doğrudan sunucu işleminin statik envanteri `r50-role-matrix.md` ve `r50-server-inventory.md` içindedir. Tam doğrudan URL, hassas alan, silme ve ters kayıt yetki kabulü açık.
- Chrome'da bağımsız tasfiye, stok ve yevmiye kaydı, karantina transferi ve bırakma, sözleşmeden sipariş, sözleşme askısı, bordro iç incelemesi ve üretim kalite onayı dahil sekiz etkileşim geçti.

## CSV ve kayıt kapsamı

Aynı benchmark, aynı çıktı içeriği ve yerel HTTP istemcisiyle her boyut iki kez çalıştırıldı. R49 ve R50 CSV üretim yolu aynı kaldı. Süreler tüm HTTP aktarımını, bellek ise örneklenen sunucu tepesini gösterir.

| Kayıt | R49 iki koşu / medyan | R50 iki koşu / medyan | Tepe R49 / R50 |
| ---: | --- | --- | --- |
| 100.000 | 404 / 355 ms · 379,5 ms | 399 / 368 ms · 383,5 ms | 122 / 130 MiB |
| 250.000 | 1.337 / 1.320 ms · 1.328,5 ms | 1.335 / 1.546 ms · 1.440,5 ms | 124 / 124 MiB |
| 500.000 | 4.151 / 4.140 ms · 4.145,5 ms | 4.276 / 4.306 ms · 4.291 ms | 125 / 129 MiB |

500.000 satır medyanı yaklaşık %3,5 yükseldi. Bu örneklem farkın nedenini belirlemiyor. R48'in daha yüksek bellek ölçümünün nedeni de açık. Tarayıcı belleği, iptal ve eşzamanlı CSV, sorgu planları, kilit süreleri ve karma yük ayrıca ölçülmedi. Ham ölçümler `r50-r49-csv.log` ve `r50-r50-csv.log`.

Kayıt sınırı taramasında 52 aday bulundu. Sayfalama, gerçek kapsam sınırı ve örnek kayıt seçimleri aynı taramada yer alıyor. Açık örnekler ortak işlem formunda 500 seçenek, denetim raporunda 250 kayıt ve genel kayıt API'sinde 100.000 ofset. Kanıt `r50-record-limit-candidates.log`. Uygulama genelinde kapsam sınırlarının kaldırılması açık.

## Sonraki öncelikler

Kısmi 151 sarfı ve geri dönüş fişi, 150/152 için şirket hesap planı ve resmî kaynak doğrulaması, kaliteyi miktar bazında ayırma ve fiili imhayı geri getirmeyen düzeltme akışı. Ardından parti düzeyinde çok kaynaklı lot dağılımı, sözleşme revizyonu, İK tahakkuk ve POS kasa/ödeme zinciri. Genişletilmiş stok, cari, muhasebe ve geçiş sonrası mutabakat işletme verisiyle kabul bekliyor.
