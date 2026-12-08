# EFE ERP açık iş listesi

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

57 ana işlev, 32 tamamlanan, 10 kısmi, 15 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Gelir bütçesinin aylık ve yıllık kabulü doğrulandı. Nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R82

57 ana işlev, 31 tamamlanan, 11 kısmi, 15 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Gelir bütçesinde şirket düzeyinde aylık hedef teslim edildi. Yıllık gelir toplamı ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R81

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde gelir ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R80

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde gelir ve nakit bütçesi bağlantısı ile kısmi gerçekleşme kabulü açık. Üretim sona bırakıldı.

## R79

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde manuel kasa ve yevmiye bütçe kontrolü ile gelir ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R78

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Seri takip lotu bir izleme grubudur. Grup bazında fiziki stok blokajı ve üretimde karışan kaynaklar için ihtiyatlı miktar kabulü açık. Üretim sona bırakıldı.

## R77

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Lot düzenleme serisiz ana depo stokları için doğrulandı. Seri takipli lotların yeniden gruplandırılması ve üretim kökeninin ihtiyatlı miktar kabulü açık. Üretim sona bırakıldı.

## R76

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. E zincirinde genel lot bölme/birleştirme ve karışık lotların ihtiyatlı miktar kapsamı açık. Üretim sona bırakıldı.

## R75

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. E zincirinde genel lot bölme/birleştirme ile yeniden sevkin bütünleşik kabulü açık. Üretim sona bırakıldı.

## R74

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R73

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R72

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R71

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R70

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R69

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R68 · 5 Aralık 2026

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim ve bağlı işçilik sona bırakıldı.

## R67 · 5 Aralık 2026

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Kullanıcının talimatıyla üretim ve üretime bağlı işçilik en sona alındı. Üretim hesap politikası taslağı ayrı Git saklama kaydında korunuyor.

## R66 · 5 Aralık 2026

Üretimde yeniden işleme açık durumdan kısmiye alındı. İş emri kapanmadan önceki kabul doğrulandı. Önceden stoka girmiş ret lotunun yeni üretim emrinde işlenmesi ve ek işçilik maliyetinin ayrı izlenmesi açık. C zinciri PARTIAL. Envanter 57 işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D ve H PASS.

## R65 · 5 Aralık 2026

R64 sınıflandırmasındaki 11 açık satırdan kapasite satırı kapandı. Diğer 10 satır açık. C, E, F, G, I ve J zincirleri PARTIAL. 57 işlevde 31 tamamlanan, 8 kısmi ve 18 açık.

## R64 · 5 Aralık 2026

R53 taramasındaki 158 adayın satır bazında sınıflandırması audit/evidence/r64-record-limit-review.tsv dosyasında. 11 aday erişim incelemesine veya düzeltmeye açık. Denetim ayrıca ilk taramanın dışındaki gerçek sınırlara da uygulanmalıdır.

## R63 · 4 Aralık 2026

Teklif ve sipariş seçicileri doğrulandı. İade, kapasite, toplama ve diğer kayıt tavanları açık.

## R62 · 4 Aralık 2026

Çalışma alanı geçmişi doğrulandı. Teklif, satış ve satın alma formlarındaki 500 kayıtlık seçiciler açık.

## R61 · 4 Aralık 2026

E-belge taslak listesi kabulü tamamlandı. Çalışma alanı sürüm geçmişi ve kalan kayıt tavanları açık.

## R60 sonrası açık kapsam

B satın alma zinciri doğrulandı. C, E, F, G, I, J ve sistem geneli kayıt sınırı denetimi açık. Tedarikçi puanlaması, kademeli talep onayı ve dövizli sözleşmeler ek modül kapsamındadır.

## R59 sonrası açık kapsam

Satın alma talebi onayı, teklif ve sipariş bağlantısı tamamlandı. Seçilen tekliften çok kalemli sözleşme, fiyat revizyonu, kısmi kabul ve iadenin aynı zincirde kabulü açık.

## R58 sonrası açık kapsam

POS karma ödeme iadesi, sonraki kasada iade, kalan satış iptali ve POS kanal kârlılığı güncel akışta tamamlandı. Gerçek harici ödeme terminali kullanımı kapsam dışıdır. B, C, E, F, G, I, J ve sistem geneli kayıt sınırı denetimi açıktır.

## R57 sonrası açık kapsam

POS oturumu ve parçalı ödeme ana işlevleri tamamlandı. Tam satış iptali, aynı iadenin birden fazla asıl ödeme yöntemine dağıtılması, kapanmış oturum satışına başka oturumda iade ve POS kanal kârlılık raporu açık.

## R56 sonrası açık kapsam

Kalite beklemeli kabul ilk teslimatta tam ve serisiz sipariş satırına bağlıdır. Seri takipli ve çok kabul partili kalite kararları, üretimde yeniden işleme ve genel lot birleştirme açık. POS kasa ve ödeme zinciri sıradaki bağımsız iş paketidir.

## R55 sonrası açık kapsam

Kısmi 151 sarfı ve kullanılmamış son parti/sarf için sınırlı ters kayıt teslim edildi. Tamamlanmış emir yeniden açma, eski veya seri takipli parti ters kaydı, fireli parti ters kaydı, yeniden işleme ve 150/152 yapılandırması açık. D, H ve diğer iş zincirlerinin açık kabulü sürüyor.

## R54 sonrası açık kapsam

Kayıt tavanı denetimi sürüyor. E-belge taslak görüntüleme, kasa hareket özeti, ürün hareketleri, bayi sipariş geçmişi ve CRM fırsatları açık. D zincirinin 70/20/10 miktar ayrımı, C zincirinin kısmi sarf/ters kayıt ve H kasa/ödeme akışı henüz teslim edilmedi.

## R53 sonrası açık kapsam

Tasfiye gider hesabı düzeltmesi çalışıyor. Kalite kararının 70/20/10 bölünmesi, kısmi serbest bırakma, tedarikçiye iade ve yeniden işleme açık. Farklı değer düzeltmeleri ve yanlış fiziki hareketler ayrı işlem tasarımı gerektiriyor. [Kayıt sınırı denetimi](ERP_RECORD_LIMIT_AUDIT.md).

## R52 sonrası açık kapsam

Ortak işlem formlarında genel kayıt referanslarının 500 tavanı kapandı. Ayrı katalog tanımı, POS, bayi, seri geçmişi ve manuel tahsilat seçicileri ile sistem genelindeki raporlar açık. Genel kayıt seçicisi sayfaları sunucudan gelir. Tüm eşleşmeleri belleğe alıp sıralayan mevcut depo sorgusunun büyük veri maliyeti ayrıca açık.

## R51 sonrası açık kapsam

- Denetim izi ve genel kayıt ofseti tamamlandı. R50 sonrası açılan grafik kapsamı, rapor ve genel Excel/CSV taraması sürüyor.
- Üretimde kısmi sarf ve maliyet çözümü henüz ortak işlem modeline bağlı değil. 150/152 için şirket hesap politikası, üretim ters kayıtları için sonraki hareket ve dönem kontrolleri gerekiyor.
- WMS miktar bazlı karar ve fiziki imha sonrası mali düzeltme ayrı açık akışlar. Çok kaynaklı lotlarda kesin paylaştırma için parti giriş-çıkış bağları gerekiyor.
- Tam rol ve işlem envanteri kabulü, satın alma, finans, İK, B2B/POS, CRM ve AI zincirlerinin açık kapsamı modül matrisinde duruyor.

## R50 sonrası açık öncelikler

- Kısmi 151 malzeme sarfı, 150/152 hesap politikası, parti ters kaydı ve yeniden işleme.
- Kısmi kalite kararı, kesinleşmiş tasfiye düzeltmesi, tedarikçiye iade ve parti bazında çok kaynaklı lot dağılımı.
- Sözleşme revizyonu, bordro tahakkuku ve üretim bağlantısı, finans/CRM/B2B/POS ve AI açık kapsamı için güncel modül matrisi.
- Tam rol ve kurum kabulü, bütün kayıt tavanlarının denetlenmesi, tarayıcı belleği ve eşzamanlı karma yük.

## R49 öncelikleri

- Kalite ret tasfiyesi, kısmi kabul/ret, muhasebe ters kaydı ve lot bölme/birleştirme.
- Çok kaynaklı ve eski iade lotu ispatı, müşteri net miktarı, yeniden sevk ve toplu karantina.
- Kısmi 151 sarfı ve ters kayıt, 150/152 ile mevcut şirket eşleme politikası, yeniden açma ve yeniden işleme.
- Sözleşme revizyonu, çok ürün/kategori ve döviz, İK tahakkuk ve üretim işçilik bağı, CRM, finans, B2B/POS ve BI açıkları.
- Tam rol, işlem ve ekran kabulü, eşzamanlı dışa aktarım, tarayıcı belleği, bütün sayfa/rapor kapsam sınırları ve işletme mutabakatı.

## R48 öncelikleri

- Lot geri çağırmada seri dışı kesin net miktar, lot bölme ve birleştirme, kalite ret tasfiyesi ve kısmi kalite kararı.
- Üretimde kısmi malzeme sarfı, yeniden işleme, 151 ters kaydı, 150/152 ve yansıtma hesapları.
- Satın almada çok ürünlü ve dövizli sözleşmeler, revizyon, kademeli onay ve tedarikçi performansı.
- Finans, İK, CRM, ürün ana verisi, B2B/POS, BI ve diğer modüller için güncel kapsam `ERP_COMPLETION_MATRIX.md` içinde. Ekran ve dışa aktarım sınırlarının toplu denetimi ile tüm rol ve işlemlerin kabulü açık.

Otomatik banka bağlantısı kapsam dışında. CSV ekstre aktarımı ve yerel mutabakat kullanımda.

## Uygulama sırası

| Sıra | İş paketi | Bitirme koşulu |
| --- | --- | --- |
| 1 | Çek ve iade bütünlüğü | Geri dönen çekin yeniden cirosu, tedarikçi alacağı, tam ve parçalı geri ödeme ve alış iadesinde lot ile defter tutarının ayrı terslenmesi yerel testten geçti. Yeni ekranlarda tarayıcı kabulü açık. |
| 2 | Eski satış iadelerinin düzeltmesi | Belge referanslı ters kayıt ve doğru faturaya yeni iade yerelde çalışıyor. Kaynak fiş, fatura toplamı veya asıl lot uyuşmuyorsa inceleme gerekiyor. Tarayıcı kabulü açık. |
| 3 | Çoklu döviz | USD/EUR/GBP belge, defter TL tutarı, eşdeğer TL tutarında tahsilat ve ödeme ile ekstre eşleştirmesi yerelde doğrulandı. Tek ve pozitif KDV oranlı kur farkının mevcut belgeyle kaydı ile açık faturanın güncel tarihli değerlemesi eklendi. Çok oranlı/istisnalı fark, kur farkı belgesi düzenleme, kaynak kayıtları eksik geçmiş dönemler, dövizli iade, çok günlü mal kabul ve UBL açık. |
| 4 | Türkiye muhasebe ve e-Dönüşüm | KDV mahsup/devri ve yıllık normal/azalan amortisman yerel kabulden geçti. Beyan, tevkifat/istisna, binek diğer gider sınırları, özel kıst kapsamı ve VUK cetvel eşleştirmesi, e-Defter, e-Belge şema ve resmî kabul açık. |
| 5 | Yetki, onay ve operasyon | Şube/depo erişimi, gelişmiş onay, üretim planlama ve depo operasyonları. MFA kurtarma kodları ve iş emri kalite/fire akışı yerel kabulden geçti. |
| 6 | Tamamlayıcı modüller | Bordro, özel usulde hakediş faturası, dış ticaret, B2B, POS, pazaryeri, BI ve AI işlemleri. |
| 7 | Üretim kabulü | Tarayıcı ve rol kabulü, yük, yedek geri yükleme, işletim güvenliği ve gerekli dış servis doğrulamaları. |

## Kapsam ayrıntıları

| Kapsam | Durum ve kalan |
| --- | --- |
| Satış ve ekstre | Ayrı sevk faturası, referanslı eski iade satırı eşleştirmesi ve gerçekleşmiş geri ödeme kaydı var. Eski iade, mevcut fiş ve stok hareketleriyle mutabıksa referans ve gerekçeyle terslenebilir. Geri ödeme varsa gerçekleşmiş geri tahsilatın kaydı gerekir. Kaynak fişi eksik veya stok lotu kullanılmış kayıtlar için manuel muhasebe incelemesi gerekiyor. |
| Alış ve nakit | Açık tedarikçi borcundan mahsup edilen alış iadesi ve çek cirosu ters kaydı var. Ödenmiş alış iadesinde gerçekleşmiş tedarikçi geri ödemesi ve ters kayıttan sonra yeniden ciro var. Bekleyen tedarikçi geri ödemesi sonradan bir veya birkaç işlemle kapatılabilir. İadede lot ve defter tutarları kaynak değerleriyle terslenir. Diğer stok değerleme senaryoları açık. CSV aktarımı ve TL/döviz işlemlerinin hesap, tarih, yön, tutar ve tekil banka referansıyla toplu eşleştirmesi var. |
| Döviz | USD/EUR/GBP cinsinden banka hareketi, işlem kuru ve TL yevmiye kaydı var. Dövizli satış ve alış faturaları, TL defter değeriyle eşleşen cari kapama ve dövizli ekstre mutabakatı var. Tek oranlı belgeli gerçekleşen kur farkı ve güncel tarihli fatura değerlemesi var. Güncel tarihli toplu açık fatura ve banka bakiyesi değerlemesi var. Banka ve kapama geçmişi tam olan açık dönemler geriye dönük değerlenebilir. Geçmiş TL/döviz bakiye uyumsuzluklarının düzeltilmesi, çok oranlı işlem, dövizli iade ve resmî e-belge açık. |
| KDV ve sabit kıymet | KDV mahsup, ödenecek tutar ve sonraki aya devir çalışıyor. Yıllık normal ve azalan amortisman var. KDV beyanı, tevkifat, istisna, resmî düzeltme beyannamesi ve dönem bazlı oran, tam VUK cetvelinin içe aktarımı ve otomatik teyidi, binek diğer gider sınırları, 2019 geçişi/karma vergi maliyetleri, özel kıst, taşıt satışının vergi kaydı ve e-Defter açık. |
| Üretim | Tek seviyeli reçete ve iş emri çalışıyor. Alt reçetelerde çok seviyeli brüt ihtiyaç açılımı var. Tek depo stok düşümüyle net ihtiyaç önizlemesi, günlük vardiya ve kapasite çizelgesi var. Çok vardiyalı gün içi takvim, planlı bakım/duruş ve termin bazında eldeki stokla net ihtiyaç önizlemesi yerel kabulden geçti. MPS, gelecek satın alma/üretim girişleri, rezervasyonlar, tedarik süreleri, vardiyalar arası bölünmüş iş, gerçek arıza olayı takibi, ölçüm planı, numune/yeniden işleme, işçilik ve genel üretim maliyetleri açık. Temel kalite onayı ve normal/anormal fire ayrımı var. |
| WMS | Depo/lot/FEFO ve transfer var. Raf/lokasyon ve raf transferi var. Toplama, doğrulama ve paketleme var. Kamera/QR ve offline ve güvenli eşitleme açık. |
| CRM, İK, proje | CRM fırsat → teklif → sipariş bağlantısı ve yerel proje/hakediş onayı var. Personel kartı, izin, puantaj ve kesintisi elle girilen bordro taslağı var. Genel KDV usulünde onaylı hakediş, fatura ve cari tahsilatla bağlı. Tevkifat, istisna, dönem aşımı ve resmî belge kabulü açık. Yasal izin kazanımı, resmî bordro ve dış ticaret açık. Proje gideri finans kaydına ve proje özetine bağlı. |
| B2B, POS ve pazaryeri | Bayiye özel fiyat, sepet ve sipariş mevcut. Tezgâh ekranı iç sipariş açar. Pazaryeri JSON aktarımı iç siparişe bağlıdır. Yazar kasa/ÖKC, ödeme, kampanya, POS iadesi ve canlı pazaryeri senkronizasyonu açık. |
| BI ve yönetim | Hazır iç rapor ve yönetim paneli var. Ürün/cari/ay satış analizi ve CSV var. Serbest BI tasarımcısı, tahmin, konsolidasyon, departman, bölge, bütçe ve performans analizi, şirketler arası görünüm açık. |
| Yetki ve onay | Aktif rol, şirket kapsamı ve sipariş hazırlayan/onaylayan ayrımı var. Şube/departman/depo ataması, vekâlet, eskalasyon, tutara göre çok seviyeli akış açık. TOTP kurtarma kodları yerelde doğrulandı. Mevcut hesaplarda şirket içi rol atama ve kilitleme var. |
| Çalışma alanı | Merkezî rol/izin matrisi ve birkaç ayrı kullanım deneyimi var. Muhasebe Excel düzeyinde hücre grid’i, sekme/taslak koruma ve performans ölçümü açık. Kısayol seçimi, sıralama, önizleme, şablon yayınlama ve sürüm geri alma var. Sürükle bırak widget, tablo kolonları, form ve filtre tasarımı açık. |
| e-Belge ve AI | Yerel XML taslağı var. Resmî senaryo, şema, imza, mali mühür, entegratör, resmî durum ve ödeme doğrulamaları açık. AI servisi yapılandırılmadı. |
| Ölçek ve işletim | Büyük şirket verisiyle yük testi, veritabanı indeks/paginasyon optimizasyonu, şifreli yedek ve ayrı geri yükleme yerelde doğrulandı; üretim kurtarma tatbikatı, üretim TLS, güvenli anahtar saklama, KVKK işletme prosedürleri açık. |

## Son teslim: binek vergi ayrımı

2020–2026 edinimi, belgeli maliyet sınıfı ve 5 yıllık normal kıst için kesinleşmiş fişlerden ayrı muhasebe gideri/vergi indirimi/KKEG raporu yerel testten geçti. UI, HTTP, lint ve build kabulü açık; 2019 ve öncesi, 2027 ve sonrası, karma ÖTV/KDV durumu, enflasyon düzeltmesi, elden çıkarma, cari giderler, kiralama/işletme istisnası ve beyan kapsam dışında. Sonraki adım önce eksik teknik kabul, sonra açık muhasebe işleri.


## Son teslim — üretim planlama ve yedek güvenliği

- 022 göçüyle günlük 1–12 vardiya, çakışma denetimi, planlı duruş ve denetimli iptal. 021 vardiyaları vardiya 1 olarak korunur.
- Termin bazlı net ihtiyaç: mevcut stok, lot SKT, depo, alt reçete, tarihsiz/gecikmiş emirler. Sipariş/rezervasyon üretmez; gelecek arz ve temin süreleri dahil değildir.
- Düz ve AES-256-GCM şifreli yedek; doğrulanmış ayrı geri yükleme, kaynak şemasını değiştirmeme, mevcut hedefi koruma.
- Node.js asgari sürümü kilitli Nitro ile uyumlu hale getirildi. `npm test` bağımlılıksız çalışır; HTTP kabulü ayrı çalıştırılır. `npm run acceptance -- --install` tüm teknik adımları yürütür ve eksik adımda başarısız çıkış verir.
- 52 yerel test PASS; 1 HTTP SKIP. UI değişiklikleri henüz lint, build, HTTP veya tarayıcı kabulünden geçmedi. Üst tablodaki diğer açık işlerin tamamı devam eder. Otomatik banka bağlantısı, canlı e-belge, ücretli API kapsam dışıdır.

## Son teslim — kurumsal ana veri ve yoğun kayıt ekranları
Kategori hiyerarşisi (iki seviye), marka, ürün sorumlusu, satış temsilcisi, bölge ve cari grubu; ürün barkodu/üretici kodu; kart ilişkileri, şirket izolasyonu ve aktif/pasif kontrolü; ortak kayıt ekranlarında kompakt tablo, seçili kayıt özeti, sütun seçimi, sıralama, filtre, CSV ve yazdırma; satış raporunda güncel sınıflandırma kırılımları yerel testlerden geçti. Kayıt ekranı filtreleri yalnız yüklenen sayfayı kapsar. Tarihsel sınıflandırma, çoklu barkod/birim dönüşümü, fiyat listesi/iskonto hiyerarşisi, temsilci komisyonu, kapsamlı ilişkili hareket sekmeleri, saklanan kullanıcı görünümü, çoklu filtre ve sunucu genelinde arama, toplu güncelleme ve özel ekranların tümünün derinleştirilmesi açık. Yeni şema 023. Tam lint/build/HTTP ve tarayıcı kabulü Mac üzerinde yapılmalı. Üstteki muhasebe, üretim, İK, entegrasyon ve işletim açık işleri devam eder.

## R24 sonrası açık işler
- Alternatif birim, barkod ve fiyat tanımı ve hesap önizlemesi yerel kabulden geçti; satın alma/satış/POS işlemlerinde barkod çözümleme, birim dönüşümü ve seçili fiyatın işlem anı kaydı; genel merkezi çok ürünlü fiyat listesi başlığı, kampanya/iskonto yetki hiyerarşisi ve temsilci primi açık.
- Ürün stok geçmişinin son 100 hareketi gösterilir. Sunucu sayfalama, ilişkili alış/satış/iade hareketleri, arama ve ayrıntılı rapor açık. Diğer ekranların yoğun ve işlevsel kurumsal tasarımının yaygınlaştırılması, kayıtlı filtreler, toplu düzenleme ve tarihsel sınıflandırma açık.
- Önceki muhasebe, bordro, üretim, WMS, dış ticaret, e-Dönüşüm ve AI açık işleri devam eder. R24 tam teknik ve etkileşimli tarayıcı kabulü henüz yapılmadı. Canlı e-belge/ücretli API/banka otomatik bağlantısı kapsam dışıdır.

## R25 çalışma kontrol noktası
Tarayıcı-yerel kayıtlı görünümler ortak RecordScreen içinde eklendi; sunucu senkronizasyonu, tüm kayıt kümesinde filtreleme, toplu işlemler, özel ekranlara yaygınlaştırma ve gerçek tarayıcı kabulü açık. R24'te açık kalan diğer işlerin tümü devam eder. Tek kapsamlı paket ve sabit portlu güvenli yükseltme/geri dönüş henüz nihai kabulden geçmedi.

## R26 açık kapsam güncellemesi
Temel birim fiyat listesi önerisi, sunucu teyidi ve teklif/sipariş/fatura fiyat anı bilgisi yerel testten geçti. Manuel fiyat yolu devam eder. Alternatif birim/barkodla gerçek satış, POS/B2B, satın alma, kampanya merkezi, dövizli liste fiyatı ve iade/kısmi sevk özgül kabulü, temsilci hedef/prim ve tarihsel temsilci ataması açık. Cari ekstrede mevcut satış riskinin ayrımı var; gelişmiş risk, teminat, tarihsel risk ve döviz/kısmi iptal mutabakatı açık. Sunucu filtreleme, toplu işlem, tüm özel ekranların kurumsal dönüşümü, diğer tüm modül açıkları ve nihai sabit portlu geçiş sürer. 61 yerel test PASS; tam teknik ve tarayıcı kabulü açık. Ara paket kurulum değildir.

## R27 sonrası açık kapsam
Temsilci belge anı ataması, net satışa göre aylık hedef ve sabit oranlı tahmini prim, iade/iptal olayları ve güncel alacak/risk merkezi yerel testlerden geçti. Prim onayı/tahakkuk/ödeme, hedef eşiği ve kademeler, tahsilat bazlı hakediş ve negatif dönem devri, dönem kilidi, geçmiş eski belge atamasının belgeli mutabakatı, proje ve döviz özgül kabulü açık. Alacak riskinde teminat, kur değerlemesi, tarihsel rapor, muhasebe mutabakatı ve dövizli/kısmi iptal özel senaryoları açık. Büyük veri sayfalama/yük ve etkileşimli tarayıcı/rol kabulü açık. R26 diğer açık işlerinin tümü sürer. Nihai tek paket ve sabit portlu geçiş henüz doğrulanmadı.

## R28 sonrası açık kapsam
Güncel tedarik/borç ve alış fiyat karşılaştırma merkezi yerel testlerden geçti. Bu salt okunur belge raporudur. Tedarikçi teklif, fiyat/iskonto listesi ve siparişe bağlanması, termin/teslim performansı, alternatif birim, geçmiş tarihli risk, 320/329 hesap mutabakatı, teminat, kur değerlemesi, iade sonrası gerçek maliyet, satın alma onay akışı, stok ihtiyaç bağlantısı, veri kalitesi ve büyük veri/rol/tarayıcı kabulü açık. R27 ve önceki modüllerde açık kalan kapsam sürer. Nihai toplu paket ve sabit portlu kontrollü geçiş henüz kabul edilmedi.

## R29 sonrası açık kapsam
Asgari stok ikmal merkezi, açık satış rezervasyonları ve henüz alınmamış onaylı alışlar, depo/raf/lot, SKT ve tutarsızlık uyarıları yerel kabulden geçti. Teslim terminleri, gelecekteki SKT kaybı, üretim talepleri/MPS, tedarik süresi, emniyet stoğu, depo bazlı tahsis, mal kabul kaynak mutabakatı, sayım oturumu/fark onayı, seri numarası, tedarikçi teklifleri ve otomatik ikmal işlemleri açık. R28 ve önceki açık işler korunur. 69 yerel PASS, yeni tam lint/build/HTTP/tarayıcı kabulü ve nihai sabit port geçişi açık.

## R30 sonrası açık kapsam
Mevcut pozitif lotlara tam depo sayımı/fark onayı ile TRY tam sepet tedarikçi teklif karşılaştırması ve taslak alış siparişine dönüşüm yerel kabulden geçti. Sayımın yeni bulunan lot, seri numarası, kör/kısmi sayım, tarayıcı ve barkod cihazı, rezervasyon yeniden tahsisi, kesinleşmiş fark ters kaydı ve 197/397 tasfiyesi açık; eski manuel düzeltme yolu korunur. Tedarikçi tekliflerde döviz/iskonto, alternatif birim, bölünmüş seçim, tedarikçi portalı, teslim performansı, otomatik ikmal talebi, iptal sonrası yeniden açma açık. R29 ve önceki modüllerin açık işleri sürer. 75 yerel PASS; tam lint/build/HTTP ve tarayıcı kabulü, nihai sabit portlu geçiş açık.

## R31 sonrası açık kapsam
Teslim performansı ve manuel sipariş termini yerel kabulden geçti; termin revizyonu, geçmiş tarihli görünüm, kalite/iade performansı ve birleşik tedarikçi puanı açık. Barkodla salt okunur lot sorgusu yerel kabulden geçti; seri numarası, barkodlu hareket/sayım/toplama ve fiziksel cihaz kabulü açık. R30 ve önceki diğer açık işler sürer. 78 yerel PASS; tam lint/build/HTTP/tarayıcı kabulü ve nihai geçiş açık.

## R32 sonrası açık kapsam
Barkodlu aktif ana depo/raf transferi ve kayıtlı üretim malzeme maliyet mutabakatı yerel kabulden geçti. Seri numarası, barkodlu mal kabul/sevk/sayım/toplama, karantina, cihaz ve genel rezervasyon mutabakatı açık. Üretimde 150/151/152, WIP, işçilik/makine/genel gider, standart-gerçek maliyet farkı, bağımsız sahipsiz hareket taraması ve dağıtım kabulü açık. R31 ve önceki diğer açık işler sürer. 81 yerel PASS; tam lint/build/HTTP/tarayıcı ve sabit portlu nihai geçiş açık.

## R33 sonrası açık kapsam
Güncel TL nakit vade senaryosu ve üretim ek maliyet önizlemesi yerel kabulden geçti. Bunlar tam finans/üretim maliyet muhasebesi değildir. Döviz/karma hesap, banka/mizan mutabakatı, çek/senet, açık sipariş, vergi/bordro/kredi ve gelecekteki gider/bütçe planları, tarihsel nakit akışı; işçilik/makine/tarife ve maliyet merkezi dağıtımı, WIP, 150/151/152 ve 710/720/730 fiili maliyet, standart maliyet/varyans ve fire dağıtımı açık. R32 ve önceki modüllerin diğer açık işleri sürer. 84 yerel PASS; tam lint/build/HTTP/tarayıcı ve nihai sabit portlu geçiş açık.

## R34 sonrası açık kapsam

Aylık gider bütçesi, gerekçeli revizyon ve bağımsız onay, departman/masraf merkezi, yevmiye sınıflandırma ve bütçe sapması ile personel/bordro taslağı masraf merkezi alanları doğrulandı. Gelir/nakit/taahhüt bütçesi, işlemi durduran kontrol, dönem kilidi, merkez yaşam döngüsü, satır bölüştürme, otomatik atama ve geçmiş rapor; resmî bordro, tahakkuk ve üretim entegrasyonu açık. Ayrıntılar ve teknik kabul durumu `DURUM_DEVIR_R34.md` dosyasındadır.

## R35 sonrası açık kapsam
Bütçe yönetim dönemi kilidi/açma ve aylık onaylı bütçelerden yıllık gider özeti yerel kabulden geçti. Bu kilit muhasebe dönem kapaması ve harcama blokajı değildir; bağımsız yıllık bütçe, taahhüt/harcama kapısı, bölüm bazlı yıllık rapor, tarihsel rapor, resmî bordro ve diğer R34 açık işleri sürer. 91 yerel PASS; R35 lint/build/HTTP/tarayıcı ve nihai sabit portlu geçiş açık.

## R36 açık kapsam

- Seri girişler manuel stok, alışın kısmi mal kabulü ve üretim tamamlamada giriş bazında seçilir. Ürün kartında zorunlu seri politikası ve geçmiş seri eşleştirmesi açık. FEFO sevk ve sarfta seri lotunu bir bütün olarak kullanır. Belirli seri için elle sevk/sarf seçimi, kamera/çevrimdışı tarama ve sayım oturumuna defterde bulunmayan yeni seri satırı girme açık.
- Satış iadesi seri numarasını asıl fatura/sevk hareketiyle bağlar. Aynı ürünün birden fazla fatura satırına yayıldığı seri iadeleri belgeli mutabakat gerektirir. Dövizli alış/satış iadeleri ve iade deposundan ana depoya dönüş mevcut kapsam sınırlarına tabidir.
- Gider talebi, ayrı yönetim kararı ve finansın kesin kaydı vardır. Akış gider bazında seçilir. Bütçe rezervasyonu/blokajı, zorunlu şirket politikası, tutara bağlı çok kademeli onaylar, satın alma taahhütleri ve onaylanan talebin ayrı bir ödeme gününde işlenmesi açık.
- Fiili işçilik, makine ve genel üretim giderinin iş emrine muhasebe kaydıyla yüklenmesi, yarı mamul ve fire dağıtımı, mamul değerleme ve varyans hesabı açık. Malzeme maliyeti raporu, seri mamul girişlerinin toplamını mutabıklaştırır.
- Kurumsal tarayıcı uçtan uca rol matrisi, işletme verisiyle geçiş, sabit 3001 üzerinde nihai kabul/geri dönüş ve yük testi açık. Önceki açık listenin diğer başlıkları sürer.

## R37 sonrası açık kapsam

- Blokaj Giderler modülünde doğrudan kayıt ve harcama talebi üzerinden işler. Satın alma taahhüdü, manuel kasa/yevmiyeye blokaj, şirket çapında zorunlu onay, çok kademeli limit, kesinleşmiş giderin ters kaydı, ayrı ödeme günü ve departman yetki matrisi açık.
- Fiili üretim yüklemesi, aynı aydaki kesinleşmiş 720/730 gider belgesinin tamamını tek iş emrine bağlar. Kısmi/çoklu merkez dağıtımı, tarife ve sürelerden maliyet üretme, bordro/tahakkuk kaynakları, 150/151/152 WIP, standart maliyet varyansı, dönemler arası gider, kesinleşmiş yüklemenin ters kaydı ve üretim öncesi muhasebe politikası kabulü açık.
- Zorunlu seri politikası eski serisiz lotu otomatik dönüştürmez. Satır kökeni eksik eski çok satırlı seri satışları, dövizli iadeler, iade deposu kalite/yeniden satış, defter dışı seri sayımı ve cihaz kabulü açık.
- Üretim verisiyle yükseltme ve mizan/stok mutabakatı, tüm tarayıcı rol matrisi, yük testi, sabit 3001 geçişi ve üretim geri dönüşü açık. R36'nın diğer açık kapsamı devam eder. Ayrıntılar `DURUM_DEVIR_R37.md` belgesindedir.

## R38 sonrası açık kapsam

R37 fiili maliyetinde tek gider belgesinin aynı ayda birden fazla iş emrine kısmi dağıtımı ve cari ay kaynak gider havuzu yerel testlerle doğrulandı. Dönemler arası gider, yarı mamul, kısmi üretim tamamlaması, süre/tarife/bordro kaynağı, gider havuzundan otomatik dağıtım ve kesinleşmiş yükleme ters kaydı açık. Satın alma ve manuel muhasebe bütçe blokajı uygulanmadı; R37 diğer açık kapsamı devam eder. Kaynak havuzu için gerçek tarayıcı/HTTP rol kabulü ve büyük veri yükü açık. Şema 031, 102 yerel PASS; R38 tam kabul açık. Bkz. `DURUM_DEVIR_R38.md`.

## R39 açık kapsam

153 satın alma bütçesi masraf merkezi seçilen TL stok siparişlerinde çalışır. Şirket çapında zorunlu satın alma politikası, teklif kaynaklı veya eski siparişleri bütçeye alma, dövizli taahhüt/fatura/iade, seri numaralı siparişte çoklu fatura, kabul edilmiş fakat faturalanmamış stok iadesi ve dönemler arasında bütçe aktarımı açıktır. İptal edilen bakiye sonrası kapanan siparişlerin teslim performansı kabulü açıktır. Manuel muhasebe blokajı, yarı mamul, dönemler arası maliyet, İK/bordro, diğer kurumsal ekranlar ve gerçek verili geçiş açık kalır. Bkz. `DURUM_DEVIR_R39.md`.

## R40 açık kapsam

R39 listesindeki teklif kaynaklı siparişin bütçeye bağlanması ve iptal bakiyesinin teslim performansı raporlanması tamamlandı. Şirket çapında satın alma bütçe politikası, eski siparişlerin bütçeye alınması, dönem/döviz/seri senaryoları ve manuel muhasebe blokajı açık. Yarı mamul, dönemler arası maliyet ve tüm modül/arayüz dönüşümleri sürüyor. Tam rol kabulü, üretim ölçeğinde yük, gerçek veriyle geçiş ve canlı geri dönüş açık. Öncelik sırası `ERP_MASTER_PLAN.md`.

## R41 açık kapsam

Şirket TL satın alma bütçe politikası ve mutabık açık siparişlerin bütçeye alınması tamamlandı. Kaynak hareketi veya 329 tahakkuku mutabık olmayan eski siparişler, kesinleşmiş faturanın geriye dönük bütçe sınıflandırması, faturasız stok iadesi, dövizli işlemler ve seri siparişte çoklu fatura açık. Ortak tablolarda sunucu filtre/sayfalama, yarı mamul, dönemler arası maliyet ve İK dahil diğer açık modüllere `ERP_MASTER_PLAN.md` sırasıyla devam edilir.

## R42 açık kapsam

Üç alış belgesinde sunucu arama/filtreleme, sıralama ve sayfalama tamamlandı. Diğer ortak tabloların sunucuya taşınması, gruplama, toplamlar, izinli toplu işlemler, yerel XLSX, klavye kontrolleri ve belge yazdırma geliştirmeleri açık. SQLite araması şirket ve belge türü kapsamındaki kayıtları tarar. Daha büyük ve karmaşık veriyle indeks ve arama ölçümü açık. Yarı mamul, dönemler arası maliyet ve diğer iş paketleri için `ERP_MASTER_PLAN.md` geçerli.

## R43 açık kapsam

Alış belgesi CSV tavanı kaldırıldı. Çok büyük dışa aktarımların bellek ve süre profiliyle diğer ekranların sunucu filtreleme ve aktarım altyapısına taşınması açık. Yarı mamul ve dönemler arası maliyet için ana plan geçerli.

## R44 açık kapsam

Ana veri, satış/CRM, satın alma ve WMS taleplerinin mevcut kaynakla karşılaştırması `DURUM_DEVIR_R44.md` içindedir. 151 ek gider devri tamamlandı. Malzeme yarı mamulü, 150/152 ürün muhasebesi, kısmi iş emri tamamlaması, 151 ters kayıt ve dönemsel tahakkuk karşılaştırması açık. Ana veride çok seviyeli kategori ve stok yaşlandırması sıradaki öncelikler arasında.

## R45 açık kapsam

Kısmi üretim ve mamul girişi, 150/152 ürün muhasebesi, yeniden işleme ve 151 ters kayıt açık. Lot kökenini transfer boyunca taşıma, devir hızı, karantina ve depo bazlı ikmal açık. Varyant, muadil, alternatif tedarikçi, ürün belgeleri, toplu kart işlemleri ve fiyat/maliyet geçmişi açık. CRM takvim, serbest ekip ataması ve fırsat hunisi analizi; İK organizasyon, izin hak edişi, ücret ve üretim maliyet entegrasyonu; finans, satın alma, B2B/POS ve yapay zekâ kapsamı ana planda sürer. Ayrıntılar `DURUM_DEVIR_R45.md`.

## R46 açık kapsam

`ERP_COMPLETION_MATRIX.md` modül bazında tamamlanan ve bekleyen işleri gösterir. Kalite karantina ve stok uygunluğu, kısmi üretim ve 150/152 politikası öncelikli. Lot izleme olası sevk kapsamını gösterir. Kesin etkilenen miktar ve iade/iptal netlemesi açık. Yapay zekâ ERP veri analizleri, kalıcı kota ve işlem geçmişi açık. Üretim sürümü değiştirme, servis sağlık ve otomatik canlı geri dönüş açık.

## R47 açık kapsam

Kalite onaylı ve fireli kısmi üretim, kısmi malzeme sarfı, 150/152 ve yansıtma hesapları, yeniden işleme ve 151 ters kayıt açık. Karantina transferi, kalite reddinde tasfiye, lot bölme/birleştirme ve seri dışı kesin iade netlemesi açık. Satın alma sözleşmesi, kademeli onaylar, diğer finans ve CRM/B2B/İK paketleri sürüyor. Yerel modelde diğer rapor konuları, kalıcı kota ve kullanım geçmişi açık. Ayrıntılı kapsam `ERP_COMPLETION_MATRIX.md`.

## R85-R86 toplu finans teknik kabulü

Nakit bütçesi, bağımsız onay, revizyon, dönem kilidi ve yıllık entegrasyon teknik kabulden geçti. Chrome, iç transfer ayrımı ve tam banka/mizan mutabakatı açık. F PARTIAL. Ayrıntılar DURUM_DEVIR_R86.md; kanıt audit/evidence/r85-r86-20261205_153536/acceptance.log.gz.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Mevcut alacak/risk/ekstre bakiye formülü ortaklaştırıldı; açık fatura toplamları/CSV ve belge ilişkileri adaylandı. Gerçek store, mutabakat, tedarikçi borç yaşlandırma, çek/senet risk katsayısı, tam ekran kabulü açık. 5/5 birim testi; 0 kesin ekran.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

B01 sonrası 446 hedef tam kabul açık; ortak grid 9 mevcut listeye bağlandı. Tam test/ekran/CI, DBS şube ve ticari belge entegrasyonu, 32 paket kapsamı açık.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B02 açık: onarım ve yeni filtre CI sonucu, gerçek ekran karşılaştırması, tarih aralığı/gruplama/alt toplam ve kalan paketler. Önceki ilk 25 test/5 lint hata düzeltme adayı.

## B02 — onarımın gerçek kabul sonucu (7 Aralık 2026)

Onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6: GitHub Actions run 47701697012, job 146246961963. Gerçek job logu doğrulandı: 322 test, 322 PASS, 0 FAIL, 0 SKIP; lint PASS; üretim derlemesi PASS; HTTP 1/1 PASS. 25 önceki test hatası ve 5 lint hatası yeniden çalıştırmada giderilmiş olarak doğrulandı. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701697012 . Bu sonuç onarım commitine aittir; sonraki 16 profil filtre genişletmesi ve 3 yeni test için aynı PASS iddia edilmez. Yeni kaynak/devir commit 84c55bf1ab8cdfc5d4903866ece7ffabe30cdaeb CI sorgusu: [{"id":47701985417,"status":"in_progress","conclusion":null}]. Görsel kabul NOT_RUN. Ana dal/canlı korunur.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B03 açık: T01 teknik/görsel kabul, 6 eski hedefin tam işlev analizi, ORG-017, distribütör yetki ve işlem bağı, banka hesap şubesi, üst kapsam izolasyonu, T02 ve kalan paketler.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04 kalan: ayrı vergi motoru, ürün kontrol parametreleri ve dinamik alanlar, gerçek UI, T03–T32. Yeni metadata yalnız kayıt sınıflandırması.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

B05 açık: URN-016/018/019, seviyeli toplu atama, kampanya/fiyat motoru, gerçek görsel kabul ve kalan paketler. Ürün Grup resmi sayfa bu tur erişilemedi.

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
B11.5 tamamlanan filtre alt kümesi: müşteri/ürün/temsilci ve belge kriterleri. Açık: gerçek XLSX (Gruplu), ödeme tipi, depo, araç, rut, şehir/ilçe/teslimat adresi ve görsel ekran eşdeğerliği.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Excel (Gruplu) çalışma kitabı eklendi. Açık eksikler: ödeme, depo, araç, rut, şehir/ilçe, teslimat noktası; 50.000 satır üstü XLSX (CSV mevcut); Panorama görsel biçim eşdeğerliği.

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
