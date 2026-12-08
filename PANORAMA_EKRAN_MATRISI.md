# Ekran matrisi

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

## Mevcut menü bağlantıları

| No | Menü | Rota | Durum |
|---|---|---|---|
| 1 | Çalışma alanı | / | DOĞRULANAMADI |
| 2 | Finansal raporlar | /raporlar | DOĞRULANAMADI |
| 3 | Satış analizi | /satis-analizi | DOĞRULANAMADI |
| 4 | Temsilci hedef ve prim | /temsilci-performans | DOĞRULANAMADI |
| 5 | Alacak ve risk merkezi | /alacak-risk | DOĞRULANAMADI |
| 6 | Banka mutabakatı | /mutabakat | DOĞRULANAMADI |
| 7 | Denetim kaydı | /denetim | DOĞRULANAMADI |
| 8 | Üretim | /uretim | DOĞRULANAMADI |
| 9 | Üretim maliyet merkezi | /uretim-maliyet | DOĞRULANAMADI |
| 10 | İş merkezi kapasitesi | /kapasite | DOĞRULANAMADI |
| 11 | Satış fırsatları | /crm | DOĞRULANAMADI |
| 12 | Projeler ve hakediş | /projeler | DOĞRULANAMADI |
| 13 | Bayi portalı | /bayi | DOĞRULANAMADI |
| 14 | Bayi ayarları | /bayi-ayarlari | DOĞRULANAMADI |
| 15 | Tezgâh siparişi | /pos | DOĞRULANAMADI |
| 16 | Çalışma alanı tasarımı | /calisma-alani | DOĞRULANAMADI |
| 17 | İnsan kaynakları | /ik | DOĞRULANAMADI |
| 18 | Pazaryeri aktarımı | /pazaryeri | DOĞRULANAMADI |
| 19 | Yönetim | /yonetim | DOĞRULANAMADI |
| 20 | Kullanıcı ve rol yönetimi | /kullanicilar | DOĞRULANAMADI |
| 21 | Profil ve MFA | /profil | DOĞRULANAMADI |
| 22 | Cariler | /cariler | DOĞRULANAMADI |
| 23 | Ürünler | /urunler | DOĞRULANAMADI |
| 24 | Ana veri tanımları | /tanimlar | DOĞRULANAMADI |
| 25 | Stok | /stok | DOĞRULANAMADI |
| 26 | Stok ve ikmal planlama | /stok-planlama | DOĞRULANAMADI |
| 27 | Depo barkod sorgusu | /depo-barkod | DOĞRULANAMADI |
| 28 | Stok sayım ve fark onayı | /stok-sayim | DOĞRULANAMADI |
| 29 | Depolar | /depolar | DOĞRULANAMADI |
| 30 | Depo rafları | /raf-lokasyon | DOĞRULANAMADI |
| 31 | Toplama ve paketleme | /toplama | DOĞRULANAMADI |
| 32 | Lot transferleri | /depo-transfer | DOĞRULANAMADI |
| 33 | Teklifler | /teklifler | DOĞRULANAMADI |
| 34 | Siparişler | /siparisler | DOĞRULANAMADI |
| 35 | İrsaliyeler | /irsaliye | DOĞRULANAMADI |
| 36 | Faturalar | /faturalar | DOĞRULANAMADI |
| 37 | Satış iadeleri | /iadeler | DOĞRULANAMADI |
| 38 | Tahsilatlar | /tahsilatlar | DOĞRULANAMADI |
| 39 | Alış siparişleri | /satin-alma | DOĞRULANAMADI |
| 40 | Tedarik ve borç merkezi | /tedarik-merkezi | DOĞRULANAMADI |
| 41 | Teslim performansı | /teslim-performansi | DOĞRULANAMADI |
| 42 | Tedarikçi teklifleri | /tedarikci-teklifleri | DOĞRULANAMADI |
| 43 | Alış faturaları | /satin-alma/faturalar | DOĞRULANAMADI |
| 44 | Alış iadeleri | /satin-alma/iadeler | DOĞRULANAMADI |
| 45 | Bütçe ve mali kontrol | /butce-kontrol | DOĞRULANAMADI |
| 46 | Nakit akış planlama | /nakit-planlama | DOĞRULANAMADI |
| 47 | Kasa & Banka | /kasa | DOĞRULANAMADI |
| 48 | Döviz hareketleri | /doviz | DOĞRULANAMADI |
| 49 | Giderler | /giderler | DOĞRULANAMADI |
| 50 | Çek & Senet | /cek-senet | DOĞRULANAMADI |
| 51 | Sabit kıymetler | /sabit-kiymet | DOĞRULANAMADI |
| 52 | Amortisman cetveli | /amortisman-cetveli | DOĞRULANAMADI |
| 53 | Mizan | /muhasebe | DOĞRULANAMADI |
| 54 | Yevmiye | /muhasebe/yevmiye | DOĞRULANAMADI |
| 55 | Hesap planı | /muhasebe/hesap-plani | DOĞRULANAMADI |
| 56 | Muavin | /muhasebe/muavin | DOĞRULANAMADI |
| 57 | Döviz değerleme | /muhasebe/doviz-degerleme | DOĞRULANAMADI |
| 58 | KDV kapanışı | /muhasebe/kdv-kapanisi | DOĞRULANAMADI |
| 59 | e-Belgeler | /e-donusum | DOĞRULANAMADI |
| 60 | e-Dönüşüm ayarları | /e-donusum/ayarlar | DOĞRULANAMADI |

## İlk kaynak incelemesi

| Referans | EFE | Durum | Kaynak ve eksik |
|---|---|---|---|
| P01 | /urunler | KISMİ | record-screens.js, catalog-fns.js, master-data.server.js, ProductTrade; sınıflandırma/birim/barkod var; bağımsız alış KDV, grup çeşitleri, fiziksel alanlar ve ürün tipi eksik yazma sözleşmesi |
| P02 | /cariler | KISMİ | Aynı ortak kart; ödeme yöntemi/çoklu adres ve müşteri parametreleri eksik yazma sözleşmesi |
| P03/P04 | /faturalar /siparisler | KISMİ | Mevcut ticari akış var, tam başlık/satır alan ve eylem karşılaştırması açık |
| P05 | /crm | KISMİ | crm-visits.server.js ziyaret/görev, rut onayı ve sıra modelinin karşılığı doğrulanmadı |
| P06 | /urunler | KISMİ | product-trade.server.js fiyat önizleme ve fiyat kuralı, tam kampanya motoru doğrulanmadı |

Her satır için şartname §22'nin 20 kontrolü ayrı kabul gerektirir. Chrome ve üç çözünürlük NOT_RUN.

## Rota dosyaları

- src/routes/__root.jsx
- src/routes/_authed.jsx
- src/routes/_authed/alacak-risk.jsx
- src/routes/_authed/amortisman-cetveli.jsx
- src/routes/_authed/bayi-ayarlari.jsx
- src/routes/_authed/bayi.jsx
- src/routes/_authed/butce-kontrol.jsx
- src/routes/_authed/calisma-alani.jsx
- src/routes/_authed/cariler.jsx
- src/routes/_authed/cariler_.$partyId.jsx
- src/routes/_authed/cek-senet.jsx
- src/routes/_authed/crm.jsx
- src/routes/_authed/denetim.jsx
- src/routes/_authed/depo-barkod.jsx
- src/routes/_authed/depo-transfer.jsx
- src/routes/_authed/depolar.jsx
- src/routes/_authed/doviz.jsx
- src/routes/_authed/e-donusum.ayarlar.jsx
- src/routes/_authed/e-donusum.index.jsx
- src/routes/_authed/faturalar.jsx
- src/routes/_authed/giderler.jsx
- src/routes/_authed/iadeler.jsx
- src/routes/_authed/ik.jsx
- src/routes/_authed/index.jsx
- src/routes/_authed/irsaliye.jsx
- src/routes/_authed/kapasite.jsx
- src/routes/_authed/kasa.jsx
- src/routes/_authed/kullanicilar.jsx
- src/routes/_authed/muhasebe.doviz-degerleme.jsx
- src/routes/_authed/muhasebe.hesap-plani.jsx
- src/routes/_authed/muhasebe.index.jsx
- src/routes/_authed/muhasebe.kdv-kapanisi.jsx
- src/routes/_authed/muhasebe.muavin.jsx
- src/routes/_authed/muhasebe.yevmiye.jsx
- src/routes/_authed/mutabakat.jsx
- src/routes/_authed/nakit-planlama.jsx
- src/routes/_authed/pazaryeri.jsx
- src/routes/_authed/pos.jsx
- src/routes/_authed/profil.jsx
- src/routes/_authed/projeler.jsx
- src/routes/_authed/raf-lokasyon.jsx
- src/routes/_authed/raporlar.jsx
- src/routes/_authed/sabit-kiymet.jsx
- src/routes/_authed/satin-alma.faturalar.jsx
- src/routes/_authed/satin-alma.iadeler.jsx
- src/routes/_authed/satin-alma.index.jsx
- src/routes/_authed/satis-analizi.jsx
- src/routes/_authed/siparisler.jsx
- src/routes/_authed/stok-planlama.jsx
- src/routes/_authed/stok-sayim.jsx
- src/routes/_authed/stok.jsx
- src/routes/_authed/tahsilatlar.jsx
- src/routes/_authed/tanimlar.jsx
- src/routes/_authed/tedarik-merkezi.jsx
- src/routes/_authed/tedarikci-teklifleri.jsx
- src/routes/_authed/teklifler.jsx
- src/routes/_authed/temsilci-performans.jsx
- src/routes/_authed/teslim-performansi.jsx
- src/routes/_authed/toplama.jsx
- src/routes/_authed/uretim-maliyet.jsx
- src/routes/_authed/uretim.jsx
- src/routes/_authed/urunler.jsx
- src/routes/_authed/yonetim.jsx
- src/routes/api.purchase-export.js
- src/routes/login.jsx

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

URN-002: KISMİ; ProductTrade mevcut birim/barkod/fiyat/hareket sekmeleri, kart grupları ve ortak RecordScreen korunuyor; ürün temsilcisi aday kodu eklendi. CRM-002: KISMİ; Party ana verisi ve ekstre rotası mevcut, 24 hedef sekme tam bağlanmadı. SAT-003/004: KISMİ; OrderForm, onay ve kısmi sevk eylemleri mevcut. SAT-005/006: KISMİ; DeliveryNote listesi ve irsaliye faturalama eylemi mevcut. SAT-007/008: KISMİ; SalesInvoice listesi, döviz tahsilatı/değerleme, iptal/e-belge mevcut. FIN-008/009: KISMİ; Collection liste, ManualCollection ve FIFO/manuel dağıtım kodu mevcut. Alt ekran ve uçtan uca kabuller DOĞRULANAMADI.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

URN-002/CRM-002 kısa ad; SAT-003/005/007 ve FIN-008 liste kolonları; SAT-004/006/008 ve FIN-009 seçili kayıt satır görünümü. KISMİ aday, gerçek kabul yok. Alt ekranlar, bağımsız belge kartı ve ilişkili kayıt navigasyonu açık.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

| Ekran | Tasarım hedefi | Aday işlenen iş | Açık fark / doğrulama | Kabul |
|---|---|---|---|---|
| SAT-003 Sipariş | Cari, temsilci, tarih, kaynak belge, durum; 18 tasarım kolon kaydı | Şirket ve rol kapsamlı tüm sayfalarda arama, tek sütun filtre/sıralama, CSV | Temsilci ve birleşik tarih/kaynak filtreleri, tasarım kolonlarının anlamı ve gerçek görsel yoğunluk | AÇIK / NOT_RUN |
| SAT-005 İrsaliye | Cari, temsilci, tarih, kaynak belge, durum; tarih/fatura | Sunucu arama/filtre/sıralama, CSV; depo rolü maskesi | Temsilci, birleşik filtreler, görsel karşılaştırma ve gerçek belge geçişleri | AÇIK / NOT_RUN |
| SAT-007 Fatura | Cari, temsilci, tarih, kaynak belge, durum; tahsil/iade | Sunucu arama/filtre/sıralama, CSV; fatura özel alan maskesi korunur | Temsilci, birleşik filtre, kaynak belge navigasyonu ve ekran yoğunluğu | AÇIK / NOT_RUN |
| FIN-008 Tahsilat | Cari, hesap, para birimi, tarih, durum; dağıtılmamış | Sunucu arama/filtre/sıralama, CSV; yöntem etiketli arama | Hesap ve para birimi alanlarının gerçek kaynak/iş kuralı eşlemesi, çoklu filtre ve görsel karşılaştırma | AÇIK / NOT_RUN |

Kullanıcı ek kabul emri: Her tamamlanan ekran ayrı ayrı kullanıcıya sunulur; gerçek Panorama referansı ve çalışan EFE ERP ekran görüntüsü yan yana, yerleşim ve doluluk, alan/kolon/sekme/buton/iş kuralı/rol/API/veri bağlantısı farkları, gerçek sentetik kabul testleri ile. Eksik veya doğrulanamayan işlev kapanmadan, hedef ekran eşdeğerliği ve çalışan ekran görüntüsü kanıtlanmadan PASS/TAM yok. Özgün EFE ERP varlıkları ve daha gelişmiş işlevler korunur. Prototip veya tasarım dosyası çalışan ekran kanıtı değildir.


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

Tüm ekranlar AÇIK; çalışan görsel ve Panorama karşılaştırması yapılmadı.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

| Ekran | Panorama tasarım hedefi | Aday kod | Açık fark |
|---|---|---|---|
| CRM-004 Mali bilgiler | Vergi, ödeme yöntemi, döviz, vade, kredi limitleri, risk katsayıları, iskonto | Seçili cari mali özet paneli | Mali ana veri düzenleme alanlarının tamamı ve kurallar |
| CRM-015 Cari ekstre | Tarih, belge, açıklama, borç, alacak, bakiye | Mevcut yetkili ekstre ekranına bağlantı | Kart içi ekstre sekmesi ve görsel kabul |
| CRM-016 Açık faturalar | Fatura, tarih, vade, toplam, tahsil, kalan | Gerçek belge bakiye detayları, vade filtresi, sayfalama, İzle | Tam belge kartına doğrudan geçiş, görsel kabul |
| CRM-017 Risk ve limit | Bakiye, açık sipariş riski, gecikmiş borç, kredi/kullanılabilir limit | Mevcut alacak motoruyla seçili cari özeti | Muhasebe bakiyesi, teminat/çek riski, diğer risk kuralları ve görsel kabul |
| CRM-018 Borç yaşlandırma | Vade aralığı, belge sayısı, borç, alacak, kalan | Altı vade dilimi, tutar ve belge sayısı, İzle | Muhasebe mutabakatı, görsel kabul |

Tüm ekranlar AÇIK; gerçek görsel kabulü yok.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

| Ekran | Aday geliştirme | Açık fark |
|---|---|---|
| CRM-015 Cari ekstre | Seçili cari kartında dönem filtresi, tarih/belge/açıklama/borç/alacak/bakiye ve vade, devir ve kapanış, İzle, CSV | Gerçek kaynak belge kartına geçiş, server pagination, muhasebe mutabakatı ve görsel kabul |
| CRM-016 Açık faturalar | Ortak vade sınıflandırması | Tam belge kartına geçiş ve görsel kabul |
| CRM-017 Risk ve limit | Ekstre ile güncel alacak yaşlandırması ortak vade kuralları | Teminat ve risk katsayıları, muhasebe bakiyesi ve görsel kabul |
| CRM-018 Borç yaşlandırma | Hatalı/eksik vade için ayrı belirsiz dilimi; ekstre raporunda aynı altı dilim | Uçtan uca mali test ve görsel kabul |
| CRM-004 Mali bilgiler | Mevcut vergi, vade ve limit alanları korundu | Ödeme tercihi, varsayılan döviz, çek vadesi, risk katsayıları ve iskonto için işlevsel entegrasyon açık; sahte alan eklenmedi |

Tüm ekranlar AÇIK; ekran kabulü yok.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

| Ekran | Panorama gereksinimi | Aday geliştirme | Açık fark |
|---|---|---|---|
| CRM-004 | Döviz türü, ödeme şekli, standart iskonto | Party kartında üç doğrulanan tercih, admin kayıt ve temizleme (iskonto için sıfır) | İzin verilen yöntemler, çek vadesi, teminat/risk katsayıları, cari muhasebe hesabı, mükellefiyet tipi ve görsel kabul |
| SAT-004 | Müşteri seçimi ile fiyat/iskonto/döviz | Sipariş formunda otomatik döviz/iskonto, müşteri değişiminde eski fiyat ve kural sıfırlanır, sunucu eksik iskontoda cari tercihini uygular | Teklif/POS/bayi/mobil tüm kanallar, ödeme tipi/planı, vade/adres ve tam belge kartı |
| FIN-009 | Müşteri ödeme yöntemi, kasa/banka, eşleştirme | Yetkili ayrı API ile TL manuel tahsilat formuna yöntem ön seçimi | Gerçek hesap seçimi, izinli ödeme yöntemleri politikası, çek/senet, döviz tahsilatı, tüm kart/görsel kabul |

TAM yok; gerçek ekran karşılaştırması açık.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

| Ekran | Tasarım referansı | Aday geliştirme | Açık fark |
|---|---|---|---|
| CRM-005 Adresler | Adres tipi, adres, il, ilçe, varsayılan, durum | Çoklu teslimat adresleri, adres adı, açık adres, ülke/il/ilçe/posta kodu, varsayılan ve aktif/pasif | Ayrı adres tipi, mahalle, sevk gün/sıra ve resmi görsel karşılaştırma |
| CRM-006 Yetkili kişiler | Ad soyad, görev, telefon, e-posta, birincil | Ayrı kişi kayıtları; tüm referans kolonları, aktif/pasif, Yeni/Düzenle | Rol ayrıntıları, kart içi tam düzen ve gerçek görsel/HTTP kabulü |
| SAT-004 Sipariş | Müşterinin varsayılan sevk adresi | Etkin teslimat adresi seçimi; gerçek sunucu doğrulaması, kayıt anı kopyası | Adres tipi, diğer sipariş kanalları/görsel kabul |
| SAT-006/008 İrsaliye/fatura | Adres ve kaynak belge sürekliliği | Sipariş adres kopyasının sevk ve iki faturalanma yoluna aktarılması; ilgili belge detayında gösterim | Gerçek işlem zinciri kabulü; e-irsaliye XML ve sevk operasyonlarının tam eşlemesi |

Kesin ekran kabulü yok; tüm satırlar KISMİ/DOĞRULANAMADI.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

| Ekran | Tasarım referansı | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-007 Depo bazlı stok | Depo, raf, birim, fiziki, rezerve, kullanılabilir | Gerçek lot bakiyelerinden depo/raf özetleri, bloke ve SKT geçmiş, etkin ana depo satışa uygun miktar, negatif lot; ürün toplamında açık sipariş rezervasyonu ve serbest stok | Depo/raf bazında rezervasyon tahsisi mevcut motorda yok; uydurulmadı. Görsel ve gerçek store kabulü açık |
| URN-008 Stok hareketleri | Tarih, belge, tür, depo, birim, giren, çıkan, kalan | Mevcut stok hareketi sekmesi korundu, kullanıcı kapsamlı cache | Hareket başına kalan, giren/çıkan ayrı kolonlar, gerçek kaynak belge geçişleri |
| URN-011 Seri/lot | Tarih, belge, depo, seri, lot, SKT, miktar | Ürün/şirket kapsamlı sorgu, seri/lot/raf/tarih/miktar, arama, sayfalama ve İzle | Kaynak belge açma ve gerçek ekran/SQL entegrasyon testi |
| URN-017 Maliyet geçmişi | Tarih, kaynak belge, depo, birim maliyet, döviz | Kayıtlı hareket maliyeti TL ve güncel avgCost; sorgu, arama ve sayfalama | Kaynak döviz ve tarihsel ağırlıklı ortalama; mali mutabakat ve görsel kabul |
| URN-003/006 Genel/vergi | Kimlik, ek birim bilgileri ve ayrıntılı vergi | Önceki alanlar ve fiyat/barkod motoru korundu | Diğer alanlar ve vergi işlem kuralları açık |

Tüm ekranlar KISMİ/DOĞRULANAMADI. TAM kabul yok.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

| Ekran | Panorama tasarım hedefi | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-012 Muadiller | Ürün kodu, ad, eşdeğer kod, birim, durum | Yönlü, aynı temel birimde muadil tanımı, etkin/pasif, açıklama ve İzle | Onay/teknik uygunluk ve otomatik ikame politikası, gerçek ekran kabulü |
| URN-013 Reçete | Revizyon, bileşen, miktar, birim, fire | Mevcut BillOfMaterials revizyonu, çıktı miktarı, bileşen ve alt reçete kimliği | Fire, çok seviyeli açılım, kaynak reçete kartına geçiş ve görsel kabul |
| URN-015 Tedarikçiler | Tedarikçi, ürün kodu, birim, termin, durum | Kesin alış faturalarından tedarikçi geçmişi ve mevcut sözleşme satırları, termin, fiyat revizyonu, kalan taahhüt | Ayrı tedarikçi ürün kodu/birimi, onaylı tedarikçi ana verisi, kaynak kart navigasyonu ve görsel kabul |
| URN-014 Depozito | Depozito kodu, ürün, birim, miktar, tutar | Bu turda değiştirilmedi | Depozito stok, iade ve muhasebe iş kuralları |

Tüm ekranlar KISMİ veya EKSİK. TAM kabul yok.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

| Ekran | Şartname hedefi | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-003 Genel bilgiler / birimler | Ölçüler, ağırlık, ambalaj, içerik ve hacim | Temel birim için mm/g/ml alanları, dış ölçü hacmi L olarak hesaplanır; eksik ölçü bilinmiyor, düzenleme ve kart özeti | Alternatif birim bazlı fiziksel ölçüler, paket/koli/palet katsayıları, diğer kimlik alanları ve görsel kabul |
| URN-015 Tedarikçiler | Tedarikçi ürün kodu, birim, termin, durum | Ayrı ProductSupplier ana verisi, şirket/cari kapsamı, kod ve çift tekilliği, etkinlik, temel birim ve tahmini termin | Tedarikçi alternatif birimi, onay akışı, bağımsız tedarikçi politikası ve görsel kabul |
| Alış siparişi ve alış faturası | Bağlı ticari ürün bilgisi | Sipariş satırına sunucuda supplier_product_snapshot; mevcut fatura satırı kopyalama akışı ve detay alanları | Gerçek sipariş/fatura işlem zinciri testi; tedarikçi koduyla arama ve çıktı |
| URN-014 Depozito | Depozito kodu, miktar, tutar, stok/iade/mali ilişkiler | Değiştirilmedi | Tam depozito hareket ve muhasebe motoru |
| URN-006 Vergiler | Ayrıntılı vergi ve ticari özellikler | Mevcut işlev korunur | Vergi motoru ve ürün tipi iş kuralları |

TAM kabul yok.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

| Ekran | Panorama tasarım hedefi | Aday geliştirme | Açık fark |
|---|---|---|---|
| URN-004 Birimler ve barkodlar | Ana/alternatif birim, çevrim, barkod, ağırlık, paket/koli/palet | Alternatif birim başına bağımsız en/boy/yükseklik, brüt/net ağırlık, net içerik, ambalaj ve hesaplanan dış hacim; mevcut çevrim ve barkod bağlantıları korunur | Paket/koli/palet hiyerarşisinin ayrı ilişkileri, alternatif birimli satış/sevk ve kaynak belge testleri, gerçek görsel kabul |
| URN-020 Denetim geçmişi | Tarih/saat, kullanıcı, işlem, eski/yeni değer, gerekçe | Gerçek audit_log, seçili ürün ve izinli bağlantılı ana veri, işlem filtresi, 50 satır cursor, alan farkları ve mevcut gerekçe | Tüm alanların açıklama rehberi, tarih filtresi, tüm işlem türleri, tam yetki/HTTP ve gerçek görsel kabul |
| CRM-026 İşlem geçmişi | Tarih/saat, kullanıcı, işlem, eski/yeni değer, gerekçe | Mevcut cari/adres/kişi ve seçili ticari tanım geçmişi, özel kişisel alanların değerleri maskeli | Tüm ticari hareketler ayrı sekmelerde, tüm alanlar ve gerçek ekran kabulü |

Tüm ekranlar KISMİ/DOĞRULANAMADI, TAM yok.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

| Ekran | Kaynak değişikliği | Görsel ve kabul |
|---|---|---|
| SAT-004 Satış siparişi | Alternatif birim seçimi, kullanıcı katsayı teyidi, temel miktar, birime ait liste fiyatı, kayıpsız TL dönüşüm ve kaynak birim kopyası | KISMİ; gerçek ERP ve resmi Panorama görseli bu tur alınmadı |
| SAT-006 İrsaliye | Kaynak sipariş birim snapshot, sevk miktarı temel birim | KISMİ; gerçek zincir ve görsel NOT_RUN |
| SAT-008 Fatura | Kaynak sipariş birim bilgisi ve temel miktar; mevcut faturalama motoru | KISMİ; kısmi fatura/iade/muhasebe kabulü NOT_RUN |
| URN-004 | Önceden tanımlı etkin alternatif birimler seçilebilir | KISMİ; gerçek ekran NOT_RUN |
Tasarım kataloğu: design/panorama-ekran-katalogu dalındaki URN-004 ve SAT-004/006/008 EKRAN_TASARIMI.png; yalnız tasarım çizimi. Geliştirme dalında mevcut PNG/JPG/WebP ekran kanıtı bulunmadı.

### Zorunlu ekran görseli teslimi — kullanıcı talimatı, 6 Aralık 2026
Her geliştirme tesliminde ve her tamamlanan ekranda kullanıcıya gerçek çalışan EFE ERP ekran görüntüsü ve erişilebilen resmi Panorama referans ekran görüntüsü yan yana veya ayrı eşleştirilmiş bağlantılarla paylaşılır. Ekran ID, çözünürlük, kaynak commit, rota, test ortamı ve çekim tarihi belirtilir. Alanlar, kolonlar, butonlar, sekmeler, ekran doluluğu, veri/API bağlantısı, yetki ve iş kuralları ile test kanıtı karşılaştırılır. Görseller audit/evidence altında sürüme özel saklanır; gerçek işletme verisi veya sırlar gösterilmez. Resmi referans erişilemiyorsa veya gerçek ERP ekranı çalıştırılamıyorsa durum açıkça DOĞRULANAMADI olarak kaydedilir. Tasarım kataloğu çizimleri gerçek ekran görüntüsü yerine geçmez. KISMİ veya NOT_RUN ekranı tamamlandı/PASS olarak gösterme. Her teslimin kullanıcıya gösterilen sonucunda görsel teslim durumu mutlaka yer alır.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

| Ekran | Referans kapsamı | Bu tur kaynak geliştirmesi | Açık fark / kabul |
|---|---|---|---|
| SAT-004 Sipariş | Çok sütunlu başlık, birim/fiyat/stok, sonuç paneli | Önceki alternatif birim ve fiyat doğrulama korunur; gerçek store zincir testi yazıldı | Ayrıntılı başlık, birim fiyat hassasiyeti, dip iskonto, ödeme/vade, hızlı giriş, tam UI; KISMİ |
| SAT-006 İrsaliye | Kısmi sevk ve belge bağlantısı | Temel birim miktarı ve kaynak sipariş snapshot korunur; yeni bütünleşik test | Resmi satış irsaliyesi görseli ve gerçek sevk kabulü eksik; KISMİ |
| SAT-008 Fatura | Belge, birim, vergi, tutarlar, toplamlar | Kısmi fatura tutarı ortak sabit nokta fonksiyonuyla dağıtılır | Çoklu iskonto, ödeme planı, çıktı/e-belge, gerçek muhasebe ve görsel kabul; KISMİ |
| SAT-010 İade | Birim, iade nedeni, kaynak, miktar, vergi, sonuç | Kaynak sipariş birimi kopyası, temel iade miktarı etiketi, ilişkili iade satır ayrıntısı; kümülatif tutar kontrolü | Sağlam/bozuk ayrımı, parametrik iade nedeni, ayrı depo seçimi, kapsamlı form ve gerçek görsel; KISMİ |
| FIN-009 Tahsilat | Cari, tutar, yöntem, fatura eşleştirmesi | Yeni gerçek store senaryosuna kısmi tahsilat ve yevmiye mutabakatı dahil | Gerçek test NOT_RUN; KISMİ |

Resmi Panorama kılavuzunda 6 Aralık 2026 tarihinde doğrulanan görsel kaynaklar (yayımlanan eski ekran görüntüleri, canlı Panorama oturumu değildir):
- SAT-004: https://yardim.univera.com.tr/Help/tr-TR/Siparis2.html ; başlık/detay https://yardim.univera.com.tr/Help/tr-TR/lib/NewItem2084.png ; sonuç https://yardim.univera.com.tr/Help/tr-TR/lib/NewItem2085.png
- SAT-008: https://yardim.univera.com.tr/Help/tr-TR/Fatura1.html ; başlık/detay https://yardim.univera.com.tr/Help/tr-TR/lib/2022-12-14_17h04_29.png ; sonuç https://yardim.univera.com.tr/Help/tr-TR/lib/2022-12-14_17h04_45.png
- SAT-010/011: https://yardim.univera.com.tr/Help/tr-TR/IadeFaturasiSaglam.html ; kılavuzdaki başlık/detay https://yardim.univera.com.tr/Help/tr-TR/lib/2022-12-16_15h56_4243.png ; görselin altındaki oluşturulma yeri iade irsaliyesi olarak göründüğünden fatura ve irsaliye görsel ayrımı kesin doğrulanamadı.
- SAT-006: katalog yolu PANORAMA_TASARIM/05_SATIS/SAT-006_SATIS_IRSALIYELERI_BELGE_KARTI/EKRAN_TASARIMI.png (design/panorama-ekran-katalogu); bu bir tasarım çizimidir, resmi satış irsaliyesi görseli bu tur alınmadı.
EFE ERP gerçek çalışma zamanı görüntüsü: NOT_RUN. Tam checkout ve kilitli bağımlılık ortamı yok; mevcut çalışma ortamı Node 22.16.0, proje >=22.22.0 gerektiriyor. Chromium mevcut olması tek başına ekran kabulü değildir. Üretim ortamına bağlanılmadı.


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


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

CRM-004 mali bilgiler: nakit/havale/kart TL tahsilat izinleri ve varsayılan uyumluluğu. FIN-009 manuel tahsilat: yalnız izinli yöntemler, sunucu kontrolü. FIN-013 POS: ödeme tutarı pozitif olan yöntemler sipariş açılmadan doğrulanır. CRM-026: üç izin alanı denetim görünümünde. CRM-002 cari kartta düzenleme. Tümü KISMİ, gerçek ekran kabulü yok. Döviz, çek/senet ve iade yöntemleri bu politika kapsamı dışında; eski kayıtlarda varsayılan izinli. Tüm izinler kapatılabilir (varsayılan boş olmalı).
Sayım: 39/446 doğrudan kısmi; 0 kesin; 407 diğer. Tam satır listesi PANORAMA_TOPLU_IS_LISTESI.md.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

Toplu paket 45 URN +43 CRM. 38/88 birikimli kısmi, 50 diğer. Yeni 11 hedef: URN-001, URN-024, URN-027, URN-028, URN-044, CRM-001, CRM-003, CRM-008, CRM-030, CRM-031, CRM-032. 50/446 genel birikimli kısmi, 0 kesin. 88 satır ve kalan iş PANORAMA_PAKET_01_URUN_CARI.md.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

URN-001 ve CRM-001: 0–5 VE koşulu, kayıtlı görünüm, sunucu sayım ve filtreli dışa aktarım kriteri adaylandı. /tanimlar ortak bileşen etkisi ayrı ekran sayılmadı. Bu iki hedef zaten kısmi: 38/88 ve 50/446 değişmedi; 0 kesin. Görseller ve üç çözünürlük kabulü NOT_RUN.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

URN-001/CRM-001: kolon sırası, genişlik, gizleme, sol sabitleme, kayıtlı görünüm ve satır çift tıklamasıyla detay adaylandı. İki hedef zaten KISMİ: 38/88, 50/446 değişmedi. Gerçek tarayıcı/ekran ve tam kart bağlamı NOT_RUN.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

URN-001/CRM-001 çoklu seçim ve ön inceleme/toplu sınıflandırma kaynak adayları. Zaten kısmi iki hedef; 38/88 paket, 50/446 genel değişmedi, 0 kesin. Gerçek ekran kabulü NOT_RUN.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

URN-002/CRM-002 kart bağlamı: ayrı izinli belge sekmeleri; ürün alış/satış geçmişinde ürün id bazlı izinli kalem görünümü. Mevcut kayıtlar/işlevler korunur. Kesin kabul yok; önceki kısmi 50/446 ve 38/88 sayımları ihtiyatlı biçimde korunur; alt ekran envanter eşleştirmesi ayrıca yapılacak.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Ürün/cari ilişkili belge görünümü ile alış siparişi, faturası, iadesi ve muhasebe fişi kaynak bağlantıları güçlendirildi. 0 yeni benzersiz hedef sayıldı: 38/88, 50/446 kısmi; 0 kesin. Tarayıcı/görsel kabul açık.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Mevcut kısmi ürün/cari ve belge ekranlarının kaynak ilişkileri ilerletildi; ayrı yeni ekran sayılmadı. 38/88 paket kısmi, 50/446 genel kısmi, kesin 0. Görsel/tarayıcı kabul açık.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

Mevcut ürün/cari/finans belge ilişkileri güçlendirildi; yeni benzersiz ekran sayılmadı. 38/88 paket, 50/446 genel kısmi, kesin 0. Gerçek ekran kabulü açık.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Mevcut kısmi kart ve finans bağlantıları ilerletildi. Yeni benzersiz ekran sayılmadı: 38/88 paket, 50/446 genel kısmi; kesin 0. Gerçek ekran kabulü açık.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Mevcut kısmi cari mali bilgiler, risk, açık fatura ve yaşlandırma işlevleri ilerletildi; 38/88 paket, 50/446 genel kısmi, 0 kesin. Yeni benzersiz ekran sayılmadı.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Mevcut kısmi cari ekstre işlevi ilerletildi; yeni benzersiz ekran sayılmadı. 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Mevcut cari kartı hedefi ilerletildi, yeni benzersiz ekran sayılmadı. 38/88 paket ve 50/446 genel kısmi, kesin 0. Gerçek ekran kabulü açık.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

Mevcut ürün kartı birim/ambalaj işlevi ilerletildi; yeni benzersiz ekran sayılmadı. 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Mevcut kısmi ürün kartı kapsamı ilerletildi; yeni benzersiz ekran sayılmadı. 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

Mevcut ürün ve ticari belge ilişkisi ilerletildi; yeni benzersiz ekran sayılmadı. 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Önceden kısmi ekranlarda ek doğrulama. 38/88 paket, 50/446 genel kısmi; kesin 0.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Mevcut kısmi cari ve ürün ilişki hedefleri ilerledi. Yeni benzersiz ekran sayılmadı: 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Mevcut kısmi cari kart kapsamı ilerletildi. Yeni benzersiz hedef sayılmadı: 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Mevcut kısmi cari/ürün bağlantısı ilerledi; yeni benzersiz hedef yok. 38/88 paket, 50/446 genel kısmi, kesin 0.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Mevcut kısmi hedefler ilerletildi. 38/88 paket, 50/446 genel kısmi; kesin 0. Ekran kabulü açık.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Ürün kartı tür sınıflandırması ve depozito rehber altyapısı KISMİ. Yeni benzersiz ekran sayılmadı; önceki 38/88 paket, 50/446 genel kısmi; kesin 0.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Bağımsız depozito iade taslak listesi/başlık/satır ekranı adaylandı, KISMİ. Mevcut envanter eşleştirmesi yeniden sayılmadı: önceki 38/88 paket, 50/446 genel kısmi, kesin 0; yeni ekran hedef kimliği kesinleştirilmeli.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Mevcut kısmi depozito iade taslağı ilerletildi; önceki sayım 38/88 paket, 50/446 genel kısmi, kesin 0. Yeni sayım yapılmadı.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Mevcut kısmi ekran ilerletildi; önceki 38/88 paket, 50/446 genel, kesin 0; yeni sayım yok.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Mevcut kısmi ekran ilerledi. Önceki 38/88 paket, 50/446 genel kısmi; kesin 0. Yeni sayım yapılmadı.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Mevcut kısmi ekran geliştirildi. Önceki sayım 38/88 paket, 50/446 genel, kesin 0; yeni sayım yapılmadı.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Bağımsız depozito iade taslak başlığı: seçili müşterinin sevkiyat adresi ve ödeme varsayılanı, KISMİ. Tam mali belge ve gerçek görsel kabul açık.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

Depozito iade başlığı: hareket tipi katalog seçimi ve planlanan banka/POS hesabı; KISMİ. Ayrı banka kartı, DBS tanımları, kesin belge ve görsel açık.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Depozito iade başlığına sevk tarihi ve üretici seçimi; ürün rehberi, toplu kod/barkod, iade depo ürünleri ve kayıt doğrulaması üretici kapsamlı. KISMİ.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Banka ana veri kartı, hesap bağlantı paneli, depozito iade banka seçimi. KISMİ; tarayıcı kabulü yok.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Müşteri–banka hesap atamaları listesi, müşteri arama/sayfalama, hesap/yöntem/gerekçe seçimi, etkinleştirme/pasifleştirme. KISMİ, gerçek ekran karşılaştırması NOT_RUN.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

B01 9 mevcut liste ekranı sunucu grid'i/CSV ortaklaştırması; diğer RecordScreen kullanan ekranlara kolon düzeni ve çift tıklama. KISMİ, gerçek ekran kabulü yok. 446 hedef 32 paket halinde listelendi.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

16 ek sunucu liste profili için birleşik filtre, kaydedilen görünüm ve aynı kapsam CSV; mevcut 3 ana veri profiliyle toplam 19 model. KISMİ, UI kabulü bekliyor. Yeni ekran sayımı yok.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

T01 kaynak kapsamı ORG-002, ORG-003, ORG-004, ORG-005, ORG-007, ORG-009, ORG-010, ORG-013, ORG-014, ORG-016: 10 katalog hedefi yeni KISMİ kaynak adayı. Mevcut ORG-001, ORG-006, ORG-008, ORG-011, ORG-012, ORG-015 için yeni çalışma alanından bağlantı, ayrı yeni kabul yok. ORG-017 organizasyon parametreleri açık. Banka/işletme şube referans ayrımı. Gerçek ekran kabulü NOT_RUN.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

T02 URN-001–015 15 hedef incelendi. Önceden var olan alış/satış geçmişi ve diğer işlemler korunur, 12 bağımsız ürün paneli ortak bileşenlerle erişilir. URN-006 mevcut ortak KDV ve GTİP görüntüsü; ayrı alış/satış KDV ve özel vergi motoru açık. KISMİ, kesin kabul yok.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

URN-021–029 için ortak kaynak çalışma alanı, 9 tür (seviyeli 1/2 ayrı, ürün sorumlusu dahil) ve dinamik grup paneli, ilişkili ürünler ve denetim. URN-017/020/030 mevcut işlevler korunur. URN-016/018/019 açık. 15 hedef incelendi, tam ekran kabulü yok.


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
URN-045 ürün performansında geniş CSV, veri durumu ve etkinlik kolonları; hareket defterinde Detay paneli geri geldi. Görsel kabul NOT_RUN.
B11 gerçek kabul 345/345 PASS; B11.1 yeni CI NOT_RUN. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Şema 054, kesin tamamlanan ekran sayısı yeniden sayılmadı.


## B11.2 — 7 Aralık 2026
B11.1 yerel 345/345, lint/build PASS; HTTP FAIL (CSV başlığının tırnaklı biçimi test beklentisiyle uyuşmadı). B11.2 test beklentisi ve hareket defteri tarih/CSV regresyonu güncellendi; üretim kaynak kodu, menü, ekran, alan, yetki ve iş kuralı değişmedi. Yeni CI ve görsel kabul NOT_RUN. Önceki kapsam sınırlamaları geçerli. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — Günlük / aylık satış kırılımı
Ekran ID: ProductSalesPeriodReport. Tarih aralığı zorunlu; günlük/aylık gruplama seçimi; cari, belge anı temsilcisi ve ürün bazında satır; satış/iade/ters kayıt/iptal/net satış miktarı, TL matrah, kayıtlı maliyet, brüt kâr ve marj; eksik tarih/kaynak/maliyet/tutar/miktar uyarıları; sunucu taraflı filtre/sıralama/sayfalama ve CSV. Durum KISMİ: kod ve test adayı eklendi, CI bekleniyor; Panorama'nın tüm kriter/Excel gruplama özellikleri ve 1366×768, 1440×900, 1920×1080 gerçek ekran eşleşmesi NOT_RUN.


## B11.3 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 2d640198dd47a80d33c0797da42718e5f7b455f4. GitHub Actions run 47721126608 / job 146308797885: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık ProductSalesPeriodReport kod ve test kabulü başarılıdır. Şema 054 değişmedi, migration yok. Resmî Panorama 5934 referansında bulunan bütün kriterler ve Excel (Gruplu) birebir karşılanmadı; durum KISMİ. Tarayıcı görselleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
ProductSalesPeriodReport kod ve CI kabulü PASS; ekran işlevsel kabulü KISMİ. Görsel kanıt alınmadığı ve Panorama'nın tam kriter/Excel (Gruplu) eşdeğerliği tamamlanmadığı için TAM yapılmadı.


## B11.4 — seçilebilir gruplama (7 Aralık 2026)
5934 Günlük Satış Raporu resmî kılavuzundaki "Gruplama" kriterine karşılık ProductSalesPeriodReport'e seçim eklendi: detay (cari×temsilci×ürün), yalnız ürün, yalnız cari, yalnız temsilci, cari×ürün, temsilci×ürün, cari×temsilci. Seçilmeyen boyutlar "Tüm cariler/temsilciler/ürünler" olarak sunulur; dönem anahtarı her zaman korunur. Aynı filtre ve gruplama CSV aktarımına taşınır. Parametre yalnız bu raporda kabul edilir; geçersiz değer ve diğer entity kullanımı reddedilir. B11.3 taban kabulü 346/346 PASS; B11.4 yeni CI NOT_RUN. Resmî referans: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Excel (Gruplu), diğer Panorama kriterlerinin tümü ve gerçek ekran görüntüsü hâlâ KISMİ/NOT_RUN.
B11.4 kod adayı; grup seçeneklerinin tüm kombinasyonları ve CSV/HTTP CI doğrulaması bekleniyor. Görsel kabul NOT_RUN; ekran TAM değil.


## B11.4 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 734a2b24e0d27b2590ad36811683379bb2f62f36. GitHub Actions run 47721869156 / job 146311124527: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri CI kabulünden geçti. Şema 054 değişmedi, migration yok. Panorama'nın tüm filtreleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek tarayıcı görüntüleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
B11.4 gruplama seçenekleri ve testleri PASS; ekran işlevsel kabulü KISMİ. Gerçek tarayıcı görüntüsü ve Panorama birebir görsel karşılaştırması yapılmadığı için TAM değil.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
B11.5 kod/CI kabulü PASS; ekran işlev kapsamı KISMİ. Gerçek tarayıcı ekran görüntüsü ve Panorama görsel eşleştirmesi NOT_RUN.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
B11.6 dışa aktarım kod/CI kabulü PASS; ekranın Panorama ile görsel kabulü NOT_RUN ve genel ekran kapsamı KISMİ.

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


## B11.35 — 8 Aralık 2026, günlük sevkiyat / çok müşterili yükleme hazırlığı
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Pasif durağın eski gömülü durağa geri dönüşü ve genel/adresli duraklarda mükerrer sipariş engellendi. Yetkili `getRouteVehicleLoadPreview` API seçili 1–100 farklı siparişi günün uygun rotasına bağlar; kalan miktarları ürün bazında birleştirir, sipariş/satır/durak bağlantısını korur, açık manifestosu olan siparişleri reddeder. FEFO, kaynak stok, araç/sürücü ve kapasite kontrolleri uygulanır. Önizleme stok veya manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Önceki düzeltme 40b4943: 384/384 PASS. Şema 060 değişmedi. Main/canlı/deploy korunur. Açık: fiili çok siparişli manifesto, sevk, teslimat, iade/maliyet mutabakatı; Chrome ve Panorama görsel kabulü NOT_RUN. Ekran TAM değildir.
