# İş kuralları matrisi

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

| Kural | Mevcut kanıt | Durum |
|---|---|---|
| P01 sınıflandırma üst/alt bağları, barkod tekilliği | master-data.server.js | KISMİ |
| P01 çoklu birim ve fiyat geçerliliği | product-trade.server.js: faktör, tarih, çakışma, fiyat anlık kaydı | KISMİ |
| P02 müşteri varsayılan ödeme ve teslimat, risk çarpanı | catalog-fns.js yazma sözleşmesinde tam parametre yok | KISMİ |
| P03/P04 vade, temsilci, belge ilişkisi | R93 ticari akış kanıtı var; tüm referans kuralları açık | KISMİ |
| P05 ziyaret ve rut onayı | crm-visits.server.js ziyaret/görev, şirket ve sahip yetkisi; rut onayı ayrı | KISMİ |
| P06 kampanya öncelik, limit, çakışma, iade | mevcut fiyat kuralı kampanya motorunun tamamı değildir | DOĞRULANAMADI |
| §19 şirket izolasyonu | companyStore + scoped middleware; diğer kapsamlar açık | KISMİ |
| §20 kasa ve muhasebe | R93 iki Mac kabulü; TL virman, ters kayıt ve ekstre zinciri | KISMİ |

Şartnameye göre fiili ödeme kanıtı olmadan tahsilat oluşturulmaz; referansta açık/kapalı seçimine bağlı otomatik tahsilat anlatılsa da daha güvenli EFE kuralı korunur. Mevzuat ve harici servis kuralları ayrıca doğrulanacaktır. Tam sayfa ve görsel incelemesi açık.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

URN-002 temsilci referansı mevcut CatalogDefinition representative türünde, şirket kapsamlı get ile doğrulanır; etkin üründe pasif tanım kullanılamaz; etkin kartta kullanılan temsilcinin pasifleştirilmesi engellenir; boş değer eski kartlarla uyumludur. Aday regresyon testi yazıldı, NOT_RUN. Stok eşikleri, seri birimi, barkod tekilliği ve kategori hiyerarşisi korunuyor. SAT-004/006/008 ve FIN-009 zincirinde mevcut createOrderImpl/deliverOrderImpl/invoiceDelivery/createCollectionImpl korunuyor. FIFO ve manuel tahsilat, tek fatura seçimi ve bakiye kontrolü kaynakta mevcut. Mali uçtan uca kabul NOT_RUN.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Rezervasyon, kısmi sevk, faturalama, cari ve muhasebe yazma mantığı değiştirilmedi. Manuel tahsilat arayüzü sayfalar boyunca toplamı gösterir ve dağıtım aşımını istemcide engeller; sunucu doğrulaması bağlayıcıdır. Satır görünümü tahmini değer/ek maliyet alanı üretmez. Kısa ad şirket kapsamlı mevcut master yazma yolunu kullanır.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Satış finansal yazma motorlarına müdahale edilmedi. CSV aynı şirket/rol/sütun kapsamı ve okuma snapshot'ı ile işler; alış aktarımı korunur. Sentetik güvenlik ve mali mutabakat kabulü henüz çalıştırılmadı.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

İlişki yalnız kayıt kimliği üzerinden; belge numarası eşleştirmesi yapılmaz. Sipariş/irsaliye/fatura/tahsilat/muhasebe motorları değiştirilmedi. Tarihçe okuması, mali işlem doğrulaması yerine geçmez.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

reports:read mevcut alacak merkezi yetkisi korunur; yeni API yalnız seçili cari ve şirket kapsamlı store üzerinden okur. Geçmiş tarihli rapor, teminat, kur değerlemesi veya muhasebe mutabakatı değildir. Finansal yazma motoru değişmedi. Mevcut risk hesaplamasının diğer kural farkları açık.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

Mevcut ledger:read erişimi korunur, server getPartyStatement tarih sırası doğrulaması eklenir. Ortak classifyDueDate yalnız yaşlandırma sınıflandırmasını değiştirir; kredi onay exposure kuralına ve finansal yazma işlemlerine dokunulmadı. Satış riski ve ekstre bakiyesi farklı kavramlardır.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

Standart iskonto varsayılandır, zorunlu minimum değildir. Açık 0 veya liste fiyatı iskonto değeri öncelikli. Fiyat kuralı varsa açık iskonto gerekir. Mevcut %30 tavan ve %5 üzeri onay korunur. Döviz seçimi form varsayılanıdır, API fiyat birimini gizlice değiştirmez; kur/tarih/referans zorunluluğu korunur. TL yöntem tercihi, kullanıcı değiştirebilir; yasaklı yöntem kuralı değildir. Yeni sipariş otomatik tahsilat oluşturmaz.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Admin yazma ve okuma, orders:create yalnız etkin müşterinin etkin teslimat adresi seçenekleri; şirket store kapsamı, cari sahipliği, bir etkin varsayılan adres ve bir etkin birincil kişi. Adres pasif olunca varsayılan kaldırılır. Varsayılan yoksa mevcut fatura adresi kullanılır, o da yoksa null; geçmiş belge yeniden hesaplanmaz. İzinli sipariş/irsaliye/fatura detaylarında belge adresi gösterilir; yetkili kişi bilgisi ayrı kalır. Finans yazma motoru ve vergi fatura adresi değişmedi.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Admin-only ProductTrade kapsamı korunur. stockLotsRaw availability, avgCost ve sabit nokta money motoru kullanılır. Bloke ve SKT geçmiş dilimleri çifte sayılmaz. Rezervasyon sadece ürün düzeyinde ve kısmi sevk sonrası kalan miktar. Negatif serbest stok gizlenmez. Yeni stok/muhasebe yazma işlemi yok.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

Admin yetkisi ve şirket kapsamlı store; kendi kendine muadil, aynı yönlü tekrar, farklı birimle etkin tanım engellenir. Mevcut ürün sonradan pasif veya farklı birimdeyse uygun değil olarak gösterilir. Yönlü tanım; otomatik ikame yok. Sözleşme kalan taahhüdü mevcut listPurchaseContracts motorundan alınır, satın alma işlemi otomatik oluşmaz. Depozito iş akışı değiştirilmedi.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Admin master yazma, admin tedarikçi kartı, purchase:create yalnız ilgili ürün/tedarikçi tercih okuması. Şirket kapsamı ve iki unique index. Net ağırlık brütten fazla olamaz; boş ölçü null, sıfır ayrı değer, eksik boyutlarda hacim bilinmiyor. Aynı tedarikçide kod tekil (büyük/küçük harf duyarlı), ürün/tedarikçi çifti tekil. Mevcut temel birim kullanılır; birim değişirse eski bağlantı uygun değil. Tahmini termin teyit edilen teslim tarihine yazılmaz. Tedarikçi kodu yeni siparişte snapshot; eski belgeler yeniden yazılmaz. Mevcut fiyat, bütçe, stok ve muhasebe kuralları değişmedi.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

Mevcut admin kapsamı ve şirket izolasyonu korunur. Alternatif birim ambalaj ölçüleri temel birimden otomatik türetilmez. Net/brüt kontrolü normalizePhysical ile ortak; mevcut fiyat/barkod bağlantılı birim çevrim değişikliği kontrolü korunur. Denetim yalnız seçili kart ve izinli ana veri türleri, önceki/sonraki ilişkilerden silinen kayıt da dahil; cursor sayfa sınırı 50, şirketli kullanıcı adı join; tanımlı kişisel alanlar maskeli, ham JSON yanıtlanmaz. Gerekçe yoksa boş; otomatik gerekçe uydurulmaz. Denetim işlemi yazmaz. Tüm alanlar maskelenmiş iddiası yok; metin alanları mevcut iş verisidir.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

Yalnız TL ve kayıpsız dönüşüm: miktar 3, temel birim fiyat 2 ondalık, mevcut sabit nokta motoru; etkin ürüne ait birim ve sunucu katsayı eşleşmesi; fiyat kuralı seçilen birimde yeniden doğrulanır; temel birim maliyet/rezervasyon kontrolü. Dövizli alternatif birim, teklif, POS ve diğer kanallar kapsam dışı. Kısmi sevkte snapshot kaynak sipariş toplamını gösterir, sevk edilen alternatif miktar iddiası yok.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

Kısmi fatura ve iade için mevcut kümülatif kuruş dağıtımı ortak cumulativePortion fonksiyonunda; geçersiz miktar, negatif kaynak tutarı, önceki tutar aşımı ve negatif pay engellenir. İade hesaplamasında önceki gerçek tutar dikkate alınır. Kaynak birim kopyası yalnız bilgilendiricidir, gerçek stok hareketleri temel birim. İade/ödeme/yevmiye mevcut motorundan, ek mali kayıt üretilmez. TL alternatifi sınırlaması korunur.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Fixture geçici yeni SQLite, ayrı loopback port, rastgele parola, şirket kapsamı; mevcut iş motorlarından 12 temel miktar, 720 TL fatura toplamı, 120 TL iade, 60 TL tahsilat, 4 dengeli fiş beklentisi. Bu zincir henüz çalıştırılmadı. Canlı DB yok. Tarayıcı dış istekleri engellenir.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

CRM-004 mali bilgiler: nakit/havale/kart TL tahsilat izinleri ve varsayılan uyumluluğu. FIN-009 manuel tahsilat: yalnız izinli yöntemler, sunucu kontrolü. FIN-013 POS: ödeme tutarı pozitif olan yöntemler sipariş açılmadan doğrulanır. CRM-026: üç izin alanı denetim görünümünde. CRM-002 cari kartta düzenleme. Tümü KISMİ, gerçek ekran kabulü yok. Döviz, çek/senet ve iade yöntemleri bu politika kapsamı dışında; eski kayıtlarda varsayılan izinli. Tüm izinler kapatılabilir (varsayılan boş olmalı). Mevcut iade ve eski mali belge değiştirilmez. Merkezi createCollectionImpl kontrolü dağıtımdan önce; POS ön kontrolü belge öncesi.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

Şirket/rol kapsamlı grid, yetkili kolonlar, 2048 parçalı CSV. Grup koşulları AND, 1–5; sayısal aralık ve metin eşleşmeleri. Etkin grup ve uygun etkin ana veri, seçili üyelik yazmada yeniden kontrol; gerekçeli tek transaction mevcut adminWrite ile. Otomatik fiyat/kampanya hedefleme yok. Fatura/diğer adres teslimat seçilemez; eski adresler teslimat; mali fatura adresi değişmez. Müşteriye özel fiyat mevcut ProductPrice ve aynı fiyat kuralları, müşteri/ürün sahipliği kontrolü.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Uygulanmış 0–5 koşul AND; arama ve mevcut tekil filtre ile AND; sayım, sayfalama ve CSV aynı SQL kriteri. Sütunlar server masterGridScope ile yeniden doğrulanır. Non-master CSV isteğinde dolu filters reddedilir. Sayısal alt/üst sınır boş/metin değerleri dışlar. Eski kayıtlı görünüm geçerli kapsamda kalır; hatalı/izin dışı filtre dizisi temizlenir. Yazma ve mali hareket yok.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Kolon ayarı erişim hakkı vermez. İzinli kolonlar üzerinden yeniden normalizasyon; rol/şirket/ekran bazlı yerel görünüm; sabit kolonlar solda, diğerleri sıra ile; görünür kolonlar aynı sırayla CSV'ye gider. En fazla 2 sabit kolon, 480px toplam. Satır çift tıklama gerçek id bağlamını kullanır, mevcut düzenleme ve detay eylemleri korunur. Yeni veri yazma yok.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Yalnız system:admin; şirket/filtre kapsamı gerçek SQL ile, updated_date ve tanım türü/etkinliği yazmadan önce denetlenir. Mükerrer ve no-op reddedilir; batch ile mevcut saveCatalogMaster ve adminWrite akışı kullanılır. Gerçek transaction/rollback/idempotency ve audit entegrasyonu NOT_RUN. Her sayfa ve filtre bağlamı değişince seçim temizlenir. Otomatik bütün filtre sonuçlarına yazma yok.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

Mevcut ilgili belge sunucu izinleri, şirket kapsamı ve satış sahiplik maskesi korunur. Ürün bağlamında yalnız seçili ürünün izinli satırları döner; belge toplamı tüm belgeye aittir. Cari bağlamında izinli tüm satırlar korunur. Satın alma detayı izinli alanlarla ve purchase:read kontrolüyle döner. Yeni yazma/mali hareket yok.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Alış siparişi ↔ fatura ve fatura ↔ iade bağı belge id + aynı şirket + aynı cari. Ürün iadesi ayrıca geçerli integer satır indeksi ve kaynak fatura kaleminin product_id eşleşmesi. İade muhasebe fişi source=purchase_return ve source_id eşleşmesiyle. Finansal işlem veya tutar değişikliği yok. İade alacağı geri ödeme fiş zinciri bu tur eklenmedi. İzin ve şirket kontrolü her alt sorguda tekrar yapılır.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Satış iadesi → kaynak fatura aynı cari/şirket; satış iade ve ters kayıt fişleri kesin source/source_id; satış iade geri ödeme ve tahsilatı, alış iadesi geri ödemesi aynı cari/şirket ve kayıtlı kaynak anahtarı; parçalı ödeme anahtarında yalnız boş olmayan sayısal ek. Kasa hareketi → fiş: kayıtlı source_id veya kasa id, manual→cash. Alış faturası → purchase_invoice fişi. Cari kasa sekmesi kesin party_id ile; kimliksiz eski ödemeler tahminle bağlanmaz. Ekstre ve mali yazma kuralları değiştirilmedi.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

Yeni tedarikçi ödemelerinde ortak purchasePaymentContext yardımcısı cari/fatura kimliğini zorunlu kılar. recordCash yalnız purchase_payment kaynağında yeni invoice id alanını saklar; TL kasa id ve döviz hareket id üzerinden muhasebe fişi tekillik mantığı değişmez. Sorgu kesin şirket, cari, fatura, source=purchase_payment ve direction=out koşullarını kullanır. Eski kimliksiz ödemeler tahminle bağlanmaz. Ekstre ve hesaplama değiştirilmedi. Gerçek yazma zinciri NOT_RUN.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Çek/cari: kayıtlı cari veya ciro geçmişi. Fatura–çek: aynı şirket, fatura ve ciro cari kimliği; eski tekil ciro alanı yalnız geçmiş yoksa. Ciro ters kayıtları tarihsel bağ olarak kalır; risk toplamı değildir. Fiş kaynak anahtarı kayıtlı ciro sayısına göre kurulur. Döviz–kasa: iki yönlü kesin id ve kaynak türü; cari kaydı kasadaki party_id ile. Çek tahsil/ödeme party_id aktarımı eklenir, muhasebe hesapları değişmez.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Ortak invoiceBalance: brüt−tahsil−iade+geri ödeme, BigInt. Rapor, cari ekstre yaşlandırması ve sipariş risk hesaplaması aynı formülü çağırır. Sipariş onayının mevcut 30 günlük kontrolü değiştirilmedi. Belirsiz vade raporda ayrı, negatif açık bakiye mevcut mutabakat uyarısı; yaşlandırma 1 günden başlar. Cari limit ve açık sipariş politikası değişmedi. Toplamlar sunucuda, CSV aynı filtreli detay kapsamından. Risk teminat/kur/muhasebe mutabakatı değildir.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Yeni ödeme kesin fatura id+cari id+yön ile doğrulanır; üç sorgu id üzerinden tekilleşir. Çelişkili açık kimlik belge no ile eşleştirilmez. Eski kimliksiz tekil referans önceki ekstre uyumu için dahil ve açıkça doğrulanmamış; mükerrer referans ve belirsiz hareket hariç, sayaçla uyarılır. Geçmiş kayıt yazılmaz; rapor bakiyesi değişebilir. Tam mutabakat açık.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Mevcut ödeme formülü korunur: brüt - ödenen - iade + iade alacağı; bekleyen iade alacağı = hak - fiili geri ödeme. Eski fallback mevcut ödeme davranışına uyumlu. Yalnız posted ve seçili cari; purchase:read API yetkisi. Negatif tutar ve belirsiz vade uyarısı. Kuruş BigInt; muhasebe/ödeme yazma yok.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

İç birim aynı ürüne ait, etkin üst birimin iç birimi etkin olmalı. Hiyerarşi döngüsü ve yanlış katsayı reddedilir; sabit nokta temel katsayısı=alt birim katsayısı×tam sayı adet. Etkin üst ambalajın kullandığı iç birimin temel adı/katsayısı/pasifliği korunur. Fiziksel düzenleme mevcut ilişkiyi korur; bağımsız birimler desteklenir. Satış ve stok dönüşüm aritmetiği değiştirilmedi. Depozito ve karma ürün ilişkisi ayrı açık iş.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Yönetici API, şirket kapsamlı store; aynı ürün yasak, mükerrer üçlü yasak, kimlik değişmez, etkin ilişkide pasif kart engeli ve tüm etkin türler üzerinde döngü denetimi. 0.001–1000000, üç ondalık; etkin depozito veya seri takipli bileşen tam sayı. Gerekçe 5–240. Mevcut audit akışı kaynak düzeyinde kullanılır; gerçek store kabulü yok. Stok/mali işlem oluşturulmaz.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

Yeni teklif ve sipariş sunucuda doğrudan etkin ilişkileri yakalar; kabul edilmiş tekliften sipariş, sevk ve iade kaynak oranları kopyalar, mevcut fatura spread yolunu korur. Eski snapshot'sız belgeye güncel oran eklenmez. Pasif bileşen bilgisi görünür. Temel miktar başına oran, fiziksel/mali hareket değil; fiyat/vergi/stok aritmetiği değiştirilmedi. POS ve diğer bağımsız yollar kapsam dışı.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Dalın sürüm-1 snapshot biçimi korunur. Tek seviyeli oran; stok ve mali hareket değil. SQLite sorgu testi izinli satır ve maskeli rolü doğrular, iç id/gerekçe projeksiyona girmez. Gerçek yazma NOT_RUN.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Yönetici, şirket store, kesin fatura/satır/depozito bileşeni; kümülatif teslim kaynaktaki tam sayı üst sınırını aşamaz. Açık emanet üstünde iade yok. İptalde yeni teslim engeli, mevcut emanet korunur. Eski kayıt tahmini yok. Seri takipli bileşen yeni teslimi engellenir. İstek id unique ve içerik kontrolü, gerekçe, audit. Stok/mali işlem yok. Hatalı teyit ters kaydı ayrı açık.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Yalnız yönetici; aynı şirket/cari/asıl kayıt; bir kere tam ters kayıt, ters kaydın ters kaydı yok. Net teslim/iade negatif olamaz, iade teslimi aşamaz. Asıl hareket silinemez/değiştirilemez. Aynı istek kimliği aynı içerikte idempotent, çelişki reddi; birim değişirse normal hareket kapalı. İptal kaynakta asıl hareketle düzeltme. Stok/mali kayıt yok.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Yalnız yönetici; kesin tekil belge no + mevcut fatura kimliği + aynı cari/şirket; ayrı ambalaj satırı, tarihsel temel birim, tam tekil miktar ve doğru depo/raf/lot. Seri ve irsaliye kaynakları dışlanır. Tek emanet/tek stok/tek request id unique; tekrar idempotent, silme/değiştirme engelli. Yeni stok/mali kayıt yok. Bağlantı düzeltme ve sonraki iptal otomatik denetimi açık.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Yönetici/şirket store. Geri alma aynı kesin iade, tam miktar, kaynak çıkış linki ve satırla sınırlı. Aktif çift tekil, ayrı iptal ile tekrar eşleştirme mümkün; bağlı aktif geri alma iptal edilmeden çıkış bağı iptal edilemez. İptal stok/mali hareketi ve emanet miktarını değiştirmez. Seri, irsaliye, çoklu lot, sonraki kaynak iptali mutabakatı açık.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Tür sınıflandırması otomatik stok/mali işlem oluşturmaz. Eski türü tahminle doldurma yok. Rehber yalnız yönetici ve aynı şirket, açıkça Depozito ve etkin ürün. Aktif alternatif barkodlar dahil, pasif/başka şirket dışlanır. DI/DS anlamları tahmin edilmez. Bağımsız iade belge kuralları açık.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Yönetici ve şirket store; aktif müşteri/temsilci/depozito ürünü ve depo kontrolü, tarih/vade, üç ondalık miktar ve seri takipli tam sayı, DI/DS yalnız kod olarak; bağımsız taslak, sürüm kontrolü, gerekçeli iptal ve silme engeli. Hareket tipi geçici metin, 1–200 satır ve 0–3650 vade günü geliştirici sınırı. Mali/stok kayıt yok.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Mevcut EFE sabit nokta ve yuvarlama, TL/elle fiyat/tek oranlı iskonto/kart KDV ön hesabı. Aktif aynı ürün birimi, güncel katsayı, kayıpsız 3 ondalık temel miktar, seri tam sayı. Eksik fiyat toplamı engeller, eksik KDV fiyatlı satır hata. Ön hesap kayıt yapmaz; kayıt yeniden hesaplar. DI/DS ve özel mali kurallar uygulanmaz.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Fiziksel stok toplamı, sabit nokta dönüşümü; negatif bakiye korunur. Mevcut salesPricePreview TL önerisi, seçili kural kayıt/ön hesapta tekrar doğrulanır. Kesin iade bedeli değil; stok/mali kayıt yok.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Etkin returns depo, aynı şirket store ve yönetici; aktif depozito ürünleri, pozitif net fiziksel miktar, mevcut ürünü tekrar eklememe, uygunsuz stok uyarısı, 200 satır sınırında tümünü reddetme. Vade 0–3650 gün, geçersiz tarih reddi. Stok/mali yazma yok.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Yönetici, aynı şirket, kesin metin eşleşmesi, aktif depozito ürünü ve aktif bağlı birim. Çakışma ve geçersiz satırda tüm grup reddi; 200 satır/32000 karakter sınırı. Tekrarlar ayrı satır. Mali/stock yazma yok.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Tek işaretli varsayılan adres otomatik gelir; birden fazla varsayılanda seçim gerekir. Müşteri değişiminde önceki adres temizlenir. Sunucu adres kapsamını doğrular; eski taslakta boş adres geçerli. Cash açık hesaba otomatik çevrilmez. Ödeme politikası yalnız öneri seçimini etkiler; kesin ödeme kontrolü ve hareket tipi parametresi açık.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

Yeni taslakta etkin hareket tanımı varsa seçim gerekli; mevcut metinli taslakta değişmeden saklama, tanım yoksa taslak metni mümkün. Tanımlı hareket kaldırılmaz; pasif/yanlış tür reddedilir. Havale/DBS bank, kredi kartı pos; etkin TL hesabı, eksik currency mevcut ERP TL varsayımı. Hesap isteğe bağlı ve yalnız planlama. Banka, cari, stok, muhasebe işlemi yok.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Etkin manufacturer tanımı gerekir; yanlış şirket/tür/pasif doğrudan SQL rehberinde reddedilir. Ürün eşleşmesi kayıtta yeniden doğrulanır; hızlı kod çakışması önceki gibi reddedilir. Sevk tarihi isteğe bağlı ve geçerli takvim günü; referansta tarihler arası sıralama kuralı doğrulanmadığından tahmin edilmedi. Taslak stok/mali hareket üretmez.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Admin ve companyStore kapsamı, önceki banka bağlantısı kontrolü; hesap bağlantısı yalnız metadata değiştirir. Etkin banka/POS hesabı ve etkin banka türü; aktif bağlı hesap varken banka pasifleştirilemez. Aynı şirket banka kodu tekrarına karşı sunucu kontrolü. Banka seçimi yalnız transfer/DBS/kredi kartı; hesap türü ve TL koşulları A43'ten korunur. Seçilmiş hesap ile banka eşleşmesi zorunlu; eski bağlantısız hesaplar için banka boş olabilir. Banka/hesap taslakta isteğe bağlı; gerçek ödeme, stok veya muhasebe kaydı yok.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Admin, şirket kapsamlı store, etkin müşteri, etkin bankaya bağlı TL banka hesabı, aynı etkin atamanın tekrarını ve eski revision'ı reddetme. Gerekçe zorunlu. DBS taslağında seçilmiş hesap için müşteri/banka/hesap etkin eşleşmesi zorunlu. Hesapsız DBS taslağı eksik olarak saklanabilir. Havale atamaları bilgi amaçlı; mevcut havale işlemleri değişmez. Banka onayı veya tahsilat yok. Müşteri-hesap bağı işletmenin mevcut CashAccount hesabını ifade eder, müşterinin özel banka hesabı değildir.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

Mevcut recordPermissions ile rol, SQL company_id ile şirket kapsamı; filtre/CSV sütun allowlist; sayfalama ve tam sonuç aktarımı, Türkçe boolean etiketi. DBS rehberinde etkin müşteri, aktif DBS ataması ve güncel banka/hesap eşleşmesi. Mali hareket işleyişi değişmedi.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

AND koşulları, parametre bağlama, mevcut rol/şirket/sahiplik kapsamı ve izinli sütun doğrulaması. CSV ve liste aynı SQL. İlişkili kayıt özetlerinde B01 eklenen liste profillerinin önceki özel alanları daraltması engellendi. Mevcut mali kayıt işleyişi değişmedi.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

Yalnız admin, şirketStore ve SQL company_id; tür sabit, izinli üst tür DAG, etkin üst, aktif çocuklu pasifleştirme engeli, gerekçe ve revision, şirket+tür kod tekilliği (banka şubesinde banka bazlı). Üst adı değişince bağlı alt kart adı/revizyon/audit aynı transaction içinde güncellenir. Banka şubesinin bankası değişmez, etkin banka şubesi bağlıyken banka pasifleştirilemez. Şube/organizasyon kartı tenant veya mali hareket yaratmaz. Banka adı kaydedildiği andaki snapshot; sonraki banka adı değişimi otomatik senkron değil. Banka hesabı-şube ataması açık.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

Yeni metadata ile kayıt ilk kez zenginleştirildiğinde şirket içi artışlı takip kodu; eski ürünlere toplu geriye dönük numara atanmaz. Distribütör şirket kapsamlı OrganizationUnit ve doğru tür/etkinlik; etkin ürün bağlıyken distribütör pasifleştirilemez. GTİP biçim ve uygulama yeri enum doğrulanır. Mevcut stok/muhasebe/fiyat hesaplaması değişmez. ÜrünComposition denetim geçmişinde iki yönlü ilişki ve audit alanları. Finansal rol listesinde yeni sütunlar görünür, satış rolüne genişletilmez.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

Yalnız admin yeni çalışma alanı ve sabit kapsam parametreleri. Ürün tanımı ve bağlı ürün sorgusu company_id ve açık tür/alan listesi; aynı CSV kapsamı. Seviye 2 yalnız seviye 1'e bağlı; etkin üst, şirket kapsamı, seviyeli grup kodu Türkçe katlamayla tekil, kullanılan üst değiştirilemez, etkin çocuk/ürün varken pasifleştirme yok. Ürün seviyeleri birbiriyle eşleşir. Dinamik grup yeni seviye adlarını mevcut koşul motorunda kullanır. Seviyeli toplu atama ayrıca eklenmedi; diğer toplu işlemler korunur.


## B06.1 — Ürün bileşim bütünlüğü adayı (7 Aralık 2026)

Taban `7e21bfbcc8f3a707b7d955f7cebc943b427b62f9`; dal `development/panorama-ilk-toplu`. B05 gerçek CI 334/334, lint/build/HTTP PASS. B06.1: bağlı karma koli/depozito tanımları varken temel birim değişikliği (pasif tarihçe dahil) engellenir; etkin kesirli bileşen miktarı zorunlu seri takibine geçişi engeller. Şirket kapsamı mevcut store üzerinden korunur; kaynak ilişki satırları değiştirilmez. İki yeni SQLite regresyon senaryosu mevcut test dosyasına eklendi. B06.1 CI ve görsel kabul NOT_RUN; beklenen yerel 336, kesin ekran tamam sayısı artmadı. Şema 053, migration yok, main ve canlı veri korunur, ara kurulum yok. Resmi referans https://yardim.univera.com.tr/Help/tr-TR/Urun.html ürün tipi, birim, karma koli ve depozito işlevlerini doğrular; bu bütünlük kilitleri EFE'nin özgün güvenli tasarım kararıdır. B06'nın barkod/ambalaj, ürün özellik/eşdeğer, demirbaş/hizmet/rakip, fiyat ve rapor kapsamı halen açık; mevcut modüllerle ekran bazında karşılaştırılacak. Kanıt: audit/evidence/PANORAMA_B06_1_TEST.md.


## B06.2 / T04 — 7 Aralık 2026
Kaynak 89c707091e08330a416ec99e1273b5e020102a74. /urunler mevcut rota 15 sekmeli çalışma alanına genişletildi. URN-031–045 katalog referansları incelendi; 13 resmi eşleşme doğrulanamadı, 041/042 Fiyat.html bağlantısı kayıtlı, dış sayfa ve gerçek ekran görseli bu tur doğrulanmadı. Barkod/ambalaj/fiyat/hareket/muadil mevcut ürün panelleri, tür bazlı depozito/karma koli/paket/hizmet/demirbaş/rakip listeleri, fiziksel özellikler, toplu sınıflandırma ve stok incelemesi. Tür kapsamı sunucu ve CSV'de admin ve izinli tür listesi ile sabit. CSV ürün kartı, alt kayıt satırları değil. Dinamik özellik, alt kayıt genel listesi, ana ürün depozito ilişkisi sorgusu ve tam raporlar açık. Yeni SQLite test ve teknik CI NOT_RUN; beklenen 337. Görsel/üç çözünürlük NOT_RUN. Önceki 336/336 gerçek kabul https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 değişmedi. Main ve canlı korunur. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


## B06.3 — 7 Aralık 2026
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47. URN-031/032/033/034/035/040/041/042 için 5 şirket geneli gerçek alt kayıt listesi: alternatif barkod, birim/ambalaj, fiyat, muadil, bileşim. Sunucu admin/şirket ve kolon kapsamı, filtre/sıralama/sayfalama, aynı kapsam CSV. Detay ilgili ürünün gerçek işlem paneli; yeni kayıt ürün üzerinden, ana barkod kartta; bileşim listesi iki türü birlikte gösterir. Dinamik özellik, tam rapor, gerçek ekran/Panorama görseli NOT_RUN. Şema 053; migration yok. 1 yeni SQLite test, beklenen 338; yeni CI henüz doğrulanmadı. B06.2 gerçek kabul 337/337, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Önceki 60/446 kısmi, kesin 0 sayımı değişmedi. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932. URN-018/039, şartname 18. Altı veri tipi: metin, sayı, tarih, evet/hayır, seçim, ürün referansı. Ayrı özellik tanımı ve ürün değer kayıtları, gerekçe, kart denetim izi, admin ve şirket kapsamı, sayfalı ürün paneli, şirket geneli filtre/sıralama/CSV. Migration 054 iki benzersiz indeks ve tanım lookup; eski kayıtlar değiştirilmez. Tanım kodu/tipi sabit, değer bulunan tanım seçenekleri sabit, pasifleştirme tarihçeyi korur. İsteğe bağlı alanlar; zorunluluk, genel dinamik alan motoru, belge/entegrasyon ve tam rapor açık. Resmi ekran eşleşmesi DOĞRULANAMADI, özgün EFE çözümü. Yeni test ve ekran/görsel NOT_RUN; beklenen 339. Önceki B06.3 338/338, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B07_TEST.md.


## B07.1 kabul düzeltmesi — 7 Aralık 2026
Kaynak 464e21f368109ed54f9615d2d62cc99e7f2b9c9b. B07 run 47710798642: 316/339 PASS, 23 FAIL (22 ortak eski şema beklentisi 053, 1 özellik değerleri testi yanlış sortKey); lint/build/HTTP PASS. Beklenen şema 054 ve izinli attribute_code sıralaması düzeltildi, 053→054 yedek/restore ve tekillik regresyonu eklendi. Üretim davranışı ve arayüz değişmedi. Beklenen 340; yeni kabul henüz doğrulanmadı. Panorama görseli NOT_RUN, kısmi/kesin sayım değişmedi. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.


## B08 — ürün raporları, 7 Aralık 2026
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a. URN-045/043: iki salt okunur sanal grid, fiziksel ürün stok defteri dengesi ve şirket geneli hareket defteri. İşaretli mili birim toplam, minimum/maksimum, sıfır/negatif, pasif/hareketsiz ürün, belge/depo/raf/lot/seri/maliyet, dahil tarih sınırları, şirket/admin kapsamı, filtre/sıralama/sayfalama ve tüm eşleşmeler CSV. Fiziksel bakiye satışa uygun stok değildir, farklı birimler toplanmaz. Mevcut kart stok/iz/maliyet paneline bağlanır. Güncel ad/birim tarihsel snapshot değildir. Tarihsel stok, değerleme ve kârlılık raporları açık; resmi Panorama URN-045 görseli DOĞRULANAMADI. Şema 054 değişmedi. Yeni test 341 beklenir, yeni CI ve görsel NOT_RUN. B07.1 340/340, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B08_TEST.md.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Kaynak a4eb5b7cab0effde473601d4d759788487544824. URN-045: başlangıç öncesi açılış, iki sınır dahil giriş/çıkış ve kapanış, kayıtlı signed total_cost kuruş toplamı, eksik maliyette ilgili tutar NULL, belirsiz tarihler ayrı sayılır ve maliyet güvenilmez. BigInt sabit nokta ve SQLite tam sayı toplamı; şirket/admin, sayfalama, filtre, sıralama, tarih kolonlu tüm CSV. Güncel kart bilgileri; finansal değerleme, geçmiş birim snapshot, tarihsel rezervasyon/karantina ve kârlılık açık. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 342 beklenir, CI NOT_RUN. B08 gerçek kabul 341/341, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B09_TEST.md.


## B10 — ürün fatura performansı, 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87. URN-045: ürün bazlı kesinleşmiş satış/alış fatura özeti ve cari/belge anı temsilci filtreli fatura kalemleri. Tarih zorunlu; kayıtlı TL matrah, satış miktarı, alış miktarı, açıkça kayıtlı line_cost_total, iade öncesi brüt fark/marj, eksik alan sayısı. Admin/şirket, filtre/sayfa/sıralama, tarih kolonlu tüm CSV. Kayıtlı TL karşılıkları, yeniden kur yok. Eksik tutar/maliyet NULL; yalnız güncel posted faturalar, iade/iptal olaylarının netleştirilmesi ve cari/temsilci gruplanmış özetler açık. Ürün özetinde mevcut kartlar, kalemlerde kayıp kart dahil; kalemsiz/geçersiz tarihli faturalar kapsam dışı. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 343 beklenir; CI NOT_RUN. B09 342/342, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B10_TEST.md.


## B10.1 — gerçek kabul ve kalıcı çalışma kuralı (7 Aralık 2026)
B10 343/343 yerel, lint/build/HTTP 1/1 PASS, 0 FAIL/SKIP, run 47714141854/job 146286367205. AGENTS.md kalıcı kapasite optimizasyonu: kapsam, test, güvenlik, zorunlu ekran karşılaştırması değişmez; kısa sohbet ve ayrıntılı MD, SHA kontrolü. Bu tur yalnız MD değişikliği, ekran/şema/kod değişmedi. Görsel NOT_RUN. 60/446 kısmi, kesin 0 değişmedi. Kanıt audit/evidence/PANORAMA_B10_1_CALISMA_KURALI.md.


## B11 — kabul hatası ve onarım kaydı (7 Aralık 2026)
B11 ilk kaynak 916c1743d971752183579e5e4aaa6eb9ceb1b3a5, son kaynak bf1cf2ae36784f510522eb31a71d12786d582583. Ürün, müşteri×ürün, temsilci×ürün ve fatura/iade/iptal olay defteri adayı. Satış/alış iadesi, satış iade ters kaydı ve tarihli satış iptali olay bazlı; kayıtlı TL tutar/maliyet; eksik alan/tarih/kaynak uyarıları, admin/şirket ve filtre. Şema 054 değişmedi. Önceki gerçek koşu 47716853318/job 146295042812: 345 test, 342 PASS, 3 FAIL (SQLite datatype mismatch), HTTP 1/1 PASS; başarısız sonuç kabul değildir. Tarih parametresi 7 çift olarak düzeltildi, tanılama kaldırıldı, B10 uyumluluk beklentileri güncellendi. Son koşu 47717123255/job 146295994498 kaynak bf1cf2ae36784f510522eb31a71d12786d582583 halen çalışıyor; nihai sonuç yok. B10 son kabul 343/343. Görsel kabul NOT_RUN; resmi Panorama ekranı doğrulanamadı. İncelemede eski B10 senaryosunda eksik iptal tarihi nedeniyle net kâr/marj NULL olmalıdır; güncel beklenti 40 olabilir, yeni log ile doğrulanacak. Ayrıca ürün özetindeki >32 kolonun CSV API sınırı, tarih seçilmemiş hareket defteri ve Detay bağlantısı regresyon riski açık. Kapsam 60/446 kısmi, kesin 0 değişmedi. Main/canlı korunur; ara kurulum yok. Ayrıntı audit/evidence/PANORAMA_B11_TEST.md.


## B11.1 — 7 Aralık 2026
CSV 64 üst sınırı yalnız ProductInvoiceSummaryReport; diğer ekranlar 32, mükerrer/yetkisiz kolon reddi ve 12 KB sınırı korunur. Tarih zorunluluğu dönem raporlarında devam eder.
B11 gerçek kabul 345/345 PASS; B11.1 yeni CI NOT_RUN. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Şema 054, kesin tamamlanan ekran sayısı yeniden sayılmadı.


## B11.2 — 7 Aralık 2026
B11.1 yerel 345/345, lint/build PASS; HTTP FAIL (CSV başlığının tırnaklı biçimi test beklentisiyle uyuşmadı). B11.2 test beklentisi ve hareket defteri tarih/CSV regresyonu güncellendi; üretim kaynak kodu, menü, ekran, alan, yetki ve iş kuralı değişmedi. Yeni CI ve görsel kabul NOT_RUN. Önceki kapsam sınırlamaları geçerli. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — Günlük / aylık satış mahsuplaşması
Satış faturası invoice_date; satış iadesi return_date; iptal cancel_date; iade ters kaydı reversal_date dönemine yazılır. İptal ve iade aynı dönem içinde zorunlu olarak mahsuplaştırılmaz; olay hangi gün/ay gerçekleştiyse o dönemde ayrı satır metrikleri olarak görünür. Net mikt/matrah/maliyet işaretli olay toplamıdır. Eksik iptal/ters kayıt tarihi __undated__ grubuna taşınır; net kârlılık güvenilir değilse NULL kalır, sıfır kabul edilmez. Maliyet yalnız kayıttaki line_cost_total; döviz için belge TL karşılığı kullanılır, kur yeniden hesaplanmaz. Brüt kâr net dönem kârı değildir. Şirket kapsamı ve admin rapor izni korunur.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama (7 Aralık 2026)
5934 Günlük Satış Raporu resmî kılavuzundaki "Gruplama" kriterine karşılık ProductSalesPeriodReport'e seçim eklendi: detay (cari×temsilci×ürün), yalnız ürün, yalnız cari, yalnız temsilci, cari×ürün, temsilci×ürün, cari×temsilci. Seçilmeyen boyutlar "Tüm cariler/temsilciler/ürünler" olarak sunulur; dönem anahtarı her zaman korunur. Aynı filtre ve gruplama CSV aktarımına taşınır. Parametre yalnız bu raporda kabul edilir; geçersiz değer ve diğer entity kullanımı reddedilir. B11.3 taban kabulü 346/346 PASS; B11.4 yeni CI NOT_RUN. Resmî referans: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Excel (Gruplu), diğer Panorama kriterlerinin tümü ve gerçek ekran görüntüsü hâlâ KISMİ/NOT_RUN.
Gruplama metriği aynı event setini farklı boyut kümelerinde toplar; seçilmeyen boyutlar filtre sonucu olarak yanlış bir tekil kayıt göstermez, açıkça toplu etiketlenir. Tarih, iade, ters kayıt, iptal ve TL/maliyet kuralları değişmez.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Filtreler gruplamadan önce olay kümesinde uygulanır. Cari grubu/segment/zincir/bölge güncel Party kartından; ürün kategori/grup/marka/üretici/distribütör güncel Product kartından; temsilci belge anı snapshot'tan okunur. Fatura türü kaynak SalesInvoice.invoice_type; belge durumu SalesInvoice/SalesReturn.status; olay türü event_type. Kod alanları tam eşleşir. Kaynak bağlantısı olmayan ödeme/depo/araç/rut alanı varsayılmaz.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Alt toplamlar satır toplamıdır; margin_pct hiçbir zaman yüzde değerlerinin toplamı değildir, toplam brüt kâr / toplam net satış olarak yeniden hesaplanır. Eksik değerli alt toplamlar NULL kalır. CSV dışa aktarımı daha büyük sonuçlarda tüm kayıtları korur.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 Günlük/Aylık Satış kırılımına kaynak depo kod/ad filtresi eklendi. Fatura doğrudan stok hareketi ve kaynak irsaliye/irsaliye stok hareketi ilişkileri şirket kapsamında eşleştirilir; iade, ters kayıt ve iptal olayları kaynak fatura numarasıyla aynı depoya bağlanır. EXISTS sorgusu olay satırlarını çoğaltmaz. UI + Zod şeması + sunucu rapor filtresi + sentetik fixture testleri güncellendi. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. CI run 47784664046: 346/346 test PASS, lint PASS, build PASS, HTTP 1/1 PASS. Şema 054, migration yok; main/deploy yok. Araç, rut ve tahsilat yöntemi filtreleri veri ilişkileri doğrulanmadığı için kapsam dışı ve açık eksiktir. Gerçek tarayıcı/Panorama ekran karşılaştırması üç çözünürlükte NOT_RUN; ekran TAM değildir.


## B11.10 — 7 Aralık 2026: lojistik ana veri temeli
Vehicle, Driver, DistributionRoute; migration 055. Şirket kapsamlı kod/plaka tekilliği, aktif/şirket içi referans ve rut durak doğrulaması. CI 47788611483: 349/349 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Görsel kabul NOT_RUN; sevk belgesi bağlantısı ve 5934 lojistik filtreleri açık.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları sevk anında yazılır; rota varsayılan araç/şoför, etkin kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporunda araç plaka/kod, şoför ad/kod ve rut kod/ad filtreleri; iade/ters/iptal kaynak fatura ilişkisi; şirket izolasyonu ve CSV/Excel kapsamı eklendi. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


## B11.12 — dağıtım rut durakları ve sevk snapshot (7 Aralık 2026)
- `DistributionRouteStop` bağımsız kayıt türü ve migration 056 eklendi; şirket+rota+durak sıra benzersizliği SQL indeksinde korunur.
- Yeni admin-only “Rota durakları” ekranı: rota, sıra, müşteri, müşteriye ait etkin teslimat adresi, HH:MM planlanan varış, hizmet süresi, not ve etkinlik. Müşteri/adres/rota ilişkileri sunucuda doğrulanır.
- Sevk, ilişkisel etkin durakları esas alır; rota seçilmişse en az bir etkin durak ve sipariş müşterisi eşleşmesi zorunludur. Eski gömülü rota durakları geriye uyumluluk için desteklenir.
- İrsaliyeye rota durağı ID/sıra, planlanan varış ve adres/il/ilçe snapshot alanları yazılır; irsaliye listesinde bu alanlar görünür.
- CI run 47800777099: 351/351 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Kanıt: `audit/evidence/PANORAMA_B11_12_TEST.md`; devir: `DURUM_DEVIR_B11_12.md`.
- Main/canlı/deploy değişmedi. Panorama ekran görüntüsüyle üç çözünürlükte karşılaştırma NOT_RUN; ekran TAM/PASS ilan edilmez.
- Açık: rota gün seçimi UI'si, harita/optimizasyon/araç konumu, araç yükleme ve araç içi stok-kapanış, teslimat kanıtı akışları.


## B11.13 — sevk sonrası teslimat teyidi ve geçmişi (7 Aralık 2026)
- İrsaliye oluşturulması stok çıkışını kaydeder, teslimat sonucunu `in_transit` başlatır; fiziksel teslimat ayrı teyit edilir.
- İrsaliye ekranına Teslim edildi / Kısmi teslimat / Teslim edilemedi aksiyonları eklendi. Teslim alan kişi ve kısmi/başarısız teslimat gerekçesi zorunlulukları sunucuda doğrulanır; `dispatch:write` gerekir.
- Teyit olayları zaman damgası, sonuç, teslim alan, açıklama ve authenticated actor_id ile geçmiş dizisine eklenir; delivered terminaldir.
- CI run 47801629858: 352/352 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Kanıt `audit/evidence/PANORAMA_B11_13_TEST.md`, devir `DURUM_DEVIR_B11_13.md`.
- Açık: teslimat fotoğraf/imza/konum kanıtı, başarısız teslimat için araç/depoya iade ve araç dönüş mutabakatı, ayrı geçmiş ekranı. Main/canlı/deploy değişmedi; Panorama görsel kabulü NOT_RUN.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Günlük rota planında pasif durak ve mükerrer sipariş engeli; yetkili çok müşterili yükleme önizleme API'si, sipariş/satır/durak bağlantıları, FEFO ve kapasite doğrulaması. Önizleme stok/manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Şema 060 değişmedi. Açık: çok siparişli fiili manifesto ve sevk, teslimat/iade/maliyet mutabakatı, gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
