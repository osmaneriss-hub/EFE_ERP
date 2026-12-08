# EFE ERP arayüz standardı

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

Ana şartname §3–5 ve §22 bağlayıcıdır. Aşağıdaki hedefler doğrudan §3'ten alınmıştır.

Bütün uygulamada tek bir kurumsal tasarım sistemi kullanılacak.

**Ana çalışma alanı:**

- Sol tarafta açılabilir, kapanabilir hiyerarşik modül menüsü.
- Üst tarafta şirket, şube, distribütör, mali dönem ve kullanıcı seçimi.
- Global arama.
- Favori ekranlar.
- Son kullanılan ekranlar.
- Açık ekranların sekmeler halinde yönetilmesi.
- Birden fazla işlem ekranının aynı anda açık tutulması.
- Kaydedilmemiş değişikliklerin korunması.
- Sekme kapatılırken kaydedilmemiş veri uyarısı.
- Bildirim merkezi.
- Onay bekleyen işlemler.
- Kullanıcıya özel hızlı işlem menüsü.
- Alt durum çubuğu.

**Kompakt masaüstü tasarım ölçüleri:**

Aşağıdaki ölçüler EFE ERP için tasarım hedefleridir:

| Bileşen | Hedef |
|---|---|
| Sol menü genişliği | 210–240 px |
| Daraltılmış menü | 48–56 px |
| Üst sistem çubuğu | 40–48 px |
| İşlem araç çubuğu | 36–44 px |
| Form alanı yüksekliği | 28–32 px |
| Tablo satır yüksekliği | 26–32 px |
| Tablo başlığı | 30–34 px |
| Normal yazı | 12–13 px |
| Ekran başlığı | 15–18 px |
| Panel iç boşluğu | 8–12 px |
| Alanlar arası boşluk | 6–10 px |
| Form sütunları | 2–4 sütun |

1366×768, 1440×900 ve 1920×1080 çözünürlüklerinde ekranları doğrula.

Ekran alanı boş bırakılmayacak. Gereksiz büyük kartlar, dev başlıklar, dekoratif grafikler, büyük ikonlar ve geniş boşluklar kullanılmayacak.

Yoğunluk okunabilirliği bozmayacak. Kullanıcının yazı büyütme ve rahat görünüm seçeneği de bulunacak.

## Mevcut kaynak kontrolü

AppShell w-56 / w-14, h-11, RecordScreen h-8 tablo satırı, mevcut kullanıcı yoğunluk ayarı. CSS sınıfı hedefi ekran görüntüsü kabulü değildir. Ortak ekran başlığı, filtre, tablo, rehber, araç çubuğu, sekme, çoklu işlem ve belge altyapısı gerçek işlevle geliştirilmelidir. 1366×768 / 1440×900 / 1920×1080: NOT_RUN. Görsel varlık kopyalanmayacak.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

Mevcut ortak RecordScreen/EntityFormDialog ve ProductTrade korunuyor. URN-002 sınıflandırma paneline mevcut definition rehberi ile ürün temsilcisi ekleniyor; listeye temsilci adı kolonu ekleniyor. Tasarım hedefi 3 çözünürlük, 18 ürün ve 24 cari sekme; gerçek görsel kabul NOT_RUN. Sahte düğme veya prototip çalışma kanıtı yok.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Ortak RecordScreen içinde mevcut veriyle kompakt belge satır tablosu; eksik/maskelemiş satırlar için açık mesaj. Mevcut tema ve seçili kayıt davranışı korundu. Tahsilat tarih ve manuel toplam paneli. 1366/1440/1920 Chrome görsel kontrolü NOT_RUN.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Kullanıcı ek kabul emri: Her tamamlanan ekran ayrı ayrı kullanıcıya sunulur; gerçek Panorama referansı ve çalışan EFE ERP ekran görüntüsü yan yana, yerleşim ve doluluk, alan/kolon/sekme/buton/iş kuralı/rol/API/veri bağlantısı farkları, gerçek sentetik kabul testleri ile. Eksik veya doğrulanamayan işlev kapanmadan, hedef ekran eşdeğerliği ve çalışan ekran görüntüsü kanıtlanmadan PASS/TAM yok. Özgün EFE ERP varlıkları ve daha gelişmiş işlevler korunur. Prototip veya tasarım dosyası çalışan ekran kanıtı değildir.

Bu aşamada mevcut RecordScreen sunucu arama, filtre, sayfalama ve tam CSV'ye bağlandı; görsel düzen karşılaştırması ve ekran görüntüleri NOT_RUN.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

Mevcut ortak kayıt ekranında seçili kayıt bağlamlı kompakt ilişkili sekmeler, gerçek sayfalama ve salt okunur belge detayları. Tam masaüstü kart düzeni ve üç çözünürlükte Chrome karşılaştırması açık.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

Mevcut RecordScreen içinde üç mali sekme, kompakt tablolar, gerçek değerler ve uyarılar. 50 satırlı istemci sayfalama; tüm seçili cari açık faturaları API yanıtında gelir, büyük hacim sunucu sayfalaması açık. Chrome kabulü NOT_RUN.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

Kompakt tablo, dönem kontrolleri ve mali özet, izinli seçili cari bağlamı, şirket/kullanıcı/rol bazlı query cache. Chrome ve gerçek Panorama yan yana kanıtı açık.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

Cari kartında Ödeme ve iskonto form grubu, sipariş ve manuel TL tahsilat ekranındaki varsayılanlar. Müşteri değiştirilince eski fiyat kuralı temizlenir; Chrome kullanılabilirlik ve doluluk doğrulaması açık.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Ortak RecordScreen seçili cari altında kompakt sekmeler, tablolar, düzenleme formu; siparişte teslimat adresi seçimi. Listeler 50 satırlı istemci sayfalama; tüm cari kayıtları okunur. 1366/1440/1920 görsel kabulü açık.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Kompakt ürün içi stok, seri/lot ve maliyet tabloları; geçmiş sorguları sunucu tarafı 50 satır. ProductTrade sorgu anahtarı şirket/kullanıcı/rol/ürün kapsamlı. Depo toplamı için mevcut store tüm ilgili hareketleri okur; yüksek hacim performansı ölçülmedi.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

Ürün kartında kompakt tablolar; mevcut ProductTrade cache kapsamı korunur. Dört yeni görünüm 50 satırlı istemci sayfalaması; API şirket kapsamındaki ilgili kayıtları ve mevcut sözleşme hesabını topluca okur. Büyük veri sunucu sayfalaması/perf açık. Bileşen kardeş key değerleri ayrıldı.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Kompakt fiziksel özellikler form ve kart özeti, tedarikçi ürün tanım tablosu, alış belge kalem detayları. Yeni tedarikçi tablosu istemci sayfalı; store bütün ilgili model satırlarını okuyabilir. Büyük veri performansı, çözünürlük ve Chrome kabulü ölçülmedi.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

Kompakt ProductTrade birim tablosu ve CardAuditPanel; şirket/kullanıcı/rol/kart ve cursor kapsamlı query key; eski/yeni alan farkları İzle ayrıntısında. Gerçek çözünürlük testleri yapılmadı.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

### Zorunlu ekran görseli teslimi — kullanıcı talimatı, 6 Aralık 2026
Her geliştirme tesliminde ve her tamamlanan ekranda kullanıcıya gerçek çalışan EFE ERP ekran görüntüsü ve erişilebilen resmi Panorama referans ekran görüntüsü yan yana veya ayrı eşleştirilmiş bağlantılarla paylaşılır. Ekran ID, çözünürlük, kaynak commit, rota, test ortamı ve çekim tarihi belirtilir. Alanlar, kolonlar, butonlar, sekmeler, ekran doluluğu, veri/API bağlantısı, yetki ve iş kuralları ile test kanıtı karşılaştırılır. Görseller audit/evidence altında sürüme özel saklanır; gerçek işletme verisi veya sırlar gösterilmez. Resmi referans erişilemiyorsa veya gerçek ERP ekranı çalıştırılamıyorsa durum açıkça DOĞRULANAMADI olarak kaydedilir. Tasarım kataloğu çizimleri gerçek ekran görüntüsü yerine geçmez. KISMİ veya NOT_RUN ekranı tamamlandı/PASS olarak gösterme. Her teslimin kullanıcıya gösterilen sonucunda görsel teslim durumu mutlaka yer alır.
Kompakt birim seçimi ve kaynak sipariş birim kolonu; gerçek çözünürlük testi NOT_RUN.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

İade formunda açık temel birim etiketleri, kaynak sipariş birimi açıklaması; ilgili belge ayrıntısı. Panorama resmi görselleri üç bölümlü yoğun belge formu gösteriyor, mevcut EFE ERP formunun aynı dolulukta olduğu kanıtlanmadı. Çözünürlük testleri NOT_RUN.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Üç çözünürlükte ekran yakalama aracı; commit ve rota manifestte, CAPTURED kabul değildir. Ekran kanıtı kullanıcıya her teslimde ayrıca sunulur.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

Kompakt cari ödeme izin grubu ve manuel tahsilat seçimi. Gerçek ekran görüntüsü NOT_RUN.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

Ortak kart çalışma alanı rol/kart kapsamlı; ziyaret edilen sekme state'i korunacak şekilde gizlenir, ilk sekme dışında lazy mount. Kompakt grid, arama rehberleri ve grup çalışma paneli; tam 18/24 hedef sekme, çoklu filtre ve üç çözünürlük kabulü henüz yok. Ekran PNG 0.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Ortak kompakt açılır filtre paneli; aktif koşul sayısı ve AND açıklaması, 5 koşul sınırı, açık Uygula işlemi. Kayıtlı görünüm kullanıcı/şirket/rol/ekran bazlı yerel kalır. Görsel ölçüm ve 1366×768/1440×900/1920×1080 NOT_RUN. Gerçek görüntü üretilmedi.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

88–360px kullanıcı ayarlı kolon genişliği, varsayılan ad/unvan 240px, diğerleri 144px, işlem kolonu 240px; sabit kolonlar 2/480px. Sürükle/bırak ve klavye erişilebilir sıra düğmeleri; yatay kaydırma ve sticky aday. 1366×768, 1440×900, 1920×1080 kabul NOT_RUN. Tasarım tercihleri görsel eşdeğerlik kanıtı değildir.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Seçim kolonu 44 px, sola sabit; diğer sabit kolon offset'i uyarlanır. Ön inceleme listesi ve mevcut tanım rehberi kullanılır. Kapsam ve seçim adedi görünür. Üç çözünürlük ve gerçek görsel NOT_RUN.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

Ayrı kart sekmeleri mevcut kompakt CardWorkspace üzerinden; seçili ürün satırlarının kapsam etiketi ve belge toplamı açıklaması. Gerçek ekran ölçümü, üç çözünürlük ve Panorama piksel/yerleşim karşılaştırması NOT_RUN.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Mevcut kompakt ilişkili belge paneli, iki ek derinlikte aç/kapat; alt belge bağlamı açıkça belirtilir. Ürün filtresi alt belgeye aktarılmaz. Gerçek ekran görüntüsü 0, üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Mevcut kompakt ilişki tablosuna cari, mahsup, kaynak ve referans kolonları. Kimliksiz eski ödeme kapsamı ekranda açıklanır. Gerçek EFE görüntüsü 0, resmi karşılaştırma ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

Mevcut kompakt belge tablosu; alış faturası ödeme sekmesinde kimliksiz eski kayıtların kapsam dışında kaldığı açıklanır. Kasa kaynağı ödeme değilse alış faturası sekmesi sunulmaz. Görsel ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Mevcut kompakt ilişki tablosuna çek ve döviz kolonları, tarihsel bağ ve kapsam açıklamaları. Görsel ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Mevcut kompakt açık fatura tablosuna filtreli toplam satırı ve CSV, seçili fatura belge ilişkileri. 1 gün ve 30 gün farkı açıklanır. Görsel ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Mevcut kompakt ekstre tablolarında ödeme bağı kolonu, tüm geçmiş uyarısı ve kesin kaynak için detay gezinmesi. Üç çözünürlük ve gerçek görsel NOT_RUN.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Kompakt sekme, borç/iade ayrı özet, tıklanabilir vade dilimleri, 11 kolonlu tablo, bağlı alış faturası belgeleri. Gerçek ekran ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

Mevcut kompakt birim tablosu iç birim ve iç adet kolonları; form rehberi mevcut etkin alternatif birimleri gösterir. Gerçek tarayıcı ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Kompakt iki tür seçimi, 9 kolon, ileri/ters ilişkiler, 50 satır sayfa, düzenleme formu. Etkinlik kontrolü tam operasyonel uygunluk değildir. Gerçek ekran ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

Mevcut belge tablosunda tarihsel bileşen kolonu ve açıklama; boş yeni kayıt/eski belirsiz kayıt ayrımı. Gerçek görsel ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Mevcut kompakt belge detayına teklif karşılığı eklendi; gerçek görüntü ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Kompakt cari emanet özet/tablo, kaynak satır tablosu, gerekçeli kayıt formu, geçmiş ve arama; 50 satır UI sayfası; tüm filtreli hareket CSV. Kaynak uygunluk sunucuda tekrar kontrol edilir. Görsel üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Kompakt hareket geçmişinde ters kayıt ve kaynak kimlikleri; gerekçeli tam ters kayıt formu. Filtreli CSV korunur. Üç çözünürlük ve gerçek görüntü NOT_RUN.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Kompakt depo/raf/lot ve belge satırı kanıt tablosu, açık gerekçeli seçim, kayıtlı bağlantı ve tarihsel gösterim. Üç çözünürlük/gerçek görüntü NOT_RUN.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Mevcut kompakt stok kanıtı tablosuna geri alma ve iptal geçmişi/işlem gerekçesi eklendi. Üç çözünürlük ve gerçek görseller NOT_RUN.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Mevcut ürün kartı sınıflandırma grubu ve kompakt listeye Ürün tipi kolonu. Mevcut ortak bileşenler korunur. Gerçek tarayıcı ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Mevcut ortak Button/React Query/AppShell düzeninde kompakt taslak listesi, 2–3 sütun başlık, satır tablosu, rehber ve açık taslak uyarısı. Gerçek üç çözünürlük/ekran NOT_RUN.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Mevcut kompakt satır tablosu 18 kolon, birim rehberi, brüt/iskonto/matrah/KDV/toplam paneli; veri değişince ön hesap temizlenir. Gerçek üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Kompakt satır tablosunda Depo miktarı ve Fiyat rehberi kolonları; seçilen birim ve yaklaşık dönüşüm gösterimi. Görsel kabul NOT_RUN.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Mevcut kompakt taslak ekranı; tarih alanı ve toplu ürün ekleme aracı, uyarı alanı. Üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Kompakt çok satırlı kod giriş ve ön izleme/hata paneli; mevcut cari ekstre yeniden kullanılır. Gerçek ekran/çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Mevcut kompakt başlıkta müşteri kapsamlı sevkiyat adresi seçimi; iptal edilmiş belgede kayıtlı adres metni. Gerçek ekran ve üç çözünürlük NOT_RUN.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

Mevcut kompakt formda tanım ve hesap seçimleri; iptal durumunda kayıtlı kod/ad. Gerçek ekran NOT_RUN.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Üretici seçimi ve tarih kompakt başlığa eklendi. Kullanıcı isteğiyle ayrı HTML hedef simülasyonu (15 örnek ekran, sentetik veriler, arama/menü/gezinme/düzenleme) üretildi; 1440x900 Chromium örnek ürün/cari/fatura görüntüleri ve temel etkileşim kontrolü alındı. Bu gerçek ERP görüntüsü değildir; Panorama görsel kabulü NOT_RUN.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Kompakt hesap tablosu ve bağımlı banka/hesap seçimleri. Gerçek uygulama görüntüsü NOT_RUN.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Kompakt müşteri ve hesap listeleri ile gerekçeli atama formu; gerçek tarayıcı/3 çözünürlük kontrolü NOT_RUN.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

RecordScreen genel kolon ayarları, sıralama, sabitleme, gizleme ve isimli görünüm; ana veri dışı varsayılan layout değişmez, kullanıcı düzen seçerse uygulanır. Tarayıcı kabulü NOT_RUN.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

Standart liste filtre paneli genişletildi; mevcut kullanıcı kolon düzeni korunur, ana veri dışı varsayılan sabit layout zorunlu tutulmaz. Gerçek ekran NOT_RUN.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

8 kart türü aynı RecordScreen ve EntityFormDialog: üç sütunlu gruplu form, sunucu filtre/CSV, isimli görünüm, kolon yönetimi, audit detay; ayrı sayfalı hiyerarşi. Yeni tarayıcı ekranı ve çözünürlük testi yapılmadı.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

12 bağımsız kart paneli mevcut CardWorkspace ve mevcut ticari, stok, ilişki bileşenleriyle. Genel profil 3 sütunlu kompakt bilgi, vergi sekmesinde mevcut KDV sınırlaması belirtilir. Kart formu aynı EntityFormDialog. Gerçek Chrome üç çözünürlük NOT_RUN.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

Yeni çalışma alanı 10 sekme; mevcut ortak RecordScreen, form, kolon, filtre ve CSV; alt detayda bağlı ürünler/denetim. Ürün kartı seviyeli gruplar. Gerçek tarayıcı, ekran çözünürlük ve Panorama görsel kabulü NOT_RUN.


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
B11 taban 5ed49e745e858974a72bf39ed64d387a29a95a03 gerçek kabul 345/345 PASS, lint/build/HTTP PASS: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717651004 . B11.1: ürün özetinde veri durumu/etkinlik ve 32 üzeri yetkili CSV kolonları (yalnız bu rapor 64, diğerleri 32); tarih olmadan/tek sınırla hareket defteri ve Detay geri getirildi. Yeni HTTP ve mutabakat doğrulamaları eklendi, yeni CI NOT_RUN. Şema 054 aynı, migration yok. Main/canlı korunur; ara kurulum yok. Görsel ve resmi Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Sonraki iş yeni CI, dönem/grup raporları ve gerçek görsel kabul.


## B11.2 — 7 Aralık 2026
B11.1 gerçek kabul 345/345 yerel, lint/build PASS, HTTP FAIL (tırnaklı CSV başlığı beklentisi). B11.2 HTTP beklentisi ve hareket defteri tarih/CSV regresyon kontrolleri güncellendi. Üretim kodu/şema 054 değişmedi. Yeni kabul NOT_RUN; görsel/Panorama eşleşmesi DOĞRULANAMADI. Main ve canlı veri korunur, ara kurulum yok. Sonraki iş: yeni CI, dönemsel satış ve gruplandırılmış performans. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — günlük / aylık satış performansı (7 Aralık 2026)
Kaynak taban: 245c273bec8c4c2cfdd39fc8b0cd87265be4e964. Yeni ProductSalesPeriodReport, günlük/aylık gruplama ile cari × belge anı temsilcisi × ürün düzeyinde olay-temelli satış performansı sunar. Net mikt/matrah/maliyet; satış, iade, iade ters kaydı ve iptali ayrı gösterir. Tarihi belirsiz olay ayrı __undated__ satırında, güvenilir olmayan net kârlılık NULL kalır. Günlük/aylık seçim RecordScreen -> listMasterGrid -> master-grid.server -> invoiceReportSource zincirinde taşınır. CSV dışa aktarımında bu rapor için 64 kolon sınırı; diğer ekranlarda 32 sınırı, şirket/rol/izinli kolon/tekrar kolon denetimleri korunur. Şema 054 değişmedi; migration yok. B11.2 gerçek kabul 345/345 PASS (run 47719254772); B11.3 yeni test/CI henüz NOT_RUN, bu nedenle PASS iddiası yok. Resmî Panorama 5934 raporu: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Referanstaki distribütör, araç, depo, rut, ödeme vb. bütün kriterler ve Excel (Gruplu) henüz eşlenmedi; durum KISMİ. Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Main/canlı korunur, ara kurulum yok. Önceki kapsam 60/446 kısmi, kesin tamamlanan 0; yeniden sayım yapılmadı. Kanıt adayı audit/evidence/PANORAMA_B11_3_TEST.md.

Ekran sunumu: üst tarih aralığı ve Tarih uygula; günlük/aylık seçimi; kompakt gridde dönem anahtarı, cari, temsilci, ürün, adet, iade/iptal ve net satış/maliyet/kâr; veri kalite alanları; RecordScreen standart arama, sıralama, gelişmiş filtre, kolon düzeni, sayfalama ve CSV. Tarayıcı görsel kabulinden önce tasarım TAM sayılmaz.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama adayı (7 Aralık 2026)
ProductSalesPeriodReport için dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar toplu etiketle sunulur; aynı grup parametresi grid ve CSV sorgusuna aktarılır. Parametre yalnız yeni rapor entity'sinde geçerlidir. B11.3 önceki kabul: 346/346 PASS, lint/build/HTTP PASS (run 47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi, migration yok. Panorama 5934'ün diğer filtreleri, Excel (Gruplu) ve görsel eşdeğerlik henüz TAM değil. Main/canlı korunur.
Günlük/Aylık seçicisinin yanında kompakt Gruplama listesi: detay, ürün, cari, temsilci, cari×ürün, temsilci×ürün, cari×temsilci. Gridde devre dışı boyutlar toplu metinle açıkça gösterilir.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Rapor kriterleri kompakt, açılır panelde 4 kolonlu gruplandırılır; tek seferde uygulanır. Kod alanları tam eşleşme olarak etiketlenir. Filtre paneli, tarih, periyot ve grup seçimi RecordScreen grid ve CSV sorgusuna aynı criteria nesnesiyle gider.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Excel (Gruplu) butonu sadece ProductSalesPeriodReport ekranında gösterilir; Detay ve Gruplu sayfaları üretir. 50.000 satır üzeri sonuçta CSV kullanılır.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 Günlük/Aylık Satış kırılımına kaynak depo kod/ad filtresi eklendi. Fatura doğrudan stok hareketi ve kaynak irsaliye/irsaliye stok hareketi ilişkileri şirket kapsamında eşleştirilir; iade, ters kayıt ve iptal olayları kaynak fatura numarasıyla aynı depoya bağlanır. EXISTS sorgusu olay satırlarını çoğaltmaz. UI + Zod şeması + sunucu rapor filtresi + sentetik fixture testleri güncellendi. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. CI run 47784664046: 346/346 test PASS, lint PASS, build PASS, HTTP 1/1 PASS. Şema 054, migration yok; main/deploy yok. Araç, rut ve tahsilat yöntemi filtreleri veri ilişkileri doğrulanmadığı için kapsam dışı ve açık eksiktir. Gerçek tarayıcı/Panorama ekran karşılaştırması üç çözünürlükte NOT_RUN; ekran TAM değildir.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Günlük rota planında pasif durak ve mükerrer sipariş engeli; yetkili çok müşterili yükleme önizleme API'si, sipariş/satır/durak bağlantıları, FEFO ve kapasite doğrulaması. Önizleme stok/manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Şema 060 değişmedi. Açık: çok siparişli fiili manifesto ve sevk, teslimat/iade/maliyet mutabakatı, gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
