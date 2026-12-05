# EFE ERP – PANORAMA REFERANSLI KURUMSAL ERP ANA GELİŞTİRME ŞARTNAMESİ

## 1. ANA GELİŞTİRME EMRİ

Mevcut EFE ERP projesinin tamamını Univera Panorama yazılımının işlevsel kapsamını, ekran doluluğunu, veri giriş yapısını, işlem mantığını ve kurumsal kullanım standartlarını referans alarak geliştir.

Basit bir ön muhasebe uygulaması istemiyorum. Profesyonel, gerçek işletmelerin bütün operasyonlarını yönetebileceği, yüksek bilgi yoğunluklu, parametrik, birbirine entegre kurumsal ERP istiyorum.

**Resmi ana referans:**

https://yardim.univera.com.tr/Help/tr-TR/

Bu kılavuzun yalnızca birkaç sayfasını değil; bütün erişilebilir menülerini, alt menülerini, tanımlama ekranlarını, işlem ekranlarını, raporlarını, ekran görüntülerini, buton açıklamalarını ve işlem kurallarını incele.

Panorama'da mevcut olan ve EFE ERP'de eksik bulunan her uygulanabilir fonksiyonu geliştir. Mevcut EFE ERP'nin Panorama'dan daha gelişmiş olduğu alanları koru.

Panorama'nın özel kaynak kodlarını veya tescilli görsel varlıklarını kopyalama. Aynı operasyonel kapsamı ve kullanım verimliliğini özgün kaynak kodlarımızla oluştur.

## 2. DEĞİŞİKLİK ÖNCESİ ZORUNLU ANALİZ

Mevcut EFE ERP kaynak kodunun gerçek sürümünü belirle.

- Mevcut menüleri ve ekranları çıkar.
- Veritabanı tablolarını incele.
- API uçlarını incele.
- Veri giriş alanlarını karşılaştır.
- İşlem butonlarını karşılaştır.
- Hesaplama kurallarını karşılaştır.
- Yetkilendirmeleri karşılaştır.
- Modüller arası ilişkileri incele.
- Raporları karşılaştır.
- Panorama'nın resmi dokümantasyonundaki ekranları katalogla.

Her ekran ve işlev için aşağıdaki durumları kullan:

TAM / KISMİ / EKSİK / HATALI / DOĞRULANAMADI / EFE ERP'DE DAHA GELİŞMİŞ.

Sadece ekranın bulunması tamamlandığı anlamına gelmez. Veri alanı, iş mantığı, veritabanı kaydı, API, yetki kontrolü ve testleri birlikte mevcut olmalıdır.

## 3. GENEL ARAYÜZ STANDARDI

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

## 4. TÜM LİSTE EKRANLARININ ORTAK YAPISI

Her ana modül önce kayıtların listelendiği bir ekran açacak.

Üst işlem çubuğunda, ekranın niteliğine göre:

- Yeni
- Düzenle
- İzle
- Kopyala
- Sil
- İptal
- Aktif/pasif yap
- Yenile
- Filtrele
- Filtre temizle
- Onaya gönder
- Onayla
- Reddet
- Toplu işlem
- Excel aktar
- Excel'den al
- PDF
- Yazdır
- Dosya ekle
- İlişkili hareketler
- İşlem geçmişi
- Kolon ayarları
- Yardım
- Kapat

Yetkisi olmayan veya belge durumuna göre kullanılamayan işlemler engellenecek.

**Gelişmiş filtreleme:**

Şirket, şube, distribütör, belge numarası, tarih aralığı, cari, temsilci, bölge, depo, durum, özel kod, tutar aralığı, onay durumu, aktarım durumu, oluşturan kullanıcı ve son değiştiren kullanıcı.

Her ekran kendi özel filtrelerine de sahip olacak.

**Veri tablosu:**

- Kolon sıralama.
- Kolon genişliği değiştirme.
- Kolon sürükleyerek yer değiştirme.
- Kolon gizleme/gösterme.
- Sabit kolonlar.
- Sabit tablo başlığı.
- Yatay ve dikey kaydırma.
- Çoklu seçim.
- Sağ tık işlem menüsü.
- Satır çift tıklama ile açma.
- Kolon bazlı filtre.
- Gruplama ve alt toplam.
- Genel toplam.
- Kayıt sayısı.
- Seçilen kayıt sayısı.
- Sayfalama.
- Büyük veri setlerinde sunucu taraflı sorgulama.
- Kullanıcıya özel kolon düzeni kaydetme.
- Kullanıcıya özel filtre kaydetme.

Excel veya CSV aktarımında gizli kayıt sınırı uygulanmayacak. Kullanıcının yetkili olduğu ve seçtiği filtreye uyan bütün kayıtlar aktarılabilecek.

Liste ekranının altında seçili kaydın ilişkili detayları gösterilebilecek.

## 5. TÜM KART TANIMLARININ ORTAK YAPISI

Ürün, müşteri, tedarikçi, temsilci, depo, araç ve diğer ana veri kartlarında standart form oluştur.

Üst bölümde kod, takip numarası, ad, açıklama, durum, şirket, şube, onay durumu ve ilgili ana kimlik bilgileri bulunacak.

Alt bölümde işlevsel sekmeler:

- Genel bilgiler
- Gruplamalar
- Mali bilgiler
- Operasyonel bilgiler
- Ek alanlar
- İlişkili kayıtlar
- Hareketler
- Dosyalar
- Notlar
- Değişiklik geçmişi

Her karta yalnızca ilgili sekmeler eklenecek.

Kart işlemleri: Kaydet, Kaydet ve Yeni, Kaydet ve Kapat, Kopyala, İzle, Yazdır, Ek Bilgiler, Dosya Ekle, Geçmiş ve Kapat.

Kod seçilen alanlarda arama rehberi bulunacak. Kod seçildiğinde ilgili açıklama otomatik gelecek.

Rehber pencerelerinde filtre, hızlı arama, sıralama, çoklu seçim ve yetkili kullanıcılar için yeni kayıt oluşturma desteklenecek.

## 6. ANA MENÜ VE ALT MENÜLER

Aşağıdaki menü ağacını mevcut sistemle birleştir.

### 6.1 Organizasyon yönetimi

- Şirketler
- Şubeler
- Distribütörler
- Bayiler
- Bölge müdürlükleri
- Satış bölgeleri
- Satış kanalları
- Organizasyon hiyerarşisi
- Departmanlar
- Masraf merkezleri
- Kâr merkezleri
- İş yerleri
- Depolar
- Mağazalar
- Organizasyon parametreleri

### 6.2 Ürünler

- Ürün kartları
- Ürün kategorileri
- Alt kategoriler
- Markalar
- Üreticiler
- Ürün grupları
- Ek ürün grupları
- Dinamik gruplar
- Seviyeli ürün grupları
- Birimler
- Barkodlar
- Ambalajlar
- Depozito tanımları
- Karma koli tanımları
- Paket ürünler
- Hizmet ürünleri
- Demirbaş ürünleri
- Rakip ürünler
- Ürün özellikleri
- Ürün eşdeğerleri
- Ürün fiyatları
- Ürün hareketleri
- Toplu ürün güncelleme
- Ürün raporları

### 6.3 Müşteriler ve cariler

- Müşteri kartları
- Tedarikçi kartları
- Potansiyel müşteriler
- Müşteri grupları
- Dinamik müşteri grupları
- Müşteri segmentleri
- Zincir müşteri tanımları
- Müşteri mağazaları
- Teslimat adresleri
- Müşteri sözleşmeleri
- Ödeme planları
- Kredi limitleri
- Risk tanımları
- Cari hareketler
- Cari ekstreler
- Mutabakat
- Yaşlandırma
- Müşteri raporları

### 6.4 Satış organizasyonu

- Satış müdürleri
- Bölge müdürleri
- Süpervizörler
- Satış temsilcileri
- Plasiyerler
- Dağıtıcılar
- Temsilci portföyleri
- Temsilci depoları
- Rut tanımları
- Rut planları
- Ziyaret takvimleri
- Ziyaret gerçekleşmeleri
- Satış hedefleri
- Prim tanımları
- Prim hesaplamaları
- Performans raporları

### 6.5 Satış işlemleri

- Satış teklifleri
- Satış siparişleri
- Satış irsaliyeleri
- Satış faturaları
- Satış iadeleri
- Sağlam iadeler
- Hasarlı ürün iadeleri
- İade talepleri
- Proforma faturalar
- Sipariş karşılama
- Bekleyen siparişler
- Toplu faturalama
- Belge birleştirme
- Belge bölme
- Belge kapatma
- Fiyat farkı faturaları
- Vade farkı işlemleri
- Satış analizleri

### 6.6 Satın alma işlemleri

- Satın alma talepleri
- Teklif toplama
- Tedarikçi teklifleri
- Teklif karşılaştırma
- Satın alma siparişleri
- Mal kabul
- Alış irsaliyeleri
- Alış faturaları
- Alış iadeleri
- Fiyat farkları
- Tedarikçi sözleşmeleri
- Bekleyen alış siparişleri
- Tedarikçi performansı

### 6.7 Satış ve pazarlama kriterleri

- Satış fiyat listeleri
- Alış fiyat listeleri
- Fiyat kriterleri
- Fiyat yetkileri
- Müşteriye özel fiyatlar
- İskonto tanımları
- Promosyon tanımları
- Kampanyalar
- Kampanya uygulama kriterleri
- Kampanya öncelikleri
- Kampanya çakışma kuralları
- Hediye ürünler
- Satış kotaları
- Satış kısıtlamaları
- Ürün listeleme kriterleri
- Müşteri ürün portföyü
- Distribütör destekleri
- Ticari harcama bildirimleri
- Sadakat programları

### 6.8 Stok ve depo

- Stok durumları
- Depo kartları
- Raf ve lokasyonlar
- Stok girişleri
- Stok çıkışları
- Depo transferleri
- Raf transferleri
- Stok rezervasyonları
- Sayım planları
- Sayım fişleri
- Sayım farkları
- Seri numaraları
- Lot ve parti numaraları
- SKT ve raf ömrü
- Karantina stokları
- Hasarlı stoklar
- İade depoları
- Minimum ve maksimum stok
- Stok değerleme
- Stok maliyetleri
- Stok hareketleri
- Stok yaşlandırma

### 6.9 Lojistik ve dağıtım

- Araç kartları
- Şoförler
- Dağıtıcılar
- Araç stokları
- Sevkiyat planlama
- Siparişten yükleme
- Araç yükleme
- Yükleme listeleri
- Dağıtım rotaları
- Teslimat işlemleri
- Teslim edilemeyen siparişler
- Eksik teslimatlar
- Araçtan ürün iadesi
- Araç dönüş işlemleri
- Araç sayımı
- Araç hesap kapatma
- Depozito dönüşleri
- Dağıtım performansı

### 6.10 Finans

- Kasa kartları
- Kasa hareketleri
- Banka kartları
- Banka hesapları
- Banka hareketleri
- Tahsilat fişleri
- Ödeme fişleri
- Havale ve EFT
- POS işlemleri
- Kredi kartları
- Ticari kartlar
- DBS işlemleri
- Alınan çekler
- Verilen çekler
- Alınan senetler
- Verilen senetler
- Cari virman
- Kasa virman
- Banka virman
- Kur farkları
- Ödeme planları
- Fatura kapatma
- Finansal risk
- Nakit akışı
- Banka mutabakatı

### 6.11 Muhasebe

- Hesap planı
- Muhasebe fişleri
- Mahsup fişleri
- Tahsil fişleri
- Tediye fişleri
- Açılış fişleri
- Kapanış fişleri
- Otomatik muhasebe bağlantıları
- Mizan
- Muavin defter
- Yevmiye defteri
- Büyük defter
- Bilanço
- Gelir tablosu
- Masraf merkezi raporları
- Dönem işlemleri
- Ay sonu işlemleri
- Yıl sonu işlemleri
- Amortisman
- Vergi raporları
- E-defter altyapısı

### 6.12 Üretim ve maliyet

Mevcut EFE ERP üretim özelliklerini koru ve geliştir.

- Ürün reçeteleri
- Reçete revizyonları
- Operasyonlar
- İş merkezleri
- İş emirleri
- Üretim planlama
- Malzeme ihtiyaç planlama
- Hammadde sarfı
- Mamul girişleri
- Yarı mamuller
- Fire ve hurda
- Kalite kontrol
- Üretim gerçekleşmeleri
- Fiili maliyet
- Standart maliyet
- Maliyet farkları
- Genel üretim giderleri

### 6.13 Bütçe ve harcama

- Yıllık bütçeler
- Aylık bütçeler
- Departman bütçeleri
- Masraf merkezi bütçeleri
- Harcama talepleri
- Bütçe rezervasyonları
- Bütçe revizyonları
- Harcama onayları
- Gerçekleşen giderler
- Bütçe sapmaları
- Satış kampanya bütçeleri
- Distribütör harcamaları

### 6.14 E-dönüşüm

- E-fatura
- E-arşiv
- E-irsaliye
- Gelen belgeler
- Giden belgeler
- Belge durum sorgulama
- Kabul ve ret işlemleri
- XML görüntüleme
- Belge eşleştirme
- Entegratör ayarları
- Gönderim hata kayıtları
- Tekrar gönderim yönetimi

Mevcut e-dönüşüm uygulaması ve entegrasyonları korunacak. Harici servis doğrulaması olmadan başarılı gönderim gösterilmeyecek.

### 6.15 İş akışı

- Onay tanımları
- Onay seviyeleri
- Onay bekleyenler
- Onaylananlar
- Reddedilenler
- Vekâlet
- Yetki devri
- Revizyon talepleri
- İşlem tarihçesi
- Bildirimler

### 6.16 Raporlama ve sistem

- Merkezi rapor kütüphanesi
- Kullanıcıya özel raporlar
- Kaydedilen rapor filtreleri
- Yönetim panelleri
- Kullanıcılar
- Roller
- Yetkiler
- Sistem parametreleri
- Belge numaralandırma
- Dinamik alan tanımları
- Entegrasyon ayarları
- Veri aktarım şablonları
- Denetim kayıtları
- Sistem hata kayıtları
- Yedekleme ve geri yükleme

## 7. ÜRÜN KARTI AYRINTILI EKRAN ŞARTNAMESİ

Referans:

https://yardim.univera.com.tr/Help/tr-TR/Urun.html

Ekranın üst bölümünde:

Ürün kodu, takip numarası, ürün adı, kısa ad, açıklama, şirket, distribütör, durum, onay, OEM kodu, dış sistem kodu, kullanım yeri ve ürün görseli.

**Gruplamalar paneli:**

Kategori, alt kategori, marka, üretici, ana ürün grubu, ek grup, dinamik grup, seviyeli gruplar, merkez kodu, özel kodlar, ürün sorumlusu ve ürün temsilcisi.

**Birimler paneli:**

Ana birim, alternatif birimler, çevrim katsayıları, her birim için barkod, ağırlık, paket içi adet, koli içi adet ve palet içi koli.

En az beş farklı birim desteklensin. Veri modeli daha fazla birime izin verebilsin.

**Vergi ve ticari özellikler:**

Alış ve satış KDV oranı, GTİP, ÖTV ve ÖİV tanımları, vergi hesaplama yöntemi, maksimum iskonto tutarı ve oranı, alış/satış durumu, standart alış ve satış birimi, kampanya uygunluğu.

**Fiziksel özellikler:**

En, boy, yükseklik, brüt ağırlık, net ağırlık, hacim, litre, ambalaj tipi.

**Stok özellikleri:**

Seri takibi, seri biçimi, lot takibi, SKT takibi, raf ömrü, negatif stok politikası, minimum stok, maksimum stok, güvenlik stoğu, varsayılan depo ve raf.

**Ürün tipleri:**

Normal ticari ürün, hammadde, yarı mamul, mamul, hizmet, karma koli, paket, bedelsiz ürün, depozito, demirbaş, stant, promosyon ürünü ve rakip ürün.

**Alt sekmeler:**

- Genel bilgiler
- Birimler ve barkodlar
- Fiyatlar
- Vergiler
- Depo bazlı stoklar
- Stok hareketleri
- Alış geçmişi
- Satış geçmişi
- Seri ve lot hareketleri
- Muadil ürünler
- Reçete
- Depozito ilişkileri
- Tedarikçiler
- Kampanyalar
- Maliyet geçmişi
- Ek alanlar
- Dosyalar
- Denetim geçmişi

Ürün kartından ayrılmadan ilgili stok, satış, alış, maliyet ve fiyat bilgilerine erişilebilsin.

## 8. MÜŞTERİ KARTI AYRINTILI EKRAN ŞARTNAMESİ

Referans:

https://yardim.univera.com.tr/Help/tr-TR/Musteri.html

Üst kimlik paneli:

Müşteri kodu, unvan, kısa ad, şirket, distribütör, müşteri tipi, aktiflik, onay, müşteri grubu, satış kanalı, bölge, satış temsilcisi, sorumlu yönetici.

**İletişim paneli:**

İlgili kişiler, telefonlar, e-posta, web adresi, ülke, il, ilçe, mahalle, açık adres ve posta kodu.

**Mali panel:**

Vergi dairesi, VKN, TCKN, mükellefiyet tipi, cari muhasebe hesabı, döviz türü, ödeme şekli, izin verilen ödeme yöntemleri, vade, çek vadesi, kredi limitleri, çek/senet risk katsayıları, standart iskonto.

**Satış paneli:**

Fiyat listesi, müşteri segmenti, satış kanalı, bölge, bağlı rut, temsilci, satış potansiyeli, satış hedefi, iskonto yetkisi, fiyat değiştirme yetkisi, ürün kısıtlamaları.

**Lojistik paneli:**

Teslimat şekli, sevk adresleri, teslimat günleri, teslimat sırası, ziyaret sıklığı, ziyaret süresi, ziyaret saat aralığı ve izinli konum bilgisi.

**Ek işlem ayarları:**

E-fatura bilgileri, merkeze faturalama, mağazaya teslimat, sipariş birleştirme, irsaliye tipi, iade kontrolü, risk kontrolü, sevkiyat engeli ve kredi kontrolü.

**Müşteri kartı alt sekmeleri:**

- Genel bilgiler
- Mali bilgiler
- Adresler
- Yetkili kişiler
- Satış kriterleri
- Özel fiyatlar
- Kampanyalar
- Siparişler
- İrsaliyeler
- Faturalar
- İadeler
- Tahsilatlar
- Cari ekstre
- Açık faturalar
- Risk ve limit
- Borç yaşlandırma
- Çek ve senetler
- Temsilci geçmişi
- Ziyaretler
- Sözleşmeler
- Demirbaş ve depozitolar
- Ek alanlar
- Dosyalar
- İşlem geçmişi

Cari kart içinde mevcut bakiye, vadesi geçen borç, kullanılabilir limit ve açık sipariş riski gösterilecek.

## 9. SATIŞ SİPARİŞİ, FATURA VE İRSALİYE EKRANLARI

Resmi referanslar:

https://yardim.univera.com.tr/Help/tr-TR/Fatura1.html

https://yardim.univera.com.tr/Help/tr-TR/Siparis2.html

Bu ekranlar ortak bir ticari belge altyapısını kullanmalı; ancak her belge türünün kendi iş kuralları bulunmalı.

**Üst işlem araç çubuğu:**

Kaydet, Hesapla, İskonto/Promosyon, Cari Bakiye, Ödeme Planı, Yükleme, Tahsilat, Dosya Ekle, Belge Birleştir, Yazdır, Ön İzle, Onay, İlişkili Belgeler ve Kapat.

**Belge başlığı sol sütun:**

Belge kodu, şirket, şube, distribütör, müşteri, satış temsilcisi, hareket türü, kaynak depo, mağaza, matbu numara, müşteri sipariş numarası.

**Orta sütun:**

Belge tarihi, işlem saati, vade günü, vade tarihi, sevk tarihi, açık/kapalı durumu, satış tipi, para birimi, döviz kuru ve özel kod.

**Sağ sütun:**

Ödeme yöntemi, banka, banka hesabı, POS, sevk adresi, ödeme planı, belge açıklaması, dip iskonto alanları, masraf merkezi ve proje.

**Ürün satırı araç çubuğu:**

Yeni satır, düzenle, sil, ürün rehberi, hızlı giriş, toplu kod girişi, barkod girişi, stok sorgulama, iskonto/promosyon, seri/lot seçimi, iade ürünü seçimi.

**Ürün tablosu kolonları:**

| Kolon | İşlev |
|---|---|
| Sıra | Satır sırası |
| Ürün kodu | Ürün seçimi |
| Ürün adı | Otomatik açıklama |
| Barkod | Hızlı ürün girişi |
| Depo | Satırın stok kaynağı |
| Mevcut stok | Fiziki miktar |
| Rezerve stok | Ayrılmış miktar |
| Kullanılabilir stok | Satılabilir miktar |
| Miktar | İşlem miktarı |
| Birim | Adet, koli, palet vb. |
| Ana birim miktarı | Dönüştürülmüş stok miktarı |
| Birim fiyat | Satış fiyatı |
| Döviz | Satır para birimi |
| Kayıt türü | Normal veya promosyon vb. |
| Brüt tutar | İskonto öncesi tutar |
| İskonto 1–8 | Çok seviyeli iskonto |
| Kampanya kodu | Uygulanan kampanya |
| İskonto tutarı | Toplam indirim |
| Net tutar | Vergi öncesi net |
| KDV oranı | Vergi oranı |
| KDV tutarı | Hesaplanan vergi |
| ÖTV/ÖİV | İlgili özel vergiler |
| Tevkifat | Uygulanabilir vergi kesintisi |
| Komisyon | Ödeme komisyonu |
| Genel tutar | Satır toplamı |
| Seri/lot | Takip bilgisi |
| SKT | Son kullanma tarihi |
| Teslimat tarihi | Satır sevk planı |
| Açıklama | Satır notu |

Gerektiğinde kolonlar genişletilebilecek. Kullanıcının en çok kullandığı kolonlar sabitlenebilecek.

**Alt sonuç paneli:**

Sol bölümde belge durumu, onay durumu, oluşturulma kaynağı, basım durumu, aktarım durumu ve e-belge durumu.

Orta bölümde kaynak siparişler, kaynak irsaliyeler, yükleme numarası, araç plakası, toplam ağırlık, toplam hacim.

Sağ bölümde:

- Brüt toplam
- Satır iskontoları
- Belge altı iskontoları
- Kampanya indirimleri
- Matrah
- ÖTV/ÖİV
- KDV
- Tevkifat
- Komisyon
- Yuvarlama farkı
- Genel toplam
- Tahsil edilen
- Kalan borç

**Belge işlem kuralları:**

Müşteri seçildiğinde temsilci, fiyat listesi, ödeme tipi, vade, iskonto ve varsayılan adres kurallara göre otomatik doldurulacak.

Tarih ve vade günü birbirini güncelleyecek.

Ürün seçildiğinde birim, fiyat, vergi ve stok bilgileri otomatik gelecek.

Peşin satışta doğrulanmış ödeme ile bağlantılı tahsilat kaydı oluşturulacak. Sadece peşin seçildiği için gerçekleşmemiş tahsilat oluşmayacak.

Sipariş, irsaliye ve fatura arasında miktar bağlantısı korunacak.

Kısmi sevk, kısmi faturalama ve kısmi tahsilat desteklenecek.

Mükerrer stok ve cari hareketi oluşmayacak.

Mali kayda dönüşmüş belgeler kontrolsüz şekilde silinmeyecek.

## 10. SATIŞ TEMSİLCİSİ KARTI

Alanlar:

Temsilci kodu, adı soyadı, personel numarası, telefon, e-posta, şirket, şube, distribütör, satış müdürü, bölge müdürü, süpervizör, satış bölgesi, satış kanalı, temsilci tipi, varsayılan depo, araç, işe başlangıç tarihi, çalışma durumu.

İşlem yetkileri:

Fiyat değiştirme, maksimum iskonto, tahsilat yapma, iade alma, limit aşımı, açık hesap satış, kampanya seçme, müşteri ekleme ve rut dışı satış.

Sekmeler:

Müşteri portföyü, rutlar, ziyaretler, satış hedefleri, satış gerçekleşmeleri, tahsilatlar, iadeler, primler, araç stokları ve işlem geçmişi.

Temsilci değiştiğinde eski satışların tarihsel temsilci bilgisi bozulmayacak.

## 11. RUT VE ZİYARET PLANLAMA

Referans:

https://yardim.univera.com.tr/Help/tr-TR/RutPlani.html

Rut başlığında kod, açıklama, distribütör, bölge, temsilci, başlangıç tarihi, geçerlilik, çalışma günleri, ziyaret sıklığı, onay ve durum bulunacak.

Rut detay tablosunda müşteri kodu, müşteri adı, adres, ziyaret sırası, planlanan saat, ziyaret süresi, ziyaret günü, planlanan aktivite ve gerçekleşme durumu gösterilecek.

Toplu müşteri ekleme ve çıkarma, sıra değiştirme, başka temsilciye aktarma, rut kopyalama ve onaya gönderme bulunacak.

Harita görünümü desteklenebilecek. Konum verisi kullanımında gerekli izin ve veri güvenliği uygulanacak.

Ziyaret gerçekleşmesinde sipariş alındı, tahsilat yapıldı, satış olmadı, müşteri kapalı, ziyaret yapılamadı gibi parametrik sonuç nedenleri kullanılacak.

## 12. FİYAT, İSKONTO VE PROMOSYON MOTORU

Referans:

https://yardim.univera.com.tr/Help/tr-TR/IskPro.html

Fiyat tanımları;

Şirket, distribütör, müşteri, müşteri grubu, bölge, kanal, temsilci, ürün, ürün grubu, birim, miktar, para birimi ve tarih kriterlerine bağlanabilmeli.

Kampanya başlığı:

Kod, ad, başlangıç ve bitiş, durum, onay, uygulama yeri, belge türü, bütçe, öncelik ve açıklama.

Kriterler:

Müşteri ve ürün grupları, distribütörler, temsilciler, miktar, tutar, hacim, ağırlık, SKU çeşit sayısı, ödeme tipi ve vade.

Ödüller:

Yüzde iskonto, sabit tutar, bedelsiz ürün, farklı ürün hediyesi, puan, paket kampanya, miktar kademesi ve birikimli kampanya.

Limitler:

Müşteri başına kullanım sayısı, müşteri başına toplam ödül, distribütör kotası, toplam bütçe, tarih ve stok uygunluğu.

Çakışma kuralları:

Birlikte uygulanabilirlik, öncelik, en avantajlı kampanya ve birbirini dışlayan kampanyalar parametrik olacak.

Kampanya simülasyon ekranı oluştur. Kullanıcı müşteri ve ürün seçerek kaydetmeden hesaplama sonucunu görebilsin.

Hangi kampanyanın neden uygulandığı veya uygulanmadığı açıklanabilsin.

İade ve iptalde kampanya hakları tutarlı şekilde düzeltilebilsin.

## 13. DEPO, ARAÇ VE SEVKİYAT EKRANLARI

**Depo kartı:**

Kod, ad, şirket, şube, depo tipi, sorumlu, adres, kapasite, raf kullanımı, negatif stok politikası ve durum.

**Stok hareket ekranı:**

Tarih, belge numarası, hareket türü, ürün, depo, raf, lot, seri, giren, çıkan, kalan, birim, maliyet, kaynak belge, kullanıcı ve açıklama.

**Depo transfer ekranı:**

Kaynak depo, hedef depo, transfer tarihi, teslim eden, teslim alan, ürün satırları, seri/lot seçimi, gönderilen miktar, teslim alınan miktar ve fark.

**Araç kartı:**

Plaka, araç tipi, marka, model, taşıma kapasitesi, hacim kapasitesi, bağlı distribütör, şoför, araç deposu, kilometre ve çalışma durumu.

**Araç yükleme ekranı:**

Yükleme kodu, araç, şoför, sevk tarihi, kaynak depo, rut, siparişler, ürün toplamları, mevcut stok, yüklenen miktar, eksik miktar, ağırlık ve hacim.

**Teslimat ekranı:**

Müşteri, sevk belgesi, teslimat adresi, ürün, planlanan miktar, teslim edilen miktar, eksik miktar, teslimat sonucu, ret nedeni ve teslim alan.

**Araç dönüş ekranı:**

Başlangıç stoğu, yüklenen, satılan, teslim edilen, iade alınan, kalan, fiili sayım, fark, tahsilat, gider, depozito ve kapanış durumu.

Araç stokları ile merkez depo hareketleri bütünleşik çalışacak.

## 14. FİNANS EKRANLARI

Her finans ekranında başlık, hareket detayları, belge eşleştirme ve sonuç alanı olacak.

**Tahsilat ekranı:**

Fiş numarası, tarih, cari, temsilci, şirket, şube, ödeme yöntemi, kasa, banka, hesap, döviz, kur, tutar, vade, açıklama, ilgili faturalar ve kalan tutar.

**Ödeme ekranı:**

Tedarikçi, ödeme tarihi, banka/kasa, ödeme yöntemi, döviz, tutar, ilgili alış faturaları, masraf merkezi ve onay.

**Çek/senet ekranı:**

Portföy numarası, evrak numarası, keşideci, banka, şube, vade, tutar, döviz, alınan/verilen, ciro, tahsil, iade ve karşılıksız durumları.

**Cari risk ekranı:**

Cari bakiye, açık faturalar, açık siparişler, çekler, senetler, gecikmiş borç, teminatlar, toplam risk, kredi limiti ve kullanılabilir limit.

**Fatura kapatma ekranı:**

Açık faturalar ile tahsilatları eşleştirme, kısmi kapatma, otomatik dağıtım, manuel dağıtım ve eşleştirme iptali.

**Banka ve POS ekranları:**

Hesap hareketleri, valör, işlem komisyonu, bloke tutar, beklenen ödeme, gerçekleşen ödeme, mutabakat ve farklar.

Tüm finans hareketleri ilgili cari ve muhasebe kayıtlarıyla ilişkilendirilecek.

## 15. MUHASEBE VE DÖNEM İŞLEMLERİ

Muhasebe fişi üst alanları:

Fiş numarası, fiş türü, tarih, mali dönem, şirket, şube, kaynak modül, kaynak belge, açıklama, onay ve kayıt durumu.

Satır kolonları:

Hesap kodu, hesap adı, borç, alacak, para birimi, kur, döviz borç/alacak, cari, masraf merkezi, proje, belge numarası ve açıklama.

Toplam borç ve toplam alacak eşit olmadan kesin kayıt yapılamayacak.

Otomatik muhasebeleştirme kuralları ürün, ürün grubu, cari, vergi, belge tipi, şirket ve hareket tipine göre parametrik çalışacak.

Dönem kapatmada stok, cari, kasa, banka, muhasebe ve belge mutabakatları kontrol edilecek.

Kapalı dönemlerde yetkisiz kayıt değişikliği engellenecek.

Vergi ve muhasebe uygulamaları güncel Türkiye mevzuatına göre ayrıca doğrulanacak.

## 16. MOBİL SAHA SATIŞ

Masaüstü ERP ekranları kompakt olacak; mobil saha uygulaması dokunmatik kullanıma uygun ayrı bir düzen kullanacak.

Saha işlevleri:

- Gün başlangıcı
- Günlük rut
- Müşteri ziyareti
- Müşteri bilgileri
- Cari bakiye
- Açık faturalar
- Ürün kataloğu
- Barkod okutma
- Sıcak satış
- Soğuk satış
- Kampanyalar
- Sipariş
- Fatura
- İade
- Tahsilat
- Teslimat
- İmza
- Anket
- Raf kontrolü
- Ürün bulunurluğu
- Gün sonu

Çevrimdışı kayıt, internet geldiğinde güvenli senkronizasyon, mükerrer kayıt engeli, veri çakışma yönetimi ve işlem durumları uygulanacak.

Mobilde girilen işlem masaüstünde kaynak bilgisiyle gösterilecek.

## 17. RAPOR EKRANLARI

Raporlar yalnızca birkaç grafik veya toplam kartından oluşmayacak.

Her raporda tarih aralığı, şirket, şube, distribütör, müşteri, temsilci, ürün, bölge ve diğer ilgili filtreler bulunacak.

Detay tablo, gruplama, alt toplam, genel toplam, karşılaştırmalı dönem, yüzdesel değişim, Excel ve PDF aktarımı desteklenecek.

Zorunlu raporlar:

- Günlük, haftalık, aylık ve yıllık satış
- Ürün bazlı satış
- Marka ve kategori bazlı satış
- Müşteri bazlı satış
- Temsilci bazlı satış
- Bölge ve kanal bazlı satış
- Brüt/net satış
- İskonto ve promosyon
- Satış kârlılığı
- İade analizi
- Hedef gerçekleşmesi
- Prim hesaplaması
- Ziyaret performansı
- Aktif müşteri sayısı
- Müşteri penetrasyonu
- Stok durumu
- Stok hareketleri
- Stok yaşlandırma
- SKT yaklaşan ürünler
- Stok devir hızı
- Satın alma analizi
- Tedarikçi performansı
- Açık siparişler
- Sipariş karşılama oranı
- Sevkiyat performansı
- Araç yükleme ve kapanış
- Cari ekstre
- Cari yaşlandırma
- Risk ve kredi limitleri
- Tahsilat performansı
- Kasa ve banka
- Nakit akışı
- Muhasebe raporları
- Bütçe gerçekleşmeleri
- Üretim maliyetleri

Rapor satırından ilgili belgeye geçilebilecek.

Rapor toplamları ile kaynak hareketler arasında mutabakat sağlanacak.

## 18. PARAMETRİK SİSTEM

Programın kurallarını mümkün olduğunca sabit kaynak kodu yerine doğrulanabilir sistem parametreleriyle yönet.

- Negatif stok kontrolü
- Kredi limiti kontrolü
- Maksimum iskonto kontrolü
- Belge onay zorunluluğu
- Zorunlu temsilci
- Otomatik belge numarası
- Fiyat değiştirme yetkisi
- Kampanya önceliği
- İade limitleri
- Vade kontrolü
- Kapalı dönem kontrolü
- Belge değişiklik yetkisi
- Seri/lot zorunluluğu
- SKT kontrolü
- Depo ve raf zorunluluğu
- Varsayılan hareket tipleri
- Muhasebe bağlantıları

Parametreler sistem, şirket, distribütör, şube, kullanıcı grubu ve gerektiğinde kullanıcı düzeyinde yönetilebilsin.

Parametre öncelik sırası açıkça tanımlansın.

Dinamik alan yönetimi oluştur. Kullanıcı yetkisi dahilinde metin, sayı, tarih, seçim listesi, evet/hayır ve referans alanları ekleyebilsin.

Dinamik alanlar filtrelerde, raporlarda ve entegrasyonlarda kullanılabilsin.

## 19. YETKİ VE GÜVENLİK

Yetkiler yalnızca menü gizleme şeklinde uygulanmayacak.

Sunucu tarafında ekran, işlem, kayıt ve veri kapsamı yetkisi kontrol edilecek.

Yetki türleri:

Görme, ekleme, değiştirme, silme, iptal, onay, yazdırma, dışa aktarma, maliyet görme, kâr görme, iskonto değiştirme, fiyat değiştirme ve özel alan görme.

Şirket, şube, distribütör, depo, bölge ve temsilci bazında veri izolasyonu yapılacak.

Kimlik doğrulama, güvenli parola saklama, oturum yönetimi, erişim kontrolü ve hassas veri maskeleme uygulanacak.

Denetim kayıtlarında kullanıcı, tarih/saat, işlem, kayıt numarası, eski değer, yeni değer ve gerekçe bulunacak.

## 20. MODÜLLER ARASI ZORUNLU ENTEGRASYON

Bir işlem yalnızca açıldığı ekranda kalmayacak.

Satış siparişi → rezervasyon → sevkiyat → irsaliye → fatura → cari hareket → tahsilat → muhasebe.

Satın alma → mal kabul → stok girişi → alış faturası → tedarikçi borcu → ödeme → muhasebe.

Üretim emri → hammadde sarfı → mamul girişi → fiili maliyet → stok değerleme → muhasebe.

Harcama talebi → bütçe rezervasyonu → onay → gerçekleşme → muhasebe.

Bu akışlarda kaynak belge ve hedef belge ilişkileri korunacak. Bir belgeye girildiğinde ilişkili önceki ve sonraki işlemler görülebilecek.

İptal, iade ve ters kayıt işlemlerinde bağlantılı stok, finans ve muhasebe hareketleri tutarlı şekilde düzeltilecek.

## 21. TEKNİK GELİŞTİRME KURALLARI

- Mevcut çalışan sistemi koru.
- Kullanıcı verilerini silme.
- Veritabanı migration geçmişini koru.
- Değişikliklerden önce yedek ve Git geri dönüş noktası oluştur.
- Ortak bileşen mimarisi kullan.
- Her ekran için ayrı ve birbirinden kopuk tasarım oluşturma.
- Ortak form, tablo, rehber, filtre ve belge bileşenleri geliştir.
- Veri doğrulamalarını frontend ve backend tarafında uygula.
- Finansal hesaplamalarda hassas ondalık aritmetik kullan.
- Veri tabanı işlemlerinde transaction bütünlüğünü sağla.
- Mükerrer işlem engeli uygula.
- Büyük veri sorgularında indeks ve performans kontrolü yap.
- Gerçek olmayan finansal kayıt, entegrasyon sonucu veya test sonucu üretme.
- Çalışmayan buton, göstermelik modül ve yalnızca tasarım amaçlı sahte ekran bırakma.

## 22. EKRAN KABUL TESTLERİ

Her ekran için aşağıdaki kontrolleri yap:

1. Menüden açılıyor mu?
2. Yetki kontrolü doğru mu?
3. Form alanları eksiksiz mi?
4. Alanlar birbirine bağlı çalışıyor mu?
5. Rehberler çalışıyor mu?
6. Zorunlu alanlar kontrol ediliyor mu?
7. Varsayılan değerler geliyor mu?
8. Hesaplamalar doğru mu?
9. Kaydetme gerçek veri tabanına yapılıyor mu?
10. Düzenleme çalışıyor mu?
11. İptal ve ters kayıt çalışıyor mu?
12. Filtreler doğru sonuç veriyor mu?
13. Tablo kolonları yönetilebiliyor mu?
14. Excel aktarımı tam mı?
15. İlişkili belgeler açılıyor mu?
16. İşlem geçmişi kaydediliyor mu?
17. Mali kayıtlarla mutabakat sağlanıyor mu?
18. Küçük ve büyük masaüstü çözünürlüklerinde kullanılabiliyor mu?
19. Ekran verimli ve yeterince dolu mu?
20. Resmi Panorama referansındaki uygulanabilir işlevler karşılanıyor mu?

Ekran görüntülerini gerçek çalışan uygulamadan üret. Referans ekranlarla yerleşim, alan kapsamı, işlem sayısı ve kullanım verimliliği açısından karşılaştır.

## 23. REFERANS ENVANTERİ VE EKSİK MATRİSİ

Her Panorama yardım sayfası için aşağıdaki bilgileri kaydet:

Referans URL, modül, menü yolu, ekran adı, ekran türü, veri alanları, butonlar, sekmeler, tablo kolonları, varsayılanlar, zorunluluklar, yetkiler, durumlar, hesaplama kuralları, ilişkili işlemler, mevcut EFE ERP karşılığı, eksiklik, uygulanan çözüm ve test kanıtı.

Yalnızca bu şartnamede yazılanlarla sınırlı kalma. Resmi dokümantasyonda tespit edilen diğer ekran ve işlevleri de envantere ekle.

Bir işlevin dokümantasyonu erişilemiyorsa veya iş mantığı doğrulanamıyorsa bunu açıkça kaydet.

## 24. ZORUNLU TESLİM DOSYALARI

Her durumda proje içinde Markdown belgeleri oluştur ve güncelle:

- PANORAMA_REFERANS_ENVANTERI.md
- PANORAMA_MENU_MATRISI.md
- PANORAMA_EKRAN_MATRISI.md
- PANORAMA_ALAN_MATRISI.md
- PANORAMA_BUTON_MATRISI.md
- PANORAMA_IS_KURALLARI.md
- PANORAMA_EKSIK_ANALIZI.md
- EFE_ERP_ARAYUZ_STANDARDI.md
- EFE_ERP_VERITABANI_DEGISIKLIKLERI.md
- EFE_ERP_TEST_KANITLARI.md
- EFE_ERP_DURUM_DEVIR.md

Her teslimde gerçek kaynak sürümü, Git bilgisi, tamamlanan işler, açık işler, hatalar, engeller, test logları, kurulum ve güncelleme bilgileri yer alacak.

## 25. NİHAİ ÇALIŞMA TALİMATI

Bu görevi basit tasarım yenilemesi olarak ele alma.

EFE ERP'nin bütün modüllerini baştan sona incele. Panorama'nın gerçek ekran doluluğunu ve operasyonel kapsamını referans al. Eksikleri belirle ve doğrulanmış eksikleri gerçek çalışan kodla tamamla.

Sürekli küçük kurulum paketleriyle ilerleme. Değişiklikleri mevcut proje üzerinde toplu ve bütünleşik geliştir.

Mevcut özellikleri geriye götürme.

Sadece analiz veya öneri sunarak işi bırakma. Analiz, geliştirme, migration, test ve doğrulama aşamalarını tamamla.

Gerçek testlerle kanıtlanmayan bir özelliği tamamlandı olarak işaretleme.

Son teslimde toplam modül, ekran, alt menü, veri alanı, işlem butonu, API, migration, tamamlanan eksiklik ve kalan eksiklik sayılarını gerçek envanter üzerinden raporla.

Hedef: Panorama seviyesinde satış ve dağıtım yönetimine sahip, mevcut üretim, muhasebe, finans, bütçe ve e-dönüşüm özellikleriyle bütünleşmiş, profesyonel EFE ERP sistemi.
