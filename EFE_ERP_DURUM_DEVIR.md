# Panorama dönüşümü ilk envanter teslimi

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

Tek şartname talimatı ac19acd. Uygulama kodu R93 doğrulanmış temel, GitHub main R86 korunur. İlk referans taraması ve gerçek kaynak analizi: 51 referans URL, 6 ilk metin incelemesi, 45 keşif; 16 şartname menü grubu, 275 hedef menü, 119 aday eşleme; 60 AppShell bağlantısı, 71 mantıksal veri modeli, 49 şema tanım dosyası, 43 migration, 251 sunucu fonksiyonu. 11 zorunlu MD dosyası bu committe hazırlanır. Kaynak envanter aracı eklendi; gerçek çalıştırma NOT_RUN. Uygulama ve veritabanı kodu değişmedi; canlı geçiş/kurulum yok. Resmi menü ağacı erişimi kısmi; tüm referans görselleri ve tam alan/buton/iş kuralları açık. Yeni analiz aşamasının tamamı bitmeden uygulama koduna başlanmadı. Sonraki adım: tam yardım ağacı keşfi, tüm ekran/rol/API ve veri matrisi, ortak liste ve organizasyon altyapısının bütünleşik geliştirme tasarımı. Kurulum gerekmiyor.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

6 Aralık 2026; yeni çalışma dalı development/panorama-ilk-toplu, temel 74af63f32fd770225e3213bbb28c665e8417c290; tasarım c1c0af3fd59a7df7cd21afb9a06656381db9ed8e; R93 temel 30e03c4764c8a14b9121553314c44c59a42bd8fb. Main başlangıç 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce, değiştirilmedi. İlk aday URN-002 ürün temsilcisi (master form, liste, Zod, şirket kapsamı, JSON şema, regresyon testi). 10 ana hedef JSON ayrıştırıldı, kaynak rotalar/ortak bileşenler ve seçili servisler incelendi. Tam ekran/alan/iş kuralı analizi, tüm alt ekran PNG/SVG/MD incelemesi, kalan beş ekran ailesinin kod geliştirmesi ve tüm çalışma zamanı kabulü açık. Bu teslim teknik kabul veya kurulum değildir. Yerel yürütme ortamı kullanılmadı; tüm yeni testler NOT_RUN. Main/üretim verisi değişmedi; ara kurulum gerekmiyor.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Temel 0ec8f6993df6c0377cf37b739ae3f989af39607c; aday kod 0b9dad30cd5020bfa04d0164b08f965f62094450; çalışma dalı development/panorama-ilk-toplu; tasarım c1c0af3fd59a7df7cd21afb9a06656381db9ed8e. URN/CRM kısa ad, mevcut satış belge kolonları, ortak satır detayları, FIN tarih/dağıtım özeti, oturum kapsamlı liste ve tahsilat sorgu anahtarları adaylandı. 8 kod/model/test dosyası ve 11 MD; bağlantı çağrı sınırı nedeniyle iki commit. Kalan: tam alan/PNG/SVG karşılaştırması, sunucu filtre/aktarım, bağlantılı belge açma, tüm kart sekmeleri, yetki/iş kuralları ve gerçek test. Yeni kod kabul edilmedi; canlı veri ve main değiştirilmedi; ara kurulum yok.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Temel cf762a5aee883ac9fab3f1be79be9a4650d41f46; kod f136dd51486797813930f3fcea57921f3c6213af; dal development/panorama-ilk-toplu. 7 kod/test dosyası değişti. Dört satış/finans listesinde sunucu sorgusu ve tüm eşleşen kayıt CSV aktarımı adaylandı. İki önceki kesinti sırasında dal değişmemişti; son kod commit başarıyla işlendi. 11 zorunlu MD güncellendi. Main/canlı veri korunur, ara kurulum yok. Kullanıcı ek kabul emri: Her tamamlanan ekran ayrı ayrı kullanıcıya sunulur; gerçek Panorama referansı ve çalışan EFE ERP ekran görüntüsü yan yana, yerleşim ve doluluk, alan/kolon/sekme/buton/iş kuralı/rol/API/veri bağlantısı farkları, gerçek sentetik kabul testleri ile. Eksik veya doğrulanamayan işlev kapanmadan, hedef ekran eşdeğerliği ve çalışan ekran görüntüsü kanıtlanmadan PASS/TAM yok. Özgün EFE ERP varlıkları ve daha gelişmiş işlevler korunur. Prototip veya tasarım dosyası çalışan ekran kanıtı değildir.

Sonraki: gerçek referans PNG/SVG ve çalışan görseller, alan/buton farkları, belge ilişkileri, ürün ve müşteri sekmeleri; çalışma zamanı kabulü açık. Son kabul R93.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

Temel 2db8f6d6606aa03dacb6e5788012ecb79dfa89e3; kod 11af76cf15c5b82ae06ea3dd53149a60c1200ce0. Altı kod/test dosyası, 11 zorunlu MD ve hedefli tekrar çalıştırma betiği. URN/CRM belge sekmeleri ve SAT/FIN belge ilişkileri adaylandı. Hedefli SQLite okuma testi 8/8 PASS (kaynak SHA doğrulanmış), tam kabul NOT_RUN; kullanıcı emri uyarınca hiçbir ekran TAM/PASS değil. Main ve canlı DB korunur; ara kurulum yok. Son kabul R93. Kalan: bütün ekran alanları, gerçek Panorama/EFE görseli, ürün/müşteri tüm sekmeleri, çoklu filtre, finansal işlem zinciri gerçek kabulü. 


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

Temel 5b0259927bdd0423dfa4a1b3c0b9b96928fa0872; kod 6fc78ad135cd6a92508decf0351d0f348ba30e80; 5 kod/test dosyası, 11 zorunlu MD. CRM mali sekmeler adaylandı. İzole SQLite hesaplama testi 6/6 PASS (iki gerçek kaynak SHA doğrulandı, fixture store/saat stub); gerçek store entegrasyon ve tam kabul NOT_RUN. Main ve canlı DB değiştirilmedi; ara kurulum yok. Son kabul R93, kesin Panorama ekran kabulü 0/446. Kalan: gerçek görseller, CRM tüm sekmeler/ödeme ve vergi ana veri kuralları, teminat/muhasebe mutabakatı, gerçek belge geçişleri ve tam uygulama testleri.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

Temel e8d6628193ebc64cf2c9f8703838ac0bd1d72ec0; kod 6857859ad4eea27d646a3777d19199ecfdd83591; 9 kod/test dosyası, 11 zorunlu MD. CRM-015 kart içi ekstre, CRM-016–018 ortak vade sınıflandırması; iki SHA doğrulanmış birim testi 2/2 PASS, gerçek store entegrasyon NOT_RUN. CRM-004 ödeme tercihleri, döviz, çek riski/iskonto işlevsel motor entegrasyonu açık. Main/canlı veri korunur, ara kurulum yok. Teknik kabul R93; kesin ekran kabulü 0/446. Gerçek Panorama/çalışan ekran görselleri, tam iş kuralları, kaynak belge geçişleri, sunucu sayfalama ve tam kabul açık.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

Temel 96084617971c9ac94120ff22abe6a9dded87bdff; kod f8387b1536b0ef202bd72b5f950927d4cbc436ce; 13 kod/model/test dosyası, 11 zorunlu MD. CRM-004, SAT-004, FIN-009 üç tercih adaylandı. SHA doğrulanmış 4/4 birim PASS; tam store/transaction/HTTP/lint/build/Chrome NOT_RUN. Kullanıcı emri gereği ekran TAM/PASS 0/446. Main ve canlı DB korunur; ara kurulum yok. Kalan: diğer ödeme kanalları ve izin politikası, teminat/risk, adresler ve yetkili kişiler, diğer kart sekmeleri, gerçek görseller ve kabul.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Temel b0fa110264606fa149f70a06d4cffec41a041ad2; kod 28e58273375047f9772c48b12c05629b0cf884f1 ve 3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06. 21 farklı kod/model/test/migration dosyası, 11 zorunlu MD. Yeni 044 aday migration, canlı şema 043 son bilinen durum. İzole gerçek SQLite 6/6 PASS, SHA 2/2; tam ERP kabul NOT_RUN. Kesin ekran kabulü 0/446. Main ve canlı DB korunur, ara kurulum yok. Tasarım tercihleri: adres/kişiler ayrı kayıt türleri, admin yönetimi, etkin tek varsayılan/birincil, fatura adresi fallback ve geçmiş belge kopyası. Açık: adres türleri, ürün kartı sekmeleri, müşteri risk/ödeme kuralları, tüm ekranlar ve gerçek görseller, tam regression ve migration kabulü.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Temel 88570e7152e6e35e74b4f743200ac1bb505e1a2c; kod 31ee99fe0a759a969d6844ca65bc767b5afa8933. 7 kod/test/paket dosyası, 11 zorunlu MD. URN stok/seri/maliyet görünümleri adaylandı. SHA 3/3, birim test 4/4 PASS; gerçek API/SQL/ERP/Chrome kabulü NOT_RUN. Kararlar: admin erişimi korunur; depo başına rezervasyon uydurulmaz; maliyet TL hareket kaydı olarak gösterilir. Aday 044, canlı 043; Main ve canlı veriler korunur, ara kurulum yok. Kesin ekran kabulü 0/446. Kalan ürün ve müşteri sekmeleri, işlem motoru bağlantıları ve gerçek ekran karşılaştırmaları açık.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

Temel 13c043a83108f30f5edc0923ccb7973e11550f19; kod 17afa7de6f485fe5ae486650e48dc2c1e553f990, devir commitinde ayrıca React kardeş key düzeltmesi. 9 farklı kod/model/test/migration dosyası ve 11 zorunlu MD ile hedefli kanıt dosyası. Muadil, reçete, tedarikçi geçmişi/sözleşme görünümleri adaylandı. 3/3 gerçek fixture birim testi, 1 SQLite indeks kontrolü, SHA 3/3. Tam ERP ve görsel kabul NOT_RUN. Aday SQLite 045; canlı son bilinen 043. Main ve canlı DB korunur, ara kurulum yok. Kesin ekran kabulü 0/446. Kararlar: yönlü muadil, aynı temel birim, admin erişimi, otomatik ikame yok; tedarikçi geçmişi onaylı tedarikçi listesi değildir. Kalan: depozito, ürün fiziksel/ticari alanları, fire/çok seviyeli reçete, tedarikçi ana veri ilişkileri, tam ERP ve gerçek ekran kabulü.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Temel 7bbb0333e9e8bbec98a5f26b618c0358ce230987; kod e82a3e8709e972a89d45666367c16b3239333c0f ve 582d2d1f35c0c538c47dc16e29da68578f5d34b6. Fiziksel ürün alanları, tedarikçi ürün master ve alış snapshot adaylandı. 6/6 gerçek hedefli birim PASS + 1 bağımsız SQLite indeks kontrolü; SHA 5/5. Tam ERP kabul NOT_RUN. Aday 046, canlı son bilinen 043; Main ve canlı veri korunur, ara kurulum yok. Kesin ekran kabulü 0/446. Kararlar: temel birim ölçüsü, mm/g/ml, hacim ve içerik ayrı; tedarikçi kodu tekil ve termin tahmini; depozito için sahte mali işlem yok. Kalan: depozito, ürün tipi/vergi, alternatif birim fiziksel alanı, denetim geçmişi, tam ERP ve ekran kabulü.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

Temel b6748da13001c2dc7a54dcc7bf641f89a6ba1c65; kod c89b4983a972b9965d3018d93911efd9b0bc7ba3 ve 1dc24c9a2313d4765e8ab95c0dd7b300a907a83c. 11 farklı kod/model/test/paket dosyası, 11 zorunlu MD ve ayrı audit/evidence kanıtı. 5/5 hedefli gerçek test (3 SQLite, 2 fixture domain); SHA 6/6. Tam ERP kabul NOT_RUN. Aday 046, canlı son bilinen 043. Main/canlı veri korunur; ara kurulum yok. Kesin ekran kabulü 0/446. Kararlar: admin-only kart denetimi, seçili ilişkili ana veri, tanımlı kişisel alanlar maskeli, mevcut audit verisi; bağımsız alternatif birim fiziksel özellikleri. Açık: paket hiyerarşisi, depozito mali/stock/iade, vergi/ürün tipi, eksik ekranlar, gerçek Panorama/ERP görselleri ve tüm kabul. Kurulum bilgisi: mevcut işletme ortamına işlem yapılmadı; toplu izole kabul ve kullanıcı onayı olmadan kurulum yok.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

Temel 70389bdcbb7e92a6373daf7072671d422eb2033b; kod 016d7df9eb9c1d714be153a83bbe2c82f2882560 ve 63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58. 4/4 hedefli test, SHA 3/3. Tam ERP kabul NOT_RUN. Aday 046; canlı veri ve main korunur, ara kurulum yok. Kesin ekran kabul 0/446. Kararlar: TL ve kuruş kayıpsız dönüşümle sınırlandırma, temel birim motorunu koruma, kaynak sipariş snapshot. Görsel kanıt yok; tamamlandı diye paylaşılmaz.

### Zorunlu ekran görseli teslimi — kullanıcı talimatı, 6 Aralık 2026
Her geliştirme tesliminde ve her tamamlanan ekranda kullanıcıya gerçek çalışan EFE ERP ekran görüntüsü ve erişilebilen resmi Panorama referans ekran görüntüsü yan yana veya ayrı eşleştirilmiş bağlantılarla paylaşılır. Ekran ID, çözünürlük, kaynak commit, rota, test ortamı ve çekim tarihi belirtilir. Alanlar, kolonlar, butonlar, sekmeler, ekran doluluğu, veri/API bağlantısı, yetki ve iş kuralları ile test kanıtı karşılaştırılır. Görseller audit/evidence altında sürüme özel saklanır; gerçek işletme verisi veya sırlar gösterilmez. Resmi referans erişilemiyorsa veya gerçek ERP ekranı çalıştırılamıyorsa durum açıkça DOĞRULANAMADI olarak kaydedilir. Tasarım kataloğu çizimleri gerçek ekran görüntüsü yerine geçmez. KISMİ veya NOT_RUN ekranı tamamlandı/PASS olarak gösterme. Her teslimin kullanıcıya gösterilen sonucunda görsel teslim durumu mutlaka yer alır.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

Temel d4da6aafb8fffbce19a16d87436fb3b82bf5e971; kod 759da3b20db5dfd948c96eb9bba879a2580e925d. 10 kaynak/model/test/paket dosyası, 11 zorunlu MD ve sürüm kanıtı. 7/7 gerçek hedefli test (3 yeni, 4 önceki yeniden çalıştırıldı), SHA 5/5. Gerçek store zincir testi NOT_RUN. Aday 046, canlı son bilinen 043, main ve işletme verisi korunur; kurulum yok. Kesin ekran kabulü 0/446. Kararlar: ortak kümülatif tutar fonksiyonu, iade temel birim, kaynak sipariş snapshot, mevcut geri ödeme ve muhasebe akışı korunur. Resmi Panorama görsel URL'leri doğrulandı, gerçek EFE ERP görseli alınamadı. Tam checkout/Node>=22.22.0 ve kilitli bağımlılıkla izole kabul ve üç çözünürlükte ekran çekimi sonraki kabul önkoşulu. Depozito ve vergi iş kuralları açık.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Temel 923aa81bff5c90eeae9118d320923df8ac8c0f23; kod 0d5bc1d0fa95292197063388020966291f98f911. İki yeni ekran kanıtı betiği, 11 MD ve sürüm kanıtı. Önceki 7/7 hedefli test tekrar PASS, SHA 5/5; yeni ekran aracı helper smoke BLOCKED, gerçek ERP NOT_RUN. Karar: mevcut Playwright Python kullanımı, üç çözünürlük ve sentetik yeni DB, gerçek uygulama dışında üretilmiş görsel kabul edilmez. Çalıştırma yalnız izole temiz checkout (Node >=22.22.0, npm ci, Python playwright ve chromium): python3 scripts/panorama-screen-evidence.py [--chrome /path/to/chrome]. Çıktı audit/evidence/screens-<SHA>-<UTC>/; gerçek görüntüler manifest ile incelenir. Canlı sistem ve main korunur. Ara kurulum yok. Kesin ekran kabul 0/446. Kalan gerçek ERP build, tam zincir, görsel kabul, depozito/vergiler ve diğer ekranlar.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

Kod ce49d1e075d77e4d4c306ae028682e1af8cb4eec; 11 kaynak/test/model dosyası. 7/7 hedefli test, SHA 2/2. 446 ekran, 39 kısmi, 407 diğer, 0 kesin. Tam iş listesi PANORAMA_TOPLU_IS_LISTESI.md. Aday 046, canlı son bilinen 043. Main/canlı korunur, ara kurulum yok. Karar: TL kapsamı, varsayılan izinli eski veriler, POS ön kontrol, tüm izinler kapatılabilir. Gerçek ERP entegrasyon/ekran ve resmi karşılaştırma açık.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

Paket 01 (88 hedef) tek toplu geliştirme teslimi. Önceki a69eea60771b39010008d131bdaec3e0d012b59c; kod c1388067c671ef2ebce4e5b472a8432a9fd7741e. 42 farklı kod/model/migration/test dosyası, dört kod commit, 11 zorunlu MD ve ayrı kanıt/paket/446 iş listesi. 9/9 hedefli test + 047 indeks kontrolü, SHA 15/15. 38/88 kısmi, 50/446 genel, kesin 0. Aday SQLite 047, canlı son bilinen 043. Ana dal ve canlı veri korunur, ara kurulum yok. Kararlar: 1–5 AND koşulu, sınıflandırmada seçili kayıt ve gerekçe (API 100), otomatik tüm grup güncelleme veya kampanya yok; fiyat aynı motor, fatura adresi mali kopyayı değiştirmez. Açık gerçek transaction/HTTP/build/lint/Chrome ve görsel kabul; 88 ekran kapanmadı. Bir sonraki geliştirme aynı paket açık işleri üzerinden.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

7 kaynak/test dosyası (2 JSX, 4 JS kaynak, 1 test); mevcut ortak sorgu motorunun filtre isteklerine açılması, kayıtlı görünüm ve sayısal aralık düzeltmesi. 5/5 gerçek hedefli test, SHA 6/6; kesin ekran 0/446, kısmi 50/446, Paket 01 kısmi 38/88. Aday 047; canlı son bilinen 043. Kararlar: VE, en fazla 5, yalnız izinli ana veri sütunu, filtre taslağı Uygula ile etkin, numeric aralık sayı türü, geçersiz kayıtlı koşullar temizlenir. Gerçek görüntü 0, yeni resmi görüntü yok; build/lint/HTTP/Chrome ve tam kabul NOT_RUN; Node tam proje gereği >=22.22.0, izole test 22.16.0. Main/canlı veri korunur, ara kurulum yok. Devam: ortak kolon yönetimi ve seçim, kartlar ve kalan 88 hedefin açık işleri. [Kanıt](audit/evidence/PANORAMA_ASAMA_18_TEST.md).

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

6 kaynak/test dosyası (2 JSX, 2 JS kaynak, 1 test, package.json); ortak kolon düzeni, kayıtlı görünüm, CSV kolon sırası ve gerçek satır id ile detay adaylandı. 8/8 hedefli test, SHA 8/8. 0 kesin, 50/446 kısmi, 38/88 paket kısmi; aday 047. Kullanıcı yeniden belirtti: Panorama ekran doluluğu, işleyişi ve bağlamları birlikte karşılanır; görünüm tek başına yeterli değil. Kararlar: yalnız ana veri listeleri; genişlik 88–360px, en fazla 2 sabit sütun/480px, yerel kayıtlı görünüm. Yeni gerçek ekran ve resmi görsel karşılaştırması yok; tam uygulama ve tarayıcı NOT_RUN. Main/canlı veri korunur, ara kurulum yok. Sonraki: çoklu seçim, gerçek toplu işlemler ve kart/sekme/bağlı belge bağlamları; kabul ve görsel. [Kanıt](audit/evidence/PANORAMA_ASAMA_19_TEST.md).

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

7 kaynak/model/test/paket dosyası: ürün ve cari listeleri çoklu seçim, ön inceleme, sürüm/filtre kontrollü toplu sınıflandırma, denetim metadata ve kaynak modeli. 2/2 hedefli test, SHA 6/6. 0 kesin, 50/446 kısmi, 38/88 paket kısmi. Aday 047; son bilinen canlı 043. Kararlar: yönetici, görünür sayfa, 1–100 kart, yalnız sınıflandırma allowlist, güncel updated_date, gerekçe, eski dinamik grup akışı korunur. İlk marker uyuşmazlığı yazmadan durdu ve düzeltildi. Gerçek store/rollback, cari test, HTTP/build/lint/Chrome, Panorama ve ERP görselleri NOT_RUN. Main/canlı korunur; ara kurulum yok. Sonraki: gerçek transaction kabulü, kart/sekme ve belge bağlantıları ile kalan toplu işlem kapsamı. [Kanıt](audit/evidence/PANORAMA_ASAMA_20_TEST.md).

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

5 kaynak/test dosyası: RecordScreen.jsx, RelatedRecords.jsx, DocumentDetails.jsx, related-records.server.js, panorama-related-smoke.mjs. Ayrı kart belge sekmeleri, ürün id ile izinli kalem ayrımı ve satın alma detay allowlist. 10/10 gerçek SQLite, SHA 5/5. Kaynak kodu aday, kesin ekran 0/446; kısmi sayımlar 50/446, 38/88 korunur. Aday 047. Karar: tüm belge toplamı korunur, yalnız ürün satırları ayrılır, cari tüm izinli satırları görür; ayrı belge rotası yok. Resmi yardım metinleri erişildi, gerçek ekran görüntüsü 0, piksel karşılaştırması ve tam ERP/HTTP/Chrome/build/lint NOT_RUN. Main/canlı korunur, ara kurulum yok. Devam: gerçek kart bağlamı, bağımsız kalan sekmeler, kaynak belge geçişi ve entegrasyon kabulü. [Kanıt](audit/evidence/PANORAMA_ASAMA_21_TEST.md).

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

4 kaynak/test dosyası. Aşama 21 teslim e3990459 doğrulandı; Aşama 22 alış siparişi–fatura–iade–fiş bağı ve bağlı belge gezinmesi. 11/11 gerçek SQLite, SHA 5/5, NODE_EXIT=0. Kısmi 50/446 ve 38/88; kesin 0. Aday 047. Kararlar: salt okunur, iki ek gezinme seviyesi, alt belge kendi kapsamı, ürün iadesi kesin fatura satırı, cari ve şirket bağı. İlk shell pipeline çıkış anomalisi doğrudan tekrar ile giderildi. Yeni gerçek görsel/resmi görsel karşılaştırması, tam ERP/HTTP/Chrome/build/lint/performans NOT_RUN. Main/canlı korunur, ara kurulum yok. Devam: diğer kart ve hareket bağları, gerçek transaction kabulü, tam ekranlar. [Kanıt](audit/evidence/PANORAMA_ASAMA_22_TEST.md).

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

4 kaynak/test dosyası. Cari kasa hareketleri ve iade/fatura/fiş kaynak bağlantıları. 12/12 SQLite, SHA 5/5, NODE_EXIT=0. Kısmi 50/446, 38/88 paket; kesin 0. Aday 047. Kararlar: salt okunur, kesin cari ve kaynak anahtarı, eski kimliksiz ödemeler tahminle bağlanmaz, ekstre hesabı değiştirilmez. Açık eski TL ödeme kimliği, döviz/çek/senet ilişkileri, mali mutabakat ve tam ERP kabulü. Şartname başlıkları/ilgili kod kontrol edildi; tüm şartname metni bu tur yeniden okunmadı. Gerçek ekran ve Panorama görseli karşılaştırması NOT_RUN. Main/canlı korunur; ara kurulum yok. [Kanıt](audit/evidence/PANORAMA_ASAMA_23_TEST.md).

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

9 kaynak/model/test dosyası; TL/döviz tedarikçi ödemesi kaynak kimliği ve çift yönlü fatura/kasa gezinmesi. 13/13 hedefli test, SHA 6/6, NODE_EXIT=0. 50/446 kısmi, 38/88 paket, kesin 0. Aday 047. Karar: invoice_id ayrı metadata, source_id mevcut tekillik mantığında kalır; kesin cari/fatura/kaynak/yön sorgusu, eski ödeme tahmini eşleştirme yok; ekstre hesabı değiştirilmedi. Gerçek ödeme yazma/rollback/idempotency, muhasebe ve ekstre mutabakatı, tam ERP, tarayıcı ve görsel NOT_RUN. Main/canlı korunur, ara kurulum yok. Devam: çek/senet ve döviz bağlantıları, ödeme entegrasyon kabulü ve kart kapsamı. [Kanıt](audit/evidence/PANORAMA_ASAMA_24_TEST.md).

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

5 kaynak/test dosyası. Cari çek/senet ve döviz sekmeleri, tarihsel ciro-fatura bağlantısı, çek fiş/kasa, iki yönlü döviz-kasa sorgusu ve yeni çek tahsil/ödeme party_id aktarımı. 14/14 SQLite, SHA 6/6, NODE_EXIT=0. 50/446 kısmi, 38/88 paket, kesin 0. Aday 047. Karar: ters cirolar tarihsel ilişkide kalır, güncel risk sayılmaz; döviz bağı iki yönlü kimlik gerektirir; eski veriler değişmez. Gerçek mali yazma/rollback/mutabakat, tarayıcı, build/lint, Panorama görselleri NOT_RUN. Şartname yeniden açıldı, ilgili bölümler incelendi, tamamının yeniden okunduğu doğrulanmadı. Main/canlı korunur, ara kurulum yok. Devam: ödeme/ciro entegrasyon kabulü, risk/ekstre ve kart sekmeleri. [Kanıt](audit/evidence/PANORAMA_ASAMA_25_TEST.md).

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

7 kaynak/test/paket dosyası; ortak kuruş bakiye, yaşlandırma toplamları, sunucudan filtreli fatura toplamı, CSV ve ilişkili belge bağlamı. 5/5 JS birim testi, SHA 5/5. 38/88 paket, 50/446 genel kısmi; kesin 0; aday 047. İlk aday tarayıcı/sunucu import riski nedeniyle yayımlanmadı, son aday toplamları sunucuda üretir. Mevcut onay 30 gün ve kredi politikası korunur. Gerçek store, ERP, HTTP, CSV indirme, Chrome, build/lint, mutabakat ve görsel NOT_RUN. Şartname açıldı, ilgili bölümler incelendi, tamamının yeniden okunduğu doğrulanmadı. Main/canlı korunur; ara kurulum yok. Devam: gerçek entegrasyon kabulü, cari ekstre kaynağı, tedarikçi açık borç ve risk bileşenleri. [Kanıt](audit/evidence/PANORAMA_ASAMA_26_TEST.md).

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

6 kaynak/test/paket dosyası; ekstre tedarikçi ödeme kimliği, eski referans ayrımı, mutabakat uyarısı ve kesin kaynak gezinmesi. 4/4 gerçek birim testi (fixture store), SHA 2/2. Aday 047; 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: eski tekil belge referansı mevcut bakiye uyumu için doğrulanmamış olarak dahil kalır, çelişkili/belirsiz ödeme hariç; eski veriye yazılmaz, rapor tutarı değişebilir. Gerçek store/SQL, mali mutabakat, UI/HTTP/CSV/build/lint/Chrome ve Panorama görselleri NOT_RUN. Main/canlı korunur; ara kurulum yok. Devam: tedarikçi açık borç ve yaşlandırma, gerçek store/mali ve görsel kabul. [Kanıt](audit/evidence/PANORAMA_ASAMA_27_TEST.md).

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

6 kaynak/test/paket dosyası; tedarikçi açık borç, vade ve bekleyen iade alacağı sekmesi, CSV, bağlı faturalar. 3/3 fixture birim testi, 4/4 SHA. Aday 047, 38/88 paket ve 50/446 genel kısmi, kesin 0. Karar: cari tip supplier/both, purchase:read, mevcut ödeme formülü, pozitif borç ve iade alacağı ayrı; eski fallback korunur, veri değiştirilmez. Gerçek ERP store/SQL, HTTP, UI/CSV, build/lint, Chrome, 320 mutabakatı ve Panorama görseli NOT_RUN. Şartname başlıkları/ilgili bölümler kontrol edildi, tamamı yeniden okunmadı. Main/canlı korunur, ara kurulum yok. Devam: gerçek entegrasyon kabulü, ürün kartı eksik sekmeleri ve mali mutabakat. [Kanıt](audit/evidence/PANORAMA_ASAMA_28_TEST.md).

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

7 kaynak/model/test/paket dosyası. Aynı ürün içinde paket–koli–palet hiyerarşisi ve katsayı doğrulaması, form ve liste kolonları. 3/3 birim testi, SHA 3/3. 38/88 paket, 50/446 genel kısmi, kesin 0; aday 047. Kararlar: opsiyonel ilişki, 1–1000000 tam sayı, temel birime doğrudan mevcut dönüşüm korunur, aktif üst ambalajın iç birimini koru; depozito ve karma koli ayrı. Gerçek saveProductTrade, store/SQL, API, satış/stok, tarayıcı ve görsel kabul NOT_RUN. Ana şartnamenin §7–8 ve ilgili AGENTS kuralları okundu, tamamı bu tur yeniden okunmadı. Main/canlı korunur, ara kurulum yok. Devam: depozito, karma koli ve ürün kartı işlevleri ile gerçek entegrasyon kabulü. [Kanıt](audit/evidence/PANORAMA_ASAMA_29_TEST.md).

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

9 kaynak/model/migration/test/paket dosyası. Depozito ve karma koli ana veri ilişkileri, ileri/ters görünüm, miktar/gerekçe/döngü/etkinlik/mükerrer kontrolü. 3/3 hedefli test (2 fixture, 1 SQLite), SHA 4/4. Aday 048; canlı son bilinen 043. 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: iki ilişki türü, üç ondalık ve etkin depozito/seri bileşende tam sayı, yalnız yönetici, ters yön salt okunur, otomatik stok/mali işlem yok. Tam 25 bölüm üç parçada incelendi. Tam store/transaction/audit, migration zinciri, API, UI, build/lint, performans, gerçek ekran ve Panorama karşılaştırması NOT_RUN. Main/canlı korunur; ara kurulum yok. Devam: belge snapshot ve depozito/karma koli gerçek operasyon kuralları, entegrasyon kabulü. [Kanıt](audit/evidence/PANORAMA_ASAMA_30_TEST.md).

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

7 kaynak/test/paket dosyası; teklif/sipariş/sevk/fatura/iade için doğrudan bileşen tanımı tarihsel snapshot kaynak adayı. 17/17 hedefli test, SHA 9/9. Aday 048, 38/88 paket, 50/446 genel kısmi, kesin 0. Kararlar: oran temel birim başına, tek seviye, etkin ilişki/pasif bileşen bilgisi, eski kayda geriye dönük tanım yok, otomatik stok/mali hareket yok. POS/bağımsız yollar, gerçek belge yazma, tam migration, HTTP/Chrome/build/lint ve Panorama görseli NOT_RUN. İlk SHA metin hatası düzeltildi. Şartname başlıkları ve §1–6 metni kontrol edildi, tamamı bu tur yeniden okunmadı. Main/canlı korunur, ara kurulum yok. Devam: gerçek ERP entegrasyon testleri, depozito fiziksel ve mali işlem kuralları, karma koli operasyonu. [Kanıt](audit/evidence/PANORAMA_ASAMA_31_TEST.md).

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Mevcut dal 51734de8 Aşama 31 teslimiyle ilerlediği için alternatif kaynak adayı üzerine yazılmadı. 7 ek dosya: beş belge şeması, teklif detay JSX, yeni gerçek SQLite projeksiyon testi. 18/18 (15 SQLite, 3 fixture), SHA 9/9. Aday 048; 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: mevcut sürüm-1 nesne biçimi, tek seviyeli oran ve salt okunur görünüm korunur; eski veri değiştirilmez. Geçici SHA uyuşmazlığı ve GraphQL hatası sonrası güncel dal esas alındı. Tam 25 bölüm metni incelendi. Gerçek yazma/rollback/HTTP/Chrome/build/lint, mali/stok işlemi, POS ve Panorama görseli NOT_RUN. Main/canlı korunur; ara kurulum yok. [Ek kanıt](audit/evidence/PANORAMA_ASAMA_31_EK_TEST.md).

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

9 kaynak/model/migration/test/paket dosyası; yönetici cari ambalaj emanet takibi, elle teyitli teslim/geri alma ve kaynak fatura/satır bağlantısı; 4/4 gerçek SQLite companyStore, SHA 7/7. Aday 049, canlı son bilinen 043; 38/88 paket, 50/446 genel kısmi, 0 kesin. Karar: fiziksel emanet ayrı, tam sayı, kaynak üst sınırı, iptal sonrası mevcut emanet korunur, seri takipli yeni teslim yok, geçmiş tahmin yok, stok ve mali işlem yok. Hatalı teyit ters kayıt, gerçek depozito iade faturası/depo/seri/muhasebe, API/Chrome/build/lint/tam migration ve görsel NOT_RUN. Resmi DepozitoIade.html incelendi; görsel karşılaştırılmadı. İlk SHA uyuşmazlığı test öncesi düzeltildi. Şartname yeniden açıldı, tam metin okuma doğrulanmadı. Main/canlı korunur, ara kurulum yok. Devam: denetimli hareket düzeltme ve kaynaklı depozito stok/mali belge entegrasyonu. [Kanıt](audit/evidence/PANORAMA_ASAMA_32_TEST.md).

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

6 kaynak/model/migration/test dosyası. Gerekçeli tam ters kayıt, değişmez geçmiş, ters kayıt kimlikleri ve net emanet hesabı. 7/7 gerçek SQLite/companyStore, SHA 8/8. Aday 050, son bilinen canlı 043. 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: asıl hareket değiştirilmez/silinmez, yalnız tam ters kayıt, ters kaydın yeniden ters kaydı yok; negatif bakiye engeli, stok/mali işlem yok. Birim değişimi/kayıp kaynak özel testleri, gerçek depozito iade faturası ve mali/depo/seri entegrasyonu açık. Ana şartname 25 bölüm üç parçada okundu. Gerçek tarayıcı, API, derleme, tüm migration ve yedek/geri yükleme uyumluluğu NOT_RUN. Görsel eşdeğerlik DOĞRULANAMADI. Main/canlı korunur; ara kurulum yok. [Kanıt](audit/evidence/PANORAMA_ASAMA_33_TEST.md).

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

9 kaynak/model/migration/test/paket dosyası. Fiziksel emanet teslimi ile mevcut ayrı ambalaj satırının doğrudan stok çıkışını eşleştirme; depo/raf/lot, gerekçe, değişmez bağlantı. 10/10 gerçek SQLite/companyStore, SHA 11/11. Aday 051, canlı son bilinen 043; 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: yalnız yönetici, tekil fatura ve kesin satır/birim, bir emanet bir tam stok çıkışı, geri alma/irsaliye/seri/çoklu lot kapsam dışı; stok/mali kayıt üretilmez. Hatalı bağ düzeltmesi, sonraki iptal otomatik denetimi, gerçek depozito iade faturası, mali entegrasyon, API/Chrome/build/lint/tam migration ve görsel NOT_RUN. Şartname 25 bölüm başlıkları kontrol edildi, tamamı bu tur yeniden okunmadı. Main/canlı korunur, ara kurulum yok. Devam: geri alma stok bağlantısı ve denetimli bağlantı düzeltmesi. [Kanıt](audit/evidence/PANORAMA_ASAMA_34_TEST.md).

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

11 benzersiz kaynak/model/migration/test/paket dosyası. Geri alma stok bağlantısı ve gerekçeli tarihsel iptal, önceki correctDepositCustody eksik export onarımı, eski hata mesajı korunması. 3/3 hedefli test (2 saf kural, 1 minimal SQLite), SHA 3/3. Aday 052, canlı son bilinen 043; 38/88 paket, 50/446 genel kısmi, 0 kesin. Karar: ayrı değişmez iptal, aktif çift tekil, bağlı geri alma öncelikle iptal, emanet/stock/mali kayıtlar değişmez. İrsaliye, seri, çoklu lot ve sonraki kaynak iptali otomatik mutabakatı açık. Gerçek store/API, önceki regresyonlar, tam migration, build/lint, Chrome ve görsel NOT_RUN. Şartname açıldı, başlıklar doğrulandı, tamamı yeniden okunmadı. Main/canlı korunur; ara kurulum yok. [Kanıt](audit/evidence/PANORAMA_ASAMA_35_TEST.md).

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

9 kaynak/model/test/paket dosyası; 17 ürün tipi, ürün kartı ve grid alanı, bağımsız depozito iadesi için yalnız aktif depozito ürünlerini seçen yönetici sunucu rehberi. 4/4 gerçek hedefli test (1 saf, 3 SQLite), SHA 3/3. Aday 052; 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: Panorama 12 tipi ve §7 ek türlerini birleştir; sınıflandırma otomatik mali/stok davranışı doğurmaz, eski tür bilinmiyorsa boş, DI/DS anlamları uydurulmaz. Depozito İade resmi referansı bağımsız belgeyi doğrular; önceki fiziksel emanet sistemi korunur ancak bu ekran sayılmaz. Rehber henüz iade formuna bağlanmadı. Gerçek kart yazma/grid/HTTP/UI/build/lint/tam migration ve görsel NOT_RUN. Şartname 25 bölüm tam açıldı/incelendi. Main/canlı korunur; ara kurulum yok. Devam: bağımsız depozito iade belge taslağı, başlık/satır, ürün rehberi ve hesaplama kuralları. [Kanıt](audit/evidence/PANORAMA_ASAMA_36_TEST.md).

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

11 kaynak/model/migration/test/paket dosyası. Bağımsız depozito iade taslak menüsü, liste, başlık, ürün rehberi, satır, kayıt/düzenleme/iptal altyapısı. 8/8 hedefli test (4 yeni + 4 önceki), SHA 6/6. Aday 053; önceki sayım 38/88 paket, 50/446 genel kısmi; yeni ekran hedef kimliği sayımı yeniden yapılmadı, kesin 0. Karar: DIT taslak no, yalnız yönetici, temel birim, serbest hareket tipi, DI/DS anlamı tahmin edilmez; 1–200 satır/0–3650 vade günü; kesin mali/stok kaydı yok. Gerçek store/audit/API/UI, tam migration, build/lint/Chrome, performans ve görsel NOT_RUN. Şartname 25 bölüm okundu. Main/canlı korunur, ara kurulum yok. Devam: bağımsız belge fiyat/vergi/iskonto, birim, depo ve mali kuralları doğrulaması ve tam entegrasyon. [Kanıt](audit/evidence/PANORAMA_ASAMA_37_TEST.md).

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

7 kaynak/model/test/paket dosyası. Birim dönüşümü ve TL fiyat/tek oranlı iskonto/kart KDV taslak hesabı, Hesapla salt okunur API ve sonuç tablosu. 12/12 hedefli test (4 yeni+8 önceki), SHA 9/9. Aday 053; önceki sayım 38/88 paket, 50/446 genel kısmi, kesin 0. Karar: varsayımsal TL ön hesap, elle fiyat, tek oran, ürün kartı KDV, eksik fiyat null; gerçek vergi/muhasebe değildir. Çoklu/dip iskonto, muafiyet, DI/DS, özel vergiler, otomatik fiyat, döviz, stok/lot/seri, gerçek mali kayıt, gerçek store/API/build/lint/Chrome ve Panorama görseli NOT_RUN. Ana şartname 25 bölüm okundu. Main/canlı korunur, ara kurulum yok. Devam: fiyat rehberi, stok/depo bilgisi, vergi ve iskonto kuralları doğrulaması. [Kanıt](audit/evidence/PANORAMA_ASAMA_38_TEST.md).

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

7 kaynak/model/test/paket dosyası. Depo fiziksel miktarı ve birim dönüşümü, mevcut TL satış fiyat kriteri önerisi, kayıt anında fiyat doğrulaması ve snapshot. 16/16 hedefli, SHA 11/11. Aday 053; önceki 38/88 paket, 50/446 genel, 0 kesin. Karar: sorgu anı fiziksel bakiye, açık sorgu ve fiyat seçimi, manuel fiyat mümkün; kesin iade bedeli/stock/mali kayıt değildir. Yeni testlerde store ve fiyat motoru fixture; gerçek fiyat motoru, HTTP/Chrome/build/tam migration ve görsel NOT_RUN. Ana şartname bu tur tamamen tekrar okunmadı. Main/canlı korunur; ara kurulum yok. Devam: iade deposu ürünleri, vade çift yönü ve doğrulanmış ticari belge alanları. [Kanıt](audit/evidence/PANORAMA_ASAMA_39_TEST.md).

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

7 kaynak/test/paket dosyası. A39 dal teslimi doğrulandı; A40 çift yönlü vade, iade depo ürünleri sorgu ve toplu taslak ekleme. 19/19 hedefli, SHA 14/14. Aday 053; önceki 38/88 paket, 50/446 genel, 0 kesin. Karar: yalnız etkin iade deposu ve pozitif aktif depozito ürünleri, tekrar ekleme yok, 200 satır sınırında tüm ekleme reddi, uygunsuz miktar uyarısı, fiyat/DI/DS bilinmiyor, teyit zorunlu; stok veya mali işlem yok. Depo değişiminde satır manuel kontrolü, gerçek store/API/UI/build/tam migration ve görsel NOT_RUN. Ana şartname 25 bölüm açıldı. Main/canlı korunur; ara kurulum yok. Devam: hızlı giriş, toplu kod/barkod ve cari bakiye bağlantıları. [Kanıt](audit/evidence/PANORAMA_ASAMA_40_TEST.md).

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

5 kaynak/test/paket dosyası. A41 kesinti sonrası aday doğrulandı; hızlı/toplu kod-barkod çözümleme, birim korunması ve cari ekstre bağlantısı. 23/23 hedefli (4 yeni gerçek minimal SQLite, 19 önceki), SHA 16/16. Aday 053, önceki 38/88 paket, 50/446 genel, kesin 0. Karar: tek hatada tüm grup reddi, ayrı tekrar satırları, 200 satır/32000 karakter, ağırlıklı barkod yok. Cari ekstre mevcut bileşenle kaynak düzeyinde; gerçek UI/API/ekstre/derleme/tam migration/görsel ve mali entegrasyon NOT_RUN. Ana şartname A41'de üç parçada açıldı. Main/canlı korunur, ara kurulum yok. Devam: bağımsız iade başlığının sevk adresi, ödeme varsayılanları ve doğrulanmış hareket tipi altyapısı. [Kanıt](audit/evidence/PANORAMA_ASAMA_41_TEST.md).

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

7 kaynak/test/paket dosyası. Müşteri sevkiyat adresi ve uyumlu ödeme varsayılanı kaynak adayı, 3/3 fixture test ve 2/2 SHA. Ana şartname 25 bölüm iki parçada açıldı. Aday 053; 38/88 paket, 50/446 genel kısmi, kesin 0. Main SHA 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı; canlı/ara kurulum yok. SONRAKI_SOHBET_TALIMATI.md bu dalda 404; AGENTS ve mevcut devir esas alındı. Tam store/API/React/derleme/lint/Chrome ve görsel NOT_RUN. Devam: hareket tipi ve banka/hesap altyapısının mevcut sistemle doğrulanması; mali kayıt üretme yok. [Kanıt](audit/evidence/PANORAMA_ASAMA_42_TEST.md).

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

10 kaynak/model/test/paket dosyası. Hareket tipi ve mevcut banka/POS hesabı taslak bağlantısı. 3/3 fixture, SHA 2/2. Aday 053, 38/88 paket ve 50/446 genel kısmi, kesin 0. Ana şartname A42'de tam açılmıştı; A43'te ilgili bölümleri tekrar incelendi, tamamı yeniden okunmadı. Main SHA 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı. Canlı ve ara kurulum yok. Tam store/API/JSX/build/lint/Chrome ve görsel NOT_RUN. Devam: gerçek banka ana verisi-hesap hiyerarşisi, belge üretici rehberi ve sevk tarihi; mali kurallar doğrulanmadan kesin kayıt oluşturma.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

11 kaynak/model/test/paket dosyası. Üretici kapsamı ve sevk tarihi. 3/3 hedefli ve SHA 2/2; aday SQLite 053, 38/88 paket ve 50/446 genel kısmi, kesin 0. Ana şartnamenin tamamı bu tur yeniden okunmadı, önceki talimat ve resmi depozito kılavuzu uygulandı. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı; canlı/ara kurulum yok. Tam store/API/React/build/lint/Chrome ve Panorama ekran kabulü açık. Simülasyon ayrı sentetik prototip, gerçek ERP kabulü değildir. A45: banka ana kartı-hesap ilişkisi ve doğrulanmış mali parametre altyapısı.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

A45: 14 kaynak/model/test/paket dosyası; banka ana veri türü, mevcut banka/POS hesaplarının bağlantı yönetimi ve depozito taslağında banka bağımlı hesap seçimi. Aday SQLite 053; yeni migration yok. Önceki 38/88 paket ve 50/446 genel kısmi sayımı korunur; kesin 0. 3/3 hedefli fixture test; SHA 2/2. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı. Canlı veri/ara kurulum yok. Tam entegrasyon, ekran kabulü ve tüm şartnamenin eksiksiz yeniden okunması bu tur doğrulanmadı (çıktı kesildi). Devam: müşteri-banka hesabı ataması, DBS uygunluğu, ortak ticari belge entegrasyonu; doğrulanmamış mali işleyiş oluşturma.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

A46: 10 kaynak/model/test/paket dosyası; müşteri hesap ataması, DBS taslak kontrolü. Hedefli 3/3, A45 tekrar 3/3, SHA 2/2. Önceki 38/88 paket ve 50/446 genel kısmi sayımı değişmedi, kesin 0; yeni ekran sayımı yapılmadı. Aday 053, migration yok. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı; canlı/ara kurulum yok. Ana şartname bu tur bütünüyle tekrar okunmadı. Devam: DBS hesap rehberi müşteri filtresi, şube/gerçek sözleşme kuralları, ortak ticari belge başlıkları; tam kabul ve gerçek görsel karşılaştırma.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

Yeni çalışma modeli B01: 11 kaynak/test/paket dosyası, 9 mevcut liste rotası ve ortak RecordScreen; 7/7 hedefli, 13/13 SHA. 446 hedef 32 paket, 18 modül. 50/446 önceki doğrudan kısmi ve 38/88 ürün/cari sayımı korunur, kesin TAM 0. Aday 053, main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı; canlı veri/ara kurulum yok. Ana şartnamenin tamamı bu tur yeniden okunmadı; önceki kaynak ve ilgili 3/4 bölümü kullanıldı. Tam kabul/ekran NOT_RUN. Yeni plan PANORAMA_TOPLU_GELISTIRME_MODELI.md.

## B01 — GitHub Actions toplu kabul

CI tanımı commit `94498ea8ebf27e23ee5cc342d8cedf6ebca2a298`, `.github/workflows/panorama-toplu-kabul.yml`. Sadece development/panorama-ilk-toplu kaynak değişiklikleriyle tetiklenen, salt okunur depo erişimli, Ubuntu/Node 22, npm ci ve npm run acceptance; canlı dağıtım ve üretim erişimi yok. Önceki çalışmayı iptal eden concurrency, 25 dakika üst sınır, kabul logu artifact 14 gün. İlk push sorgusunda workflow run dönmedi: CI sonucu NOT_VERIFIED, tam kabul NOT_RUN. İş akışı yapılandırıldı ancak tetiklenme/runner/izinler henüz doğrulanmadı. GitHub Actions kullanımı depo planının runner dakika kotasına tabidir. CI veya gerçek ekran kabulü olmadan TAM yok.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B02 kabul onarımı ve ortak filtre: 6 onarım dosyası, 7 ortak filtre/regresyon dosyası. 16 ek profil; 3 yeni test adayı. Gerçek ilk CI hataları kayıt altına alındı; onarım tekrar sonucu ve yeni filtre kabulü henüz doğrulanmadı. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce korunuyor; aday 053, canlı/ara kurulum yok. 25 bölüm şartname bu tur tamamen okundu. Önceki 50/446 ve 38/88 doğrudan kısmi, TAM 0. Sonraki: CI sonucunu incele, kalan hataları düzelt, T01/T02 modül paketi.

## B02 — onarımın gerçek kabul sonucu (7 Aralık 2026)

Onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6: GitHub Actions run 47701697012, job 146246961963. Gerçek job logu doğrulandı: 322 test, 322 PASS, 0 FAIL, 0 SKIP; lint PASS; üretim derlemesi PASS; HTTP 1/1 PASS. 25 önceki test hatası ve 5 lint hatası yeniden çalıştırmada giderilmiş olarak doğrulandı. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701697012 . Bu sonuç onarım commitine aittir; sonraki 16 profil filtre genişletmesi ve 3 yeni test için aynı PASS iddia edilmez. Yeni kaynak/devir commit 84c55bf1ab8cdfc5d4903866ece7ffabe30cdaeb CI sorgusu: [{"id":47701985417,"status":"in_progress","conclusion":null}]. Görsel kabul NOT_RUN. Ana dal/canlı korunur.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B03 T01 22 benzersiz kaynak/test/schema/paket dosyası (ilk commit 20 + ek committe 2 yeni dosya); 8 kart türü + hiyerarşi, 10 katalog hedefi kaynak adayı, 6 eski rota bağlantısı. B02 325/325 gerçek tam teknik PASS. B03 CI henüz doğrulanmadı. Önceki 50/446 doğrudan kısmi + 10 yeni kaynak adayı; 38/88 paket aynı, kesin 0. Aday 053, main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı; canlı/ara kurulum yok. Ana şartname SHA db843e676a7023e3e9e208b23d278da096f69424 önceki tam okunan B02 ile aynı, bu tur 25 bölümün tam metni tekrar okunmadı. T01 17 referans dosyası ve iki resmi sayfa açıldı. Açıklar: T01 gerçek görsel, CI, banka adı/şube hesap, organizasyon kapsamı/parametreler; sonraki T02 ürün kartları.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04 T02 17 kaynak/test/schema/paket dosyası; 12 kart sekmesi, ürün kimlik ve distribütör ilişkisi, bileşen audit. 15 hedef karşılaştırıldı, önceki 60/446 genel kısmi ve 38/88 paket kısmi sayımı korunur (çifte sayım yok). B03 328/328 teknik PASS, B04 CI 47704784706 bekliyor. 053 aday, main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce korundu. Ana şartname SHA db843e676a7023e3e9e208b23d278da096f69424 aynı; 25 bölüm tamamı bu tur tekrar okunmadı. Resmi ürün kılavuzu okundu, gerçek ekran kabulü yok. Açık vergi/operasyon/parametreler. Sonraki T03 ürün yönetimi, eksik açık kalemler.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

B05 T03 20 kaynak/test/model/paket dosyası, 9 tanım türü + dinamik grup, bağlı ürün listesi, seviye 1/2. Ana şartname 25 bölüm tamamı bu tur yeniden okundu; SHA db843e676a7023e3e9e208b23d278da096f69424. 15 katalog hedefinin referansları getirildi; iki resmi sayfa erişildi, Ürün Grup sayfası erişilemedi. 60/446 genel ve 38/88 ürün/cari önceki sayım korunur; kesin 0. CI sonucu bu notta doğrulanmadı. Aday 053; main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce korundu. Açık kampanya, ek alan, dosya, seviyeli toplu atama, görsel kabul. Sonraki T04 ürün işlemleri.

## B05 — gerçek teknik kabul sonucu (7 Aralık 2026)

Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738, GitHub Actions run 47708028924/job 146266955981: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708028924 . Gerçek job logu doğrulandı: 334/334 yerel test PASS, 0 FAIL, 0 SKIP. Üç yeni ürün tanımı testi 285–287 PASS. Lint PASS, üretim derlemesi PASS, mevcut HTTP regresyon kabulü 1/1 PASS. Yeni ekrana özel HTTP/tarayıcı senaryosu yok; gerçek ekran ve Panorama karşılaştırması NOT_RUN. Önceki 60/446 genel, 38/88 ürün/cari kısmi sayımı korunur; kesin 0. Ana dal ve canlı veri korunur.


## O01 — otomatik geliştirme protokolü (7 Aralık 2026)

Taban `7d8b2c2cd732467215aa354fc37c52595d8ba689`. OTOMATIK_GELISTIRME.md eklendi; sıradaki T04, mevcut CI ve tek yazıcı/ana dal koruma protokolü. Uygulama/migration değişmedi; yeni test NOT_RUN, eski B05 kanıtı değişmedi. Otomatik görev aktivasyonu ve ilk çalışma ayrı doğrulanacak. Kesin ekran kabulü ve mevcut sayımlar değişmedi.


## B06.1 — Ürün bileşim bütünlüğü adayı (7 Aralık 2026)

Taban `7e21bfbcc8f3a707b7d955f7cebc943b427b62f9`; dal `development/panorama-ilk-toplu`. B05 gerçek CI 334/334, lint/build/HTTP PASS. B06.1: bağlı karma koli/depozito tanımları varken temel birim değişikliği (pasif tarihçe dahil) engellenir; etkin kesirli bileşen miktarı zorunlu seri takibine geçişi engeller. Şirket kapsamı mevcut store üzerinden korunur; kaynak ilişki satırları değiştirilmez. İki yeni SQLite regresyon senaryosu mevcut test dosyasına eklendi. B06.1 CI ve görsel kabul NOT_RUN; beklenen yerel 336, kesin ekran tamam sayısı artmadı. Şema 053, migration yok, main ve canlı veri korunur, ara kurulum yok. Resmi referans https://yardim.univera.com.tr/Help/tr-TR/Urun.html ürün tipi, birim, karma koli ve depozito işlevlerini doğrular; bu bütünlük kilitleri EFE'nin özgün güvenli tasarım kararıdır. B06'nın barkod/ambalaj, ürün özellik/eşdeğer, demirbaş/hizmet/rakip, fiyat ve rapor kapsamı halen açık; mevcut modüllerle ekran bazında karşılaştırılacak. Kanıt: audit/evidence/PANORAMA_B06_1_TEST.md.


## B06.1 gerçek kabul — 7 Aralık 2026
Kaynak f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; run 47708875989/job 146269639360: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Gerçek job logu: 336/336 yerel PASS, 0 FAIL, 0 SKIP, yeni testler 291–292 PASS; lint/build/HTTP 1/1 PASS. Ekran ve görsel NOT_RUN.


## B06.2 / T04 ürün çalışma alanları — 7 Aralık 2026
Taban f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; /urunler mevcut rota korunarak 15 sekmeli ürün çalışma alanı. URN-031 barkod, 032 birim/ambalaj, 033 depozito tür kartları, 034 karma koli, 035 paket, 036 hizmet, 037 demirbaş, 038 rakip, 039 fiziksel özellik, 040 muadil, 041–042 fiyat kartı/simülasyon, 043 hareket, 044 mevcut toplu sınıflandırma, 045 stok inceleme. Mevcut gerçek paneller yeniden kullanılır; alt kayıtların şirket geneli ayrı listesi/CSV ve dinamik özellik, tam raporlar, depozito ilişki ana ürünlerinin bağımsız sorgusu açık. Depozito tür listesi yalnız Depozito kartlarını kapsar; tüm ana ürünlerin ilişkileri genel ürün kartında korunur. Tür kapsamı sunucu ve CSV'de admin/allowlist/şirket ile sabit, özel tür formu türü sabit yazar; kapsamlı toplu işlem yalnız genel ve toplu sekmede. CSV ürün kartlarını içerir, alt satırları değil. Katalog 15 REFERANS.md incelendi; 13 doğrulanamayan resmi eşleşme, URN-041/042 fiyat kılavuzu bağlantısı mevcut (https://yardim.univera.com.tr/Help/tr-TR/Fiyat.html), bu tur dış sayfa/görsel yeniden erişimi yok. Özgün EFE çalışma alanı seçimi, Panorama birebir ekran iddiası yok. 1 yeni SQLite test; beklenen 337; yeni CI, ekran, 3 çözünürlük, görsel NOT_RUN. Aday şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 sayımı yeniden yapılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


## B06.2 gerçek teknik kabul
Kaynak 89c707091e08330a416ec99e1273b5e020102a74; run 47709843861/job 146272710662 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Gerçek log: 337/337 yerel PASS, 0 FAIL, 0 SKIP; yeni test 288 PASS, lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B06.3 şirket geneli ürün tanım kayıtları — 7 Aralık 2026
Taban f8f9c892212c788e76da4d1a4d21f23d6a8fcb91. URN-031/032/033/034/035/040/041/042: mevcut ürün üzerinden işlem korunarak 5 gerçek alt kayıt listesi (alternatif barkod, birim, fiyat, eşdeğer, depozito/paket bileşimi) eklendi. Şirket kapsamlı SQL bağlantıları, admin, izinli kolon, sayfa, filtre, sıralama, aynı kapsam CSV; kayıp bağlantı boş gösterilir. Detay mevcut ana ürün panelini açar; yeni kayıt ürün üzerinden yapılır; seçili alt kayıt doğrudan tek tıkla düzenlenmez. Ana barkod mevcut ürün kartı alanındadır. Bileşim listesi her üç sekmede tüm iki türü gösterir. Dinamik özellikler, tam raporlar, resmi Panorama görselleri ve tarayıcı kabulü açık. 1 yeni SQLite regresyonu, beklenen 338; yeni CI NOT_RUN. Şema 053, migration yok; önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.


## B06.3 gerçek teknik kabul
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47; run 47710309833/job 146274214361 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Gerçek log 338/338 PASS, 0 FAIL, 0 SKIP; yeni test 289 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Taban b35afef8a83ec692927b2a9c06fd21daec541010. URN-018/039 ve şartname 18: 6 veri tipi, ayrı tanım/değer, yönetici yetkisi, şirket kapsamı, gerekçe/denetim, seçenek ve tür koruması, ürün kartı sayfalı değer paneli, şirket geneli filtre/sıralama/CSV. Migration 054, iki benzersiz indeks ve tanım lookup; mevcut kayıtlar değiştirilmez. İsteğe bağlı özellik, zorunluluk/otomatik iş kuralı/diğer modül entegrasyonu henüz yok; tanım seçenekleri değer varsa değişmez, pasif değer tarihçede kalır, referans yalnız ürün. Yeni test adayı 339, CI/görsel NOT_RUN. Panorama özel ekranı doğrulanamadı; özgün şartname çözümü. Main ve canlı korunur, kurulum yok. Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B07_TEST.md.


## B07.1 — 7 Aralık 2026: başarısız kabul onarımı
B07 kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932; run 47710798642/job 146275744934 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710798642 . Gerçek log: 339 yerel, 316 PASS, 23 FAIL, 0 SKIP; lint/build/HTTP 1/1 PASS; genel FAIL. Kök neden 22 yedek/restore ve güncelleme provasında ortak CURRENT_SCHEMA=53 (054 migration ile uyuşmuyor); 1 özellik testinde yanlış varsayılan sortKey=code (ProductAttributeValue için attribute_code geçerli). B07.1: ortak beklenen şema 54; diğer doğrulamalar ve yanlış hedef reddi korunur; yabancı şirket boş liste testinde izinli sortKey, yetkisiz kolon reddi değişmez. Yeni 053→054 gerçek yedek/geri yükleme regresyonu: eski kayıt/audit aynı, kaynak ve yedek 053, hedef 054, benzersiz tanım ve ürün-değer çifti, şirket ayrımı. Beklenen 340 test, yeni CI NOT_RUN. Üretim kodu/migration değiştirilmedi; main ve canlı korunur; ürün raporlarına geçiş kabul sonrasına bırakıldı. Görsel NOT_RUN. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.


## B07.1 gerçek teknik kabul
Kaynak 464e21f368109ed54f9615d2d62cc99e7f2b9c9b; run 47712453616/job 146281059655 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . Gerçek log 340/340 PASS, 0 FAIL, 0 SKIP; 053→054 test 23 ve özellik test 291 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B08 — ürün raporları, 7 Aralık 2026
Taban 9053c9db21b7232d216e24db168d4a6059a48822. URN-045 özgün EFE çözümü, URN-043 ilişkili inceleme. İki salt okunur sanal grid: şirket geneli ürün fiziksel stok defteri dengesi (mili birim işaretli toplam, hareket sayısı, son tarih, minimum/maksimum uyarısı, sıfır/negatif, kategori/marka; pasif ve hareketsiz kart dahil), şirket geneli hareket defteri (dahil başlangıç/bitiş, ürün/depo/raf/lot/seri/SKT/belge/maliyet). Admin, şirket kapsamı, filtre/sıralama/sayfa, aynı kapsam tüm CSV, mevcut kart stok/iz/maliyet ve hareket paneli. Fiziksel miktar rezervasyonlu satışa uygun stok değildir; farklı birimler toplanmaz. Güncel ad/birim tarihsel snapshot değildir; maliyet boşsa hesaplanmaz. Yeni test 341 beklenir; CI ve görsel NOT_RUN. Tarihsel stok bakiyesi, stok değerleme, satış/alış kârlılık raporları, resmi Panorama ekranı açık. Şema 054 değişmedi, ana dal/canlı korunur. Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B08_TEST.md.


## B08 gerçek teknik kabul
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a; run 47713162144/job 146283322506 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . Gerçek log 341/341 PASS, 0 FAIL/SKIP; yeni test 292 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Taban 6408cae658ea743eb96b3581ca63211dbc40fa11. URN-045: salt okunur ProductPeriodReport, iki tarih zorunlu; açılış < başlangıç, dönem iki sınır dahil, kapanış <= bitiş. İşaretli hareket, giriş/pozitif sunulan çıkış, kapanış; BigInt sabit nokta dönüşümleri ve SQL tam sayı toplamları, taşma hatası kapalı; kayıtlı signed total_cost kuruş toplamı, eksik maliyet ilgili tutarı NULL bırakır, geçersiz/boş tarih sayılır ve tutar güvenilmez (miktar yalnız bilinen tarih). Aktif/pasif, sıfır, şirket/admin, filtre/sayfa/sıralama, tarih kolonları dahil bütün eşleşmeler CSV. Güncel kart birimi/tanımı; geçmiş kart snapshot, finansal değerleme, tarihsel karantina/rezervasyon, kârlılık değil. Resmi Panorama ekranı DOĞRULANAMADI; özgün çözüm, gerçek görsel NOT_RUN. Yeni test 342 beklenir; CI NOT_RUN. Şema 054 değişmedi. Main/canlı korunur, ara kurulum yok; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B09_TEST.md.


## B09 gerçek teknik kabul
Kaynak a4eb5b7cab0effde473601d4d759788487544824; run 47713512914/job 146284451931 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . Gerçek log 342/342 PASS, 0 FAIL/SKIP; yeni test 293 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B10 — ürün fatura performansı (7 Aralık 2026)
Taban b8ef617d2d9823bd782519056ab929e1566a406c. URN-045: iki salt okunur sanal grid, tarih aralığı zorunlu. Ürün bazlı kesinleşmiş satış/alış fatura miktar ve KDV hariç kayıtlı TL tutarları, açıkça kayıtlı line_cost_total ile iade öncesi brüt fark/marj, eksik alan sayısı; cari ve belge anı temsilci adı filtrelenebilen fatura kalemleri. SQL sabit nokta tam sayı toplamları, eksik maliyet/tutar NULL, company/admin, sayfa/sıralama/filtre/tarih dahil tüm CSV. Döviz yeniden çevrilmez. Yalnız güncel posted faturalar; iadeler, iptal/reversal olaylarının dönemsel muhasebesi, kârlılık netleştirmesi, geçersiz tarihli/kalemsiz belgeler kapsam dışı; mevcut ürün özeti kayıp kartı dışlar, kalem listesi gösterir. Temsilci/cari gruplanmış özet değil, filtrelenebilir detay. Net dönem kârı değil. Resmi Panorama ekranı DOĞRULANAMADI, görsel NOT_RUN. Şema 054 aynı; yeni test 343 beklenir, CI NOT_RUN. Main/canlı korunur, ara kurulum yok. 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B10_TEST.md.


## B10 gerçek kabul ve kalıcı çalışma optimizasyonu — 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87; run 47714141854/job 146286367205 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47714141854. Gerçek log: 343/343 PASS, 0 FAIL/SKIP, test 294 PASS; lint/build/HTTP 1/1 PASS. Panorama gerçek ekranı NOT_RUN; önceki kapsam sınırlamaları geçerli. Kullanıcının yeni kalıcı çalışma ve sohbet kapasitesi optimizasyonu AGENTS.md dosyasına eklendi: 5–6 satır sonuç, tüm teknik ayrıntılar MD, SHA doğrulaması, zorunlu inceleme/test/görsel/kapsam aynı, main ve mevcut işlevler korunur. Bu belge turunda üretim kaynak kodu veya şema değişmez. B11 sonraki iş: iade/iptal olayları, cari/temsilci ürün performansı. Yeni CI gerekmez; B10 gerçek kabul yukarıda. 60/446 kısmi, kesin 0 yeniden sayılmadı.


## B11 — kabul hatası ve onarım kaydı (7 Aralık 2026)
B11 ilk kaynak 916c1743d971752183579e5e4aaa6eb9ceb1b3a5, son kaynak bf1cf2ae36784f510522eb31a71d12786d582583. Ürün, müşteri×ürün, temsilci×ürün ve fatura/iade/iptal olay defteri adayı. Satış/alış iadesi, satış iade ters kaydı ve tarihli satış iptali olay bazlı; kayıtlı TL tutar/maliyet; eksik alan/tarih/kaynak uyarıları, admin/şirket ve filtre. Şema 054 değişmedi. Önceki gerçek koşu 47716853318/job 146295042812: 345 test, 342 PASS, 3 FAIL (SQLite datatype mismatch), HTTP 1/1 PASS; başarısız sonuç kabul değildir. Tarih parametresi 7 çift olarak düzeltildi, tanılama kaldırıldı, B10 uyumluluk beklentileri güncellendi. Son koşu 47717123255/job 146295994498 kaynak bf1cf2ae36784f510522eb31a71d12786d582583 halen çalışıyor; nihai sonuç yok. B10 son kabul 343/343. Görsel kabul NOT_RUN; resmi Panorama ekranı doğrulanamadı. İncelemede eski B10 senaryosunda eksik iptal tarihi nedeniyle net kâr/marj NULL olmalıdır; güncel beklenti 40 olabilir, yeni log ile doğrulanacak. Ayrıca ürün özetindeki >32 kolonun CSV API sınırı, tarih seçilmemiş hareket defteri ve Detay bağlantısı regresyon riski açık. Kapsam 60/446 kısmi, kesin 0 değişmedi. Main/canlı korunur; ara kurulum yok. Ayrıntı audit/evidence/PANORAMA_B11_TEST.md.


## B11.1 — rapor bütünlüğü ve regresyon onarımı (7 Aralık 2026)
Taban `5ed49e745e858974a72bf39ed64d387a29a95a03`. B11 gerçek kabul run 47717651004/job 146297617258: 345/345 PASS, 0 FAIL/SKIP; lint, build ve HTTP 1/1 PASS. Kaynak https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717651004 . B11.1 adayı: ürün net performansının 32'yi aşan yetkili kolonları için CSV sınırı yalnız ProductInvoiceSummaryReport kapsamında 64'e kadar açıldı; tüm diğer ekranlarda 32, 12 KB istek sınırı, şirket/rol, izinli kolon ve mükerrer kolon reddi korundu. Ürün hareket defteri tarihsiz, tek sınır veya iki sınırla açılır; Detay paneli geri getirildi. Ürün özetine veri durumu/etkinlik kolonları eklendi. Gerçek HTTP geniş CSV başlıkları, şirket izolasyonu, yetki ve yasak/mükerrer kolon testleri ile brüt-iptal-net mutabakat doğrulaması eklendi. Yeni CI NOT_RUN; önceki PASS yeni kaynağa aktarılmaz. Şema 054 değişmedi. Main/canlı veriye dokunulmadı, ara kurulum yok. Görsel kabul ve resmi Panorama eşleşmesi DOĞRULANAMADI (1366×768, 1440×900, 1920×1080 NOT_RUN); kapsam 60/446 kısmi, kesin 0 yeniden sayılmadı. Sıradaki görev: yeni CI sonucunu doğrula, ardından dönem/grup raporları ve gerçek ekran kabulü. Ayrıntı audit/evidence/PANORAMA_B11_1_TEST.md.


## B11.2 — kabul düzeltmesi (7 Aralık 2026)
B11.1 kaynak d39fe0d84148be6e1240460c643d49fa55db2749, run 47718144101/job 146299205299: yerel 345/345 PASS, lint/build PASS, HTTP 0/1 FAIL; gerçek CSV 43 kolonun tamamını tırnaklı döndürdü, test tırnaksız başlık bekledi. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47718144101 . B11.2: bağımsız tırnaklı başlık beklentisi düzeltildi; geniş rapor CSV şirket/rol/kolon güvenliği kontrolleri korunuyor, diğer ekran sınırı için tarih kapsamı olmayan istek kullanılıyor. Hareket defteri tüm tarihler, yalnız başlangıç, yalnız bitiş; liste ve CSV eşleşmesi ile kaynak ürün ID regresyonu eklendi. Üretim kaynak kodu, veri ve şema 054 değişmedi. Yeni kabul NOT_RUN; önceki B11.1 FAIL geçerlidir. Main/canlı korunur, ara kurulum yok; gerçek görsel ve Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI. Kapsam 60/446 kısmi, kesin 0 yeniden sayılmadı. Sonraki etap yeni kabul ardından dönem/grup performansı. Kanıt audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — günlük / aylık satış performansı (7 Aralık 2026)
Kaynak taban: 245c273bec8c4c2cfdd39fc8b0cd87265be4e964. Yeni ProductSalesPeriodReport, günlük/aylık gruplama ile cari × belge anı temsilcisi × ürün düzeyinde olay-temelli satış performansı sunar. Net mikt/matrah/maliyet; satış, iade, iade ters kaydı ve iptali ayrı gösterir. Tarihi belirsiz olay ayrı __undated__ satırında, güvenilir olmayan net kârlılık NULL kalır. Günlük/aylık seçim RecordScreen -> listMasterGrid -> master-grid.server -> invoiceReportSource zincirinde taşınır. CSV dışa aktarımında bu rapor için 64 kolon sınırı; diğer ekranlarda 32 sınırı, şirket/rol/izinli kolon/tekrar kolon denetimleri korunur. Şema 054 değişmedi; migration yok. B11.2 gerçek kabul 345/345 PASS (run 47719254772); B11.3 yeni test/CI henüz NOT_RUN, bu nedenle PASS iddiası yok. Resmî Panorama 5934 raporu: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Referanstaki distribütör, araç, depo, rut, ödeme vb. bütün kriterler ve Excel (Gruplu) henüz eşlenmedi; durum KISMİ. Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Main/canlı korunur, ara kurulum yok. Önceki kapsam 60/446 kısmi, kesin tamamlanan 0; yeniden sayım yapılmadı. Kanıt adayı audit/evidence/PANORAMA_B11_3_TEST.md.

Sıradaki işlem: B11.3 CI sonucunu incele; hata varsa düzelt; PASS sonrası tarayıcıda 1366×768, 1440×900, 1920×1080 gerçek ekran görüntüsü al ve Panorama 5934 kriterleriyle karşılaştır. Kalan kriterleri ekran matrisi üzerinde KISMİ/EKSİK tut. Sonra cari/temsilci/ürün için daha fazla grup kırılımı ve Excel (Gruplu) alternatifi.


## B11.3 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 2d640198dd47a80d33c0797da42718e5f7b455f4. GitHub Actions run 47721126608 / job 146308797885: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık ProductSalesPeriodReport kod ve test kabulü başarılıdır. Şema 054 değişmedi, migration yok. Resmî Panorama 5934 referansında bulunan bütün kriterler ve Excel (Gruplu) birebir karşılanmadı; durum KISMİ. Tarayıcı görselleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
Sıradaki B11.4: Panorama'nın "Gruplama" kriterini kullanıcı seçimine aç (ürün, cari, temsilci ve birleşik boyutlar); şirket/rol ve CSV güvenliğini koru. Ardından tarayıcı görsel kabulini yap.


## B11.4 — seçilebilir gruplama adayı (7 Aralık 2026)
ProductSalesPeriodReport için dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar toplu etiketle sunulur; aynı grup parametresi grid ve CSV sorgusuna aktarılır. Parametre yalnız yeni rapor entity'sinde geçerlidir. B11.3 önceki kabul: 346/346 PASS, lint/build/HTTP PASS (run 47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi, migration yok. Panorama 5934'ün diğer filtreleri, Excel (Gruplu) ve görsel eşdeğerlik henüz TAM değil. Main/canlı korunur.
Sıradaki: B11.4 CI sonucunu doğrula; başarısızsa düzelt; başarılıysa 5934 raporunun eksik filtreleri ve gerçek görsel kabuline geç.


## B11.4 gerçek kabul sonucu — 7 Aralık 2026
Kaynak commit: 734a2b24e0d27b2590ad36811683379bb2f62f36. GitHub Actions run 47721869156 / job 146311124527: 346 test PASS, 0 FAIL, 0 SKIP; ek HTTP kabulü 1/1 PASS; Lint PASS; Üretim derlemesi PASS; HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri CI kabulünden geçti. Şema 054 değişmedi, migration yok. Panorama'nın tüm filtreleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek tarayıcı görüntüleri ve 1366×768, 1440×900, 1920×1080 karşılaştırması NOT_RUN. Main/canlı korunur; kurulum yok.
Sıradaki etap: Panorama 5934 raporunun kalan filtreleri (distribütör, depo, araç, rut, ödeme/belge kriterleri), gerçek Excel (Gruplu) dışa aktarımı ve ekran görüntüsü kabulü. Bunlar tamamlanmadan rapor TAM sayılmaz.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Sıradaki B11.6: gerçek Excel (Gruplu) çalışma kitabı/alt toplamları ve kalan Panorama kriterlerinin veri ilişkilerini incele; ardından tarayıcıda gerçek ekran kabulini yap. Görsel doğrulama olmadan ekran TAM sayılmayacak.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Sıradaki B11.7: kalan Panorama filtrelerinin (ödeme, depo, araç, rut, şehir/ilçe/teslimat) gerçek veri ilişkilerini incele; ardından browser üzerinde gerçek ekran görüntüsü ve resmi Panorama ile biçim kıyasını yap. Görsel kabul olmadan ekran TAM sayılmaz.

## B11.7 kabul onarımı — 7 Aralık 2026

Kaynak commit: aff454459c2607929e5e9d59722702cbc0396740. Önceki commit: 40ee281a5af5b3a6b746cfc36c6db14e858b3fba. GitHub Actions run 47783561992/job 146508106959: 346/346 yerel test PASS, 0 FAIL/SKIP; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Gerçek log ve artifact doğrulandı. Ankara teslimat şehri raporu ile aynı filtreli CSV testindeki net satış beklentisi 50 TL'den 40 TL'ye düzeltildi; üretim hesaplama kodu/şema/migration değişmedi. Kanıt: audit/evidence/PANORAMA_B11_7_TEST.md. Şema 054; migration yok. Main/canlı korunur; kurulum/deploy yapılmadı.

Sıradaki iş: 5934 satış raporunun ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtrelerinde güvenilir olay/kaynak belge ilişkilerini tek tek doğrulamak; doğrulanmayan alanı uydurmamak. Sonrasında gerçek tarayıcı ekranı ve resmi Panorama karşılaştırması (1366×768, 1440×900, 1920×1080). Bu raporun görsel kabulü NOT_RUN ve ekran TAM değildir.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 satış raporuna kaynak depo kod/ad filtresi eklendi; doğrudan fatura ve kaynak irsaliye stok hareketleri, iade/ters kayıt/iptal kaynak fatura bağlantısı şirket kapsamında doğrulanır. UI, Zod ve sunucu sorgusu güncellendi. CI run 47784664046: 346/346 test, lint, build ve HTTP 1/1 PASS. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. Şema 054, migration yok; main/deploy yok. Araç/rut/tahsilat yöntemi ilişkileri henüz doğrulanmadı; ekranın üç çözünürlükte görsel Panorama kabulü NOT_RUN. Ekran TAM değildir.

### Ek HTTP sözleşme testi — 7 Aralık 2026

Commit `9fe1304c0adc316cb3513d1fa2638e6a574e28fc`, run 47785229775: geçerli `warehouse` kriteri HTTP üzerinden kabul edildi; sayısal tip HTTP 400 ile reddedildi. 346/346 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Artifact SHA256: `c0e1071564dea699e201c3a466e41ab4b76b0c4e34ff0ef6a98cb91f7461fc6d`. Ayrıntı: audit/evidence/PANORAMA_B11_8_TEST.md.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak 15996fa668d95a41db897149bd211a92e62aef11. Rapor UI/Zod/sunucu filtresine nakit, banka havalesi-EFT, kart, çek ve senet eklendi. Yalnız aynı şirketin kesinleşmiş Collection.allocations dağıtımıyla SalesInvoice eşleşir; invoice_id öncelikli, eski kimliksiz kayıtta invoice_no. İptal ve dağıtılmamış tahsilat hariç; iade/ters/iptal olayları kaynak faturayı izler. Regresyon aynı fatura farklı yöntem, iptal, şirket izolasyonu ve CSV kapsamını sınar. CI run 47785937139: 346/346 PASS, 0 FAIL; lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md. Şema 054, migration yok; main/canlı/deploy korunur. Panorama üç çözünürlük ekran karşılaştırması NOT_RUN; ekran TAM değildir. Araç/şoför/rota veri modelleri ve 5934 filtreleri sonraki iş.


## B11.10 — lojistik ana veri temeli (7 Aralık 2026)
Kaynak 8146bf6f6de7c998265207ef3309b91a656c4347. Vehicle, Driver ve DistributionRoute şemaları, companyStore varlıkları, admin-only master grid/menü/route ekranları, Zod kayıt doğrulaması ve migration 055 eklendi. Şirket bazında araç kodu/plaka, şoför kodu ve rut kodu tekilliği; distribütör/depo/şoför/araç/bölge etkinliği ve aynı distribütör kontrolleri; rut durak müşteri/adres sahipliği ve sıra tekilliği doğrulanır. 054→055 eski kayıt yedeği yükseltme ve izolasyon testi dahil 349/349 yerel PASS, lint/build/HTTP 1/1 PASS. CI 47788611483; kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç stok/dönüş/kapanış, irsaliye snapshot bağlantıları ve 5934 araç/şoför/rut filtreleri. Görsel Panorama karşılaştırması NOT_RUN; ekranlar TAM değildir.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. Sevk anında DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları yazılır; rota varsayılan araç/şoför uygulanır; aktif kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporuna araç plaka/kod, şoför ad/kod, rut kod/ad filtreleri eklendi; iade/ters/iptal olayları kaynak faturanın sevk irsaliyelerini izler; şirket kapsamı ve dışa aktarma korunur. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Günlük rota planında pasif durak ve mükerrer sipariş engeli; yetkili çok müşterili yükleme önizleme API'si, sipariş/satır/durak bağlantıları, FEFO ve kapasite doğrulaması. Önizleme stok/manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Şema 060 değişmedi. Açık: çok siparişli fiili manifesto ve sevk, teslimat/iade/maliyet mutabakatı, gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
