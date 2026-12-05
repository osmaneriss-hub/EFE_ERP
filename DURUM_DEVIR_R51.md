# EFE ERP R51 durum ve devir

4 Aralık 2026 · Kalıcı Git kaynağı `/Users/osman/Documents/Codex/EFE_ERP` · R51 · SQLite 040. Başlangıç R50, etiket `r50`, commit `57e8b73f05c520a14101494f54f3aafd6832d7fe`, SQLite 039.

## Teslim edilen işlevler

- Denetim ekranı, 250 satır tavanı yerine şirket kapsamındaki kayıtlar arasında 100 satırlık sayfalarla gezinir. SQLite 040, şirket ve sıra indeksini ekler. Yeni kayıt, eski sayfaların sınırını kaydırmaz. İç denetim alanları HTTP yanıtına girmez.
- Genel kayıt API’sinde ofset 100.000 ile kesilmiyor. Mevcut 500 satırlık sayfa boyutu ve şirket/rol kısıtları uygulanıyor. HTTP kanıtı 100.001 ofsetinin kabulünü kapsıyor. Ortak işlem seçicilerinin ilk 500 seçenekle sınırlı yolları açık.
- İki işlev, R50 ana işlev sayımına ayrı eklendi. Tam modül kapanışı yapılmadı.

## Kabul

R50 başlangıç **141/141**, R51 yerel **142/142**. R51 yedek ve geçiş grubu **19/19**. R50 etiketinden çıkarılan bağımsız kopyada **18/18**. 039 → 040 geçişi eski denetim verisini korudu ve sorgu planı şirket indeksini kullandı.

Lint ve üretim derlemesi geçti. HTTP 15 rol için 105 okuma ve 45 yazma kontrolünü, 32/32 eşzamanlı okumayı, 257 denetim kaydının üç sayfada eksiksiz erişimini, 100.001 ofsetini, şirket ayrımını ve hassas alan kapsamını doğruladı. Chrome denetim sayfalarıyla birlikte R50’nin sekiz etkileşimini yürüttü. Testler geçici yerel sentetik veritabanlarıyla çalıştı.

| Zincir | Durum | Kabul sınırı |
| --- | --- | --- |
| A · Satıştan tahsilata | PASS | Teklif, rezervasyon, sevk, fatura, tahsilat, yevmiye ve şirket izolasyonu yerel regresyonda. |
| B · Satın almadan ödemeye | PARTIAL | Sözleşme, sipariş, kabul ve fatura var. Talep, kalite ve ödeme tek senaryoda açık. |
| C · Hammaddeden mamule | PARTIAL | 151, 40/35/25, kalite ve fire mutabakatı var. Parti başına bağımsız sarf ve ters kayıt açık. |
| D · Kalite reddinden tasfiyeye | PARTIAL | Bağımsız karantina tasfiyesi ve yevmiye var. Miktar bazlı ret kararı ile tasfiye arasındaki bağlantı açık. |
| E · Lot izlenebilirliğinden geri çağırmaya | PARTIAL | Çok kaynak, iki seviye, iade, karantina ve tasfiye sentetik zincirde doğrulandı. Kesin parti paylaştırması ve yeniden sevk açık. |
| F · Bütçeden gerçekleşen gidere | PARTIAL | Satın alma bütçesi ve gerçekleşen gider regresyonu var. Tüm harcama yolları ve zincir kabulü açık. |
| G · Personelden üretim maliyetine | PARTIAL | Puantaj ve bağımsız bordro taslağı var. Tahakkuk ve işçilik maliyeti bağı açık. |
| H · POS satışından kasa kapanışı ve muhasebeye | PARTIAL | POS satış regresyonu var. Parçalı ödeme, kasa kapanışı ve tek zincir kabulü açık. |
| I · Bayi siparişinden sevkiyat ve cari hesaba | PARTIAL | Bayi siparişi ve fiyat mevcut. Kredi, teslim ve cari hesap tek zincirde doğrulanmadı. |
| J · ERP verisinden yetkili yapay zekâ analizine | PARTIAL | Yetkili şirket ölçüleri ve yerel stok analizi regresyonu var. Model kullanım geçmişi, kota ve kapsamlı zincir kabulü açık. |

## Kanıtlar ve açık kapsam

Kanıtlar `audit/evidence/r51-*.log` altında. Rol dağılımı `audit/evidence/r51-role-matrix.md` içinde. İlk geniş kabulde eski şema beklentileri henüz 040’a taşınmamıştı ve sandbox yerel dinlemeyi engelledi. Yerel tekrar ve onaylı loopback HTTP ayrı loglarda. İlk HTTP sayfalama kanıtında Seroval çözümleme seçenekleri eksikti. Chrome denemelerinde ek hazırlık kayıtlarının son sayfa sayısı varsayımını değiştirdiği görüldü. Başarılı tekrar mevcut hazırlık kayıtlarını da hesapladı.

Üretim kısmi sarfı ve ters kayıt; WMS kısmi karar ve mali düzeltme; lot kesin paylaştırma; ekran ve rapor tavanları; tam işlem ve rol kabulü açık. 150/152 hesap eşlemesi için işletmenin onaylı hesap politikası ve devreden stokların mutabakatı bekliyor. Satın alma, satış ve CRM, finans, İK, B2B/POS, AI ve genel arayüz açıklarının kapsamı `ERP_COMPLETION_MATRIX.md` ve `ERP_MISSING_FEATURES.md` içinde.

## Üretim hesapları kaynak kontrolü

3 Aralık 2026 incelemesinde GİB metni 150’yi ilk madde ve malzeme, 151’i üretim aşamasındaki yarı mamuller, 152’yi tamamlanmış mamuller ve 153’ü ticari mallar için gösteriyor. KGK’nın 2026 TMS 2 setinde, bu standardı uygulayan işletmeler için normalin üzerindeki fire dönem gideridir. Standart maliyetin fiilî maliyete yaklaşık olması ve düzenli gözden geçirilmesi öngörülür. [GİB VUK Genel Tebliği 555, stok kodları](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Ffileadmin%2Fmevzuatek%2Fvukteblig555.pdf#page=42), [KGK TMS 2, paragraflar 16 ve 21](https://www.kgk.gov.tr/Portalv2Uploads/files/Duyurular/v2/TMS_TFRS_Setleri/2026/Kirmizi_Kitap/TMS/TMS%202.pdf#page=5).

`operations.server.js` malzeme sarfı ve mamul çıkışını 151 ile 153 arasında kaydediyor. `production-cost.server.js` parti fişinde 153 hesabını doğruluyor. `accounting.server.js` ve `sales.server.js` satış maliyeti ve ters kayıtta 153/621 kullanıyor. 150/152 geçişi için şirket, ürün ve hareket türü bazında eşleme ile satın alma, tüketim, mamul girişi, satış, iade ve açılış stoklarının ortak doğrulaması gerekiyor. R51’de hesap eşleme koduna müdahale edilmedi.

## CSV performansı

Aynı ölçüm komutu, her sürüm ve boyut için üç tekrar. Tüm satır sayıları doğrulandı. Süre tam HTTP aktarımı, bellek örneklenen sunucu RSS tepesidir.

| Kayıt | R50 medyan | R51 medyan | R50 / R51 sunucu tepe |
| ---: | ---: | ---: | ---: |
| 100.000 | 368 ms | 339 ms | 135 / 135 MiB |
| 250.000 | 1316 ms | 1298 ms | 130 / 136 MiB |
| 500.000 | 4244 ms | 4083 ms | 122 / 137 MiB |

Ham ölçümler `r51-r50-csv.log` ve `r51-csv.log`. Tarayıcı belleği, bağlantı kesilmesi ve eşzamanlı CSV aktarımı bu ölçümlere dahil değildi.
