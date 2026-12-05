# EFE ERP Türkiye mevzuatı ve kontrol kapsamı

İnceleme tarihi 2 Aralık 2026. Bu belge, çalıştırılmış teknik kontrolleri ve gerçek işletmede uygulanacak mevzuat doğrulamalarını eşleştirir. Mükellef türü, faaliyet, belge senaryosu, işletme politikası ve yürürlük tarihi gerçek uygulama şartlarını belirler.

| Alan | EFE ERP kontrolü | Doğrulama ve açık işler |
| --- | --- | --- |
| VUK 213 md. 215, 219, 227, 229–231 | Satır KDV ve toplamlar sabit nokta ile hesaplanır. Belge sıra numarası şirket ve belge türüne göre tekilleştirilir. Satış faturası, alıcı bilgilerini ve irsaliye bağlantısını anlık görüntü olarak yazar. Yerel sevkten faturaya geçiş kuralı 0–7 gün arasında ayarlanır. | Doğrudan faturada teslim tarihi kuralının genellenmesi, satıcı adresi/vergi dairesi zorunluluğu, sektör istisnaları, e-belge senaryosuna göre zorunlu alanlar ve saat bazlı kurallar açık. |
| VUK md. 253, TTK 6102 md. 64, 65, 82 | Belgeler kayıt izini korur. Fatura iptali ters yevmiye ve stok hareketi oluşturur. Kapalı döneme yeni finans/stok kaydı engellenir. Denetim satırlarının değiştirilmesi ve silinmesi SQL düzeyinde reddedilir. | VUK kapsamındaki beş yıllık ve TTK kapsamındaki on yıllık yükümlülükler için belge türü, süre başlangıcı, hukukî saklama, değişmez arşiv ve ibraz politikası gerekir. İç yevmiye ekranı e-Defter ve berat sürecini kapsamaz. |
| KDV Kanunu 3065 md. 29, 34 ve oran listeleri | Ürün oranı belge satırına kaydedilir. Onaylanmış teklif oranı değiştiyse eski teklif otomatik faturaya taşınmaz. 191/391 hareketleri dönem ve kaynak kayıtla karşılaştırılabilir. | 1/10/20 genel liste kapsamı tek başına işletme sınıflandırması sağlamaz. İşlem koduna bağlı istisna, tevkifat, indirimin belgeye/döneme bağlanması, iade, önceki dönem devri ve e-Beyanname doğrulaması açık. |
| 509 sıra no VUK Genel Tebliği, e-Fatura, e-Arşiv ve e-İrsaliye | XML taslağı kaynak kayda bağlanır. Aynı kaynak için taslak tekildir. Haricî gönderim ve resmî kabul işaretleme kapalıdır. | GİB güncel paketleriyle XSD/Schematron, imza/mali mühür, mükellef sorgusu, karekod, özel entegratör, arşivleme ve resmî iptal-itiraz doğrulanmadı. |
| VUK md. 274, 315, 320 | Stok lot ve iç maliyet ayrımı, varlık edinimi ve iç aylık amortisman, dönem raporlarına bağlı. | VUK envanter değerleme, faydalı ömür cetvelleri, binek araç, kıst/günlük ve enflasyon düzeltmesi ile mali amortisman doğrulanmadı. |
| KVKK 6698 md. 4, 5, 7, 10, 12 | Şirket bağlamı sunucudaki oturumdan gelir. Rol denetimi ve alan kısıtları API’de uygulanır. Parolalar scrypt, oturum anahtarları özetlenmiş biçimde tutulur. TOTP ve rol değişimi denetim izi var. | Envanter, aydınlatma, işleme sebebi, saklama-imha politikası, erişim/kayıt ihracı ve olay bildirimi süreçleri, anahtar yönetimi, yedek şifreleme ve imha prosedürü işletme bazında tamamlanmalı. |
| Bordro ve ticaret | Ücret ödeme veya resmî bildirim entegrasyonu bulunmuyor. Bayi kataloğu rolü, yetkili ürün alanları ile sınırlı. | İş Kanunu, SGK ve dönemsel katsayılar, bordro istisnaları, e-ticaret ve gerektiğinde tüketiciye ön bilgilendirme/cayma süreçleri doğrulanmadan ilgili modüller devreye girmemeli. |

## Resmî kaynaklar

- Vergi Usul Kanunu ve belge/muhafaza hükümleri. [GİB VUK metni](https://van.gib.gov.tr/mevzuat/kanun/434) · [Madde 231](https://gib.gov.tr/mevzuat/kanun/434/madde/7131) · [Madde 253](https://gib.gov.tr/mevzuat/kanun/434/madde/7153)
- Türk Ticaret Kanunu ve ticari defter hükümleri. [TBMM 6102 sayılı Kanun metni](https://cdn.tbmm.gov.tr/KKBSPublicFile/D23/Y2/T1/KanunMetni/38650b69-c78b-48fe-b960-fe5fb6734047.html)
- KDV indirimi ile oran sınıflandırması. [GİB m. 29](https://gib.gov.tr/mevzuat/kanun/436/madde/7738) · [GİB oran listesi](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf)
- e-Belge formatı, entegratör sözleşmesi ve iptal/itiraz süreçleri. [GİB e-Arşiv teknik kılavuzu](https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/e-Arsiv_Teknik_Kilavuzu_V.1.18.pdf) · [GİB özel entegrasyon kılavuzu](https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/e-Fatura_Uygulamasi_Ozel_Entegrasyon_Kilavuzu_v1.12.pdf) · [İptal ve itiraz kılavuzu](https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/e-Arsiv_Uygulamalari_Iptal_Ihtar_Itiraz_Bildirim_Kilavuzu_V.1.0.pdf)
- Amortisman cetvelleri ve faydalı ömür. [GİB amortisman açıklaması](https://gib.gov.tr/mevzuat/kanun/434/ozelge/27020)
- Veri güvenliği ile saklama ve imha. [KVKK veri güvenliği](https://www.kvkk.gov.tr/Icerik/2040/Veri-Guvenligine-Iliskin-Yukumlulukler) · [Saklama ve imha yönetmeliği](https://www.kvkk.gov.tr/Icerik/5441/KISISEL-VERILERIN-SILINMESI-YOK-EDILMESI-VEYA-ANONIM-HALE-GETIRILMESI-HAKKINDA-YONETMELIK)
- Bordro prim yükümlülükleri ve tüketiciye yönelik mesafeli satış süreci. [SGK işveren prim oranları](https://sgk.gov.tr/Content/Post/c7812ea8-5087-413f-aeb5-d3c1d153e11a/Isveren-Prim-Oranlari-2026-01-13-04-52-38) · [Ticaret Bakanlığı mesafeli sözleşmeler rehberi](https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/mesafeli-sozlesmeler-hakkinda-bilgilendirme)

## İK ve belge aktarımı

İK ekranında personel adı, iş birimi, başlama tarihi, izin ve puantaj gibi işleyiş için gereken alanlar kullanılır. İzin kaydı ve çakışma denetimi vardır. Yıllık izin hak edişi, ulusal bayram/hafta tatili, bölünme kuralları ve dönemsel prim/istisna hesabı bu sürümde uygulanmaz. Bordro hazırlığı, dışarıda belirlenmiş brüt ve kesinti tutarlarının iç kontrol kaydıdır. SGK bildirimi, tahakkuk, onaylı bordro ve banka ödemesi oluşturmaz. [ÇSGB İş Kanunu açıklamaları](https://csgb.gov.tr/sikca-sorulan-sorular/calisma-genel-mudurlugu/%C4%B1s-kanunu) · [SGK işveren prim oranları](https://sgk.gov.tr/Content/Post/c7812ea8-5087-413f-aeb5-d3c1d153e11a/Isveren-Prim-Oranlari-2026-01-13-04-52-38)

## Çek ve senet

İç çek cirosu, kayda geçirilen referansla birlikte tedarikçi borcu ve çek portföyünde izlenir. Uygulama fizikî çek devri, ibraz, protesto, banka teslimi veya imza geçerliliğini gerçekleştirmez veya incelemez. Yeni senetler ayrı hesap kodlarıyla izlenir. [TBMM 6102 sayılı Kanun metni](https://cdn.tbmm.gov.tr/KKBSPublicFile/D23/Y2/T1/KanunMetni/38650b69-c78b-48fe-b960-fe5fb6734047.html) · [GİB Tekdüzen Hesap Planı açıklaması](https://gib.gov.tr/mevzuat/kanun/444/ozelge/25342)

### Döviz ve açık bankacılık

- VUK 215 genel TL kayıt kuralı için işlem dövizi ile TL yevmiye tutarı birlikte saklanır. İşlem kuru kullanıcıdan alınır. Dövizli belge, resmî kur seçimi, değerleme ve kur farkı kapsamı açık. [GİB, VUK 215](https://gib.gov.tr/mevzuat/kanun/434/madde/7115)
- Açık bankacılık hesap bilgisi ve ödeme başlatma hizmetleri ayrı kapsamlar olarak ele alınır. Otomatik banka bağlantısı ve buna ilişkin ÖHVPS kabulü teslimat kapsamı dışındadır. [TCMB, açık bankacılık yasal dayanağı ve teknik altyapı](https://www.tcmb.gov.tr/wps/wcm/connect/odeme%2Bsistemleri/tr/acik%2Bbankacilik/yasal%2Bdayanak%2Bve%2Bteknik%2Baltyapi)

### Alış iadesinde lot ve defter tutarı

İade hareketi asıl mal kabul lotunun maliyetini düşürür. Yevmiye, alış faturasında 153 hesabına taşınmış defter değerini tersler. Test 60,37 TL lot maliyeti ve 60,36 TL defter kaydıyla her iki kaynağın da iadesini kapsar. Bu kontrol mevcut ticari mal akışıyla sınırlıdır. [GİB, 1 Sıra No.lu Muhasebe Sistemi Uygulama Genel Tebliği](https://www.gib.gov.tr/mevzuat/kanun/434/teblig/8181)

### Dövizli faturalamada kur kaydı

- Belge dövizi ve TL tutarı birlikte tutulur. İç fatura, desteklenen senaryoda teslim veya mal kabul tarihi ile aynı tarihli kur beyanını ve kaynak referansını ister. Kur kaynağının doğruluğu otomatik teyit edilmez. [GİB, KDV Kanunu madde 26](https://van.gib.gov.tr/mevzuat/kanun/436)
- Banka işleminin TL tutarı ile kapanan defter tutarı uyuşmuyorsa doğrudan kapama reddedilir. Kur farkı belgesi, KDV ve dönem sonu değerleme açık iş olarak izlenir. [GİB, KDV Genel Uygulama Tebliği](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_TEBLIGLER%2FUNIVERSAL%2F2026%2FMEVZUAT_TEBLIGLER_UNIVERSAL_2025_kdv_genteb02012026.pdf)

### Gerçekleşen kur farkı ve değerleme ayrımı

- Mevcut kur farkı faturası referansı, TL matrahı ve TL KDV tutarı kaydedilir. Tek ve pozitif oranlı kaynak faturanın oranını ve gerçekleşen brüt TL farkını karşılamayan kayıt reddedilir. İşletme lehine ve aleyhine farklar ayrı hesaplara gider. Belge düzenleme, çok oranlı, istisnalı ve diğer özel durumların kabulü açıktır. [GİB, KDV Genel Uygulama Tebliği III/A-5.3](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_TEBLIGLER%2FUNIVERSAL%2F2026%2Fkdv_genteb.pdf#page=217)
- Açık faturanın girilen güncel tarihteki değerlemesinde KDV oluşmaz ve ertesi güne ters kayıt yazılır. Değerleme kurunun kaynağı kullanıcıdan alınır. Dönem sonunun toplu işlenmesi ve banka bakiyeleri açıktır. [GİB, KDV Genel Uygulama Tebliği III/A-5.3](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_TEBLIGLER%2FUNIVERSAL%2F2026%2Fkdv_genteb.pdf#page=218)

### Açık fatura ve banka bakiyesinin toplu değerlemesi

Seçilen para biriminde güncel tarihli alacak, borç ve ERP’ye kayıtlı banka pozisyonu, kur kaynağı beyanıyla birlikte saklanır. Değerleme fişi KDV içermez. Bir sonraki gün için ters fiş oluşturulur. Resmî kurun otomatik teyidi ile geçmiş dönemin yeniden kurulması açıktır. [GİB, VUK 280 değerleme kurları açıklaması](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=DUYURU%2FUNIVERSAL%2F2026%2F213_Teblig590abn.pdf#page=1) · [GİB, KDV Genel Uygulama Tebliği](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_TEBLIGLER%2FUNIVERSAL%2F2026%2Fkdv_genteb.pdf#page=218)

### Proje hakedişi

İç hizmet faturası için gerçek kabul tarihi ve belge referansı alınır. Desteklenen akış, genel KDV’ye tabi ve aynı KDV dönemi içindeki işlemlerle sınırlıdır. Kabulden yedi günü aşan belge reddedilir. Tevkifat, istisna ve dönem aşımı ayrı inceleme gerektirir. [GİB, KDV Genel Uygulama Tebliği ve hakediş](https://cdn.gib.gov.tr/api/gibportal-file/file/getFile?objectKey=MEVZUAT_TEBLIGLER%2FUNIVERSAL%2F2026%2Fkdv_genteb.pdf#page=54) · [GİB, hakediş faturasının düzenleme süresi](https://gib.gov.tr/mevzuat/kanun/435/ozelge/25769)

### Üretim kalite ve fire maliyeti

Kabul edilen mamul ile fire ayrılır. Anormal kayıpta sarf malzemesi maliyetinin fireye dağıtılan kısmı seçilen gider hesabına alınır. Bu uygulama malzeme bileşenini kapsar. İşçilik, genel üretim gideri ve vergiye özel sınıflandırma ayrıca ele alınmalıdır. [KGK, TMS 2 Stoklar, paragraf 16](https://www.kgk.gov.tr/Portalv2Uploads/files/Duyurular/v2/TMS_TFRS_Setleri/2026/Kirmizi_Kitap/TMS/TMS%202.pdf#page=5)

### KDV mahsup ve yıllık amortisman

- KDV dönem mahsup fişi iç yevmiye özetidir. İç kapanış 190/191/391/360 hesaplarına işlenir. Beyanname, istisna, tevkifat ve resmî defter çıktısı kapsamı açık kalır. [GİB, Muhasebe Sistemi Uygulama Genel Tebliği](https://www.gib.gov.tr/mevzuat/kanun/434/teblig/8181)
- Taşıt dışı genel kıymetler için, kullanıcı cetvel referansını ve tam yıl faydalı ömrü belirtir. Azalan yöntemde normal oranın iki katı, en çok %50 uygulanır. Son yılda bakiye itfa edilir. Kıst ve taşıt istisnaları ayrı değerlendirilir. [GİB, VUK 315 ve 320](https://istanbul.gib.gov.tr/mevzuat/kanun/434) · [GİB, azalan bakiye üst sınırı](https://gib.gov.tr/mevzuat/kanun/434/teblig/8318)

### Amortisman cetvelinin kaynak kaydı

Yıllık kıymet kartı, seçilen cetvel kaydının kategori ve geçerlilik tarihini denetler. Satırda yayımlanan oran ile faydalı ömür, edinim anında kartta saklanır. Cetvel içeriği yetkili kullanıcı tarafından kaynağından kontrol edilerek girilir. [GİB, amortisman oranları tablosu](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2FAmortismanOranlariTablosu.pdf)

### Binek otomobil kıst normal amortismanı

Edinim ayı tam kabul edilir ve son yılda kalan defter değeri itfa edilir. Binek kiralama/işletme istisnası bu hesaplama dışındadır. Vergisel sınırlar aşağıdaki ayrı rapor katmanında ele alınır. [GİB, VUK 320](https://gib.gov.tr/mevzuat/kanun/434/madde/7309) · [GİB, binek gider ve amortisman sınırları](https://www.gib.gov.tr/vergi-konulari/2_isletme_ve_girisimci/18_binek_otomobillerde_gider_ve_amortismanlarin_vergi_matrahindan_indirimi/18)


## Binek vergi ayrımı — 2 Aralık 2026 kaynak kontrolü

GVK 40/7, 311 seri no.lu GVK Genel Tebliği md. 15 ve VUK 320. Edinim yılına göre TL sınırları (ilk edinim vergiler hariç / vergiler maliyette veya ikinci el): 2020 160.000/300.000; 2021 170.000/320.000; 2022 230.000/430.000; 2023 500.000/950.000; 2024 790.000/1.500.000; 2025 1.100.000/2.100.000; 2026 1.380.000/2.600.000. İlk yılda kıst, son yılda sınırlı normal yıllık pay ile kıst nedeniyle ilk yıl ayrılmamış defter gideri birlikte değerlendirilir. Kesinleşmiş 770/257 fişleri ile kart tutarı karşılaştırılır; sınıf veya mutabakat eksikse vergi tutarı boş kalır. Yeni fiş veya beyan üretilmez. Maliyet alanı zaten aktifleştirilmiş tutardır; maliyet dışında bırakılmış vergilerin gider kaydı ve sınırı ayrı iş kapsamıdır. Karma vergi maliyetleri otomatik değerlendirilmez. 2019 geçiş rejimi ve doğrulanmamış gelecek edinimleri kapsam dışı. Resmî mükellef kabulü yapılmadı.

Kaynaklar: [GVK 40](https://gib.gov.tr/mevzuat/kanun/433/madde/6946), [311 Tebliğ](https://gib.gov.tr/mevzuat/kanun/433/teblig/6679), [VUK 320](https://gib.gov.tr/mevzuat/kanun/434/madde/7309), [2021 GİB özelge](https://gib.gov.tr/mevzuat/kanun/435/ozelge/22502), [2023 tebliğ](https://gib.gov.tr/mevzuat/kanun/433/teblig/6666), [GVK tarihsel tutarlar](https://erzurum.gib.gov.tr/mevzuat/kanun/433), [2026 GİB bilgi sayfası](https://www.gib.gov.tr/vergi-konulari/2_isletme_ve_girisimci/18_binek_otomobillerde_gider_ve_amortismanlarin_vergi_matrahindan_indirimi/18).
