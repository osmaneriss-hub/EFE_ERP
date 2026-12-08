# EFE ERP değişiklik geçmişi

## R93 toplu kabul düzeltmesi — ikinci commit

R92 gerçek Mac kanıtı: 188 yerel test, 186 PASS / 2 FAIL / 0 SKIP; lint FAIL (tek ayrıştırma hatası), build PASS, HTTP 0/1 (ayrıştırma hatası). R90 HTTP değişken çakışması önceki R93 commit 719acdd ile giderildi. R89 testinde mevcut SQLite bank_matched_once benzersizlik kısıtının doğrudan mükerrer kayıt girişini reddetmesi artık açıkça sınanıyor; ardından ayrı hatalı tutar senaryosunda raporun geçersiz bağlantıyı tespit etmesi doğrulanıyor. Eski satın alma testinde yeni iş kuralı hata mesajı ve kayıt sayısı doğrulaması kullanılır. Üretim kodu, şema, indeks ve test adedi değiştirilmedi. R93 tekrar kabul NOT_RUN; beklenen 188 yerel ve 1 HTTP. R86 ana dal/canlı korunur. F PARTIAL, SQLite 043. R92 log: R92_KABUL_20261206_002427/acceptance.log ve R92_HATA_ANALIZI.md. DURUM_DEVIR_R93.md.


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

Yıllık bütçe tablosu ve CSV aynı aylarda onaylı gelir hedefini, kesinleşmiş net geliri ve gelir sapmasını gider bütçesiyle birlikte gösterir. Bekleyen gelir revizyonları hedefe katılmaz.

## R82

Gelir bütçesi sekmesi şirket düzeyinde aylık hesap hedefi, bağımsız onay ve ret geçmişi sunar. Kesinleşmiş yevmiyeden alacak eksi borç olarak net gelir hesaplanır. Hedef ve gerçekleşme mevcut gider bütçesiyle aynı dönemde sunulur.

## R81

Bağımsız onaylanan harcama talebi birden fazla gider belgesiyle gerçekleşebilir. Her kaydın kasa hareketi ve yevmiye fişi kaynak talebe bağlanır. Bütçe yalnız açık kalanı rezerve eder. İptal açık miktarı serbest bırakır. Kesinleşen giderin iadesi bütçe gerçekleşmesini düzeltir, eski talebi yeniden açmaz.

## R80

Manuel kasa çıkışı ve yevmiye giderleri mevcut bütçe politikasına bağlandı. Aynı merkez ve gider hesabındaki borç satırları işlemden önce topluca denetlenir. Bir fişin bütçe ataması kayıtla aynı işlemde kalıcı olur.

## R79

Kesinleşmiş gider için gerçekleşen geri ödeme, referans ve gerekçeyle kaydedilebilir. Kaynak gider, kasa ve fiş doğrulanır. Kasa girişi ile ters yevmiye aynı işlemde oluşur. Giderin masraf merkezi korunur. Kilitli dönem ve üretim maliyeti yüklemesi bulunan gider engellenir.

## R78

Ana depoda seçilen seri numaraları yeni takip lotuna gruplanabilir. Fiziki seri konumu aynı kalır. Çıkış ve giriş hareketleri tek işlemde seri sırasına eklenir ve toplam maliyeti değiştirmez. Yeni gruptan geri çağırma yalnız seçilmiş serileri kapsar. Stok çıkışında fiziksel seri lotu kullanılır.

## R77

Ana depoda aynı ürünün serisiz lotları bölünebilir veya birleştirilebilir. Kaynak ve hedef hareketleri aynı işlemde kaydedilir. Miktar ve maliyet toplamı korunur. İleri ve geri lot izleme hareketleri bağlar. Karışmış lotun sevki olası kapsamda görünür ve bu sevkte kesin kaynak miktarı gösterilmez.

## R76

İade deposundaki kayıtlı satış iadesi lotu, fiziki kontrol gerekçesiyle ana depoya aktarılabilir. Süresi geçmiş veya zorunlu SKT bilgisi eksik lotlar aktarılamaz. Kaynak lotu doğrulanan yeni iadeler kaynak SKT bilgisini taşır.

## R75

Bir satış iade satırı birden fazla kaynak lota bağlanabilir. Girilen miktarlar fatura ve kaynak stok hareketlerinin kalan miktarlarıyla doğrulanır. Bütün kalan miktar iade edildiğinde ve kaynak hareketleri tam mutabıksa sistem kaynakları otomatik bağlar. Belirsiz eski kayıtlar için kesin miktar üretilmez.

## R74

Ürün ve cari kartlarının sınıflandırma seçicilerindeki 500 kayıt sınırı kaldırıldı. Tanım türü ve varsa üst kategori sunucuda sayfalama öncesi uygulanır. Kod ve adla arama desteklenir.

## R73

Pazaryeri içe aktarımında 500 cari ve aktarım geçmişinde 100 kayıt tavanı kaldırıldı. Müşteri seçimi sunucuda sayfalanır, aktarım geçmişi şirket kapsamında aranır ve sıralanır. CSV mevcut sayfayı içerir.

## R72

Kasa ekranı arama, filtreleme ve sıralamayı şirketin yetkili hareketlerinin tamamında uygular. Kasa özetinin son 100 hareket önizlemesi korunur ve toplam hareket sayısı yanıta eklenir. CSV mevcut liste sayfasını içerir.

## R71

Ürün kartı stok hareketlerindeki 100 kayıt sınırı kaldırıldı. 50 satırlık sunucu sayfaları ürün ve şirket kapsamında çalışır. Hareket sayısı ve net miktar tüm hareketler üzerinden hesaplanır.

## R70

CRM satış fırsatlarında ilk 100 kayıt sınırı kaldırıldı. Arama, filtre ve sıralama sunucuda yetkili kayıtların tamamına uygulanır. Satış temsilcisi kendi fırsatlarını, yöneticiler şirket fırsatlarını görür. CSV mevcut sayfayı içerir.

## R69

Depo toplama ekranındaki 100 kayıt sınırları kaldırıldı. Uygun siparişler ve toplama geçmişi şirket kapsamında bağımsız 50 satırlık sayfalarda açılır ve tam sipariş numarasıyla aranır.

## R68 · 5 Aralık 2026

Satış iadesi fatura seçicisindeki 200 kayıt tavanı kaldırıldı. Kesinleşmiş TL stok faturaları şirket kapsamında 50 satırlık sayfalarla ve tam belge numarasıyla bulunur. Arama değişince seçim ve satır sırası korunur.

## R67 · 5 Aralık 2026

I zinciri PASS. Bayiye özel 40 TL birim fiyatla iki adet ürün sipariş edildi. 50 TL cari limitine karşı 96 TL sipariş bağımsız onaya düştü. Rezervasyon ikinci siparişi engelledi. Sevk ve fatura sonrası 96 TL açık sipariş, çift sayım olmadan açık faturaya geçti. Bayi yalnızca kendi siparişine bağlı belgeleri açabildi.

## R66 · 5 Aralık 2026

Kalite yetkilisi açık iş emrinde reddedilen miktarı talimatla operatöre gönderir. Atanmış operatör kurtarılan miktarı ve yaptığı işlemi kaydeder. Bağımsız kalite onayı stok ve maliyet fişini oluşturur. Tam emir ve kısmi parti desteklenir. Kararların kaynak bildirimleri ile operatör ve onaylayan kimlikleri korunur.

## R65 · 5 Aralık 2026

Kapasite planında serbest bırakılmış iş emirlerinin 200 kayıt sınırı kaldırıldı. Planlama yetkilisi ürün adı veya emir numarasıyla arayabilir. Tam kod sorgusu belge numarası indeksini kullanır. Vardiya çizelgesi ve seçici ayrı sorgulanır.

## R64 · 5 Aralık 2026

Mizan, yevmiye ve muavinde hesap kapsamı genişletildi. Kritik stok ve son kullanma tarihi listeleri bağımsız sayfalanır, panel başlıkları tüm eşleşmelerin sayısını gösterir.

## R63 · 4 Aralık 2026

Teklif, satış siparişi ve alış siparişi formlarında müşteri/tedarikçi ve ürün seçimi için uygulanan altı adet 500 kayıt tavanı kaldırıldı. 50 satırlık sunucu sayfaları ad veya kodla aramayı ve indeksli tam kod eşleşmesini destekler. Alış maliyeti yalnız satın alma yetkisiyle okunur. Belge kaydı seçilen ürünleri şirket ve kimlik üzerinden okur.

## R62 · 4 Aralık 2026

Çalışma alanı geçmişindeki 80 sürüm tavanı kaldırıldı. Yönetici şirket ve rol bazında bütün sürümlere ulaşabilir, numarayla arayabilir ve geçmiş sürümü yayınlayabilir.

## R61 · 4 Aralık 2026

E-belge ekranındaki ilk 100 taslak sınırı kaldırıldı. Şirketin bütün taslaklarında ilk ve son sayfaya geçilebilir. Kaynak belge numarası ve ETTN araması şirket kapsamındaki SQLite indekslerini kullanır. XML içeriği belge açıldığında ayrıca yüklenir.

## R60 · 4 Aralık 2026

Seçilen tekliften çok ürünlü sözleşme, bağımsız fiyat revizyonu, kalem bazında taahhüt ve sözleşmeden bağlı sipariş. Eski sipariş kendi fiyat sürümünü kullanır.

## R59 · 4 Aralık 2026

- Gerekçeli satın alma talebi, karar, iptal ve onaylı talepten tek RFQ oluşturma. Kaynak talep seçilen tekliften doğan siparişe bağlanır.

## R58 · 4 Aralık 2026

- POS karma iadeleri asıl ödeme limitlerini kullanır. Kapanmış kasa satışının iadesi aktif kasa oturumunda kaydedilir. Kalan satış iptali stok ve mali kayıtlardan izlenir.
- Finansal raporlara dönem bazlı POS satış, iade, maliyet ve brüt kâr tablosu eklendi.

## R57 · 4 Aralık 2026

- POS kasası açılış ve sayım, nakit/kart bölünmüş tahsilat, fatura ve stok, bağımsız kısmi iade ve ödeme/yevmiye mutabakatıyla kapanış.

## R56 · 4 Aralık 2026

- Kalite beklemeli mal kabul, bağımsız miktar kararı, kısmi karantina serbest bırakma ve kaynak faturaya bağlı ret lotu iadesi.
- Kalite alt lotları ve tasfiye talebi, stok planlama ekranında izlenir. SQLite 041, yalnız bağlı ve bir defalık kalite çıkışlarına izin verir.

## R55 · 4 Aralık 2026

- Reçeteye göre birikimli kısmi malzeme sarfı ve parti maliyeti. Kalan ihtiyaç planı fiili sarfı düşer.
- Açık emirde uygun son mamul ve malzeme sarfı için gerekçeli ters stok hareketi ve yevmiye. Üretim maliyet ekranında sarf ve ters fiş takibi.

## R54 · 4 Aralık 2026

- POS ve bayi katalogları şirket kapsamlı sunucu sayfaları ve barkod araması kullanır. Seri, tahsilat ve banka seçicileri sayfalanır.
- Kasa açılış toplamı tüm hesapları kapsar. Yerel e-belge taslağı aday ve eşleme tavanı kaldırıldı.

## R53 · 4 Aralık 2026

- Fişli tasfiyede bağımsız muhasebe kullanıcısı gerekçeli gider hesabı düzeltmesi kaydedebilir. Düzeltme yeni yevmiye fişidir ve ilk tasfiye hareketine dokunmaz.

## R52 · 4 Aralık 2026

- Ortak işlem formlarında kayıt referansı seçicileri 100 kayıtlık sayfalarla gezinir. Sayfa değişince seçili kayıt korunur.

## R51 · 4 Aralık 2026

- Denetim izi SQL imleci ve iki yönlü sayfa gezinmesiyle 250 satır tavanının ötesine erişir. SQLite 040 şirket ve kimlik indeksini ekler.
- Genel kayıt API'si 100.000 üzerindeki güvenli tamsayı ofsetlerini kabul eder.

## R50 · 3 Aralık 2026

- Bağımsız onaylı karantina tasfiyesi, 039 geçişi, atomik stok ve yevmiye.
- Ürün bazında lot miktar mutabakatı ve doğrulanamayan sevkin görünürlüğü.
- 151 parti mutabakatı, gerekçeli sözleşme yeniden etkinleştirme ve sona erdirme.
- Satıştan tahsilata bütünleşik kabul ve genişletilmiş tasfiye yetki kabulü.

## R49 · 3 Aralık 2026

- Tek kaynaklı serisiz iade netlemesi ve belirsiz sevk işareti.
- Gerekçeli tedarikçi sözleşmesi askısı, onaylanmış sipariş koşullarının korunması.
- Şema 038, bordro taslağı bağımsız iç incelemesi ve reddedilen taslağın geçmişini koruyarak yeniden hazırlama.
- İK ve satışa uygun depo kapsamı sınırlarının kaldırılması; HTTP yazma rol kabulü ve üç tekrarlı CSV karşılaştırması.

## R48 · 3 Aralık 2026

- Kalite onaylı üretim partileri, düzeltmeye iade, normal ve anormal fire ile 151 kapanış mutabakatı.
- Onaylı tek ürünlü TL tedarikçi sözleşmesinden satın alma siparişi, sözleşme miktar takibi ve fatura vadesi.
- Şema 037 ile blokajı koruyan yetkili karantina transferi.
- Yerel model için yetki kapsamındaki bütçe ölçüleri ve model yokken özet. İş emri listesinden toplam 100 kayıt sınırı kaldırıldı.

## R47 · 3 Aralık 2026

- Tam reçete 151 sarfı üzerinden 153 mamul hesabına kısmi üretim girişleri.
- Lot ve seri lotunda karantina/blokaj, sevk ve diğer stok çıkışlarında sunucu ve SQLite engeli.
- Geri lot izi, alış kaynağı ve açıkça bağlı seri iadesinde net sevk.
- Yetkili ERP ölçülerinden yerel stok yorumu ve CSV eşzamanlılık denetimi. Şema 036.

## R46 · 3 Aralık 2026

- Hammaddeden iş emrine, mamul lotuna ve olası sevklere uzanan lot izleme.
- Yerel Ollama sağlık kontrolü ve yöneticiye sabit sentetik çıkarım.
- Alış belgelerinde filtreli, parçalı HTTP CSV indirme.
- Ayrı aday ve geri dönüş kopyalarıyla tek komutlu SQLite güncelleme provası. Şema 035.

## R45 · 3 Aralık 2026

- Tam reçete malzemesi 151’e sarf edilir, iş emri kapanışında stok ve fiş mutabakatıyla çözülür.
- Tarih kesimli lot yaşlandırması ve satışsız gün uyarısı.
- Kategori, alt kategori ve ürün grubu hiyerarşisi.
- Ziyaret bağlantılı CRM görevleri ve puantaj bağlantılı bağımsız fazla mesai onayı.
- Alış belgelerinde sıralama indeksi ve Türkçe arama iyileştirmesi. SQLite 035.

## R44 · 3 Aralık 2026

- Açık iş emrine bağlı 720/730 fiili gideri 151’de dönem sonu bakiyesi olarak izleme ve tamamlamada mamul/fireye aktarım.
- Ürün kartında emniyet ve azami stok eşikleri. İkmal planında fazla stok görünümü ve kullanıcı onayıyla kaynak belgeli teklif talebi.
- CRM müşteri ziyaret planı, gerçekleşme/iptal geçmişi ve temsilci, yönetici, şirket kapsamı. SQLite 033.

## R43 · 3 Aralık 2026

- Alış siparişi, alış faturası ve alış iadesi CSV aktarımlarından sabit kayıt tavanı kaldırıldı. Filtre, sıralama, seçili sütun ve şirket kapsamı korunuyor. SQLite 033.

## R42 · 3 Aralık 2026

- Alış siparişi, faturası ve iadesinde şirket kapsamlı SQLite filtreleme, arama, sayfalama ve sıralama.
- Toplam kayıt ve sayfa sayısı, görünür sütunlarla 5.000 kayda kadar tüm eşleşmeleri içeren CSV.
- Mevcut satın alma işlemleri ve kayıtlı görünümler korundu. SQLite 033.

## R41 · 3 Aralık 2026

- İsteğe bağlı şirket TL stok alım bütçesi blokajı ve gerekçeli politika geçmişi.
- Eski açık TL siparişlerine gerekçeli masraf merkezi ataması, mal kabul/329 mutabakatı ve bütçe kontrolü.
- Doğrudan alış siparişi formunun masraf merkezi alanı sunucu doğrulamasına bağlandı. SQLite 033.

## R40 · 3 Aralık 2026

- Teklif talebindeki stok alım masraf merkezi, bağımsız teklif kararından üretilen taslak siparişe aktarılır. Rezervasyon mevcut sipariş onayı sırasında açılır.
- Kısmi mal kabulü sonrası teslim alınmayan bakiye iptal edilirse teslim performansı bunu ayrı sayar. Rapor açık ve iptal edilen miktarları ayrı gösterir. Sipariş zamanında teslim oranının pay ve paydasının dışında tutulur.
- SQLite 032. Yeni geçiş dosyası yok. Git üstünde kalıcı çalışma, R39 kaynak etiketi, ana plan ve sürüm geçmişi eklendi.

## R39 · 3 Aralık 2026

- Kalıcı çalışma için içe alınan doğrulanmış kaynak. SQLite 032.
- TL stok siparişinde masraf merkezi bazlı 153 bütçe rezervasyonu, kısmi fatura, kalan iptali ve iade. Ayrıntılar `DURUM_DEVIR_R39.md`.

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


# B11.35 — Günlük sevkiyat ve çok müşterili yükleme hazırlığı

Tarih: 8 Aralık 2026. Dal: development/panorama-ilk-toplu. Kaynak: a130ad4645db6e9e3d55e12bab06acc3ab133c30. Şema: 060.
- 40b4943311da8a35be5525fbb8ebc0d86692202a: pasif ilişkisel durakların gömülü duraklara geri dönüşü ve genel/adresli duraklarda mükerrer sipariş eşleştirmesi engellendi; eski adres snapshot kimliği kullanılır.
- a130ad4645db6e9e3d55e12bab06acc3ab133c30: prepareRouteVehicleLoad ve getRouteVehicleLoadPreview API. 1–100 farklı sipariş, günün rotası, açık manifesto kontrolü, sabit noktalı ürün toplamları, sipariş/satır/durak bağlantısı, mevcut FEFO ve ağırlık/hacim kapasite doğrulaması. Önizleme stok veya manifesto kaydetmez.
- Test: iki müşterinin 4 ve 8 birimlik kalan miktarlarının 12 birime birleştirilmesi; kaynak sipariş ilişkilerinin korunması; stok/manifesto yazılmaması; mükerrer, rotaya uygun olmayan ve açık manifestolu sipariş reddi.
- Önceki CI 48014616317: 384/384 PASS. Son CI 48015012352 / job 147301837069: 385/385 PASS, 0 FAIL; lint/build PASS, HTTP 1/1 PASS. Artifact 16147386094; ZIP SHA256 e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533.
- CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/48015012352
- Açık: gerçek çok siparişli manifesto kaydı ve fiili yükleme, çok duraklı irsaliye sevki, teslimat/iade ve maliyet mutabakatı. Chrome ve Panorama ekran karşılaştırması NOT_RUN; ekran TAM değildir. Main, canlı veri ve deploy değiştirilmedi; ara kurulum yapılmadı.
- Sonraki aşama: çok siparişli manifesto veri sözleşmesi ve işlem bütünlüğü; önce mevcut tek siparişli akışı koru, sonra yükleme ve sevk bağlarını aynı transaction içinde güvenli hale getir.
