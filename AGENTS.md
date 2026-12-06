## TEK BAĞLAYICI GELİŞTİRME ŞARTNAMESİ — 6 Aralık 2026

Kullanıcının son ve açık talimatı: EFE ERP için tek işlevsel kapsam, mimari hedef, ekran standardı ve kabul şartnamesi [PANORAMA_ANA_GELISTIRME_SARTNAMESI.md](PANORAMA_ANA_GELISTIRME_SARTNAMESI.md) dosyasının 25 bölümünün tamamıdır. Önceki proje planları, öncelik sıraları ve kapsam talimatları yeni geliştirmeyi yönlendirmez; geçmiş kanıt ve mevcut işlevleri anlamak için saklanır. Bu dosyadaki eski proje talimatları da bağımsız bir şartname değildir. Her geliştirmeden önce ana şartnamenin tamamı okunur. Panorama resmi yardımındaki tüm erişilebilir uygulanabilir işlevler, veri alanları, işlem mantığı ve ekran doluluğu hedeflenir; özgün kod ve özgün görsel varlıklar kullanılır. EFE ERP'nin daha gelişmiş işlevleri ana şartname uyarınca korunur. Eksik veya doğrulanamayan işlevler açıkça işaretlenir. Kabul kanıtı olmadan TAM durumu verilmez. Yeni kapsam ve öncelik yalnız kullanıcı ve ana şartname ile belirlenir.

# EFE ERP çalışma kuralları

- Mevcut JavaScript/JSX, TanStack Start dosya rotaları ve React Query düzenini koru. Route ağacı otomatik üretilir.
- `src/routes/__root.jsx` HTML kabuğunu oluşturur. Giriş gerektiren ekranlar `src/routes/_authed/` altında kalır. Tarayıcıya özel işler efekt veya olay işleyicisinde çalışır.
- Sunucu fonksiyonunda Zod girdi doğrulaması, sunucu yetki denetimi ve şirket kapsamı zorunludur. Menüde bir bağlantının görünmesi yetki vermez. Hassas alanları gerekli olmayan yanıtlardan çıkar.
- Finans, stok ve denetim izini aynı SQLite yazma işlemi içinde tut. Kesinleşmiş belgeleri fiziksel olarak silme. Kuruş, miktar ve birim maliyeti aynı sabit nokta yardımcılarıyla işle.
- Çalıştırılmamış testi PASS yazma. Mevzuat değişikliğinde kapsamı, kaynak bağlantısını, yürürlük tarihini ve test durumunu güncelle.
- Kullanıcı veya şirket kaydı, erişim anahtarı, parola, oturum çerezi ya da test veritabanı dağıtım paketine girmez. Üretim ortamında, haricî servislerde veya resmî portallarda test işlemi yapma.
- Eski platforma özel talimatların ve özgün kaynakların kopyası `audit/BayiERP-sohbet-kaynak-yedegi.zip` içindedir. EFE ERP’nin aktif çalışma talimatları bu dosyadadır.
- Kurumsal ERP standardı: Tüm ekranlarda işlevsel yoğunluk, kompakt veri tabloları, bağlı ana veriler, işlem araçları, detay sekmeleri, filtre/rapor, gerçek iş akışı, sunucu yetki/şirket kontrolü ve regresyon testleri esas alınır. Basit prototip veya işlevsiz görsel kontrol ekleme. Önceki çalışan kaynak ve işletme verisi korunur.
- Kalıcı kaynak bu Git dizininde tutulur. Yeni çalışma güncel commit, `ERP_MASTER_PLAN.md`, `ERP_MISSING_FEATURES.md` ve son devir üzerinden başlar. R23 uygulaması ve 3001 portu geliştirme veya kabul için kullanılmaz. Ara ERP kurulumu yapılmaz.
- Her turda `DEVIR.md`, durum, açık işler, testler, ana plan ve değişiklik geçmişini güncelle. Başarılı, kısmi veya engellenmiş tur için sürüme özel MD oluştur. Gerçek kabul kanıtlarını `audit/evidence` altında sakla. ZIP yalnız önemli teslim noktası veya nihai yedek için hazırlanır. İşletme verisiyle geçiş ayrı yedek, kabul ve geri dönüş provası gerektirir.
- Satın alma bütçesi politikası şirket kapsamındaki TL stok siparişlerine uygulanır. Eski sipariş ataması ve politika değişiklikleri yetkili işlem, gerekçe ve denetim iziyle yürütülür. Muhasebe referanslı işlemlerde mutabakat hata verirse kayıtlar değişmeden geri dönülür.
- Sunucu tablosunda arama ve sıralama alanlarını ekran bazında izinli listeyle sınırla. Şirket ve rol ayrımını sayım, sayfalama ve dışa aktarımın tamamında koru. Dışa aktarım kapsamı ekranda görünür olmalı. Alış belgesi CSV’si tüm eşleşmeleri içerir, sabit kayıt tavanı uygulanmaz.
- 151 üretim gideri devrinde açık kaynak dönemi, mevcut iş emri, kaynak yevmiye ve rezervasyon mutabakatı gerekir. 151’den tamamlama aktarımı yeni bir 720/730 gideri oluşturmaz. İkmal önerisi kullanıcı onayıyla ve sunucuda yeniden hesaplanarak teklif talebine dönüşür.
- 151’e tam reçete sarfı stok hareketi ve fişi aynı yazma işleminde oluşturur. Sarf edilen emir tekrar malzeme ihtiyacına girmez. Yaşlandırmada tarihi belirsiz hareketleri görünür kıl. Fazla mesai ayrı puantaj ölçüsüdür ve otomatik ücret kaydı oluşturmaz.
- Yerel yapay zekâ denemesi sabit sentetik veriyle, yönetici yetkisiyle ve yalnız loopback hizmetinde çalışır. Güncelleme provası aday ve geri dönüş kopyalarını ayrı yeni klasörde doğrular. Canlı kaynak dosyasının yerine yazmaz.
- Partili üretimde toplam maliyetten birikimli miktar üzerinden kuruş dilimi ayır. İlk partiden sonra havuza yeni gider alma. Karantina ve bloke lotlar stok planında ayrı tutulur ve izinli serbest bırakma tamamlanana kadar çıkışa kapalıdır.
- Kalite onaylı üretim partisinde gönderen ve onaylayan ayrı olmalı. Kararı gönderim kimliğine bağla. Onay öncesinde stok ve muhasebe hareketi oluşturma.
- Bloke lot transferini kaynak konum, miktar ve denetimli transfer belgesiyle sınırla. Transfer blokajı kaldırmaz. Sözleşme miktar taahhütlerini siparişle aynı yazma işlemi içinde denetle ve mevcut satın alma bütçe politikasını uygula.
- Lot net miktarında iade kaynağı ispatlanamıyorsa miktarı belirsiz göster. Fiili stok çıkışını sevk ve faturada iki defa sayma.
- Bordro iç incelemesi görev ayrılığı, güncel puantaj ve kayıt anındaki masraf merkeziyle doğrulanır. Resmî hesap veya muhasebe tahakkuku ayrı iş akışıdır.
- Karantina tasfiyesinde talep, bağımsız karar, lot/seri stok hareketi ve yevmiye bağlantısı korunur. Fiziksel imha muhasebe düzeltmesiyle kullanılabilir stoka dönüşmez.
- Lot raporu ürün bazında birim miktarları gösterir. Brüt, doğrulanmış net ve belirsiz sevk ayrı kalır.
- Modül işlev sayımlarında kapsamı ve her değişikliğin gerekçesini kaydet. Uçtan uca Chrome, yetki ve mutabakat kanıtı eksik işlevleri modül kapanışı olarak işaretleme.
- Denetim izi sayfaları oturum şirketi ve azalan kayıt kimliği üzerinden ilerler. Ortak kayıt API'sinde sayfa boyutu sınırı korunur ve toplam gezinme için ayrı kayıt tavanı konmaz.
- Ortak işlem formunda kayıt referansları sayfalanır. Sayfa değişikliği seçili referansı değiştirmez.
- Fişli tasfiyenin gider düzeltmesi kaynak fiş ve hareketi doğrular. İlk gideri ayrı dengeli fişle yeniden sınıflandırır ve stok hareketi üretmez. Talep ve onay sahiplerinden bağımsız muhasebe yetkisi gerekir.
- Katalog sayfaları yetkili şirket ve bayi hesabıyla sorgulanır. Kasa toplamı açılış bakiyelerini liste sayfasından bağımsız olarak bütün hesaplardan hesaplar.
- Kısmi malzeme sarfında birikimli reçete miktarı ve 151 fişi ayrı sarf kaydıyla izlenir. Parti maliyeti tarihte kullanılabilir sarfın sırasına göre çözülür. Ters kayıtta kaynak fiş ve hareket korunur.
- Fişli kalite lotu miktar kararıyla ayrılır. Alt lotlarda kaynak belge ve stok maliyeti izlenir. Ret lotu tedarikçiye iade edilirse kaynak alış faturasına bağlanır.
- POS kasa oturumu kasa ve kullanıcı başına tek açık kayıttır. Satış, stok, fatura ve tahsilatlar aynı işlemde kaydedilir. Kapanış kasa hareketi ve yevmiye mutabakatı gerektirir. POS iadesi asıl ödeme yöntemiyle ve kasa sahibinden bağımsız yetkiyle işlenir.
- POS iade kalemleri asıl ödeme yöntemi ve kalan tahsilatla sınırlıdır. Kapalı kasa kaydı korunur ve sonraki iade açık kasada izlenir. POS kanal toplamları fatura ve iade tarihlerine göre ayrılır.
- Bağımsız onaylı satın alma talebi yalnız bir kez RFQ oluşturur. RFQ ve sipariş kaynak talebini saklar. Eski doğrudan RFQ akışı korunur.
- Tekliften sözleşmeye geçen siparişte kaynak teklifin satırları korunur. Onaylanan fiyat revizyonu yeni siparişlere uygulanır. Eski siparişin fiyat sürümünü değiştirme.
- Yeniden işlemeyi güncel kalite bildirimine ve atanmış operatöre bağla. Kurtarılan miktarı ret miktarıyla sınırla. Bağımsız son karardan önce ek stok veya fiş oluşturma.


## Kalıcı ana geliştirme şartnamesi — 6 Aralık 2026

Her EFE ERP geliştirme ve kabul işleminden önce [PANORAMA_ANA_GELISTIRME_SARTNAMESI.md](PANORAMA_ANA_GELISTIRME_SARTNAMESI.md) dosyasının tamamını oku ve uygula. Kullanıcının 25 bölümlük talimatı ana kapsam ve kabul standardıdır. Önce mevcut işlevleri ve resmi referansları karşılaştır; mevcut daha gelişmiş işlevleri koru. Şartnamede istenen 11 Markdown belgesini gerçek envanter, ilerleme ve test kanıtlarıyla tut. Yeni çalışmaların kabulü için test sonucu uydurma. Önceki kurallar ayrı bir geliştirme şartnamesi olarak uygulanmaz; yalnız ana şartnameye göre hareket edilir. R93 doğrulanmış kod tabanıdır; ana dal ve canlı veri açık kullanıcı onayı olmadan değiştirilmez. Ara kurulum yok; toplu geliştirme ve izole kabul. Bu doküman kaydı yeni işlev teslimi değildir.


### Zorunlu ekran görseli teslimi — kullanıcı talimatı, 6 Aralık 2026
Her geliştirme tesliminde ve her tamamlanan ekranda kullanıcıya gerçek çalışan EFE ERP ekran görüntüsü ve erişilebilen resmi Panorama referans ekran görüntüsü yan yana veya ayrı eşleştirilmiş bağlantılarla paylaşılır. Ekran ID, çözünürlük, kaynak commit, rota, test ortamı ve çekim tarihi belirtilir. Alanlar, kolonlar, butonlar, sekmeler, ekran doluluğu, veri/API bağlantısı, yetki ve iş kuralları ile test kanıtı karşılaştırılır. Görseller audit/evidence altında sürüme özel saklanır; gerçek işletme verisi veya sırlar gösterilmez. Resmi referans erişilemiyorsa veya gerçek ERP ekranı çalıştırılamıyorsa durum açıkça DOĞRULANAMADI olarak kaydedilir. Tasarım kataloğu çizimleri gerçek ekran görüntüsü yerine geçmez. KISMİ veya NOT_RUN ekranı tamamlandı/PASS olarak gösterme. Her teslimin kullanıcıya gösterilen sonucunda görsel teslim durumu mutlaka yer alır.


## KALICI ÇALIŞMA VE SOHBET KAPASİTESİ OPTİMİZASYONU — 7 Aralık 2026

Kullanıcının bağlayıcı çalışma biçimi talimatı:
- Geliştirme kapsamını, kalitesini ve Panorama şartnamesini kesinlikle azaltma.
- Toplu geliştirme modelini koru.
- Sohbet cevaplarını mümkün olduğunca 5–6 satırla sınırlandır.
- Ayrıntılı açıklamaları, analizleri ve teknik raporları GitHub üzerindeki MD belgelerinde sakla.
- Değişmeyen belgeleri SHA kontrolüyle doğrula; bağlayıcı şartnamenin zorunlu incelemelerini atlama.
- Kaynak dosyalarının yalnızca gerekli bölümlerini getir. Gerektiğinde dosyanın tamamını incele.
- Test loglarında sonuçları, hataları ve gerekli kanıtları incele; gereksiz uzun çıktıları sohbet bağlamına taşıma.
- Gerçek testleri, güvenlik kontrollerini ve ekran karşılaştırmalarını azaltma.
- Her turda zorunlu MD belgelerini güncelle.
- Main dalını ve mevcut çalışan işlevleri koru.
- Gereksiz açıklama, tekrar, tablo ve dekoratif görseller kullanma.
- Zorunlu ekran görüntüsü teslimlerini koru.

Her geliştirme sonunda yalnızca sürüm, yapılan işler, GitHub commit bağlantısı, test sonucu, MD bağlantısı, açık sorunlar ve sıradaki görevi bildir. Gerçek görsel teslimi ve karşılaştırma bağlantıları MD içinde tutulur ve kullanıcıya sonuçta sunulur; görsel kanıt yoksa açıkça belirtilir. Amaç geliştirme kapasitesini artırmak, sohbetin hızlı dolmasını önlemek ve hiçbir işlevsel gereksinimden ödün vermemektir. Bu talimat önceki zorunlu kabul ve ekran kanıtı kurallarını gevşetmez; ana şartnamenin tamamına ilişkin zorunlu incelemeler devam eder.
