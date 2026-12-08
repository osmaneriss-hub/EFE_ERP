# EFE ERP değişiklik geçmişi

Bu dosya B05 itibarıyla ayrı tutulur. Önceki sürüm ve teslim kayıtları DEVIR.md ve Git geçmişindedir.

## B05 / T03 — 7 Aralık 2026

- Ürün grupları ve tanımlar çalışma alanı, 9 tür, dinamik grup, ilişkili ürün ve denetim.
- Seviyeli grup 1/2 için ürün ilişkileri, kapsamlı liste/CSV, doğrulama ve 3 yeni SQLite testi.
- Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738; gerçek CI sonucu test kanıtında, görsel kabul açık.

## B05 — gerçek teknik kabul sonucu (7 Aralık 2026)

Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738, GitHub Actions run 47708028924/job 146266955981: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708028924 . Gerçek job logu doğrulandı: 334/334 yerel test PASS, 0 FAIL, 0 SKIP. Üç yeni ürün tanımı testi 285–287 PASS. Lint PASS, üretim derlemesi PASS, mevcut HTTP regresyon kabulü 1/1 PASS. Yeni ekrana özel HTTP/tarayıcı senaryosu yok; gerçek ekran ve Panorama karşılaştırması NOT_RUN. Önceki 60/446 genel, 38/88 ürün/cari kısmi sayımı korunur; kesin 0. Ana dal ve canlı veri korunur.


## B06.1 — Ürün bileşim bütünlüğü adayı (7 Aralık 2026)

Taban `7e21bfbcc8f3a707b7d955f7cebc943b427b62f9`; dal `development/panorama-ilk-toplu`. B05 gerçek CI 334/334, lint/build/HTTP PASS. B06.1: bağlı karma koli/depozito tanımları varken temel birim değişikliği (pasif tarihçe dahil) engellenir; etkin kesirli bileşen miktarı zorunlu seri takibine geçişi engeller. Şirket kapsamı mevcut store üzerinden korunur; kaynak ilişki satırları değiştirilmez. İki yeni SQLite regresyon senaryosu mevcut test dosyasına eklendi. B06.1 CI ve görsel kabul NOT_RUN; beklenen yerel 336, kesin ekran tamam sayısı artmadı. Şema 053, migration yok, main ve canlı veri korunur, ara kurulum yok. Resmi referans https://yardim.univera.com.tr/Help/tr-TR/Urun.html ürün tipi, birim, karma koli ve depozito işlevlerini doğrular; bu bütünlük kilitleri EFE'nin özgün güvenli tasarım kararıdır. B06'nın barkod/ambalaj, ürün özellik/eşdeğer, demirbaş/hizmet/rakip, fiyat ve rapor kapsamı halen açık; mevcut modüllerle ekran bazında karşılaştırılacak. Kanıt: audit/evidence/PANORAMA_B06_1_TEST.md.


## B06.2 / T04 — 7 Aralık 2026
Kaynak 89c707091e08330a416ec99e1273b5e020102a74. /urunler mevcut rota 15 sekmeli çalışma alanına genişletildi. URN-031–045 katalog referansları incelendi; 13 resmi eşleşme doğrulanamadı, 041/042 Fiyat.html bağlantısı kayıtlı, dış sayfa ve gerçek ekran görseli bu tur doğrulanmadı. Barkod/ambalaj/fiyat/hareket/muadil mevcut ürün panelleri, tür bazlı depozito/karma koli/paket/hizmet/demirbaş/rakip listeleri, fiziksel özellikler, toplu sınıflandırma ve stok incelemesi. Tür kapsamı sunucu ve CSV'de admin ve izinli tür listesi ile sabit. CSV ürün kartı, alt kayıt satırları değil. Dinamik özellik, alt kayıt genel listesi, ana ürün depozito ilişkisi sorgusu ve tam raporlar açık. Yeni SQLite test ve teknik CI NOT_RUN; beklenen 337. Görsel/üç çözünürlük NOT_RUN. Önceki 336/336 gerçek kabul https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 değişmedi. Main ve canlı korunur. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


## B06.3 — 7 Aralık 2026
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47. URN-031/032/033/034/035/040/041/042 için 5 şirket geneli gerçek alt kayıt listesi: alternatif barkod, birim/ambalaj, fiyat, muadil, bileşim. Sunucu admin/şirket ve kolon kapsamı, filtre/sıralama/sayfalama, aynı kapsam CSV. Detay ilgili ürünün gerçek işlem paneli; yeni kayıt ürün üzerinden, ana barkod kartta; bileşim listesi iki türü birlikte gösterir. Dinamik özellik, tam rapor, gerçek ekran/Panorama görseli NOT_RUN. Şema 053; migration yok. 1 yeni SQLite test, beklenen 338; yeni CI henüz doğrulanmadı. B06.2 gerçek kabul 337/337, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Önceki 60/446 kısmi, kesin 0 sayımı değişmedi. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932. URN-018/039, şartname 18. Altı veri tipi: metin, sayı, tarih, evet/hayır, seçim, ürün referansı. Ayrı özellik tanımı ve ürün değer kayıtları, gerekçe, kart denetim izi, admin ve şirket kapsamı, sayfalı ürün paneli, şirket geneli filtre/sıralama/CSV. Migration 054 iki benzersiz indeks ve tanım lookup; eski kayıtlar değiştirilmez. Tanım kodu/tipi sabit, değer bulunan tanım seçenekleri sabit, pasifleştirme tarihçeyi korur. İsteğe bağlı alanlar; zorunluluk, genel dinamik alan motoru, belge/entegrasyon ve tam rapor açık. Resmi ekran eşleşmesi DOĞRULANAMADI, özgün EFE çözümü. Yeni test ve ekran/görsel NOT_RUN; beklenen 339. Önceki B06.3 338/338, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B07_TEST.md.


## B07.1 — 7 Aralık 2026: başarısız kabul onarımı
B07 kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932; run 47710798642/job 146275744934 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710798642 . Gerçek log: 339 yerel, 316 PASS, 23 FAIL, 0 SKIP; lint/build/HTTP 1/1 PASS; genel FAIL. Kök neden 22 yedek/restore ve güncelleme provasında ortak CURRENT_SCHEMA=53 (054 migration ile uyuşmuyor); 1 özellik testinde yanlış varsayılan sortKey=code (ProductAttributeValue için attribute_code geçerli). B07.1: ortak beklenen şema 54; diğer doğrulamalar ve yanlış hedef reddi korunur; yabancı şirket boş liste testinde izinli sortKey, yetkisiz kolon reddi değişmez. Yeni 053→054 gerçek yedek/geri yükleme regresyonu: eski kayıt/audit aynı, kaynak ve yedek 053, hedef 054, benzersiz tanım ve ürün-değer çifti, şirket ayrımı. Beklenen 340 test, yeni CI NOT_RUN. Üretim kodu/migration değiştirilmedi; main ve canlı korunur; ürün raporlarına geçiş kabul sonrasına bırakıldı. Görsel NOT_RUN. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.


## B08 — ürün raporları, 7 Aralık 2026
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a. URN-045/043: iki salt okunur sanal grid, fiziksel ürün stok defteri dengesi ve şirket geneli hareket defteri. İşaretli mili birim toplam, minimum/maksimum, sıfır/negatif, pasif/hareketsiz ürün, belge/depo/raf/lot/seri/maliyet, dahil tarih sınırları, şirket/admin kapsamı, filtre/sıralama/sayfalama ve tüm eşleşmeler CSV. Fiziksel bakiye satışa uygun stok değildir, farklı birimler toplanmaz. Mevcut kart stok/iz/maliyet paneline bağlanır. Güncel ad/birim tarihsel snapshot değildir. Tarihsel stok, değerleme ve kârlılık raporları açık; resmi Panorama URN-045 görseli DOĞRULANAMADI. Şema 054 değişmedi. Yeni test 341 beklenir, yeni CI ve görsel NOT_RUN. B07.1 340/340, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B08_TEST.md.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Kaynak a4eb5b7cab0effde473601d4d759788487544824. URN-045: başlangıç öncesi açılış, iki sınır dahil giriş/çıkış ve kapanış, kayıtlı signed total_cost kuruş toplamı, eksik maliyette ilgili tutar NULL, belirsiz tarihler ayrı sayılır ve maliyet güvenilmez. BigInt sabit nokta ve SQLite tam sayı toplamı; şirket/admin, sayfalama, filtre, sıralama, tarih kolonlu tüm CSV. Güncel kart bilgileri; finansal değerleme, geçmiş birim snapshot, tarihsel rezervasyon/karantina ve kârlılık açık. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 342 beklenir, CI NOT_RUN. B08 gerçek kabul 341/341, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B09_TEST.md.


## B10 — ürün fatura performansı, 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87. URN-045: ürün bazlı kesinleşmiş satış/alış fatura özeti ve cari/belge anı temsilci filtreli fatura kalemleri. Tarih zorunlu; kayıtlı TL matrah, satış miktarı, alış miktarı, açıkça kayıtlı line_cost_total, iade öncesi brüt fark/marj, eksik alan sayısı. Admin/şirket, filtre/sayfa/sıralama, tarih kolonlu tüm CSV. Kayıtlı TL karşılıkları, yeniden kur yok. Eksik tutar/maliyet NULL; yalnız güncel posted faturalar, iade/iptal olaylarının netleştirilmesi ve cari/temsilci gruplanmış özetler açık. Ürün özetinde mevcut kartlar, kalemlerde kayıp kart dahil; kalemsiz/geçersiz tarihli faturalar kapsam dışı. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 343 beklenir; CI NOT_RUN. B09 342/342, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B10_TEST.md.


## B10 gerçek kabul ve kalıcı çalışma optimizasyonu — 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87; run 47714141854/job 146286367205 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47714141854. Gerçek log: 343/343 PASS, 0 FAIL/SKIP, test 294 PASS; lint/build/HTTP 1/1 PASS. Panorama gerçek ekranı NOT_RUN; önceki kapsam sınırlamaları geçerli. Kullanıcının yeni kalıcı çalışma ve sohbet kapasitesi optimizasyonu AGENTS.md dosyasına eklendi: 5–6 satır sonuç, tüm teknik ayrıntılar MD, SHA doğrulaması, zorunlu inceleme/test/görsel/kapsam aynı, main ve mevcut işlevler korunur. Bu belge turunda üretim kaynak kodu veya şema değişmez. B11 sonraki iş: iade/iptal olayları, cari/temsilci ürün performansı. Yeni CI gerekmez; B10 gerçek kabul yukarıda. 60/446 kısmi, kesin 0 yeniden sayılmadı.


## B11.1 — 7 Aralık 2026
B11 taban 5ed49e745e858974a72bf39ed64d387a29a95a03 gerçek kabul 345/345 PASS, lint/build/HTTP PASS: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717651004 . B11.1: ürün özetinde veri durumu/etkinlik ve 32 üzeri yetkili CSV kolonları (yalnız bu rapor 64, diğerleri 32); tarih olmadan/tek sınırla hareket defteri ve Detay geri getirildi. Yeni HTTP ve mutabakat doğrulamaları eklendi, yeni CI NOT_RUN. Şema 054 aynı, migration yok. Main/canlı korunur; ara kurulum yok. Görsel ve resmi Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Sonraki iş yeni CI, dönem/grup raporları ve gerçek görsel kabul.


## B11.2 — 7 Aralık 2026
B11.1 gerçek kabul 345/345 yerel, lint/build PASS, HTTP FAIL (tırnaklı CSV başlığı beklentisi). B11.2 HTTP beklentisi ve hareket defteri tarih/CSV regresyon kontrolleri güncellendi. Üretim kodu/şema 054 değişmedi. Yeni kabul NOT_RUN; görsel/Panorama eşleşmesi DOĞRULANAMADI. Main ve canlı veri korunur, ara kurulum yok. Sonraki iş: yeni CI, dönemsel satış ve gruplandırılmış performans. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — 7 Aralık 2026
Günlük/aylık satış raporu adayı: ProductSalesPeriodReport. Cari × belge anı temsilcisi × ürün boyutları; satış/iade/iade ters kaydı/iptal ayrı metrikleri; net satış, kayıtlı maliyet, brüt kâr ve veri kalite sayaçları. Günlük/aylık gruplama; __undated__ ayrı. B11.2 taban kabulü 345/345 PASS, run 47719254772. B11.3 yeni CI NOT_RUN. Şema 054 değişmedi. Panorama 5934 referansındaki çoklu kriter ve Excel (Gruplu) kapsamı eksik, görsel doğrulama NOT_RUN. Main ve canlı korunur; kurulum gerekmez. Kanıt: audit/evidence/PANORAMA_B11_3_TEST.md.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama (7 Aralık 2026)
ProductSalesPeriodReport dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar açık toplu etiketle gösterilir; grid ve CSV aynı parametreyi kullanır. Sadece bu rapor entity'sinde kabul edilir. B11.3 önceki CI 346/346 PASS, lint/build/HTTP PASS (47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi; migration yok. Panorama'nın tüm filtreleri, Excel (Gruplu) ve gerçek görsel kabul KISMİ/NOT_RUN. Main/canlı korunur.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.

## B11.7 kabul onarımı — 7 Aralık 2026

Kaynak commit: aff454459c2607929e5e9d59722702cbc0396740. Önceki commit: 40ee281a5af5b3a6b746cfc36c6db14e858b3fba. GitHub Actions run 47783561992/job 146508106959: 346/346 yerel test PASS, 0 FAIL/SKIP; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Gerçek log ve artifact doğrulandı. Ankara teslimat şehri raporu ile aynı filtreli CSV testindeki net satış beklentisi 50 TL'den 40 TL'ye düzeltildi; üretim hesaplama kodu/şema/migration değişmedi. Kanıt: audit/evidence/PANORAMA_B11_7_TEST.md. Şema 054; migration yok. Main/canlı korunur; kurulum/deploy yapılmadı.

Sıradaki iş: 5934 satış raporunun ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtrelerinde güvenilir olay/kaynak belge ilişkilerini tek tek doğrulamak; doğrulanmayan alanı uydurmamak. Sonrasında gerçek tarayıcı ekranı ve resmi Panorama karşılaştırması (1366×768, 1440×900, 1920×1080). Bu raporun görsel kabulü NOT_RUN ve ekran TAM değildir.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 satış raporuna kaynak depo kod/ad filtresi eklendi; doğrudan fatura ve kaynak irsaliye stok hareketleri, iade/ters kayıt/iptal kaynak fatura bağlantısı şirket kapsamında doğrulanır. UI, Zod ve sunucu sorgusu güncellendi. CI run 47784664046: 346/346 test, lint, build ve HTTP 1/1 PASS. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. Şema 054, migration yok; main/deploy yok. Araç/rut/tahsilat yöntemi ilişkileri henüz doğrulanmadı; ekranın üç çözünürlükte görsel Panorama kabulü NOT_RUN. Ekran TAM değildir.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak commit 15996fa668d95a41db897149bd211a92e62aef11; CI run 47785937139: 346/346 yerel PASS, lint/build/HTTP 1/1 PASS. Filtre nakit/banka havalesi-EFT/kart/çek/senet seçeneklerini kesinleşmiş Collection.allocations → SalesInvoice eşleşmesiyle uygular; iptal/dağıtılmamış tahsilat hariç, şirket kapsamı korunur. CSV ve iade/ters/iptal kaynak faturası regresyonları eklendi. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md; artifact 16044347749. Şema 054; migration yok. Main/canlı korunur. Panorama görsel karşılaştırması NOT_RUN; 5934 ekran TAM değildir.


## B11.10 — 7 Aralık 2026: lojistik ana veri temeli
Vehicle, Driver, DistributionRoute; migration 055. Şirket kapsamlı kod/plaka tekilliği, aktif/şirket içi referans ve rut durak doğrulaması. CI 47788611483: 349/349 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Görsel kabul NOT_RUN; sevk belgesi bağlantısı ve 5934 lojistik filtreleri açık.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları sevk anında yazılır; rota varsayılan araç/şoför, etkin kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporunda araç plaka/kod, şoför ad/kod ve rut kod/ad filtreleri; iade/ters/iptal kaynak fatura ilişkisi; şirket izolasyonu ve CSV/Excel kapsamı eklendi. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


# B11.35 — Günlük sevkiyat ve çok müşterili yükleme hazırlığı

Tarih: 8 Aralık 2026. Dal: development/panorama-ilk-toplu. Kaynak: a130ad4645db6e9e3d55e12bab06acc3ab133c30. Şema: 060.
- 40b4943311da8a35be5525fbb8ebc0d86692202a: pasif ilişkisel durakların gömülü duraklara geri dönüşü ve genel/adresli duraklarda mükerrer sipariş eşleştirmesi engellendi; eski adres snapshot kimliği kullanılır.
- a130ad4645db6e9e3d55e12bab06acc3ab133c30: prepareRouteVehicleLoad ve getRouteVehicleLoadPreview API. 1–100 farklı sipariş, günün rotası, açık manifesto kontrolü, sabit noktalı ürün toplamları, sipariş/satır/durak bağlantısı, mevcut FEFO ve ağırlık/hacim kapasite doğrulaması. Önizleme stok veya manifesto kaydetmez.
- Test: iki müşterinin 4 ve 8 birimlik kalan miktarlarının 12 birime birleştirilmesi; kaynak sipariş ilişkilerinin korunması; stok/manifesto yazılmaması; mükerrer, rotaya uygun olmayan ve açık manifestolu sipariş reddi.
- Önceki CI 48014616317: 384/384 PASS. Son CI 48015012352 / job 147301837069: 385/385 PASS, 0 FAIL; lint/build PASS, HTTP 1/1 PASS. Artifact 16147386094; ZIP SHA256 e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533.
- CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/48015012352
- Açık: gerçek çok siparişli manifesto kaydı ve fiili yükleme, çok duraklı irsaliye sevki, teslimat/iade ve maliyet mutabakatı. Chrome ve Panorama ekran karşılaştırması NOT_RUN; ekran TAM değildir. Main, canlı veri ve deploy değiştirilmedi; ara kurulum yapılmadı.
- Sonraki aşama: çok siparişli manifesto veri sözleşmesi ve işlem bütünlüğü; önce mevcut tek siparişli akışı koru, sonra yükleme ve sevk bağlarını aynı transaction içinde güvenli hale getir.
