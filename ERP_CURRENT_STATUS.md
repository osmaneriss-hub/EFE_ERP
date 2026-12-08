# EFE ERP sürüm durumu

## R93 toplu kabul düzeltmesi — ikinci commit

R92 gerçek Mac kanıtı: 188 yerel test, 186 PASS / 2 FAIL / 0 SKIP; lint FAIL (tek ayrıştırma hatası), build PASS, HTTP 0/1 (ayrıştırma hatası). R90 HTTP değişken çakışması önceki R93 commit 719acdd ile giderildi. R89 testinde mevcut SQLite bank_matched_once benzersizlik kısıtının doğrudan mükerrer kayıt girişini reddetmesi artık açıkça sınanıyor; ardından ayrı hatalı tutar senaryosunda raporun geçersiz bağlantıyı tespit etmesi doğrulanıyor. Eski satın alma testinde yeni iş kuralı hata mesajı ve kayıt sayısı doğrulaması kullanılır. Üretim kodu, şema, indeks ve test adedi değiştirilmedi. R93 tekrar kabul NOT_RUN; beklenen 188 yerel ve 1 HTTP. R86 ana dal/canlı korunur. F PARTIAL, SQLite 043. R92 log: R92_KABUL_20261206_002427/acceptance.log ve R92_HATA_ANALIZI.md. DURUM_DEVIR_R93.md.


## R93 düzeltme adayı — R92 kabul sonucu

Mac üzerindeki R92 izole kabulü (6 Aralık 2026, R92_KABUL_20261206_002427): yerel FAIL, lint FAIL, build PASS, HTTP FAIL. HTTP dosyasında reverseInput aynı kapsamda iki kez tanımlanmış; R90 değişkeni r90ReverseInput olarak ayrıldı. Eski üretim ters kayıt testleri korunur. Yerel ve lint hatalarının tam ayrıntısı mevcut terminal özetinde yok; R93 tekrar kabulü henüz yapılmadı. R86 ana dal ve Mac canlı kaynak korunuyor. F PARTIAL; SQLite 043. DURUM_DEVIR_R93.md.


## R90–R92 toplu finans adayı

- R90 c71f9c1: gerçekleşmiş virman geri dönüşü, asıl fiş korunur, tek yeni ters fiş; tarih/bakiye/yetki/dönem/tekrar kontrolü.
- R91 b8ddfb5: TL banka dönem bakiyesi ve belge satır sayısı karşılaştırması; tutar, tarih, mükerrer ve eksik ekstre bağlantısı denetimi.
- R92 734f877: ayrı sentetik şirketle pozitif HTTP finans zinciri; brüt virman hacmi etiketleri ve ters kayıt testi düzeltildi.
- R87–R92 teknik kabul NOT_RUN; beklenen 188 yerel test (183 doğrulanmış R86 + 5 yeni). HTTP ve Chrome NOT_RUN. Gerçek kabul kanıtı henüz yok.
- SQLite 043; 57/32/10/15 ve F PARTIAL değişmedi. Döviz/same GL virman, kısmi geri dönüş, tarihli açılış, belge doğruluğu ve kayıtlı dönem onayı, performans, Chrome ve canlı geçiş açık.
- R86 main ve Mac kaynağı korunur. Sonraki kapı: ayrı geçici GitHub kopyasında tüm testler, lint, build, HTTP; sonra CRM/ürün paketine devam. Üretim ve bağlı işçilik son sırada.
- DURUM_DEVIR_R90.md, DURUM_DEVIR_R91.md, DURUM_DEVIR_R92.md.


## R87–R89 toplu finans adayı · GitHub geliştirme dalı

- GitHub başlangıcı R86: 6bfaf4d; Mac başlangıcı R86: 6671efc. R87 fa37e9e, R88 ef58302 + 6961c83, R89 c8a5de2. Ana dal R86 korunur.
- R87: nakit gerçekleşmeleri için sunucuda cash:read; bütçe hedefi okuma ayrı. R88: iki hareket/tek dengeli fiş üreten TL virman, bakiye/dönem/referans kontrolü, doğrulanmış virman ayrımı, ekstre hareket tekilliği, kasa/bütçe/nakit planı ve CSV. R89: bugünkü alt kayıt–yevmiye farkı, banka bağlantı denetimi, çift okuma yetkisi ve CSV.
- R86 Mac kabulü 183/183, lint/build/HTTP PASS; R87–R89 henüz çalıştırılmadı (3 yeni yerel senaryo, toplam beklenen 186; HTTP ve Chrome açık).
- F PARTIAL; 57 ana işlev / 32 tamam / 10 kısmi / 15 açık, değişmedi. SQLite 043. Virman ters kaydı, geçmiş manuel virmanlar, aynı kodlu/dövizli virman, tarihli açılış ve gerçek banka kapanış bakiyesi, büyük veri ölçümü açık. Yeni raporlar mevcut şirket kayıtlarının tamamını tarar; sabit toplam kayıt tavanı eklenmedi, performans ve bellek kabulü açık.
- Canlı geçiş/ara ERP kurulumu yapılmadı. Sonraki adım: izole toplu teknik kabul; sonra finansın kalan kapsamı, CRM/ürün, İK, AI, lot izlenebilirliği. Üretim ve bağlı işçilik son sırada.
- Ayrıntılar DURUM_DEVIR_R87.md, DURUM_DEVIR_R88.md, DURUM_DEVIR_R89.md. R86 test kanıtları Mac'te korunur; yeni kabul kanıtı henüz yok.


## R87 aday — GitHub üzerinden nakit bütçesi yetki ayrımı

R86 temiz GitHub başlangıcı: 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce. Bütçe okuma yetkisi korunur; nakit gerçekleşmesi ve hareket sayıları yalnız cash:read izniyle döner. Aylık/yıllık API, ekran/CSV ve regresyon/HTTP senaryoları güncellendi. R87 testleri henüz çalıştırılmadı. Önceki R86 yerel kabulü 183/183, lint/build/HTTP PASS; eski loglar Mac'te. Chrome, iç transfer, banka/mizan mutabakatı açık. F PARTIAL; 57/32/10/15 sayımı değişmedi. SQLite 043; canlı geçiş yok. Ayrıntı: DURUM_DEVIR_R87.md.


## R83

[R83 durum ve devir](DURUM_DEVIR_R83.md)

## R82

[R82 durum ve devir](DURUM_DEVIR_R82.md)

## R81

[R81 durum ve devir](DURUM_DEVIR_R81.md)

## R80

[R80 durum ve devir](DURUM_DEVIR_R80.md)

## R79

[R79 durum ve devir](DURUM_DEVIR_R79.md)

## R78

[R78 durum ve devir](DURUM_DEVIR_R78.md)

## R77

[R77 durum ve devir](DURUM_DEVIR_R77.md)

## R76

[R76 durum ve devir](DURUM_DEVIR_R76.md)

## R75

[R75 durum ve devir](DURUM_DEVIR_R75.md)

## R74

[R74 durum ve devir](DURUM_DEVIR_R74.md)

## R73

[R73 durum ve devir](DURUM_DEVIR_R73.md)

## R72

[R72 durum ve devir](DURUM_DEVIR_R72.md)

## R71

[R71 durum ve devir](DURUM_DEVIR_R71.md)

## R70

[R70 durum ve devir](DURUM_DEVIR_R70.md)

## R69

[R69 durum ve devir](DURUM_DEVIR_R69.md)

## R68 · 5 Aralık 2026

[R68 durum ve devir](DURUM_DEVIR_R68.md)

## R67 · 5 Aralık 2026

[R67 durum ve devir](DURUM_DEVIR_R67.md)

## R66 · 5 Aralık 2026

[R66 durum ve devir](DURUM_DEVIR_R66.md)

## R65 · 5 Aralık 2026

[R65 durum ve devir](DURUM_DEVIR_R65.md)

## R64 · 5 Aralık 2026

[R64 durum ve devir](DURUM_DEVIR_R64.md)

4 Aralık 2026 · R63 · SQLite 043. [Ticari belge seçicileri ve devir](DURUM_DEVIR_R63.md).

4 Aralık 2026 · R62 · SQLite 043. [Çalışma alanı sürüm geçmişi ve devir](DURUM_DEVIR_R62.md).

4 Aralık 2026 · R61 · SQLite 043. [E-belge liste kabulü ve devir](DURUM_DEVIR_R61.md).

4 Aralık 2026 · R60 · SQLite 042. B satın alma zinciri PASS. [R60 durum ve devir](DURUM_DEVIR_R60.md).

4 Aralık 2026 · R59 · SQLite 042. Satın alma talebi, bağımsız onay ve teklif bağlantısı. [R59 durum ve devir](DURUM_DEVIR_R59.md).

4 Aralık 2026 · R58 · SQLite 042. POS karma iade, kapanış sonrası iade, satış iptali ve kanal kârlılığı. [R58 durum ve devir](DURUM_DEVIR_R58.md).

4 Aralık 2026 · R57 · SQLite 042. POS kasa oturumu, nakit ve kart ödemeli satış, kısmi iade ve sayım farkı. [R57 durum ve devir](DURUM_DEVIR_R57.md).

4 Aralık 2026 · R56 · SQLite 041. Mal kabul kalite ayrımı, kısmi serbest bırakma ve ret lotundan iade. [R56 durum ve devir](DURUM_DEVIR_R56.md).

4 Aralık 2026 · R55 · SQLite 040. İş emrinde tekrarlı kısmi sarf, 151 birikimi, kullanılmamış son mamul ve malzeme ters fişleri. [R55 durum ve devir](DURUM_DEVIR_R55.md).

4 Aralık 2026 · R54 · SQLite 040. Katalog ve seçici sayfalaması, kasa toplamı ve yerel belge kapsamı. [R54 devir belgesi](DURUM_DEVIR_R54.md).

4 Aralık 2026 · R53 · SQLite 040. Fiziki tasfiye gider düzeltmesi yevmiye ekranında. [R53 durum ve devir](DURUM_DEVIR_R53.md).

4 Aralık 2026 · R52 · SQLite 040. Ortak işlem formlarında referans seçicileri sunucu sayfalarıyla çalışır. [R52 durum ve devir](DURUM_DEVIR_R52.md).

4 Aralık 2026 · R51 · SQLite 040. Denetim izi ve genel kayıt ofseti kabulü [R51 devir belgesinde](DURUM_DEVIR_R51.md). Modül kapatma programı devam ediyor.

3 Aralık 2026 · R50 · SQLite 039. Aktif kaynak ve kabul sonuçları [R50 devir belgesinde](DURUM_DEVIR_R50.md).

3 Aralık 2026 · R49 · SQLite 038 · Kalıcı Git kaynağı.

Lot iadesi, sözleşme askısı, bordro taslağı, test kanıtları ve açık iş kapsamı [R49 devir belgesinde](DURUM_DEVIR_R49.md).

3 Aralık 2026 · R48 · SQLite 037 · Kalıcı Git kaynağı.

Kalite onaylı partiler, karantina transferi, TL tedarikçi sözleşmesi ve bütçe yorumu için güncel kapsam [R48 devir belgesinde](DURUM_DEVIR_R48.md). Önceki sürümlerin kayıtları aşağıdadır.

2 Aralık 2026 · Ayrı yerel geliştirme ve doğrulama kopyası.

## Sevk, iade ve döviz güncellemesi

- İrsaliyeler ekranından her sevk ayrı faturalanabiliyor. Fatura stok çıkışını tekrarlamıyor ve bir siparişte toplu fatura ile sevk faturaları karıştırılamıyor.
- Satış iadesi ekranı, tahsil edilmiş bölüm için gerçekleşmiş geri ödeme kaydını hesap ve referansla işliyor. Eski iadede belgeye ait satır eşleşmesi, stok ve muhasebe fişleri yeniden yaratılmadan denetim izine ekleniyor.
- Alış iadesi, orijinal mal kabul lotu, açık tedarikçi borcu ve iade belgesi üzerinden işleniyor. Çek cirosunun ters yevmiye kaydı satıcı borcunu tekrar açıyor. Ters kaydedilen çek yeni bir belge referansıyla tekrar ciro edilebilir. Önceki tedarikçinin ekstre geçmişi korunur. Ödenmiş alış faturası iadesinde gerçekleşmiş tedarikçi geri ödemesi kasa veya banka girişi olarak işlenir. Geri ödeme henüz gelmemişse tedarikçi alacağı cari ekstrede görünür ve daha sonra tam veya parçalı olarak kapatılabilir. Alış iadesinde mal kabul lotunun maliyeti ve faturada muhasebeleştirilmiş 153 tutarı kendi kaynak değerleri üzerinden terslenir ve fark iade kaydında gösterilir.
- Döviz hareketleri ekranında USD, EUR ve GBP tutarı ile girilen işlem kuru saklanıyor. Yevmiye tutarı TL olarak üretiliyor. Dövizli belgeler, kur farkı ve dönem sonu değerleme açık.
- Otomatik banka ekstre bağlantısı kapsam dışında. CSV ekstre aktarımı ve yerel mutabakat kullanımda.

Geliştirme sırası ve her iş paketinin kapanış koşulu `ERP_MISSING_FEATURES.md` içinde yer alır.

## Eski satış iadelerinin düzeltilmesi

Kesinleşmiş satış iadesi belge referansı ve gerekçeyle ters kaydedilebilir. Asıl yevmiye korunur. Ters yevmiye, asıl iade lotundan çıkış ve fatura bakiyesi güncellemesi aynı işlemde yazılır. Daha önce müşteriye geri ödeme yapıldıysa gerçekleşmiş geri tahsilat banka veya kasa hareketi olarak kaydedilir. Cari ekstre ve satış analizi asıl işlem ile ters kaydı kendi tarihlerinde gösterir. Kaynak kanıtı eksik ve iade lotu taşınmış veya kullanılmış kayıtlar inceleme gerektirir.

## Çoklu döviz

USD, EUR ve GBP satış ve alış siparişleri ile iç faturalar, döviz tutarlarını ve TL yevmiye tutarını birlikte saklar. Faturada teslim veya mal kabul tarihi için yeniden kur ve kaynak referansı girilir. Döviz banka hareketi faturaya tam veya kısmi işlenebilir; tutarın TL karşılığı defterde kapanan miktarla eşleşir. Banka ekstresi para birimine göre elle veya tekil işlem referansıyla eşleştirilebilir. Kur farkı için tek ve pozitif KDV oranlı işlemlerde mevcut belgenin referansı, matrahı ve KDV’si doğrulanarak yevmiye oluşturulabiliyor. Açık döviz faturası güncel tarihte değerleniyor ve ertesi güne ters kayıt düşülüyor. Ekstre satırları tekil aday varsa topluca eşleşiyor. Kur farkı belgesi düzenleme, çok oranlı ve istisnalı farklar, geriye dönük dönem sonu değerleme, dövizli iade ve doğrulanmış UBL açık.

## Toplu döviz değerlemesi

Muhasebe → Döviz değerleme ekranından bir para birimi için açık satış ve alış faturaları ile ERP’ye kaydedilmiş döviz banka bakiyeleri aynı gün ve kur üzerinden değerlenir. Yevmiye ile ertesi gün ters kaydı aynı veritabanı işlemi içinde oluşur. Her belge ve banka hesabının bakiye, defter tutarı ve farkı sonradan açılabilir. Aynı şirket, gün ve para birimi için tekrar kapama ve kapanan tarihe yeni döviz işlemi reddedilir. Açık geçmiş tarih için o güne kadar gerçekleşen banka ve fatura kapama hareketleri kullanılır. Sonraki hareketler geçmiş bakiyeyi değiştirmez. Eksik ödeme veya iptal kayıtları ve kapalı tarihler işlemden önce reddedilir. Otomatik kur doğrulama ve tutarsız banka bakiyesinin muhasebe düzeltmesi açıktır.

## Proje hakedişi faturası

Projeler ekranında onaylı hakediş, işveren kabul tarihi ve belge referansı ile satış hizmet faturasına dönüşür. Genel KDV usulündeki belge, stok hareketi açmadan cari ve yevmiye oluşturur. Faturalanan net tutar ve tahsilat proje özetinde görünür. Tahsil edilmemiş iç fatura iptal edildiğinde ters yevmiye kaydı ve yeniden faturalama bağlantısı korunur. Tevkifat, istisna, dönem aşımı ve resmî e-belge kabulü açıktır.

## Üretim kalite onayı ve MFA kurtarma

- Kalite onaylı emirde operatör kabul ve fire miktarını bildirir. Ayrı planlama kullanıcısı onaylar ya da gerekçeyle geri gönderir. Onaya kadar stok yazılmaz. Kabul edilen mamul stoğa girer, normal fire malzeme maliyetinde kalır. Anormal fire için seçilen etkin gider hesabına yevmiye oluşur. Eski emirler mevcut tamamlama akışını kullanır.
- Profil ekranında MFA açılışında veya geçerli parola ve yeni TOTP ile yenilemede sekiz tek kullanımlık kod gösterilir. Saklanan kodlar özetlenir. Yenileme eski kodları ve oturumları iptal eder. Kullanım denetim kaydına kod değeri olmadan yazılır.

## KDV kapanışı ve yıllık amortisman

Muhasebe içindeki KDV kapanış ekranı, dönem yevmiyesinden hesaplanan ve indirilecek KDV ile önceki devri çıkarır. Mahsup fişi, ödenecek tutarı veya sonraki döneme devri yazar. Kapanan veya önceki dönem için yeni KDV kaydı engellenir. Sabit kıymette taşıt dışı genel kapsam için VUK cetvel referansıyla yıllık normal veya azalan yöntem seçilebilir. Tamamlanmış yıllar kaydedilir. KDV kapanışları son aydan başlayarak gerekçeli ters fişle yeniden açılabilir. Genel muhasebe dönemi kilidi ve sonraki 360 borç hareketi korunur. Yasal beyan, özel kıst ve resmî e-Defter kapsamı açıktır.

## Amortisman cetveli sürümleri

Yetkili kullanıcı, resmî kaynak referanslı cetvel satırını geçerlilik tarihleriyle kaydeder. Yıllık sabit kıymet kartı cetvel seçildiğinde edinim tarihini ve kategoriyi denetler, ilan edilen oran ve ömrü karta kopyalar. Yeni cetvel sürümü geçmiş kayıtları değiştirmez. GİB cetvelinin tamamı ve otomatik güncelleme bu sürümde açık.

## Binek otomobil kıst amortismanı

Kiralama ve işletme istisnası dışındaki binek otomobillerde aktifleştirilen maliyet 254 hesabına yazılır. Kıst normal yöntemde edinim ayı tam sayılır. İlk yılın ayrılmayan kısmı son yılda kalan defter değeriyle birlikte itfa edilir. Bu yöntemde 191 hesabına indirim yazılmaz. Edinim yılı 2020–2026 için belgeli ilk/ikinci el ve ÖTV/KDV maliyet sınıfı üzerinden yıllık muhasebe gideri, vergi indirimi ve KKEG ayrı, salt okunur raporlanır. Eski kıymetler fişleri değiştirmeden bir kez sınıflandırılabilir. Vergi matrahı beyannamesi, satışın vergi kaydı, eski geçiş rejimi ve diğer gider sınırları açıktır.

## Uygulanan işler

| İş | Bu sürümün kapsamı |
| --- | --- |
| Kaynak birleştirme | Sohbette erişilen kaynaklar 165 dosyaya eşlendi. Değişiklik öncesi kaynak arşivi ve dosya başına köken/SHA-256 envanteri eklendi. |
| Bağımsız çalıştırma | React ve TanStack Start korundu. Node/Nitro ve SQLite, önceki platforma bağlı SDK, çalışma zamanı, hata telemetrisi ve oturum servisini değiştirdi. |
| Ticari çekirdek | Cari, ürün ve depo; teklif, sipariş, irsaliye, fatura, iade, manuel/FIFO tahsilat; alış siparişi, mal kabulü, fatura, kısmi ödeme; kasa/banka, çek/senet, gider; mizan, muavin, yevmiye ve sabit kıymet ekranları yerel veriye bağlandı. |
| Rapor ve mutabakat | Cari ekstre ve vade yaşlandırma, ürün düzeyinde satış kârlılığı, 191/391 dönem hesabı özeti, elle ekstre satırı girişi ve banka hareketi eşleştirme. |
| Atölye ve depo | Tek seviyeli reçete, açık iş emirlerine göre malzeme ihtiyacı, tek operatör ataması, dokunmatik başlat/duraklat/tamamla, FEFO hammadde sarfı, mamul girişi ve aynı işlem içindeki lot transferi. |
| Güvenlik ve denetim | Şirket kapsamı, sınırlı roller, rol geçişi, TOTP, yetki ve veri alanı denetimi, işlemsel geri alma, mükerrer belge/yeniden deneme koruması, denetim izi, dönem kilidi ve SQLite yedekleme. |
| e-Dönüşüm ve AI | Yerel XML taslağı ve önizleme hazır. Haricî e-belge gönderimi ve AI servisi devre dışı. |
| Türkiye mevzuatı | VUK, TTK, KDV, e-Belge ve KVKK kaynakları ile uygulanan kontroller ve doğrulanmamış maddeler işlev bazında eşleştirildi. |

## İlerleme kaydı

1. Erişilen sohbet metinleri ve ekler, kaynak ağacına eşlendi ve özgün yedek alındı.
2. Bağımsız veri ve oturum katmanı kuruldu. Korumalı bağlantılar ayrı kopyada tamamlandı.
3. Finans ve stok akışlarında yuvarlama, yetki, mükerrer işlem, iade bakiyesi ve geri alma davranışı düzeltildi.
4. Raporlar, banka eşleştirme, rol geçişi, tek seviyeli üretim ve lot transferi eklendi.
5. Yürütülen kontroller ile açık işler `ERP_TEST_RESULTS.md` ve `ERP_MISSING_FEATURES.md` dosyalarına işlendi.

## Kullanım sınırı

Bu geliştirme sürümünde tam üretim ve tüm rol kabul senaryoları açık durumdadır. Gerçek mükellef/işletme kullanımı için mevzuat ve entegrasyon doğrulama satırları kapanmalıdır. Canlı ortama yayınlama, veri geçişi ve gerçek haricî işlem yapılmadı.

## İkinci geliştirme turu

- CRM fırsatı, aynı cariye ait etkin teklife ve kazanıldığında teklifin siparişine bağlanır.
- Proje ve hakediş kaydı sözleşme tutarıyla sınırlandırılır. Hazırlayan kendi hakedişini onaylayamaz. Hakediş, iç onay kaydıdır.
- Bayi hesabı kararlaştırılmış bir cariye bağlanır. Katalog, özel fiyat, sepet ve geçmişi şirket ve kullanıcı kapsamında çalışır. Tezgâh ekranı aynı stok ve sipariş motoruyla iç sipariş açar.
- Yönetici, rol başına kısayol seçebilir ve sıralayabilir, sürüm kaydedebilir, yayınlayabilir ve eski sürüme dönebilir.
- Depo rafı, raf transferi ve raf bazlı FEFO çıkışı eklendi. Banka ekstresi UTF-8 CSV aktarımı, hatada tüm satırları geri alır ve aynı satırı iki kez işlemez.
- Satış analizi ürün, cari ve ay kırılımında net/KDV/maliyet/brüt kârı ve CSV çıktısını sunar.

## Üçüncü geliştirme turu

- Personel kartı, puantaj, kesişmeyen izin talepleri ve ayrı kullanıcı onayı eklendi. Bordro hazırlık kaydı, dışarıda doğrulanan kesintiyi ve puantaj dakikasını saklar.
- Pazaryeri JSON dosyası mevcut sipariş ve stok rezervasyonu akışına bağlandı. Kanal referansının tekrarı ikinci kayıt üretmez.
- Depo toplama emri, ürün/lot/raf/miktar doğrulaması, paketleme ve sevk bağlantısı eklendi. Açık toplama varken doğrudan faturalama engellenir.
- Alt reçete revizyonlarıyla çok seviyeli brüt malzeme açılımı, ürün döngüsü ve derinlik denetimi eklendi. Alt mamul üretim emirleri ayrı açılır.
- Kısmi mal kabulleri stok ve 329 ara muhasebe kayıtlarına bağlandı. Fazla teslim engellendi ve tam kabulden sonra faturalama çalışır.

## Dördüncü geliştirme turu

- İş merkezi, günlük vardiya ve iş emri kapasite çizelgesi. Vardiya ve termin sınırları ile iş merkezi ve operatör çakışmaları denetlenir.
- Seçili depoda eldeki, SKT’si geçmemiş ara mamul düşüldükten sonra kalan miktar alt reçeteye açılır. Önizleme stok ayırmaz ve iş emri oluşturmaz.
- Yönetici mevcut şirket hesaplarının rollerini değiştirebilir veya hesabı kilitleyebilir. Değişiklik oturumları geçersiz kılar ve denetim izine yazılır.
- İç çek cirosu kaydı açık alış faturasıyla eşleşir. Kasa hareketi oluşturmadan tedarikçi bakiyesine yansır. Yeni senetler 121/321 hesaplarına bağlanır. Eski senetler ilk kaydın hesabını kullanır.
- Gider kaydı isteğe bağlı olarak etkin projeye bağlanır ve proje toplamına yansır.

## Beşinci geliştirme turu

- Aynı satış siparişi birden fazla irsaliyeyle sevk edilebilir. Yalnız kalan miktar rezerve kalır. Tam sevkte tek fatura tüm irsaliyeleri ve gerçekleşen stok maliyetini kullanır.
- Konsolide faturanın yerel iptalinde bağlı stok çıkışları ters çevrilir. Haricen iletilmiş e-belge kaydı varsa yerel otomatik iptal engellenir.
- İade, fatura satırı sıra numarasına bağlanır. Aynı ürün farklı fiyatlı satırlarda ayrı iade edilebilir. Geçmiş iadenin satırı belirsizse manuel mutabakat istenir.

## Binek vergisel rapor güncellemesi

Yerel alan testleri 47/47 geçti. Bu kopyada bağımlılık kurulumu, lint, üretim derlemesi, HTTP ve tarayıcı kabulü tamamlanamadı; eski PASS kayıtları yeni derleme kanıtı değildir.


## Yeni kaynak teslimi — üretim ve işletim güvenliği

- `kapasite` ekranında iş merkezi başına çoklu gün içi vardiya, planlı duruş, iptal, dolu/kapalı/boş dakika. Mevcut vardiya ve emir kayıtları korunur. 022 SQL göçü eski tek vardiyayı 1 numaralı vardiya olarak kabul eder.
- `uretim` ekranında termin bazlı MRP önizlemesi: SKT uygun mevcut lotları depoya göre bir kez tahsis eder, eksik ara mamulü alt reçeteye açar. Salt okunurdur; planlı satın alma/üretim girişleri, rezervasyon ve temin süreleri kapsam dışıdır.
- SQLite çevrimiçi yedek, bütünlük kontrolü, AES-256-GCM/scrypt şifreleme ve yeni dosyaya geri yükleme. Kaynak şemaya müdahale yok.
- Node 22.22+ kurulum şartı; HTTP testinin seroval yüklemesi yalnız etkinleştirilince gerçekleşir. Yerel test ve tam kabul komutları ayrı.
- 52 yerel test başarılı, 1 HTTP atlandı. Yeni JSX ekranları gerçek derleme ve tarayıcı kabulü bekliyor. Önceki sürümün tam derleme kayıtları bu sürüm için kullanılmaz.

## Kurumsal ana veri ve kayıt ekranları — şema 023
- Ana veri tanımları: kategori/alt kategori, marka, ürün sorumlusu, satış temsilcisi, bölge, cari grubu; şirket kapsamı ve yönetici yazma yetkisi. Alt kategori üst kategoriyle doğrulanır. Barkod tekrarına izin verilmez. Etkin kartların kullandığı tanımlar pasifleştirilemez; ilişki temizlenebilir. Eski kartlar sınıflandırma olmadan korunur.
- Ürün ve cari kartlarında sınıflandırma, ticari alanlar, aktif/pasif ve gruplu form. Ortak RecordScreen kullanan ekranlara yoğun tablo, seçili kayıt detay özeti, sütun görünürlüğü, sayfa boyutu, mevcut sayfada arama/filtre/sıralama, CSV ve yazdırma eklendi. Özel ekranlar aynı kapsamda değildir.
- Satış analizi yeni kırılımları güncel ana veri atamasına göre hesaplar, belge tarihindeki tarihsel atamayı saklamaz. Stok rezervasyonu/SKT ve personel aylık özet geliştirmeleri de bu pakete dahil.
- 56 yerel test PASS. 227 JS/JSX dosyası sözdizimi kontrolü PASS (TypeScript parser); bu tam lint veya derleme değildir. Bu kaynak sürümünün lint/build/HTTP/tarayıcı kabulü açık. Önceki 022 paketi kullanıcının Mac ortamında 52 yerel test, npm kurulumu, lint, build ve uygulama açılışıyla doğrulanmıştır; 023 paketi için bu sonuçları tekrar kullanmayın.

## R24 — Ticari ürün detayları
023 kaynak kopyası üzerinden 024 göçü: ürüne bağlı birim dönüşümü, alternatif barkodlar ve geçerlilik/miktar/müşteri/para birimi bazlı fiyat satırları. Ürün detayında yöneticiye açık kompakt sekmeler, fiyat simülasyonu ve son 100 stok hareketi. Müşteriye özel fiyat önceliklidir; sonra en yüksek uygun miktar kademesi seçilir. Aynı kapsam/kademe/tarih çakışması reddedilir. Fiyat simülasyonu belge oluşturmaz, stok veya muhasebe kaydı değiştirmez; fiyat ve dönüşüm henüz satış/alış belgelerine otomatik uygulanmaz. R23'teki `no-control-regex` hatası için yalnız ilgili CSV koruma satırına açıklamalı ESLint istisnası eklendi. 58 yerel test ve 230 JS/JSX sözdizimi kontrolü PASS; tam lint/build/HTTP/tarayıcı kabulü açık.

## R25 çalışma kontrol noktası (nihai teslim değil)
R24 üzerine ortak RecordScreen kayıtlı görünüm yönetimi eklendi. Kullanıcı, şirket, aktif rol ve ekran anahtarıyla tarayıcı yerel depolamasında adlandırılmış arama, filtre, sıralama, görünür sütun ve sayfa boyutu ayarı saklanır. Oluşturma, uygulama, üzerine yazma teyidi ve silme arayüzü var. Sunucu veritabanı veya şema değiştirilmedi (024). Ayarlar sunucuya eşitlenmez; aynı tarayıcı profilinde yerel veri olarak tutulur. Filtreler yüklenen sayfayla sınırlıdır. 59 yerel test başarılı, tam kabul açık. Kullanıcının çalışan R23'üne müdahale edilmedi.

## R26 — Satış fiyatı ve cari risk
Teklif ve satış siparişi kalemlerinde temel birim fiyat listesi önerisi ve açık uygulama eylemi, işlem anında sunucu teyidi, fiyat kuralı anlık kaydı eklendi. Kabul edilmiş teklif dönüşümünde fiyat geçmişi korunur. Cari ekstreye açık fatura, sipariş, toplam risk, limit/kalan limit ve gecikme bilgisi eklenir. 61 yerel PASS, 230 JS/JSX sözdizimi PASS; yeni lint/build/HTTP/tarayıcı kabulü açık. Şema 024; eski Mac kurulumuna müdahale yok. Sınırlar `DURUM_DEVIR_R26.md` içinde.

## R27 ara çalışma kontrol noktası
Tarihsel temsilci ataması, aylık hedef/tahmini prim planı ve belge olayları, şirket çapında alacak yaşlandırma ve risk merkezi eklendi. 025 şeması. 65 yerel PASS, 239 JS/JSX ayrıştırma PASS; tam kabul açık. Ayrıntılar `DURUM_DEVIR_R27.md` içinde; R23 Mac kurulumu değiştirilmedi.

## R28 — Tedarik ve borç merkezi
`/tedarik-merkezi`, satın alma menüsü ve `purchase:read` yetkisiyle şirket kapsamlı salt okunur 7 sekmeli rapor. Güncel açık borç yaşlandırması, tahmini teslim/fatura bekleyen yükümlülük ayrımı, alış iadesi geri ödeme alacakları, döneme göre ürün/tedarikçi ağırlıklı alış fiyatları ve belge geçmişi. Arama/filtre/sıralama/sayfa/CSV; cari ekstre ve alış ekranlarına bağlantı. 67 yerel PASS; şema 025. Tam teknik ve tarayıcı kabulü açık. Ayrıntı ve sınırlar `DURUM_DEVIR_R28.md` içinde.

## R29 stok ve ikmal planlama
`/stok-planlama` ekranında ürün asgari stok ihtiyacı, açık satış rezervasyonu, kullanılabilir stok, SKT, açık onaylı alış satırları, alış sonrası tahmini miktar, depo/raf/lot ve veri kalitesi sekmeleri. Temel birim ve güncel şirket kayıtları kullanılır; mal kabul edilen miktar bekleyen alışa tekrar eklenmez. Yetkili salt okunur çalışma; otomatik sipariş veya stok hareketi yaratmaz. 69 yerel test PASS, tam kabul açık.

## R30 — Depo sayım oturumu ve tedarikçi teklifleri
Yeni `/stok-sayim` ekranı mevcut lot anlık görüntüsü, sayılan miktarlar, bağımsız onay, stok ve 197/397 fark fişleri, eski stok görüntüsünü engelleme, tek açık sayım, gerekçeli iptal ve CSV içerir. `/tedarikci-teklifleri` çok ürünlü TL sepet, teklif/termin karşılaştırması, bağımsız karar ve seçilen tekliften tek taslak alış siparişi oluşturur. 026 şeması; 75 yerel PASS; tam kabul açık. Sınırlar `DURUM_DEVIR_R30.md` içinde.

## R31 — Teslim performansı ve depo barkod sorgusu
`/teslim-performansi`: sipariş tarihine göre dönem, termin, gerçek mal kabul, tamamlanma/gecikme, veri uyarısı ve tedarikçi KPI; manuel alış termini eklendi. `/depo-barkod`: ana/alternatif barkodla depo/raf/lot/SKT sorgusu. Salt okunur raporlar, kompakt tablolar, filtre/sıralama/CSV; stok yazma veya seri numarası takibi yok. Şema 026; 78 yerel PASS; tam kabul açık. Sınırlar `DURUM_DEVIR_R31.md` içinde.

## R32 — Barkodlu lot transferi ve üretim malzeme maliyet merkezi
`/depo-barkod` yazma yetkilileri için gerçek lot/raf transferi, alternatif birimden tam dönüşüm, açık toplama emri kilidi (manuel transfer dahil) ve mevcut stok defterinde atomik giriş/çıkış. `/uretim-maliyet` tamamlanan iş emirlerinde sarf/mamul/anormal fire maliyetinin kayıtlı stok ve fişlerle mutabakatı, mamul bazlı ağırlıklı maliyet, dönem/filtre/CSV ve tutarsız kayıt uyarıları. Şema 026; 81 yerel PASS, tam kabul açık. Kapsam ve kararlar `DURUM_DEVIR_R32.md` içinde.

## R33 — Nakit planlama ve üretim ek maliyet senaryosu
`/nakit-planlama` etkin TL kasa/banka kayıtlarından ve güncel açık fatura vadelerinden 7–90 günlük salt okunur senaryo, tahsilat oranı, günlük bakiye/açık, kaynak detayları ve dışlama/uyarı sekmeleri. `/uretim-maliyet` mutabık pozitif mamul iş emrine manuel ek işçilik/makine/genel gider senaryosu; yeni fiş veya stok maliyeti kaydı yok. Şema 026; 84 yerel PASS, 259 JS/JSX ayrıştırma PASS, tam teknik/tarayıcı kabulü açık. Sınırlar ve kararlar `DURUM_DEVIR_R33.md` içinde.

## R34 güncellemesi · 3 Aralık 2026

Şema 027. Aylık gider bütçesi ve bağımsız revizyon onayı, departman ve masraf merkezi tanımları, yevmiye sınıflandırması, bütçe-gerçekleşen sapması ve İK/bordro taslağı masraf merkezi takibi eklendi. Kapsam ve kalan işler `DURUM_DEVIR_R34.md` belgesindedir.

## R35 — Bütçe dönem kontrolü ve yıllık özet
Şema 028. `/butce-kontrol` gerekçeli kilit/açma olayları, bekleyen revizyon ve eski sürüm koruması, kilitliyken bütçe değişiklikleri ve gider sınıflandırması engeli, 12 aylık şirket gider bütçesi özeti, yıllık kuruş toplamı ve CSV. Muhasebe fişlerine dokunmaz; gerçekleşen tutar kilitliyken de değişebilir. 91 yerel test PASS, tam R35 kabulü açık. Ayrıntılar `DURUM_DEVIR_R35.md` içinde.

## R36 çalışma durumu

Güncel teslim ve kabul kaydı `DURUM_DEVIR_R36.md` belgesindedir. R35'in üzerine seri stok hareketleri, stok geçmişi ve gider talebi onayı eklendi. SQLite şeması 029. Önceki sürümlerin belgeleri tarihsel kayıt olarak pakette bulunur.

## R37 çalışma durumu

SQLite şeması 030. Aylık gider rezervasyonu ve aşım blokajı, çalışma emrine fiili 720/730 gider bağlantısı ve muhasebe aktarımı, ürün bazında zorunlu seri, yeni çıkışların satır bağlantısıyla çok satırlı seri iadesi. Güncel devir ve kabul sınırı `DURUM_DEVIR_R37.md` belgesindedir.

## R38 çalışma durumu

SQLite şeması 031. Fiili 720/730 gider belgesinin aynı ayda birden fazla iş emrine kısmi dağıtımı, rezervasyon/kesinleşme/iptal bakiye denetimi ve cari ay kaynak gider havuzu eklendi. Mevcut hesap politikası korunur. 102 yerel test PASS; R38 lint/build/HTTP/tarayıcı kabulü açık. Ayrıntılar `DURUM_DEVIR_R38.md` belgesinde.

## R39 çalışma durumu

Masraf merkezi seçilen TL stok siparişleri, sipariş ayının KDV hariç 153 bütçesini onayda rezerve eder. Fatura gerçekleşene aktarır, teslim alınmayan kalanın iptali rezervi azaltır ve fatura iadesi gerçekleşeni düşürür. Şema 032, mal kabul grubu bazında fatura tekilliği. Ayrıntılar `DURUM_DEVIR_R39.md` belgesinde.

## R40 çalışma durumu

R39, kalıcı Git projesine başlangıç olarak alındı. Stok bütçesi masraf merkezi teklif talebiyle açılan siparişte korunur. Kısmi kabul sonrası bakiye iptal edilen sipariş, açık teslimat ve tamamlanmış teslimat KPI sınıflarından ayrı gösterilir. SQLite 032. 105 yerel test ve seçili tarayıcı kabulü başarılı.

## R41 çalışma durumu

Şirket, TL stok alım siparişlerinde bütçe merkezini onay önkoşulu yapabilir. Eski açık TL siparişleri, fatura ve mal kabul geçmişi uygunsa gerekçeyle bütçeye bağlanabilir. Şema 033, 107 yerel test ve seçili Chrome kabulü başarılı.

## R42 çalışma durumu

Alış siparişleri, faturaları ve iadelerinde SQLite arama, filtre, sıralama ve sayfalama uygulanıyor. CSV görünür sütunları ve 5.000 kayda kadar tüm eşleşmeleri içerir. SQLite 033, 108 yerel test ve seçili Chrome kabulü başarılı.

## R43 çalışma durumu

Alış siparişi, alış faturası ve alış iadesi CSV aktarımlarında sabit kayıt tavanı kaldırıldı. Sayfalama ekran içindir, CSV bütün eşleşmeleri içerir. SQLite 033.

## R44 çalışma durumu

720/730 ek üretim giderleri açık dönemde 151’e alınabilir ve iş emri tamamlanınca mamul veya anormal fireye aktarılır. Ürün asgari, emniyet ve azami stok alanları ikmal raporuna bağlı. Kullanıcı onaylı ikmal, tedarikçi teklif talebine dönüşür. CRM ziyaret planı, tamamlanma ve iptal geçmişi mevcut. SQLite 033.

## R45 çalışma durumu

Tam reçete 151 malzeme sarfı ve kapanış mutabakatı, lot yaşlandırması, üç seviyeli kategori, ziyaret görevi ve puantaja bağlı fazla mesai onayı mevcut. Alış belgesi sıralaması yeni indeks kullanır. SQLite 035.

## R46 çalışma durumu

Olası sevkler için lot izleme, Ollama sağlık/çıkarım kontrolü, alış belgelerinde parçalı CSV ve ayrı güncelleme provası kullanıma eklendi. SQLite 035.

## R47 çalışma durumu

Kalite onayı gerektirmeyen, tam reçete 151 sarfı yapılmış emirde kısmi mamul girişleri çalışır. Lot karantinası ve blokaj, ürün/lot çıkışlarını durdurur. Geri lot izi ve bağlı seri iadesi, yerel stok yorumu ve CSV eşzamanlılık denetimi eklendi. SQLite 036.

## R85-R86 toplu finans teknik kabulü

Nakit bütçesi, bağımsız onay, revizyon, dönem kilidi ve yıllık entegrasyon teknik kabulden geçti. Chrome, iç transfer ayrımı ve tam banka/mizan mutabakatı açık. F PARTIAL. Ayrıntılar DURUM_DEVIR_R86.md; kanıt audit/evidence/r85-r86-20261205_153536/acceptance.log.gz.

## B11.7 kabul onarımı — 7 Aralık 2026

Kaynak commit: aff454459c2607929e5e9d59722702cbc0396740. Önceki commit: 40ee281a5af5b3a6b746cfc36c6db14e858b3fba. GitHub Actions run 47783561992/job 146508106959: 346/346 yerel test PASS, 0 FAIL/SKIP; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Gerçek log ve artifact doğrulandı. Ankara teslimat şehri raporu ile aynı filtreli CSV testindeki net satış beklentisi 50 TL'den 40 TL'ye düzeltildi; üretim hesaplama kodu/şema/migration değişmedi. Kanıt: audit/evidence/PANORAMA_B11_7_TEST.md. Şema 054; migration yok. Main/canlı korunur; kurulum/deploy yapılmadı.

Sıradaki iş: 5934 satış raporunun ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtrelerinde güvenilir olay/kaynak belge ilişkilerini tek tek doğrulamak; doğrulanmayan alanı uydurmamak. Sonrasında gerçek tarayıcı ekranı ve resmi Panorama karşılaştırması (1366×768, 1440×900, 1920×1080). Bu raporun görsel kabulü NOT_RUN ve ekran TAM değildir.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 satış raporuna kaynak depo kod/ad filtresi eklendi; doğrudan fatura ve kaynak irsaliye stok hareketleri, iade/ters kayıt/iptal kaynak fatura bağlantısı şirket kapsamında doğrulanır. UI, Zod ve sunucu sorgusu güncellendi. CI run 47784664046: 346/346 test, lint, build ve HTTP 1/1 PASS. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. Şema 054, migration yok; main/deploy yok. Araç/rut/tahsilat yöntemi ilişkileri henüz doğrulanmadı; ekranın üç çözünürlükte görsel Panorama kabulü NOT_RUN. Ekran TAM değildir.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak 15996fa668d95a41db897149bd211a92e62aef11. Rapor UI/Zod/sunucu filtresine nakit, banka havalesi-EFT, kart, çek ve senet eklendi. Yalnız aynı şirketin kesinleşmiş Collection.allocations dağıtımıyla SalesInvoice eşleşir; invoice_id öncelikli, eski kimliksiz kayıtta invoice_no. İptal ve dağıtılmamış tahsilat hariç; iade/ters/iptal olayları kaynak faturayı izler. Regresyon aynı fatura farklı yöntem, iptal, şirket izolasyonu ve CSV kapsamını sınar. CI run 47785937139: 346/346 PASS, 0 FAIL; lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md. Şema 054, migration yok; main/canlı/deploy korunur. Panorama üç çözünürlük ekran karşılaştırması NOT_RUN; ekran TAM değildir. Araç/şoför/rota veri modelleri ve 5934 filtreleri sonraki iş.


## B11.10 — lojistik ana veri temeli (7 Aralık 2026)
Kaynak 8146bf6f6de7c998265207ef3309b91a656c4347. Vehicle, Driver ve DistributionRoute şemaları, companyStore varlıkları, admin-only master grid/menü/route ekranları, Zod kayıt doğrulaması ve migration 055 eklendi. Şirket bazında araç kodu/plaka, şoför kodu ve rut kodu tekilliği; distribütör/depo/şoför/araç/bölge etkinliği ve aynı distribütör kontrolleri; rut durak müşteri/adres sahipliği ve sıra tekilliği doğrulanır. 054→055 eski kayıt yedeği yükseltme ve izolasyon testi dahil 349/349 yerel PASS, lint/build/HTTP 1/1 PASS. CI 47788611483; kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç stok/dönüş/kapanış, irsaliye snapshot bağlantıları ve 5934 araç/şoför/rut filtreleri. Görsel Panorama karşılaştırması NOT_RUN; ekranlar TAM değildir.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. Sevk anında DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları yazılır; rota varsayılan araç/şoför uygulanır; aktif kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporuna araç plaka/kod, şoför ad/kod, rut kod/ad filtreleri eklendi; iade/ters/iptal olayları kaynak faturanın sevk irsaliyelerini izler; şirket kapsamı ve dışa aktarma korunur. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


## B11.33 — Haftalık dağıtım rutları ve müşteri ziyaret sıklığı (8 Aralık 2026)
- Kaynak: `2f0f95360327e375c142f7bd2f69a212fdead509`; branch `development/panorama-ilk-toplu`; SQLite şema 060. Main/canlı sistem değiştirilmedi, deploy/kurulum yapılmadı.
- Dağıtım rutlarında ISO hafta günleri (1=Pazartesi…7=Pazar), geçerlilik başlangıç/bitiş tarihleri doğrulanır. Eski rotalarda boş gün dizisi geriye dönük uyum için her gün anlamına gelir.
- Rut duraklarında 1–365 gün ziyaret sıklığı ve ilk ziyaret tarihi tanımlanır. Günlük rota plan servisi seçilen tarih için aktif/geçerli rotaları ve sıralı, ziyaret zamanı gelmiş durakları hesaplar; ertelenmiş sıklık duraklarını dışarıda bırakır.
- Plan çıktısı müşteri bazında açık/onaylı siparişlerin kalan satır ve miktarlarını içerir. Tarih, rota ve distribütör filtreleri desteklenir; saat/mesafe optimizasyonu veya harita rotası hesaplanmaz.
- Başarılı/kısmi teslimat teyidi, irsaliyedeki `route_stop_id` ile eşleşen durağın `last_visit_date`, `last_visit_delivery_note_id`, `last_visit_result` ve aktör alanlarını günceller. Başarısız teslimat ziyaret sıklığını sıfırlamaz.
- Rota ve durak ana veri formlarına çalışma günleri, geçerlilik, ziyaret sıklığı ve ilk ziyaret alanları eklendi; boş alanlar temizlenebilir. Şema 060 indeksleri günlük rota ve ziyaret vadesi sorgularını destekler.
- CI run 47926117138 / job 147001812699 SUCCESS: 382/382 yerel test PASS, 0 FAIL; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Artifact ID 16107902368; ZIP SHA-256 `c6d3a5bbdceb78d0b51b981e9bc5f259bd1feaa3205512ae4d82cd363dd87427`.
- Açık: günlük rota planı için kullanıcı ekranı, ziyaret geçmişi liste ekranı, resmi Panorama alan/işlev/görsel karşılaştırması, gerçek tarayıcı ekran kabulü ve harita/mesafe sağlayıcısı entegrasyonu. Bu teslim ekran TAM kabulü değildir.


## B11.34 — Çok adresli müşteri duraklarının sevk eşleştirmesi (8 Aralık 2026)
- Kaynak: `d805d91f4b55007c027c34511a8735ab14c8bf6f`; branch `development/panorama-ilk-toplu`. Main/canlı sistem değiştirilmedi; deploy/kurulum yapılmadı.
- Sipariş oluşturulurken seçilmiş veya cari karttan çözümlenmiş varsayılan teslimat adresinin kimliği `delivery_address_id` olarak saklanır; adres anlık görüntüsü korunur. `SalesOrder.jsonc` şeması güncellendi.
- Sevk sırasında rota durağı müşteri + seçilmiş teslimat adresi ile eşleştirilir. Aynı müşterinin birden fazla adres durağı varsa adresi olmayan sipariş sevk edilmez; yanlış adrese otomatik yönlendirme önlenir. Aynı adresin rotada yinelenmesi de reddedilir.
- Günlük rota planı açık siparişleri adres kimliğine göre doğru durağa bağlar; çok adresli müşterinin siparişleri her durağa kopyalanmaz.
- CI run 47927083355 / job 147005379224 SUCCESS: 383/383 yerel test PASS, 0 FAIL; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Artifact ID 16108197995; ZIP SHA-256 `ec2614af42c2e624927cb27eae33c5dde49d7ae706ac0805179263111407234e`.
- Açık: sipariş/manifesto ekranında rota durağı ve adres rehberinin kullanıcı akışı; günlük rota plan ekranı; Panorama görsel/işlev karşılaştırması ve Chrome çözünürlük kabulü. Ekran TAM değildir.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`; çok müşterili rota yükleme önizlemesi ve pasif/mükerrer durak koruması. Önizleme stok/manifesto yazmaz. 385/385 PASS, lint/build/HTTP PASS; CI 48015012352. Ayrıntılar `DURUM_DEVIR_B11_35.md` ve `audit/evidence/PANORAMA_B11_35_TEST.md`. Açık: fiili çok siparişli manifesto, sevk, teslimat/iade/maliyet mutabakatı; gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
