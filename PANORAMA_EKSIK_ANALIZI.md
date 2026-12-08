# Eksik analizi ve geliştirme kapıları

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

## İlk doğrulanmış boşluklar

1. Genel liste araması/CSV: listRecords offset ve limit alır; RecordScreen bazı genel listelerde sadece yüklenen items üzerinde filterGrid ve visible CSV kullanır. Şartname §4'e aykırı kapsam. Öncelik: sunucu tarafı izinli filtre/sıralama, tam filtrelenmiş aktarım, şirket ve alan kapsamı, büyük veri testi.
2. AppShell: 224/56 px ve 44 px üst çubuk hedefe uygun statik sınıflar mevcut. Tek Outlet; global arama, çalışma sekmeleri ve kaydedilmemiş form koruması ortak kabukta yok.
3. Ürün ve cari ortak kart sözleşmeleri: PANORAMA_ALAN_MATRISI.md eksik alanları gösterir. Önce gerçek ilişkisel ana veri ve yetki modeli; sonra kart ve belge varsayılanları.
4. Fiziksel veritabanında records JSON modeli ve şirket anahtarı var. Şube/distribütör/depo/bölge/temsilci kapsamı sistem geneli olarak henüz doğrulanmadı. Yeni kapsam alanları tek başına güvenlik sağlamaz.

## Zorunlu sıradaki inceleme

- Resmi yardım ağacını tam keşfet; erişilemeyen sayfaları kaydet; ekran görüntülerini incele. 51 keşif, 6 ilk metin incelemesi tam sayım değildir.
- Tüm hedef menü satırlarını gerçek ekran + API + veri + yetki + test ile eşleştir; 20 kabul kontrolünü ayrı sakla.
- Ortak ekran, ana veri ve organizasyon kapsamı tasarımını sonuçlandırmadan uygulama kodu değişikliği yapılmaz. Önce analiz kapısı, sonra toplu gerçek geliştirme/migration/kabul.
- R93 işlevleri geriye götürülmez; tamamlanma yüzdesi hesaplanmadı. EFE'de daha gelişmiş olan işlevler ancak karşılaştırmalı kanıtla işaretlenir.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

Kesin doğrulanan ilk açık: URN-002 ürün temsilcisi Product master formu/Zod/masterLinks/şema içinde yoktu; aday düzeltme eklendi. Kategori, alt kategori, marka, sorumlu, seri ve stok eşiği alanları ile birim/barkod/fiyat/hareket sekmelerinin varlığı statik kaynakta görüldü; tasarımda EKSİK işaretlenmiş olması yokluk kanıtı değil. RecordScreen 94–130: satın alma grid dışında sayfalı kayıtlar üzerinde istemci filtresi ve görünür satır CSV aktarımı var; ilk altı ailede tam filtreli dışa aktarım ve sunucu sorgusu açık. Diğer alan, buton, sekme ve API eşleşmeleri DOĞRULANAMADI. Tam kapanış yok.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Kısa ad mevcut admin kayıt sözleşmesinde yoktu; aday eklendi. Belge satırları genel detay özetinde görünmüyordu; ortak salt okunur bileşen eklendi. Tahsilat tarihi şemada/API'de vardı ancak özel formda gönderilmiyordu; aday düzeltildi. Tam liste sunucu filtre/CSV, ilişkili belge geçişleri, detay yetkileri, tüm alanlar ve Panorama eşleşmeleri açık.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

| Ekran | Tasarım hedefi | Aday işlenen iş | Açık fark / doğrulama | Kabul |
|---|---|---|---|---|
| SAT-003 Sipariş | Cari, temsilci, tarih, kaynak belge, durum; 18 tasarım kolon kaydı | Şirket ve rol kapsamlı tüm sayfalarda arama, tek sütun filtre/sıralama, CSV | Temsilci ve birleşik tarih/kaynak filtreleri, tasarım kolonlarının anlamı ve gerçek görsel yoğunluk | AÇIK / NOT_RUN |
| SAT-005 İrsaliye | Cari, temsilci, tarih, kaynak belge, durum; tarih/fatura | Sunucu arama/filtre/sıralama, CSV; depo rolü maskesi | Temsilci, birleşik filtreler, görsel karşılaştırma ve gerçek belge geçişleri | AÇIK / NOT_RUN |
| SAT-007 Fatura | Cari, temsilci, tarih, kaynak belge, durum; tahsil/iade | Sunucu arama/filtre/sıralama, CSV; fatura özel alan maskesi korunur | Temsilci, birleşik filtre, kaynak belge navigasyonu ve ekran yoğunluğu | AÇIK / NOT_RUN |
| FIN-008 Tahsilat | Cari, hesap, para birimi, tarih, durum; dağıtılmamış | Sunucu arama/filtre/sıralama, CSV; yöntem etiketli arama | Hesap ve para birimi alanlarının gerçek kaynak/iş kuralı eşlemesi, çoklu filtre ve görsel karşılaştırma | AÇIK / NOT_RUN |

Görsel kanıt: gerçek Panorama ekranı ve çalışan EFE ERP ekranı bu aşamada alınmadı; tüm dört ekran açık. Bağlantılı belge açma, ürün/müşteri sekmeleri ve diğer hedefler açık.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

| Ekran | Tasarım gereksinimi | Kaynak aday değişikliği | Açık fark |
|---|---|---|---|
| URN-002 / URN-009/010/011 | 18 sekme; alış/satış geçmişi, seri/lot | Ürün ID ile belge kalemleri ve stok hareketleri ilişkili listesi | Tam sekme düzeni, ürün bazlı miktar/tutar toplamları, seri/lot geçmişinin eksiksizliği, 18 sekmenin tamamı |
| CRM-002 / CRM-010–014 | 24 sekme; sipariş, irsaliye, fatura, iade, tahsilat | Cari ID ile ilgili satış belgeleri ve alış kayıtları, yetkiye göre | Risk, limit, ekstre, yaşlandırma, açık faturalar ve kalan sekmeler; görsel |
| SAT-004 | 5 sekme; ilişkili belgeler | Sipariş ID ile tüm irsaliye ve faturalar; sayfalı İzle | Lojistik, onay, mali toplamlar, düzenleme, tam kart görünümü |
| SAT-006 | 5 sekme; ilişkili belgeler | İrsaliye ID ile bağlı sipariş ve faturalar | Diğer sekmeler ve gerçek ekran kabulü |
| SAT-008 | 5 sekme; ilişkili belgeler | Fatura ID ile sipariş, irsaliye, tahsilat, iade, muhasebe | Dövizli tahsilat ilişkileri, diğer sekmeler ve tam kart |
| FIN-009 | Cari ve muhasebe ilişkisi | Tahsilat allocation.invoice_id; kasa ve muhasebe source/source_id | Tam işlem kartı, ödeme hesabı seçimi ve görsel kabul |

Panorama ile birebir görsel/doluluk eşdeğerliği doğrulanmadı; kullanıcıya tamamlanmış ekran sunulamaz.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

| Ekran | Panorama tasarım hedefi | Aday kod | Açık fark |
|---|---|---|---|
| CRM-004 Mali bilgiler | Vergi, ödeme yöntemi, döviz, vade, kredi limitleri, risk katsayıları, iskonto | Seçili cari mali özet paneli | Mali ana veri düzenleme alanlarının tamamı ve kurallar |
| CRM-015 Cari ekstre | Tarih, belge, açıklama, borç, alacak, bakiye | Mevcut yetkili ekstre ekranına bağlantı | Kart içi ekstre sekmesi ve görsel kabul |
| CRM-016 Açık faturalar | Fatura, tarih, vade, toplam, tahsil, kalan | Gerçek belge bakiye detayları, vade filtresi, sayfalama, İzle | Tam belge kartına doğrudan geçiş, görsel kabul |
| CRM-017 Risk ve limit | Bakiye, açık sipariş riski, gecikmiş borç, kredi/kullanılabilir limit | Mevcut alacak motoruyla seçili cari özeti | Muhasebe bakiyesi, teminat/çek riski, diğer risk kuralları ve görsel kabul |
| CRM-018 Borç yaşlandırma | Vade aralığı, belge sayısı, borç, alacak, kalan | Altı vade dilimi, tutar ve belge sayısı, İzle | Muhasebe mutabakatı, görsel kabul |

Panorama ekran doluluğu, tüm mali ana veri alanları, tam cari ekstre ve müşteri kartının kalan sekmeleri açık.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

| Ekran | Aday geliştirme | Açık fark |
|---|---|---|
| CRM-015 Cari ekstre | Seçili cari kartında dönem filtresi, tarih/belge/açıklama/borç/alacak/bakiye ve vade, devir ve kapanış, İzle, CSV | Gerçek kaynak belge kartına geçiş, server pagination, muhasebe mutabakatı ve görsel kabul |
| CRM-016 Açık faturalar | Ortak vade sınıflandırması | Tam belge kartına geçiş ve görsel kabul |
| CRM-017 Risk ve limit | Ekstre ile güncel alacak yaşlandırması ortak vade kuralları | Teminat ve risk katsayıları, muhasebe bakiyesi ve görsel kabul |
| CRM-018 Borç yaşlandırma | Hatalı/eksik vade için ayrı belirsiz dilimi; ekstre raporunda aynı altı dilim | Uçtan uca mali test ve görsel kabul |
| CRM-004 Mali bilgiler | Mevcut vergi, vade ve limit alanları korundu | Ödeme tercihi, varsayılan döviz, çek vadesi, risk katsayıları ve iskonto için işlevsel entegrasyon açık; sahte alan eklenmedi |

Kart içi ekstre gerçek kaynak API'sine bağlandı ancak tam Panorama eşdeğerliği yok. Büyük hacimde API tüm seçili dönem satırlarını döndürür; istemci sayfalama, sunucu sayfalama açık.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

| Ekran | Panorama gereksinimi | Aday geliştirme | Açık fark |
|---|---|---|---|
| CRM-004 | Döviz türü, ödeme şekli, standart iskonto | Party kartında üç doğrulanan tercih, admin kayıt ve temizleme (iskonto için sıfır) | İzin verilen yöntemler, çek vadesi, teminat/risk katsayıları, cari muhasebe hesabı, mükellefiyet tipi ve görsel kabul |
| SAT-004 | Müşteri seçimi ile fiyat/iskonto/döviz | Sipariş formunda otomatik döviz/iskonto, müşteri değişiminde eski fiyat ve kural sıfırlanır, sunucu eksik iskontoda cari tercihini uygular | Teklif/POS/bayi/mobil tüm kanallar, ödeme tipi/planı, vade/adres ve tam belge kartı |
| FIN-009 | Müşteri ödeme yöntemi, kasa/banka, eşleştirme | Yetkili ayrı API ile TL manuel tahsilat formuna yöntem ön seçimi | Gerçek hesap seçimi, izinli ödeme yöntemleri politikası, çek/senet, döviz tahsilatı, tüm kart/görsel kabul |

İzin verilen ödeme yöntemleri ve risk katsayıları bütün işlem kanallarına güvenli bağlanmadan eklenmedi; adres/kişiler ve kalan kart sekmeleri açık.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

| Ekran | Tasarım referansı | Aday geliştirme | Açık fark |
|---|---|---|---|
| CRM-005 Adresler | Adres tipi, adres, il, ilçe, varsayılan, durum | Çoklu teslimat adresleri, adres adı, açık adres, ülke/il/ilçe/posta kodu, varsayılan ve aktif/pasif | Ayrı adres tipi, mahalle, sevk gün/sıra ve resmi görsel karşılaştırma |
| CRM-006 Yetkili kişiler | Ad soyad, görev, telefon, e-posta, birincil | Ayrı kişi kayıtları; tüm referans kolonları, aktif/pasif, Yeni/Düzenle | Rol ayrıntıları, kart içi tam düzen ve gerçek görsel/HTTP kabulü |
| SAT-004 Sipariş | Müşterinin varsayılan sevk adresi | Etkin teslimat adresi seçimi; gerçek sunucu doğrulaması, kayıt anı kopyası | Adres tipi, diğer sipariş kanalları/görsel kabul |
| SAT-006/008 İrsaliye/fatura | Adres ve kaynak belge sürekliliği | Sipariş adres kopyasının sevk ve iki faturalanma yoluna aktarılması; ilgili belge detayında gösterim | Gerçek işlem zinciri kabulü; e-irsaliye XML ve sevk operasyonlarının tam eşlemesi |

CRM-005/006 tam karşılaştırma ve diğer müşteri sekmeleri, adres türü, lojistik kuralları, e-irsaliye ve tam işlem kabulü açık.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

| Ekran | Tasarım referansı | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-007 Depo bazlı stok | Depo, raf, birim, fiziki, rezerve, kullanılabilir | Gerçek lot bakiyelerinden depo/raf özetleri, bloke ve SKT geçmiş, etkin ana depo satışa uygun miktar, negatif lot; ürün toplamında açık sipariş rezervasyonu ve serbest stok | Depo/raf bazında rezervasyon tahsisi mevcut motorda yok; uydurulmadı. Görsel ve gerçek store kabulü açık |
| URN-008 Stok hareketleri | Tarih, belge, tür, depo, birim, giren, çıkan, kalan | Mevcut stok hareketi sekmesi korundu, kullanıcı kapsamlı cache | Hareket başına kalan, giren/çıkan ayrı kolonlar, gerçek kaynak belge geçişleri |
| URN-011 Seri/lot | Tarih, belge, depo, seri, lot, SKT, miktar | Ürün/şirket kapsamlı sorgu, seri/lot/raf/tarih/miktar, arama, sayfalama ve İzle | Kaynak belge açma ve gerçek ekran/SQL entegrasyon testi |
| URN-017 Maliyet geçmişi | Tarih, kaynak belge, depo, birim maliyet, döviz | Kayıtlı hareket maliyeti TL ve güncel avgCost; sorgu, arama ve sayfalama | Kaynak döviz ve tarihsel ağırlıklı ortalama; mali mutabakat ve görsel kabul |
| URN-003/006 Genel/vergi | Kimlik, ek birim bilgileri ve ayrıntılı vergi | Önceki alanlar ve fiyat/barkod motoru korundu | Diğer alanlar ve vergi işlem kuralları açık |

URN-002'nin 18 sekmesinin tamamı, gerçek kaynak belge navigasyonu, depo rezervasyonu, vergi/ambalaj/ürün türleri, görsel kabul açık.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

| Ekran | Panorama tasarım hedefi | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-012 Muadiller | Ürün kodu, ad, eşdeğer kod, birim, durum | Yönlü, aynı temel birimde muadil tanımı, etkin/pasif, açıklama ve İzle | Onay/teknik uygunluk ve otomatik ikame politikası, gerçek ekran kabulü |
| URN-013 Reçete | Revizyon, bileşen, miktar, birim, fire | Mevcut BillOfMaterials revizyonu, çıktı miktarı, bileşen ve alt reçete kimliği | Fire, çok seviyeli açılım, kaynak reçete kartına geçiş ve görsel kabul |
| URN-015 Tedarikçiler | Tedarikçi, ürün kodu, birim, termin, durum | Kesin alış faturalarından tedarikçi geçmişi ve mevcut sözleşme satırları, termin, fiyat revizyonu, kalan taahhüt | Ayrı tedarikçi ürün kodu/birimi, onaylı tedarikçi ana verisi, kaynak kart navigasyonu ve görsel kabul |
| URN-014 Depozito | Depozito kodu, ürün, birim, miktar, tutar | Bu turda değiştirilmedi | Depozito stok, iade ve muhasebe iş kuralları |

URN-014 depozito, URN-013 fire/çok seviye, URN-015 ayrı onaylı tedarikçi tanımları, tüm kart doluluğu ve gerçek görsel kabul açık.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

| Ekran | Şartname hedefi | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-003 Genel bilgiler / birimler | Ölçüler, ağırlık, ambalaj, içerik ve hacim | Temel birim için mm/g/ml alanları, dış ölçü hacmi L olarak hesaplanır; eksik ölçü bilinmiyor, düzenleme ve kart özeti | Alternatif birim bazlı fiziksel ölçüler, paket/koli/palet katsayıları, diğer kimlik alanları ve görsel kabul |
| URN-015 Tedarikçiler | Tedarikçi ürün kodu, birim, termin, durum | Ayrı ProductSupplier ana verisi, şirket/cari kapsamı, kod ve çift tekilliği, etkinlik, temel birim ve tahmini termin | Tedarikçi alternatif birimi, onay akışı, bağımsız tedarikçi politikası ve görsel kabul |
| Alış siparişi ve alış faturası | Bağlı ticari ürün bilgisi | Sipariş satırına sunucuda supplier_product_snapshot; mevcut fatura satırı kopyalama akışı ve detay alanları | Gerçek sipariş/fatura işlem zinciri testi; tedarikçi koduyla arama ve çıktı |
| URN-014 Depozito | Depozito kodu, miktar, tutar, stok/iade/mali ilişkiler | Değiştirilmedi | Tam depozito hareket ve muhasebe motoru |
| URN-006 Vergiler | Ayrıntılı vergi ve ticari özellikler | Mevcut işlev korunur | Vergi motoru ve ürün tipi iş kuralları |

Depozito ve ürün tipleri için gerçek stok/iade/mali iş akışı açık. Alternatif birim ölçüleri ve denetim geçmişi, tüm ekran kabulü açık.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

| Ekran | Panorama tasarım hedefi | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-004 Birimler ve barkodlar | Ana/alternatif birim, çevrim, barkod, ağırlık, paket/koli/palet | Alternatif birim başına bağımsız en/boy/yükseklik, brüt/net ağırlık, net içerik, ambalaj ve hesaplanan dış hacim; mevcut çevrim ve barkod bağlantıları korunur | Paket/koli/palet hiyerarşisinin ayrı ilişkileri, alternatif birimli satış/sevk ve kaynak belge testleri, gerçek görsel kabul |
| URN-020 Denetim geçmişi | Tarih/saat, kullanıcı, işlem, eski/yeni değer, gerekçe | Gerçek audit_log, seçili ürün ve izinli bağlantılı ana veri, işlem filtresi, 50 satır cursor, alan farkları ve mevcut gerekçe | Tüm alanların açıklama rehberi, tarih filtresi, tüm işlem türleri, tam yetki/HTTP ve gerçek görsel kabul |
| CRM-026 İşlem geçmişi | Tarih/saat, kullanıcı, işlem, eski/yeni değer, gerekçe | Mevcut cari/adres/kişi ve seçili ticari tanım geçmişi, özel kişisel alanların değerleri maskeli | Tüm ticari hareketler ayrı sekmelerde, tüm alanlar ve gerçek ekran kabulü |

Paket/koli/palet hiyerarşisi, alternatif birim satış/alış entegrasyonu, depozito ve vergi/ürün tipi kuralları, denetim alan etiketleri/performans/görsel kabul açık.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

| Ekran | Kaynak değişikliği | Görsel ve kabul |
|---|---|---|
| SAT-004 Satış siparişi | Alternatif birim seçimi, kullanıcı katsayı teyidi, temel miktar, birime ait liste fiyatı, kayıpsız TL dönüşüm ve kaynak birim kopyası | KISMİ; gerçek ERP ve resmi Panorama görseli bu tur alınmadı |
| SAT-006 İrsaliye | Kaynak sipariş birim snapshot, sevk miktarı temel birim | KISMİ; gerçek zincir ve görsel NOT_RUN |
| SAT-008 Fatura | Kaynak sipariş birim bilgisi ve temel miktar; mevcut faturalama motoru | KISMİ; kısmi fatura/iade/muhasebe kabulü NOT_RUN |
| URN-004 | Önceden tanımlı etkin alternatif birimler seçilebilir | KISMİ; gerçek ekran NOT_RUN |
Tasarım kataloğu: design/panorama-ekran-katalogu dalındaki URN-004 ve SAT-004/006/008 EKRAN_TASARIMI.png; yalnız tasarım çizimi. Geliştirme dalında mevcut PNG/JPG/WebP ekran kanıtı bulunmadı.
Kayıpsız çevrilemeyen fiyatlar reddedilir; genel alternatif birim fiyat hassasiyeti, teklif/POS, alış, e-belge ve tam zincir kabulü açık.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

| Ekran | Referans kapsamı | Bu tur kaynak geliştirmesi | Açık fark / kabul |
|---|---|---|---|
| SAT-004 Sipariş | Çok sütunlu başlık, birim/fiyat/stok, sonuç paneli | Önceki alternatif birim ve fiyat doğrulama korunur; gerçek store zincir testi yazıldı | Ayrıntılı başlık, birim fiyat hassasiyeti, dip iskonto, ödeme/vade, hızlı giriş, tam UI; KISMİ |
| SAT-006 İrsaliye | Kısmi sevk ve belge bağlantısı | Temel birim miktarı ve kaynak sipariş snapshot korunur; yeni bütünleşik test | Resmi satış irsaliyesi görseli ve gerçek sevk kabulü eksik; KISMİ |
| SAT-008 Fatura | Belge, birim, vergi, tutarlar, toplamlar | Kısmi fatura tutarı ortak sabit nokta fonksiyonuyla dağıtılır | Çoklu iskonto, ödeme planı, çıktı/e-belge, gerçek muhasebe ve görsel kabul; KISMİ |
| SAT-010 İade | Birim, iade nedeni, kaynak, miktar, vergi, sonuç | Kaynak sipariş birimi kopyası, temel iade miktarı etiketi, ilişkili iade satır ayrıntısı; kümülatif tutar kontrolü | Sağlam/bozuk ayrımı, parametrik iade nedeni, ayrı depo seçimi, kapsamlı form ve gerçek görsel; KISMİ |
| FIN-009 Tahsilat | Cari, tutar, yöntem, fatura eşleştirmesi | Yeni gerçek store senaryosuna kısmi tahsilat ve yevmiye mutabakatı dahil | Gerçek test NOT_RUN; KISMİ |

Gerçek çalışan ekran yok; 0/446 kesin kabul. Sağlam/bozuk depo ve ürün tipi/vergi/depozito, alternatif birim hassasiyeti, gerçek uygulama kabulü açık.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

| Ekran | Rota | Kanıt hedefi | Gerçek EFE ERP görüntüsü |
|---|---|---|---|
| URN-002 | /urunler | Birim dönüşümleri ve ürün kartı | NOT_RUN |
| CRM-002 | /cariler | Adres ve yetkili kişiler | NOT_RUN |
| SAT-004 | /siparisler | Kaynak sipariş birimi | NOT_RUN |
| SAT-006 | /irsaliye | Temel sevk miktarı | NOT_RUN |
| SAT-008 | /faturalar | Kaynak sipariş birimi | NOT_RUN |
| SAT-010 | /iadeler | Temel iade miktarı | NOT_RUN |
| FIN-009 | /tahsilatlar | Fatura eşleştirmeleri | NOT_RUN |

Üç çözünürlük 1366×768, 1440×900, 1920×1080; 21 ekran/çözünürlük çifti, liste ve detay toplam 42 PNG hedefi. CAPTURED yalnız görüntü üretildiği anlamına gelir, 20 maddeli ekran kabulü değildir. Panorama resmi referansları aşama 14 kanıtında kayıtlı; bu tur yeni referans doğrulaması yapılmadı.
Tam kabul ve Panorama karşılaştırması açık.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

407 yeni doğrudan iş kaydı olmayan hedef + 39 kısmi; tüm 446 kabul açık. Tam liste PANORAMA_TOPLU_IS_LISTESI.md. Ödeme hesabı, FX, çek/senet, risk, POS yöntemi form görünümü, depozito açık.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

88 ekran için açık işler PANORAMA_PAKET_01_URUN_CARI.md. Kalan 50 hedef ve 38 kısmi ekranın kabulü açık; ürün tipi, vergi, depozito, kampanya/portföy, hiyerarşi, ek alan/dosya, raporlar ve tam kart/işlem/test kapsamı. 396 diğer genel hedef sıfırdan yazılacak sayısı değildir.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Çoklu filtre ekran/API/CSV bağlantısı ve kayıtlı görünüm kaynak düzeyinde adaylandı; 5/5 hedefli test. Kalan: gerçek HTTP/Chrome, kolon sırası/genişliği/sabitleme, çoklu seçim, toplu işlemler, kart geçişleri, tüm alanlar ve ekran kabulü. URN-001/CRM-001 KISMİ; kesin 0/446.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Ortak ana veri kolon düzeni ve liste → seçili detay bağlamı kaynak düzeyinde adaylandı. 8/8 hedefli test; gerçek tarayıcı, üç çözünürlük, resmi görüntü ve tüm Panorama işleyişi kabulü açık. Çoklu seçim, toplu işlem, sağ tık, gruplama/alt toplam ve tam kart/sekme/bağlı belge navigasyonu açık.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Çoklu seçim ve seçili sınıflandırma adaylandı. 2/2 hedefli gerçek SQLite + fixture yazma testi. Açık: cari senaryo, gerçek yazma/rollback, diğer toplu işlem türleri, sağ tık, gruplama/alt toplam, gerçek kart navigasyonu, tam görsel ve ekran kabulü.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

Belge sekme ayrımı ve ürün kalem bağlamı geliştirildi. 10/10 gerçek SQLite test (8 regresyon + 2 yeni). Açık: ürün/cari ana kart navigasyonu, kalan işlevsel sekmeler, gerçek kaynak belgeye geçiş, vergi/depozito, diğer toplu işlemler, gerçek ERP işlem zinciri ve ekran karşılaştırması. Kısmi 50/446, 38/88; kesin 0.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Bağlı belge salt okunur gezinmesi ve alış iadesi kaynak satırı sorgusu adaylandı. 11/11 gerçek SQLite, 5/5 SHA. Ürün aidiyeti belirsiz eski iadelerin görünümü, diğer kaynak zincirleri, gerçek performans ve tarayıcı, tam entegrasyon ve Panorama eşdeğerliği açık.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

12/12 hedefli SQLite sorgu testi. Açık: eski TL tedarikçi ödemesi kimlik zinciri (payPurchaseInvoiceImpl party_id ve kesin fatura id saklamıyor), döviz ve çek/senet bağlantıları, tam muhasebe mutabakatı, gerçek ekran kabulü. Bu tur yeni ödeme yazma veya geçmiş veri düzeltmesi yapılmadı.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

13/13 hedefli SQLite/yardımcı fonksiyon testi. Açık: gerçek TL/döviz ödeme transaction, rollback/idempotency, geçmiş ödeme mutabakatı, ekstre tarihsel eşleştirme, çek/senet, tam tarayıcı ve Panorama kabulü.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

14/14 gerçek SQLite sorgu testi, SHA 6/6. Açık: gerçek mali yazma ve rollback, eski kayıtların mutabakatı, ayrıntılı ciro olayları görünümü, risk/ekstre, tam ödeme ve ekran kabulü.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

5/5 JS birim testi. Açık: gerçek store/HTTP/UI kabulü, gerçek ödeme ve muhasebe mutabakatı, risk teminat/çek/senet katsayıları, tedarikçi yaşlandırma ve performans. Önceki SQLite regresyon bu tur NOT_RUN.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

4/4 gerçek Node birim testi, 2/2 SHA. Açık: gerçek store ve tüm şirket geçmişi kapsamı, SQL performansı, ekstre/muhasebe mutabakatı, tedarikçi açık borç, ekran kabulü.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

3/3 hedefli fixture birim testi, 4/4 SHA. Açık: gerçek store ve rol/şirket kabulü, eski iade alacağı ve 320 mutabakatı, gerçek ekran/CSV/performans. Güncel belge bakiyeleri, geçmiş dönem raporu değil.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

3/3 gerçek JS birim testi, 3/3 SHA. Açık: gerçek saveProductTrade/SQL/HTTP/UI, satış/stok regresyonu, depozito ve karma koli, görsel kabul. Yalnız aynı ürün birimleri.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

3/3 hedefli test (2 fixture, 1 SQLite migration), SHA 4/4. Açık: otomatik depozito/karma koli belge, stok ve cari/muhasebe işlemleri; gerçek store/transaction/audit; tam migration ve görsel kabul.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

17/17 hedefli test (3 fixture + 14 SQLite regresyon), SHA 9/9. Açık: gerçek belge yazma/rollback, otomatik depozito/karma koli stok ve finans, POS ve diğer yollar, tam ekran kabulü.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

18/18 hedefli test, SHA 9/9. Açık POS/diğer belge yolları, otomatik mali/stok, gerçek belge zinciri, şema, API ve ekran kabulü.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

4/4 gerçek SQLite + companyStore test, SHA 7/7. Açık: gerçek Panorama depozito iade faturası, depo/lot/seri, fiziksel hareket düzeltmesi, mali depozito ve cari/muhasebe entegrasyonu, diğer kanallar, tam UI ve migration.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

7/7 gerçek SQLite/store, 8/8 SHA. Açık: kaynak birim değişimi/kayıp kaynak özel testleri, tam migration ve yedek prosedürü, UI, gerçek depozito iade faturası/depo/lot/seri ve mali entegrasyon.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

10/10 gerçek SQLite/store, SHA 11/11. Açık: irsaliye, geri alma, seri, çoklu lot/parçalı miktar, hatalı eşleştirme iptali, sonraki kaynak iptal denetimi, gerçek stok/mali hareket, UI ve tam migration.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

3/3 hedefli test (2 saf iş kuralı, 1 minimal gerçek SQLite), SHA 3/3. Önceki testler ve gerçek store entegrasyonu yeniden çalıştırılmadı. Tam migration, mali ve görsel kabul açık.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

4/4 gerçek hedefli test (1 birim, 3 SQLite), SHA 3/3. Açık: kart kaydı, grid/UI/API, belgeye bağlanan rehber, barkod birim çözümlemesi, bağımsız iade başlık/satır/hesaplama/stock/muhasebe/iptal, tam ekran kabulü.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

8/8 hedefli test, SHA 6/6. Açık: gerçek store/API/UI/tam migration, mali ve stok kesinleştirme, DI/DS anlamı, gerçek fiyat/vergi/iskonto, alternatif birim ve seri/lot, kota/promosyon, iade depo, banka/adres ve ekran kabulü.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

12/12 hedefli test, SHA 9/9. Açık: fiyat rehberi, çoklu/dip iskonto, muafiyet/özel vergiler, döviz, DI/DS, stok/lot/seri ve kesin mali işlem, gerçek store/HTTP/UI/build.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

16/16 hedefli test; yeni 4 fixture, gerçek fiyat motoru/store ve HTTP, gerçek ekran/DI-DS/mali işlemler açık.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

19/19 hedefli test, SHA 14/14. Açık: gerçek store/API/UI, seri/lot, stok/mali kesinleştirme, DI/DS, depo değişiminde manuel satır kontrolü, Panorama tam kabul.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

23/23 hedefli (4 yeni SQLite, 19 önceki), SHA 16/16. Açık: ağırlıklı barkod, hızlı çoklu rehber, UI/HTTP/gerçek ekstre, mali kesinleştirme, tam ekran kabulü.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Adres ve uyumlu ödeme varsayılanı kaynak adayı. Hareket tipi katalog/parametre, banka ve hesap rehberi, DI/DS ve mali/stok kesinleştirme, gerçek entegrasyon/görsel kabul açık. Yeni benzersiz ekran sayımı yok.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

Banka kartı ve hesap hiyerarşisi, DBS yetkinliği, kart bankası, varsayılan hareket parametresi, tam mali iade ve görsel karşılaştırma açık; yeni kesin hedef yok.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Banka kartı ve hesap hiyerarşisi, DBS yetkinliği, varsayılan hareket parametresi, KDV muafiyet/dip iskonto, kesin depozito faturası ve gerçek ERP görsel karşılaştırması açık.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

DBS sözleşmesi ve müşteri-hesap ataması, banka şubesi, POS komisyon/bloke/valör, banka parametreleri, diğer ticari belgelerin ortak entegrasyonu, kesin iade ve ekran kabulü açık.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Müşteri banka şubesi, gerçek DBS sözleşmesi/limit, banka entegrasyonu, DBS tahsilat ve akıbeti, ortak sipariş/fatura entegrasyonu, sadece uygun DBS hesaplarını rehberde filtreleme, gerçek UI ve tam kabul açık.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

Tam uygulama, gerçek ekran, ileri çoklu filtre (ana veri dışı), özel ekranlar, DBS banka şubesi/gerçek sözleşme, ortak ticari belge ve diğer 32 paket açık. B01 9 mevcut listeyi iyileştirir, yeni ekran kabulü sayılmaz.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B01 CI gerçek 322 test: 297 PASS/25 FAIL; lint 5 hata, build PASS, HTTP 1/1 PASS. B02 düzeltme ve 3 yeni test adayı, yeniden CI sonucu bekliyor. UI ve Panorama kabulü açık; tarih aralığı ve gruplama/toplamlar açık.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B03 T01 10 yeni kaynak adayı; 6 mevcut rota bağlantısı, ORG-017 açık. Banka hesabı-şube ilişkisi, distribütör gerçek erişim/yetki/üretici şablonu/tedarikçi/alt bayi/sipariş yönlendirme, çalışan ve depo/temsilci/işlem belgelerinde organizasyon ID, organizasyon veri izolasyonu ve parametre etkileri açık. Banka adı snapshot güncellemesi, adres il/ilçe kod rehberi, gerçek görsel kabul açık.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04 açık: ayrı alış/satış KDV, ÖTV/ÖİV, maksimum iskonto, özel seri/lot ve ağırlık kuralları, onay iş akışı, distribütör erişim/operasyon, varsayılan ticari birimler, dinamik alan, dosya, ürün kampanya ve görsel kabul. Mevcut ürün kartı ve ilişkiler yeniden oluşturulmadı. Tam teknik CI sonucu bekleniyor.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

T03 kampanya, dinamik ek alan ve dosya yönetimi açık. Ürün Grup resmi sayfası bu tur erişilemedi; gerçek ekran karşılaştırması yok. Seviyeli grup toplu atama, koşullarda ID bazlı seçim (mevcut ad bazlı), daha geniş ticari belge ve fiyat/kampanya entegrasyonu açık. Yeni CI sonucu ayrı kaydedilecek.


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
B11.1 yerel 345/345, lint/build PASS; HTTP FAIL (CSV başlığının tırnaklı biçimi test beklentisiyle uyuşmadı). B11.2 test beklentisi ve hareket defteri tarih/CSV regresyonu güncellendi; üretim kaynak kodu, menü, ekran, alan, yetki ve iş kuralı değişmedi. Yeni CI ve görsel kabul NOT_RUN. Önceki kapsam sınırlamaları geçerli. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — günlük / aylık satış performansı (7 Aralık 2026)
Kaynak taban: 245c273bec8c4c2cfdd39fc8b0cd87265be4e964. Yeni ProductSalesPeriodReport, günlük/aylık gruplama ile cari × belge anı temsilcisi × ürün düzeyinde olay-temelli satış performansı sunar. Net mikt/matrah/maliyet; satış, iade, iade ters kaydı ve iptali ayrı gösterir. Tarihi belirsiz olay ayrı __undated__ satırında, güvenilir olmayan net kârlılık NULL kalır. Günlük/aylık seçim RecordScreen -> listMasterGrid -> master-grid.server -> invoiceReportSource zincirinde taşınır. CSV dışa aktarımında bu rapor için 64 kolon sınırı; diğer ekranlarda 32 sınırı, şirket/rol/izinli kolon/tekrar kolon denetimleri korunur. Şema 054 değişmedi; migration yok. B11.2 gerçek kabul 345/345 PASS (run 47719254772); B11.3 yeni test/CI henüz NOT_RUN, bu nedenle PASS iddiası yok. Resmî Panorama 5934 raporu: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Referanstaki distribütör, araç, depo, rut, ödeme vb. bütün kriterler ve Excel (Gruplu) henüz eşlenmedi; durum KISMİ. Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Main/canlı korunur, ara kurulum yok. Önceki kapsam 60/446 kısmi, kesin tamamlanan 0; yeniden sayım yapılmadı. Kanıt adayı audit/evidence/PANORAMA_B11_3_TEST.md.

### Açık B11.3 eksikleri
- Panorama'nın çoklu kriterleri (distribütör/araç/depo/rut/ödeme/şube/belge tipi vb.) henüz tümüyle uygulanmadı.
- Excel (Gruplu) yerine CSV; gerçek Excel dosyası/alt toplam/grup başlıkları yok.
- Ekran görüntüsü ve resmi kılavuz görseli karşılaştırması yapılmadı.
- Aylık/günlük raporun CI ve HTTP kanıtı bekleniyor.


## B11.3 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 2d640198dd47a80d33c0797da42718e5f7b455f4. GitHub Actions run 47721126608 / job 146308797885: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık ProductSalesPeriodReport kod ve test kabulü başarılıdır. Şema 054 değişmedi, migration yok. Resmî Panorama 5934 referansında bulunan bütün kriterler ve Excel (Gruplu) birebir karşılanmadı; durum KISMİ. Tarayıcı görselleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
Kalan işler: kullanıcı tarafından seçilebilir grup boyutu (tekli/ikili/üçlü), Panorama'nın tüm rapor filtreleri, Excel (Gruplu) karşılığı, rapor açıklaması ve gerçek tarayıcı ekran kanıtları.


## B11.4 — seçilebilir gruplama adayı (7 Aralık 2026)
ProductSalesPeriodReport için dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar toplu etiketle sunulur; aynı grup parametresi grid ve CSV sorgusuna aktarılır. Parametre yalnız yeni rapor entity'sinde geçerlidir. B11.3 önceki kabul: 346/346 PASS, lint/build/HTTP PASS (run 47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi, migration yok. Panorama 5934'ün diğer filtreleri, Excel (Gruplu) ve görsel eşdeğerlik henüz TAM değil. Main/canlı korunur.
Açık: distribütör/araç/depo/rut/ödeme/şube kriterleri, Excel (Gruplu) ve gerçek tarayıcı görsel kanıtı.


## B11.4 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 734a2b24e0d27b2590ad36811683379bb2f62f36. GitHub Actions run 47721869156 / job 146311124527: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri CI kabulünden geçti. Şema 054 değişmedi, migration yok. Panorama'nın tüm filtreleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek tarayıcı görüntüleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
B11.4 ile grup seçimi eklendi. Açık kalan: distribütör/araç/depo/rut/ödeme/şube ve belge tipi gibi kriterler; Panorama Rapor Açıklama; gerçek Excel (Gruplu) çıktısı; görsel kanıt.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Kalanlar: ödeme tipi, depo/araç/rut/şehir-ilçe/teslimat noktası; gerçek Excel (Gruplu) workbook, grup başlıkları/alt toplamlar; 1366×768, 1440×900, 1920×1080 gerçek ekran görüntüsü ve Panorama görsel kıyası.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Kalan: ödeme/depo/araç/rut/şehir-ilçe/teslimat noktası kaynak ilişkileri; gerçek Panorama workbook biçim ve görsel kıyas; gerçek tarayıcı ekran kanıtı. XLSX büyük veri sınırı 50.000 satır; CSV tüm kayıtlar.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 Günlük/Aylık Satış kırılımına kaynak depo kod/ad filtresi eklendi. Fatura doğrudan stok hareketi ve kaynak irsaliye/irsaliye stok hareketi ilişkileri şirket kapsamında eşleştirilir; iade, ters kayıt ve iptal olayları kaynak fatura numarasıyla aynı depoya bağlanır. EXISTS sorgusu olay satırlarını çoğaltmaz. UI + Zod şeması + sunucu rapor filtresi + sentetik fixture testleri güncellendi. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. CI run 47784664046: 346/346 test PASS, lint PASS, build PASS, HTTP 1/1 PASS. Şema 054, migration yok; main/deploy yok. Araç, rut ve tahsilat yöntemi filtreleri veri ilişkileri doğrulanmadığı için kapsam dışı ve açık eksiktir. Gerçek tarayıcı/Panorama ekran karşılaştırması üç çözünürlükte NOT_RUN; ekran TAM değildir.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak 15996fa668d95a41db897149bd211a92e62aef11. Rapor UI/Zod/sunucu filtresine nakit, banka havalesi-EFT, kart, çek ve senet eklendi. Yalnız aynı şirketin kesinleşmiş Collection.allocations dağıtımıyla SalesInvoice eşleşir; invoice_id öncelikli, eski kimliksiz kayıtta invoice_no. İptal ve dağıtılmamış tahsilat hariç; iade/ters/iptal olayları kaynak faturayı izler. Regresyon aynı fatura farklı yöntem, iptal, şirket izolasyonu ve CSV kapsamını sınar. CI run 47785937139: 346/346 PASS, 0 FAIL; lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md. Şema 054, migration yok; main/canlı/deploy korunur. Panorama üç çözünürlük ekran karşılaştırması NOT_RUN; ekran TAM değildir. Araç/şoför/rota veri modelleri ve 5934 filtreleri sonraki iş.


## B11.10 — lojistik ana veri temeli (7 Aralık 2026)
Kaynak 8146bf6f6de7c998265207ef3309b91a656c4347. Vehicle, Driver ve DistributionRoute şemaları, companyStore varlıkları, admin-only master grid/menü/route ekranları, Zod kayıt doğrulaması ve migration 055 eklendi. Şirket bazında araç kodu/plaka, şoför kodu ve rut kodu tekilliği; distribütör/depo/şoför/araç/bölge etkinliği ve aynı distribütör kontrolleri; rut durak müşteri/adres sahipliği ve sıra tekilliği doğrulanır. 054→055 eski kayıt yedeği yükseltme ve izolasyon testi dahil 349/349 yerel PASS, lint/build/HTTP 1/1 PASS. CI 47788611483; kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç stok/dönüş/kapanış, irsaliye snapshot bağlantıları ve 5934 araç/şoför/rut filtreleri. Görsel Panorama karşılaştırması NOT_RUN; ekranlar TAM değildir.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. Sevk anında DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları yazılır; rota varsayılan araç/şoför uygulanır; aktif kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporuna araç plaka/kod, şoför ad/kod, rut kod/ad filtreleri eklendi; iade/ters/iptal olayları kaynak faturanın sevk irsaliyelerini izler; şirket kapsamı ve dışa aktarma korunur. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- Araç dönüş kontrolünde fark bulunan lot/seri bakiyeleri için LOJ-013 yetkili teslim alma akışı eklendi. Kullanıcı fiziki teslim teyidi ve en az 10 karakterlik gerekçe vermeden işlem yapılamaz.
- İşlem öncesi kayıtlı dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Yalnız doğrulanmış pozitif bakiyeler kaynak ana depoya normal depo transfer belgeleriyle aktarılır; transfer kimlikleri, kullanıcı, zaman ve gerekçe dönüş kontrolüne yazılır. Tekrar çalıştırma engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; bu iş kapsamında gider bağlantısı açılmadı.
- Kaynak commit: 0279f62be2dab8fa2bb4aef6c2897ce4f669fd4d. CI henüz yeni commit için tetiklenmedi; önceki run 47900440620 eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Bu nedenle test kabulü PASS değildir.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM olarak işaretlenmedi. Main/canlı/deploy korunur.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- LOJ-013 yetkili teslim alma akışı eklendi: fiziki teslim teyidi ve gerekçe zorunlu.
- Dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Doğrulanmış pozitif bakiyeler kaynak ana depoya standart transfer belgeleriyle aktarılır; transfer belgeleri, kullanıcı, zaman ve gerekçe dönüş kontrolünde saklanır. Mükerrer işlem engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; gider bağlantısı açık kalır.
- Son kaynak commit: 9906bb18bd0e19063f0e4fcc87a2cfb7ac5670aa. Önceki Actions run 47900440620, eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Yeni commit için Actions run kaydı oluşmadı; CI PASS değildir.
- Kaynak düzeltmeleri: ekran dosyasındaki literal satır sonları gerçek satır sonuna çevrildi; yeni regresyon testinin fonksiyon importu eklendi. Bunlar test kabulünün yerini tutmaz.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM değildir. Main/canlı/deploy korunur.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- LOJ-013 yetkili teslim alma akışı eklendi: fiziki teslim teyidi sunucu tarafında da zorunlu, ayrıca en az 10 karakterlik gerekçe istenir.
- Dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Doğrulanmış pozitif bakiyeler kaynak ana depoya standart transfer belgeleriyle aktarılır; transfer belgeleri, kullanıcı, zaman ve gerekçe dönüş kontrolünde saklanır. Mükerrer işlem engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; gider bağlantısı açık kalır.
- Son kaynak commit: ee8042634b810fc642c43a08f7af8f606cb56e01. Önceki Actions run 47900440620 eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Yeni commit için Actions run kaydı oluşmadı; CI PASS değildir.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM değildir. Main/canlı/deploy korunur.

## B11.30 kabul düzeltme — 7 Aralık 2026

- Gerçek CI logunda Node modül ayracının önünde literal `\\n` bulunduğu kanıtlandı; `src/lib/vehicle-load.server.js` içinde gerçek satır sonuyla düzeltildi. Ekran JSX satır sonları da gerçek satıra çevrildi ve test importu eklendi.
- Negatif araç stok bakiyesinin mutabakatla ana depoya aktarılmaması için ek regresyon testi eklendi.
- Güncel kaynak SHA: 70d4a1231d962627af6426513149abf070e75dd0. Bu SHA için yeni Actions run görünmüyor. Son doğrulanabilir run 47903710880, eski SHA ee8042634b810fc642c43a08f7af8f606cb56e01 üzerinde FAIL; logda modül ayraç hatası saptandı. Son SHA için test/lint/build sonucu NOT_RUN, PASS iddiası yok.
- Test kodu ve ekran kaynak düzeltmeleri GitHub'da; Panorama gerçek tarayıcı karşılaştırması NOT_RUN. Main/canlı/deploy korunur.

## B11.30 — seri transfer defteri düzeltmesi (7 Aralık 2026)

- CI run 47904928068 gerçek hata kanıtı: seri numaralı kalan stok ana depoya transfer edilirken `warehouseTransfer` aynı seri numarasını transfer_out/transfer_in hareketlerine yeniden gönderiyor; `traceStockMovement` bunu mükerrer seri girişi olarak reddediyordu.
- `src/lib/operations.server.js` düzeltildi: transfer hareketlerinde seri kimliği tekrar gönderilmiyor; mevcut seri defterinden `traceStockMovement` tarafından ardışık hareket olarak devralınıyor. Transfer belgesinde seri numarası korunuyor.
- Regresyon testi ana depoda SN-R1/SN-R2 seri kimliklerinin korunmasını doğruluyor. Negatif stok mutabakatının reddi ve transfer üretmemesi de ayrı testte kapsanıyor.
- Güncel kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f. Bu düzeltmenin CI kabulü henüz alınmadı; son run 47904928068 bu düzeltmeden önce FAIL oldu. Son SHA için PASS iddiası yok.
- Main/canlı/deploy korunur; Panorama gerçek tarayıcı karşılaştırması NOT_RUN.

## B11.30 kabul sonucu — 7 Aralık 2026

- Kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f
- GitHub Actions run: 47905726372 — SUCCESS.
- Yerel test paketi: 375 PASS, 0 FAIL.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü (oturum, yetki, tekrar, izolasyon ve kaynak denetimi): 1 PASS, 0 FAIL.
- Kabul artifact: `panorama-acceptance-67547ec3cfd83d65f958cdb17bbf5f94a059f39f` (artifact ID 16097397877).
- Kapsanan kritik regresyon: araç dönüş stok mutabakatı, seri numaralarının transfer sırasında korunması ve negatif stokta aktarımın reddi.
- Bu PASS, kaynak/otomatik kabul kanıtıdır; gerçek tarayıcıda 1366×768, 1440×900, 1920×1080 ekran kontrolü ve Panorama ile görsel/işlevsel ekran karşılaştırması henüz yapılmadı. Ekran TAM olarak işaretlenmedi.
- Son dal başı (belge/CI yapılandırma güncellemeleri dahil): 9925ed4bf5c9052ca35550cd3e490e39eff09a2e. Kaynak kabul edilen SHA yukarıdaki 67547... commitidir.
- Main, canlı ve deploy değiştirilmedi.

## B11.31 — araç yakıt giderinin finansal entegrasyonu (7 Aralık 2026)

- Araç dönüş formunda yakıt tutarı girildiğinde aktif kasa/banka hesabı seçilir. Kasa/banka yazma yetkisi sunucu tarafında zorunludur; yetki yoksa UI gönderimi de engeller.
- Yakıt gideri `Expense` kaydına `transport` kategorisi ve 770 gider hesabıyla yazılır. Aynı transaction içinde kasa/banka çıkışı (`CashMovement`) ve yevmiye fişi (`JournalEntry`) oluşturulur.
- Bütçe kontrolü açıksa masraf merkezi zorunlu; merkez ve bütçe kontrolü mevcut `createExpenseImpl` akışından uygulanır. Yakıt gider fiş numarası dönüş kontrolüne bağlanır ve detay ekranında gösterilir.
- Yakıt tutarı pozitif olup hesap seçilmezse işlem hata verir; işlem transaction içinde olduğundan dönüş sayımı/odometre güncellemesi de geri alınır.
- CI run 47907890394 — SUCCESS; kaynak SHA 64993c7c05c214e273c2ee46992b60c9042e1bad. Yerel testler 376 PASS / 0 FAIL; Lint PASS; üretim derlemesi PASS; HTTP kabulü 1 PASS / 0 FAIL.
- Artifact: `panorama-acceptance-64993c7c05c214e273c2ee46992b60c9042e1bad`, ID 16099338556.
- Gerçek tarayıcı 1366×768, 1440×900, 1920×1080 ekran testleri ve Panorama ile görsel/işlevsel karşılaştırma henüz yapılmadı; ekran TAM olarak işaretlenmedi. Main/canlı/deploy korunur.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Günlük rota planında pasif durak ve mükerrer sipariş engeli; yetkili çok müşterili yükleme önizleme API'si, sipariş/satır/durak bağlantıları, FEFO ve kapasite doğrulaması. Önizleme stok/manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Şema 060 değişmedi. Açık: çok siparişli fiili manifesto ve sevk, teslimat/iade/maliyet mutabakatı, gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
