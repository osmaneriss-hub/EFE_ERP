# EFE ERP kabul testi raporu

## R93 toplu kabul düzeltmesi — ikinci commit

R92 gerçek Mac kanıtı: 188 yerel test, 186 PASS / 2 FAIL / 0 SKIP; lint FAIL (tek ayrıştırma hatası), build PASS, HTTP 0/1 (ayrıştırma hatası). R90 HTTP değişken çakışması önceki R93 commit 719acdd ile giderildi. R89 testinde mevcut SQLite bank_matched_once benzersizlik kısıtının doğrudan mükerrer kayıt girişini reddetmesi artık açıkça sınanıyor; ardından ayrı hatalı tutar senaryosunda raporun geçersiz bağlantıyı tespit etmesi doğrulanıyor. Eski satın alma testinde yeni iş kuralı hata mesajı ve kayıt sayısı doğrulaması kullanılır. Üretim kodu, şema, indeks ve test adedi değiştirilmedi. R93 tekrar kabul NOT_RUN; beklenen 188 yerel ve 1 HTTP. R86 ana dal/canlı korunur. F PARTIAL, SQLite 043. R92 log: R92_KABUL_20261206_002427/acceptance.log ve R92_HATA_ANALIZI.md. DURUM_DEVIR_R93.md.


## R93 düzeltme adayı — R92 kabul sonucu

Mac üzerindeki R92 izole kabulü (6 Aralık 2026, R92_KABUL_20261206_002427): yerel FAIL, lint FAIL, build PASS, HTTP FAIL. HTTP dosyasında reverseInput aynı kapsamda iki kez tanımlanmış; R90 değişkeni r90ReverseInput olarak ayrıldı. Eski üretim ters kayıt testleri korunur. Yerel ve lint hatalarının tam ayrıntısı mevcut terminal özetinde yok; R93 tekrar kabulü henüz yapılmadı. R86 ana dal ve Mac canlı kaynak korunuyor. F PARTIAL; SQLite 043. DURUM_DEVIR_R93.md.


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

İlk tam regresyonda 177/178 geçti. Yeni gelir alanları mevcut gider toplamı yanıtından ayrılarak uyumluluk düzeltildi. İki ayda 320 TL onaylı hedefe karşı 300 TL net gelir ve -20 TL sapma doğrulandı. Başka yıla ait 999 TL ile bekleyen revizyon toplama girmedi. Chrome yıllık tabloyu doğruladı.

## R82

177/177 yerel test, HTTP, lint ve derleme geçti. Yerel test 120 TL gelir ve 25 TL satış iadesinin 100 TL hedefe karşı 95 TL net ve -5 TL sapma verdiğini doğruladı. Şirket ayrımı ve kendi hedefini onaylama engeli geçti. Chrome hedefi açtı ve bağımsız karar sunucu üzerinden işlendiğinde ekranda 100 TL hedefe karşı 95 TL net gelir gösterildi.

## R81

176/176 yerel test, HTTP, lint ve derleme geçti. Yerel testte 80 TL talep 30 ve 20 TL giderleşti. Kalan 30 TL iptal edilince 50 TL gerçekleşme ve 50 TL kullanılabilir bütçe kaldı. Eski bakiyeyle eşzamanlı tekrar reddedildi. Chrome 80 TL talebin 30 TL tutarını ayrı belgeye kaydetti.

## R80

175/175 yerel test, HTTP, lint ve derleme geçti. 100 TL bütçede 45 TL kasa gideri sonrası 60 TL yevmiye reddedildi; eşzamanlı iki 50 TL giderden biri işlendi ve 5 TL kaldı. Chrome kasa gideri formunu doğruladı. İlk tarayıcı betiğindeki sözdizimi hatası düzeltildikten sonra tekrar geçti.

## R79

174/174 yerel test, HTTP, lint ve derleme geçti. Chrome gider iadesini kaydetti ve ters fiş bağlantısı doğrulandı. Yerel testte 100 TL bütçede 45 TL rezervasyon giderleşti. İade sonrası kullanılabilir tutar 100 TL oldu ve eşzamanlı tekrar tek kez işlendi.

## R78

173/173 yerel test, HTTP, lint ve derleme geçti. Chrome bir seriyi yeni takip lotuna kaydetti. Yerel test iki seri sevk edildiğinde yeni takip lotunun yalnız seçilen seriyi ve bir adet net sevki gösterdiğini doğruladı. İlk testte birim bazlı seri girişi kullanılarak sentetik kurulum düzeltildi.

## R77

172/172 yerel test, HTTP, lint ve derleme geçti. Yerel test bölme, birleştirme ve sevk zincirinde maliyet ve miktar mutabakatını doğruladı. Chrome 10 adedi 4 ve 6 adetlik iki lota böldü. İlk tarayıcı koşusunda kaydetme adımı zaman aşımına uğradı. Test düğmeyi formun içinden seçince tekrar geçti.

## R76

171/171 yerel test, lint, derleme ve HTTP geçti. Yerel zincirde 20 sevk, 5 iade ve 3 yeniden sevk sonunda brüt 23, net 18 ve fiziki bakiye 2 doğrulandı. Chrome kaynak lot raporunda yeni müşterinin faturasını gösterdi. Chrome senaryosunda transfer ve ikinci satış test verisi hazırlığında sunucu üzerinden işlendi.

## R75

170/170 yerel test, HTTP, lint ve derleme geçti. Chrome bir iade satırını iki kaynak lota kaydetti. Yerel senaryo kaynak lot kapasitesi aşımını engelledi, kısmi iadeden sonra müşteride kalan miktarı doğruladı ve kalan iade sonrasında iki lotun netini sıfırladı. İlk yerel denemelerde test verisindeki depo seçimi ve FEFO sırası varsayımı düzeltildi.

## R74

Chrome ürün formunda 5.001. markayı buldu ve seçti. Yerel test tür, üst tanım ve şirket kapsamını doğruladı. 169/169 yerel test, HTTP, lint ve derleme geçti.

## R73

168/168 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. müşteri kartını seçti ve 5.001. aktarım kaydını buldu. Bu senaryo seçim ve geçmiş erişimini doğrular. Aktarım mevcut regresyonda, müşteri seçici rol sınırı HTTP testinde doğrulanır.

## R72

167/167 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. kasa hareketini aramayla buldu. Yerel test 5.001 adet bir kuruşluk hareketin toplam 50,01 TL bakiye verdiğini ve diğer şirket kayıtlarının ayrıldığını doğruladı.

## R71

166/166 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. hareketi açtı ve tam bakiyeyi gösterdi. Yerel test kesirli miktar, şirket ayrımı ve ilk/son sayfa bakiyesini doğruladı.

## R70

165/165 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. fırsatı doğrudan aramayla buldu. Yerel test şirket ayrımını, kullanıcı kapsamını, toplamı, Türkçe aramayı ve son sayfayı doğruladı.

## R69

164/164 yerel test, HTTP, lint ve derleme geçti. Chrome iki listede 5.001. kayda ulaştı. Bu senaryo liste erişimini doğrular. Toplama ve sevk işlemleri mevcut regresyon kapsamındadır.

## R68 · 5 Aralık 2026

163/163 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. faturayı seçip kalemini açtı ve arama değişince seçimi korudu. Chrome senaryosu seçimle sınırlıdır. İade kaydı mevcut regresyon kapsamındadır.

## R67 · 5 Aralık 2026

Yerel 162/162, derleme, lint, HTTP ve Chrome geçti. Chrome 5.001 siparişlik geçmişin son kaydına ulaştı ve bayi, yönetici, aynı cariye bağlı ikinci kullanıcı ile diğer şirket oturumlarını doğruladı. İlk denemelerde testin fatura onay penceresi ve sunucu hata yanıtı değerlendirmesi düzeltildi. Kanıtlar audit/evidence/r67-* altında.

## R66 · 5 Aralık 2026

100 adetlik emirde 45/30/25 sarf yapıldı. İlk 40 mamul ters kaydedilip tekrar üretildi. İkinci partide 30 kabul ve 5 yeniden işleme sonunda 35 mamul elde edildi. Son 25 mamulle 2.000 TL maliyet ve 100 adet stok mutabık çıktı. 151 bakiyesi sıfır. Ayrı testte 3 ret içinden 2 kurtarıldı, 20 TL anormal fire ve 180 TL mamul maliyeti doğrulandı. Chrome operatör ve kalite ekranlarıyla yeniden işlemeyi tamamladı. 161/161 yerel test, lint, derleme ve HTTP geçti.

## R65 · 5 Aralık 2026

Chrome, 5.001. iş emrini buldu ve 09.00–09.45 aralığına yerleştirdi. Yerelde tamamlanmış emir ve diğer şirketin kayıtları sonuçlara girmedi. HTTP testinde satış rolü 403 aldı. Yerel regresyon 159/159, lint, derleme ve HTTP geçti.

## R64 · 5 Aralık 2026

158/158 yerel regresyon, HTTP, lint ve derleme geçti. Chrome 5.001. hesabın fişini açtı. 13 lotluk panelin son sayfasında bir satır ve 13 kayıt toplamı doğrulandı.

## R63 · 4 Aralık 2026

Chrome kabulünde üç form da 5.001. ürün ve cariyi kullanarak belge oluşturdu. İki adet için satış fiyatı 37 TL ve yüzde 10 iskonto ile teklif ve sipariş neti 66,60 TL oldu. 19 TL alış birim fiyatıyla sipariş neti 38 TL oldu. İlk tarayıcı denemesinde sentetik ürün satışa yeterli stok içermiyordu. Stok girişi yapıldıktan sonra üç kayıt doğrulandı. Yerel regresyon 157/157, yedek/geçiş/geri dönüş kontrolleri, lint, derleme ve HTTP rol denetimleri geçti.

## R62 · 4 Aralık 2026

Chrome’da 5.001 sürüm arasından son sayfadaki 1 numaralı sürüm yayınlandı ve 235 numaralı sürüm arandı. Yerel rol ve şirket ayrımı doğrulandı. Satış kullanıcısının sorgusu HTTP 403 aldı. Regresyon 156/156, HTTP, lint ve derleme geçti. Yerel paket yedek, geçiş ve geri dönüş testlerini içerir.

## R61 · 4 Aralık 2026

Yerelde 501, 5.001 ve 100.000 taslakla son kayda erişim ve tam belge numarası/ETTN araması doğrulandı. Chrome 5.001 taslağın sonuncusunu açtı, XML içeriğini doğruladı ve belgeyi kaynak numarasıyla buldu. Yetkisiz bayi için liste ve XML uçları HTTP 403 döndürdü. Yerel 155/155, lint, derleme ve HTTP geçti. Test paketi 042 → 043 geçişini, kaynak yedeğin 042 kalmasını ve XML içeriğinin korunmasını doğruladı.

## R60 · 4 Aralık 2026

80 TL net taahhüt iki teslimat ve iki faturaya dönüştü. İlk kalemden bir adet tedarikçiye iade edildi. 48 TL ve 24 TL ödeme sonunda 320 bakiyesi ve bütçe rezervasyonu sıfır, gerçekleşen bütçe 60 TL oldu. Her iki kalemde net stok artışı ikişer adet. Yevmiye borç ve alacakları eşit. Ayrı sözleşmede fiyat değişirken eski siparişin fiyatı korundu. İptal edilen siparişin miktarı tekrar kullanılabildi.

Chrome’da satın alma talebi, bağımsız onay, tekliften sözleşme ve sipariş doğrulandı. Ayrı tarayıcı senaryosunda iki kalemli sözleşme açıldı, birim fiyatlardan biri 20 TL’den 24 TL’ye güncellendi. Diğer fiyat ve önceki sürümün iki fiyatı korundu. Yerel regresyon 153/153. Yetki HTTP testi, lint ve derleme geçti. Genel Chrome koşusunun ilk denemesi tasfiye onayı beklerken zaman aşımına uğradı. Önceki pencerenin kapanması beklendikten sonra tekrar geçti. Kanıtlar `audit/evidence/r60-*` altında.

## R59 · 4 Aralık 2026

Yerel 152/152, yedek ve geçiş 21/21. Onaylı talep, iki teklif, bütçe, kalite kabulü, fatura ve ödeme tek sentetik senaryoda doğrulandı. Kanıtlar `audit/evidence/r59-*` altında.

## R58 · 4 Aralık 2026

151/151 yerel, 21/21 yedek ve geçiş. Başarısız ilk rapor testi desteklenmeyen tarih filtresini ortaya çıkardı. Düzeltilen koşu, iki kasa oturumunda karma iade ve iptali, kapanış korunmasını ve POS net kârlılığını doğruladı. Kanıtlar `audit/evidence/r58-*` altında.

## R57 · 4 Aralık 2026

Yerel 151/151, yedek ve geçiş 21/21. Kasa başına tek oturum, 400/600 ödeme, 100 TL kısmi iade, 400/395/−5 kapanış, yetki ve işlem geri alma doğrulandı. Kanıtlar `audit/evidence/r57-*` altında.

## R56 · 4 Aralık 2026

R55 referansı 147/147. R56 yerel 149/149, yedek ve migration 20/20. 100 adetlik 70/20/10 kalite zinciri, kısmi serbest bırakma, kontrollü transfer, tedarikçi iadesi, imha ve mali düzeltme yerel sentetik senaryoda geçti. Rol ve tarayıcı kanıtları `audit/evidence/r56-*` altında.

## R55 · 4 Aralık 2026

R54 başlangıç 146/146, R55 147/147. 40/35/25 üretiminde kısmi sarf, mamul ve malzeme ters fişi, yeniden giriş, kullanılmış mamul reddi ve sıfır 151 kapanışı geçti. Lint, build, HTTP ve Chrome kanıtları `audit/evidence/r55-*` altında.

## R54 · 4 Aralık 2026

Başlangıç 143/143, son 146/146. Lint, derleme, HTTP ve 12 Chrome kabul kaydı. Yerel testler 100.000 ürün, 501 e-belge adayı ve 51 ek kasa hesabını doğruladı. Kanıtlar `audit/evidence/r54-*` altında.

## R53 · 4 Aralık 2026

R52 başlangıç 142/142, R53 yerel 143/143. Kapalı dönem, eşzamanlı tekrar ve stok değişmezliği yerelde geçti. Lint, üretim derlemesi, HTTP ve Chrome kanıtları `audit/evidence/r53-*` altında.

## R52 · 4 Aralık 2026

Yerel 142/142, lint, üretim derlemesi ve ayrı loopback HTTP kabulü geçti. Chrome, ilk 500 dışında ürün seçip stok hareketi yazdı. Kanıtlar `audit/evidence/r52-*.log`. R51 performans ölçümü [R51 devir belgesinde](DURUM_DEVIR_R51.md).

## R51 · 4 Aralık 2026

R50 başlangıç 141/141. R51 yerel regresyon 142/142, yedek ve geçiş grubu 19/19, R50 ayrı arşivinde 18/18. Lint, üretim derlemesi, HTTP ve dokuz Chrome etkileşimi geçti. HTTP 105 rol okuması, 45 yazma ve 32 eşzamanlı okuma ile şirket kapsamlı denetim sayfalaması ve genel ofset kabulünü kapsıyor. İlk başarısız koşularla başarılı tekrarlar [R51 devir belgesinde](DURUM_DEVIR_R51.md).

## R50 · 3 Aralık 2026

R49 başlangıç testi **137/137**. R50 son regresyonu **141/141**, lint, üretim derlemesi, SQLite **038 → 039**, HTTP ve sekiz Chrome etkileşimi geçti. HTTP 90 okuma, 45 yazma, tasfiye karar kontrolleri ve 32/32 eşzamanlı okumayı kapsıyor. R49 arşivinde geri dönüş ve yedek senaryoları **17/17**. Satıştan tahsilata ve iki seviyeli geri çağırmadan tasfiyeye izole senaryolar geçti. CSV ve ilk başarısız parti raporu denemesi dahil kanıt yolları [R50 devir belgesinde](DURUM_DEVIR_R50.md).

## R49 · 3 Aralık 2026

Yerel **137/137**, lint ve üretim derlemesi, HTTP **15 × 6 okuma**, **15 × 3 yazma** ve **32/32 eşzamanlı okuma** geçti. Chrome'da yedi seçili etkileşim başarılı. Sentetik 037 → 038 ve R48 yedek arşivi **16/16** geçti. CSV 500.000 satır üçer ölçüm medyanı R47 **4,433 sn**, R48 **4,192 sn**. Ayrıntı ve ilk başarısız koşular [R49 devir belgesinde](DURUM_DEVIR_R49.md) ve `audit/evidence/` altında.

## R48 · 3 Aralık 2026

| Kontrol | Sonuç | Kanıt |
| --- | --- | --- |
| R47 başlangıç regresyonu | 128/128 | `r48-baseline.log` |
| R48 yerel regresyon | 133/133 | `r48-acceptance.log` |
| 036 → 037, eski blokaj kaydı ve SQLite geri yükleme | Geçti | `r48-acceptance.log` |
| ESLint ve üretim derlemesi | Geçti | `r48-acceptance.log` |
| HTTP, 15 rol × 6 okuma kontrolü ve 32 eşzamanlı okuma | Geçti | `r48-acceptance.log` |
| R47 arşivinde önceki kaynak ve yedek senaryoları | 15/15 | `r48-rollback.log` |
| HTTP alış CSV, 500.000 veri satırı | Geçti, 8,019 saniye | `r48-performance.log` |
| Chrome üretim onayı, karantina transferi ve serbest bırakma, sözleşme siparişi ve model yokken stok özeti | Geçti | `r48-chrome-expanded.log` |

Chrome ilk çalıştırmasında yönetici ekranında operatöre ait sayaç arandığı için son koşul zaman aşımına uğradı. Tekrar çalıştırmada onaydan sonra iş emri verisinde kabul ve kalan miktar doğrulandı.

Performans sonucu tek bir sentetik aktarımı ölçer. Bütün yazma izinleri, tüm ekran ve rol birleşimleri, bütçe yorumunda gerçek Ollama, işletme yükü ve canlı geri dönüş açık.

2 Aralık 2026. Testler yerel, sentetik kayıtlar ve ayrı SQLite dosyalarıyla çalıştırıldı. Kanıtlar `audit/evidence/` içindedir.

| Kontrol | Sonuç | Kanıt |
| --- | --- | --- |
| Kilit dosyasından npm kurulumu ve bağımlılık ağacı | PASS | Temiz test kopyasında `npm ci`, `npm ls --all`. |
| Uygulama bağımlılıklarında eski platform | PASS | Aktif kaynak, yapılandırma ve bağımlılık kilidinde eski SDK, sanal çalışma modülleri veya Cloudflare/Wrangler bulunmadı. Yedek arşivi kapsam dışında. |
| Çalışma zamanı npm denetimi | PASS | `npm audit --omit=dev` npm’in o tarihteki çalışma zamanı veritabanında 0 bildirim verdi. |
| ESLint | PASS | `npm run lint` sıfır hata ile çıktı. |
| Derleme | PASS | `npm run build` tarayıcı ve Node sunucu çıktısını oluşturdu. |
| Veritabanı ve alan testleri | PASS | `npm test` ile 28 senaryo. HTTP testi, ayrı komutta çalıştırıldığı için bu çıktıda SKIP görünür. |
| Derlenmiş sunucu kabul testi | PASS | `npm run test:http` ile anonim 401, yetkisiz 403, farklı origin 403, güvenli çerez nitelikleri, aynı işlem anahtarıyla tekrar, ayrı şirket verisinin dönmemesi. |
| Yerel yedek ve açılabilirlik | PASS | `npm run backup` ile kopya açıldı, SQLite `integrity_check` başarılı. |
| Menü ve rota kapsamı | PASS | 43 menü yolu derlenmiş rota ağacı ve merkezi yetki matrisiyle eşleştirildi. |

| Tarayıcıda ortak akış | PASS | Derlenmiş test uygulamasında giriş, yönetici ve muhasebe görünümleri, yevmiye ekranı, doğrudan URL’de yönetim ekranının açılamaması, depo dokunmatik düzeni, cari kaydetme ve cari ekstresine geçiş, satış rolünde muhasebe menüsünün görünmemesi. |
| Üretim ve WMS geniş kapsam | NOT RUN | Tek seviyeli üretim, atanmış operatör ve lot transferi hizmet testleri var. Endüstriyel panel, tarayıcıdaki tam üretim akışı, raf, offline ve barkod kabulü açık. |
| Tüm rol deneyimleri ve ölçümler | NOT RUN | Bayi portalı tarayıcı akışı, Excel performansı, gelişmiş şablon tasarımı, rol değişiminde taslak koruma ve görevlerin tüm ayrılık kombinasyonları doğrulanmadı. |
| Gerçek entegrasyon ve mevzuat kabulü | NOT RUN | GİB/entegratör, e-Defter, ödeme, AI ve mükellef bazında resmi fonksiyonlar çalıştırılmadı. |

## Yerel senaryoların beklenen ve gözlenen sonuçları

1. Ondalık ve BigInt. 1,005 kuruşa yuvarlandı, işaretli yarım değer ve iskonto/KDV aynı politikaya uydu.
2. Teklif → sipariş → irsaliye → fatura → iade → manuel tahsilat. FEFO iki depodan çıktı, faturada ikinci stok çıkışı olmadı, açık bakiye 72 olarak korundu, mizan dengelendi.
3. Eşzamanlı iki sipariş. Elde 3 birim varken 2 birimlik iki talebin yalnızca biri kaydedildi. Fatura iptali 3 birim toplam stoğu geri getirdi ve KDV ters kaydını oluşturdu.
4. Alış ve finans. 48 brüt alış faturasında 12 kısmi ödeme, birebir banka eşleştirmesi, mükerrer ekstre reddi, gider ve karşılıksız çek kayıtları doğrulandı.
5. Sabit kıymet ve e-belge. Örnek iç amortisman tutarı 100, XML özel karakteri kaçırıldı, aynı kaynak için taslak tek kaldı ve harici gönderim reddedildi.
6. İşlem ve şirket sınırı. Farklı şirketin kayıt kimliği çözümlenmedi; dengesiz fişten önceki yazma geri alındı; kapalı gün ve denetim satırı silme isteği reddedildi.
7. Oturum ve MFA. Yetkisiz rol seçimi reddedildi; denetçi yazma izni almadı; MFA kurulumu eski oturumu bitirdi ve kod tekrar kabul edilmedi.
8. Stok transferi ve üretim. Lot çift hareketle taşındı. Mükerrer referans reddedildi. Atanmış operatör sarfı 40 maliyetle mamule dönüştürdü.
9. Belge tarihi ve stok muhasebesi. Sekiz gün önceki sevkten fatura oluşturma engellendi; geçerli fatura sonrası 153 bakiyesi ile örnek stok hareketleri toplamı 20 olarak eşleşti.

## İkinci tur kabul senaryoları

10. CRM aynı cariye ait teklifi kabul etti, başka carinin teklifini reddetti. Kazanım, etkin sipariş kaydı gerektirdi.
11. Hakediş kendi kendine onaylanamadı ve kümülatif tutar sözleşme sınırını aşamadı.
12. Bayi hesabı şirket dışına bağlanamadı. Katalog alış fiyatı göstermedi ve değiştirilmiş sipariş fiyatı reddedildi.
13. Rolün izin vermediği kısayol taslağı reddedildi. Önce yeni sürüm, ardından önceki sürüm yayınlandı.
14. Ekstre tekrar aktarımında ek satır oluşmadı. Geçersiz satır, aktarımın önceki yazmasını geri aldı.
15. Raf transferi ve sonraki FEFO sevki, raf kimliğini ve kalan miktarı korudu.
16. Satış analizinde iade düşüldü. Ürün, cari ve ay kırılımı aynı net/KDV/maliyet/kâr toplamını verdi.

İkinci tur HTTP testi ayrıca bayi için CRM ve banka aktarımı erişimini, satış için şablon oluşturma engelini ve yönetici şablon kaydını doğrular. Yeni ekranlar için tarayıcı kabulü bu turda çalıştırılmadı.

## Üçüncü tur kabul senaryoları

17. İzin onayında hazırlayan ayrımı, puantaj çakışması ve bordro hazırlığının dönem tekilliği doğrulandı.
18. Pazaryeri tekrar aktarımı aynı siparişi döndürdü. Farklı içerikli tekrar reddedildi.
19. Toplama satırında hatalı lot reddedildi. Toplama ve paketlemeden sevke ve faturaya geçişte stok tek kez düştü.
20. İki seviyeli reçetede doğru brüt ihtiyaç hesaplandı, ürün düzeyindeki döngü reddedildi.
21. Kısmi satın alma kabulü ikinci kabule kadar açık kaldı. Fazla kabul reddedildi ve faturada 329 ara hesabı kapandı.

HTTP kabulü İK/bordro, toplama ve pazaryeri yetki sınırlarını da kontrol eder. Tarayıcıda örnek personel kaydı, üç yeni ekrana geçiş ve depo rolünün menüsü kontrol edildi. Cihaz ve haricî servis kabulü çalıştırılmadı.

## Dördüncü tur kabul senaryoları

22. Vardiya, termin, iş merkezi ve operatör sınırları test edildi.
23. Hesap değişikliğinde şirket ve kendi hesabını değiştirme yasağı, oturum iptali ve rol değişimi doğrulandı.
24. Ara mamul stoku düşüldü; yalnız kalan miktar alt reçeteye açıldı.
25. İç ciro tedarikçi borcunu kapattı, kasa hareketi oluşturmadı, ikinci kez işlenemedi. Yeni borç senedi 321 hesabını kullandı.
26. Proje gideri tek yevmiye kaydı ile proje özetine yansıdı.

HTTP kabulü, kilitlemeden önce kullanılan oturumun artık erişemediğini, yetkisiz hesap ve kapasite erişiminin reddedildiğini kapsar. Bu turdaki yeni ekranlar için tarayıcı kabulü ve gerçek haricî servis işlemi çalıştırılmadı.

Önceki sürümün sentetik veritabanı kopyasında 9 → 10 göçü ve SQLite bütünlüğü doğrulandı.

## Beşinci tur kabul senaryoları

27. Kısmi sevk, aşırı miktar sınırı, kalan rezervasyon, konsolide fatura ve tüm sevklerin ters kaydı doğrulandı.
28. Aynı ürünü farklı fiyatlarla içeren eski faturada iade doğru satıra ve tutara yazıldı. Fazla iade reddedildi.

HTTP kabulünde satış rolünün kısmi sevk yapamadığı, yöneticiyle yapılan kısmi sevkin saklandığı görüldü. Bu turdaki yeni ekranlar için tarayıcı kabulü çalıştırılmadı.

Kısmi sevk için v10 → v11 göçü ve SQLite bütünlüğü doğrulandı.

## Sevk, iade ve döviz güncellemesi

| Kontrol | Sonuç | Kanıt |
| --- | --- | --- |
| Lint ve üretim derlemesi | PASS | `trade-lint.log`, `trade-build.log`. |
| SQLite ve iş akışları | PASS | `trade-unit.log`. 31 başarılı senaryo. Yeni kontroller ayrı sevk faturalarını, tahsilattan sonra geri ödeme ile cari bakiyesini, eski iadenin yevmiyeyi çoğaltmadan eşleşmesini, alış iadesinin açık borç ve stoğa etkisini, ciro ters kaydını ve döviz tutarını kapsar. |
| Yerel derlenmiş HTTP | PASS | `trade-http.log`. Sevk faturası, alış iadesi ve geri ödeme hesabı için yetki; yeni rotaların HTTP yanıtı ve kayıt listesi çağrıları. |
| Yeni ekranlarda etkileşimli tarayıcı kullanımı | NOT RUN | HTTP ve üretilen rota kaydı kontrol edildi. |
| Otomatik banka bağlantısı | Kapsam dışı | CSV aktarımı ve yerel mutabakat yerel senaryolarla doğrulandı. |
| 012 yükseltme kontrolü | PASS | `trade-migration.log`. Eski toplu fatura korundu ve sevk başına benzersizlik testi geçti. |

## Çek ve alış iadesi kabulü

- `sequence-unit.log` içinde 33 yerel senaryo başarılı. Eski biçimdeki çek yeniden ciro edildi, iki tedarikçinin ekstresi korundu, ayrı ters kayıtlar işlendi. Alış iadesinde 36 TL tedarikçi alacağı 10 TL ve 26 TL banka girişiyle kapandı. Aynı banka referansı ve kalan alacağı aşan tahsilat reddedildi. Lot maliyeti ve defter tutarı kuruş farkıyla kendi kaynak değerlerine göre terslendi.
- `sequence-lint.log` ve `sequence-build.log` başarılı. `sequence-http.log` içindeki derlenmiş sunucu testi başarılı ve yetkisiz tedarikçi geri ödeme çağrısı reddedildi.
- Yeni işlemlerin etkileşimli tarayıcı kabulü ve haricî banka testleri çalıştırılmadı.

## Eski satış iadesi düzeltme kabulü

- Lint, üretim derlemesi, 34 yerel senaryo ve derlenmiş sunucu HTTP kabulü başarılı. Sonuçlar `audit/evidence/sales-correction-*.log` içindedir.
- Kaynak lotla bağlantılı ters stok hareketi, iadenin mükerrer ters kaydının reddi, cari bakiye, satış analizi, aynı faturaya yeni iade ve asıl lot tüketilmişse işlemin reddi doğrulandı. Geri ödemeli iadede banka referansı olmadan işlem reddedildi ve gerçekleşmiş geri tahsilatla fatura bakiyesi kapalı kaldı.
- Yeni düzeltme formunun etkileşimli tarayıcı kabulü ve gerçek bankacılık işlemi çalıştırılmadı.

## Dövizli belge ve ekstre kabulü

- Lint, üretim derlemesi, 35 yerel senaryo ve derlenmiş HTTP testi başarılı. Kanıtlar `audit/evidence/currency-*.log` dosyalarında.
- Sipariş ile teslim kuru ayrı işlendi, sevk faturasında döviz ve TL tutarı doğrulandı. Döviz banka tahsilatı, alış ödemesi ve referansla ekstre eşleştirmesi işlendi. Kur farkı olan kapama, farklı para birimindeki ekstre ve yetkisiz kapama reddedildi.
- Tarayıcı etkileşimi, banka sağlayıcısı ve resmî e-belge işlemleri çalıştırılmadı.

## Kur farkı, değerleme ve toplu ekstre kabulü

- Lint, üretim derlemesi, 35 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/fx-accounting-*.log` dosyalarında.
- Satış tahsilatında 12 TL fark, 10 TL kambiyo kârı ve 2 TL KDV olarak ayrıldı. Yanlış KDV reddedildi. Açık fatura için KDV’siz değerleme ve ertesi gün ters kayıt doğrulandı. Aynı gün tekrar değerleme ve aynı faturayı daha sonra kapatma reddedildi.
- Toplu banka eşleştirmesi tekil döviz işlemini bağladı ve eşleşmeyen para birimini incelemede bıraktı. Yetkisiz değerleme ve toplu eşleştirme çağrıları HTTP testinde reddedildi.
- Gerçek banka bağlantısı, resmî kur farkı belgesi düzenleme ve yeni tarayıcı ekranlarının etkileşimli kabulü çalıştırılmadı.

## Toplu döviz değerlemesi kabulü

- Lint, derleme, 36 yerel senaryo, derlenmiş HTTP kabulü ve 016 yükseltme kontrolü başarılı. Kanıtlar `audit/evidence/batch-valuation-*.log` dosyalarında.
- Aynı çalışmada banka hesabına 200 TL, alıcıya 24 TL ve satıcıya ters yönde 24 TL değerleme işlendi. Kambiyo kâr ve zararları ayrı hesaplara yansıdı. Ertesi gün için ters yevmiye doğrulandı.
- Ters kaydın tarihi kapalı döneme düştüğünde toplu çalışmanın tamamı geri alındı. Aynı gün tekrar, değerlenmiş güne yeni hareket ve farklı şirketin kayıt erişimi engellendi. Ayrı para biriminin banka hareketi çalışmaya devam etti.
- Derlenmiş HTTP testi yetkili kullanıcıyla fişleri oluşturdu, yetkisiz çağrıyı reddetti ve yeni rota yanıtını kontrol etti. Etkileşimli tarayıcı ve canlı banka işlemleri çalıştırılmadı.

## Geçmiş tarihli döviz değerlemesi

- Lint, derleme, 37 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/historical-valuation-*.log` altında.
- Geçmiş güne değerleme yapılırken bugün gerçekleşen tahsilat ve banka hareketi geçmiş bakiyeye alınmadı. Testte 10 USD banka bakiyesi ve 12 USD açık fatura ayrı değerlenip ertesi güne ters kayıt yazıldı. Bugünkü fiilî tahsilat ve fatura kapaması korundu.
- Gelecek tarih ve değerlenmiş tarihe sonradan banka hareketi reddedildi. Derlenmiş HTTP testi geçmiş tarihli fişi oluşturdu ve ayrı şirkete göstermedi. Etkileşimli tarayıcı ve canlı işlemler çalıştırılmadı.

## Proje hakedişi faturalama kabulü

- Lint, üretim derlemesi, 38 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/project-billing-*.log` içindedir.
- 250 TL hakediş, 50 TL KDV ve 300 TL cari borç olarak kaydedildi. 100 TL tahsilat sonrası ekstre 200 TL kaldı. Proje özeti net faturayı ve tahsilatı gösterdi. Stok hareketi oluşmadı.
- Onaysız ve mükerrer hakediş engellendi. Tahsilatsız belge yerel olarak terslendi ve yeni numarayla düzenlendi. Tahsilat sonrası iptal engellendi. HTTP testi yetkili kullanıcıyla hakediş faturası oluşturdu ve yetkisiz çağrıyı reddetti.
- Etkileşimli tarayıcı kabulü, tevkifat/istisna senaryoları ve resmî e-belge gönderimi çalıştırılmadı.

## Üretim kalite/fire ve MFA kabulü

- Lint, üretim derlemesi, 40 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/production-security-*.log` dosyalarında.
- Dört birimlik iş emri onaya kadar stok hareketi oluşturmadı. Onay sonrası üç birim mamul ve bir birim fire işlendi. 80 TL sarftan 60 TL stok ve 20 TL fire gideri doğrulandı. Operatörün kendi kaydını onaylaması, yanlış gider hesabı ve ikinci onay reddedildi.
- MFA kurtarma kodu özetli saklandı, eşzamanlı iki girişten yalnız biri başarılı oldu, yenileme eski kodları iptal etti. HTTP kabulü kurtarma kodunu bir kez kabul etti ve tekrarında oturum vermedi.
- Yeni etkileşimli tarayıcı akışları çalıştırılmadı.

## KDV kapanışı ve sabit kıymet kabulü

- Lint, üretim derlemesi, 42 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/tax-assets-*.log` dosyalarındadır.
- İlk ay 40 TL devreden KDV üretildi. İkinci ay bu devir düşüldükten sonra 360 hesabına 40 TL ödenecek KDV kaydedildi. Kapanmış aya yeni KDV fişi ve mükerrer mahsup engellendi. Satış ve alış KDV özetleri mahsup sonrası korunuyor.
- 1.200 TL maliyet, üç yılda normal yöntemde 400/400/400 TL, azalan yöntemde 600/300/300 TL olarak işlendi. Tamamlanmamış yıl ve taşıt reddedildi. HTTP kabulü kapanış kaydı ve yıllık amortisman oluşturdu, yetkisiz KDV kapanışını reddetti.
- Yeni ekranların tarayıcı etkileşimi, GİB gönderimi, e-Defter, tevkifat ve kıst amortisman çalıştırılmadı.

## KDV kapanış düzeltmesi

- Lint, derleme, 43 yerel senaryo ve derlenmiş HTTP testi başarılı. Kanıtlar `audit/evidence/vat-reopen-*.log` içindedir.
- Önceki mahsup korundu, son ay terslendi, 20 TL düzeltme sonrası 120 TL yeni mahsup kaydedildi. Sonraki aktif kapanış ve 360 borç hareketi varsa geri açma reddedildi. HTTP kabulünde yetkisiz çağrı reddedildi ve yetkili kullanıcı kaydı yeniden açtı.
- Yeni formun etkileşimli tarayıcı testi ve resmî düzeltme beyannamesi çalıştırılmadı.

## Amortisman cetveli kabulü

- Lint, üretim derlemesi, 44 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/asset-schedule-*.log` dosyalarında.
- Yeni cetvel sürümü öncekinin geçerlilik tarihini kapattı. Yanlış tarihli seçim ve mevcut kıymetle çakışan sürüm reddedildi. Eski kart üç yıllık ömür ve %33,33 oranını korudu. 1.200 TL için ilk yıl 399,96 TL ayrıldı.
- Tarayıcı etkileşimi, tam resmî cetvel içe aktarımı ve otomatik teyit çalıştırılmadı.

## Binek kıst amortisman kabulü

- Lint, üretim derlemesi, 45 yerel senaryo ve derlenmiş HTTP kabulü geçti. Kanıtlar `audit/evidence/prorata-*.log` dosyalarındadır.
- Ekim sonunda edinilen 120.000 TL taşıtın ilk yılı 6.000 TL ve son yılı 42.000 TL hesaplandı. Edinimde 254 hesabı kullanıldı. İndirilecek KDV girişi reddedildi.
- Vergisel gider tavanı, elden çıkarma ve etkileşimli tarayıcı kabulü çalıştırılmadı.

## Son teslim — binek vergisel gider ayrımı

Bu bölüm önceki sürümlerin PASS kayıtlarından ayrıdır. Node v22.16.0, ayrı geçici SQLite, sentetik kayıtlar.

| Kontrol | Sonuç | Kanıt |
|---|---|---|
| Yerel alan/SQLite regresyonu (önceki 45 + yeni 2) | PASS 47/47 | `audit/evidence/passenger-tax-domain.log` |
| Yeni rapor; ilk, ara, son yıl, tavan altı/üstü, ilk/ikinci el, belge eksikliği, fiş değişmezliği, şirket izolasyonu, kart mutabakatı, 2019 sınırı | PASS | Aynı log |
| npm ci | BLOCKED | `passenger-tax-install.log`: offline cache yok; ağlı deneme tamamlanmadı. Kilitli Nitro >=22.22.0 bekliyor. |
| npm test (tüm komut) | BLOCKED | `passenger-tax-test.log`: alan testleri çalışıyor, HTTP modülü seroval eksik. |
| lint / build | BLOCKED | `passenger-tax-lint.log`, `passenger-tax-build.log`: eslint/vite kurulu değil. |
| HTTP | BLOCKED | `passenger-tax-test-http.log`: seroval eksik. |
| Tarayıcı, mükellef bazında resmî kabul | NOT RUN | Derleme ve gerçek ortam yok. |

Tekrarlanabilir bağımlılıksız komut: `node --test tests/commercial.test.js tests/erp.test.js`. JS sözdizimi kontrolü ayrıca `passenger-tax-syntax.log` içinde.


## Son teslim — üretim ve işletim güvenliği

Node v22.16.0, sentetik veriler ve geçici SQLite. Tarih: 2 Aralık 2026.

| Kontrol | Sonuç | Kanıt |
|---|---|---|
| `npm test` | 52 PASS, 0 FAIL, 1 SKIP (HTTP) | `audit/evidence/next-full-unit.log` |
| Çoklu vardiya / bakım / çakışma / izolasyon | PASS | Aynı log |
| Termin bazlı MRP / lot SKT / stok tekrar tahsisi / alt reçete | PASS | Aynı log |
| Düz ve şifreli yedek, ayrı geri yükleme, yanlış parola, bozuk içerik, mevcut hedef koruması | PASS | Aynı log |
| 021 kaynak şemasının korunması, 022 göçü, eski vardiya ve indeks tekilliği | PASS | Aynı log |
| Değiştirilen 12 JavaScript dosyasında `node --check` | PASS | `audit/evidence/next-syntax.log` |
| Tam kabul komutu | SKIP kalan aşamalar / çıkış 1 | `audit/evidence/next-acceptance.log` |
| npm registry erişimi | BLOCKED | `audit/evidence/next-registry.log` |
| Lint / build / HTTP / tarayıcı / üretim kurtarma tatbikatı | NOT RUN | Uygun Node ve bağımlılıklar yok; canlı işlem yapılmadı. |

Kabul için `npm run acceptance -- --install` ve ayrı tarayıcı/rol testi gerekir. Yeni kaynak paketi üretim onayı değildir.

## 023 kurumsal ekran paketi
- `npm run test:local` → 56/56 PASS, 0 başarısız (audit/evidence/enterprise-local.log). İlk regresyonda iki yedek testi eski 022 şema beklentisinden başarısız oldu; şema beklentisi 023'e güncellendi, tekrar çalıştırıldı. Kategori/alt kategori, barkod, temsilci, başka şirket referansı, ilişki temizleme, eski kart ve satış raporu toplamları sınandı. Önceki 021→022 vardiya koruma testi 023'e de yükseltir.
- TypeScript sözdizimi ayrıştırıcısı ile 227 JS/JSX dosyası, 0 sözdizimi hatası (audit/evidence/enterprise-syntax.log). Tip doğrulaması veya lint değildir.
- Bu ortam Node.js 22.16.0, proje >=22.22.0 gerektirir; bağımlılıklar kurulu değil. Yeni lint, build, HTTP, tarayıcı kabulü yapılmadı. Kullanıcının önceki 022 paketinin Mac kabulü yeni pakete otomatik PASS sayılmaz.

## 024 ticari ürün kartı
- `npm run acceptance`: 58/58 yerel PASS, 0 FAIL. İki yeni senaryo birim/barkod/şirket izolasyonu ve stok geçmişi; fiyat önceliği, miktar, tarih, para birimi, iskonto/KDV ve çakışma. Kanıt `audit/evidence/r24-acceptance.log`.
- 230 JS/JSX ayrıştırma, sıfır sözdizimi hatası (`audit/evidence/r24-syntax.log`); lint veya tarayıcı testi değildir.
- R23 Mac çıktısında 56 yerel + 1 HTTP, kurulum ve derleme başarılı; lint tek CSV regex hatası. Kullanıcı yerel düzeltme sonrası R23'ün açıldığını bildirdi; sonrasında tam kabul çıktısı sunulmadı. R24 kaynakta ilgili lint istisnası bulunuyor.
- R24 ortamı Node 22.16.0 ve bağımlılık yok: lint/build/HTTP SKIP, kabul çıkış 1. Mac'te `npm run acceptance -- --install` ve tarayıcıda ürün seç → Detay → Ticari ürün kartı sekmeleri; geçerli/geçersiz tanımlar, fiyat simülasyonu, eski veriler kontrol edilmeli. Gerçek veri veya canlı servis kullanılmadı.

## R25 kontrol noktası
- `npm run test:local`: 59/59 PASS, 0 FAIL (`audit/evidence/r25-local.log`). Yeni test görünüm anahtarının kullanıcı/şirket/rol/ekran ayrımını, geçersiz sütunları, bozuk JSON ve sayfa boyutu normalizasyonunu doğrular. UI etkileşimi testi değildir.
- `npm run acceptance`: yerel 59 PASS; Node 22.16.0 nedeniyle bağımlılık, lint, build ve HTTP SKIP (`audit/evidence/r25-acceptance.log`). Tam kabul ve tarayıcı kabulü açık. R23 çalışıyor bilgisi kullanıcı bildirimi; R24 ve R25 Mac kabulü yok.

## R26 kontrol noktası
- `npm run test:local`: 61 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r26-local.log`). Fiyat kuralı işlem anı doğrulama, teklif dönüşümü, tarihsel fatura fiyatı ve cari risk/limit/izolasyon yeni testleri.
- TypeScript sözdizimi ayrıştırması: 230 JS/JSX, 0 hata (`audit/evidence/r26-syntax.log`).
- `npm run acceptance`: 61 yerel PASS, bağımlılık/lint/build/HTTP SKIP; Node 22.16.0, gerekli >=22.22.0 (`audit/evidence/r26-acceptance.log`). Tam kabul başarısız çıkış; etkileşimli tarayıcı testi yapılmadı.

## R27 kontrol noktası
- `npm run test:local`: 65 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r27-local.log`). 4 yeni senaryo: temsilci belge anı ataması, hedef/prim ve iade/iptal/ters, dönemler arası olaylar, cari risk/yaşlandırma/tahsilat, kısmi sevk ve şirket izolasyonu.
- 025 göçü için yedek testleri güncellendi; önceki 021 vardiya kaydı korunuyor. 239 JS/JSX sözdizimi ayrıştırması PASS (`audit/evidence/r27-syntax.log`).
- `npm run acceptance`: yerel 65 PASS; Node 22.16.0 / uygun bağımlılık yok, lint/build/HTTP SKIP, çıkış 1 (`audit/evidence/r27-acceptance.log`). Tarayıcı, rol, yük ve nihai Mac geçişi yapılmadı.

## R28 gerçek yerel kabul
- `npm run test:local`: 67 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r28-local.log`).
- İki yeni tedarik merkezi senaryosu: gerçek alış akışı ve borç/iade; dönem, ağırlıklı fiyat, vade, eski/FX belge ve şirket/rota kapsamı.
- JS/JSX ayrıştırma: 241 dosya, 0 hata (`audit/evidence/r28-syntax.log`).
- `npm run acceptance`: yerel PASS; Node v22.16.0 nedeniyle bağımlılık, lint, build, HTTP SKIP, çıkış 1 (`audit/evidence/r28-acceptance.log`). Tarayıcı ve Mac geçişi NOT RUN.

## R29 gerçek yerel kabul
- `npm run test:local`: 69 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r29-local.log`). Kısmi/tam mal kabul ve faturalamada miktarın çift sayılmaması, rezervasyon, SKT, iade deposu, tutarsız belge ve pasif ürün, şirket ve rota yetkisi. İlk testte yanlış iade depo türü kullanıldı, düzeltildi (`r29-initial-failure.log`).
- JS/JSX ayrıştırma: 243 dosya, 0 hata (`audit/evidence/r29-syntax.log`).
- `npm run acceptance`: yerel 69 PASS; Node v22.16.0 nedeniyle bağımlılık, lint, build, HTTP SKIP, çıkış 1 (`audit/evidence/r29-acceptance.log`). Tarayıcı, yük, Mac geçişi NOT RUN.

## R30 gerçek yerel kabul
- `npm run test:local`: 75 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r30-local.log`). 6 yeni test: 3 sayım (fark/fiş, bağımsız onay, eski görüntü, kapalı dönem ve ikinci hareket hatasında tam geri alma), 2 tedarikçi teklif (tam sepet, fiyat/termin, tek sipariş, bağımsız onay, değişen KDV, şirket ayrımı), 1 025→026 göçü (eski ürün korunur). İlk test SQL'i yanlış kapalı dönem sütunları nedeniyle başarısız oldu; düzeltilmiş (`r30-first-local.log`, `r30-count-local.log`).
- JS/JSX ayrıştırma: 249 dosya, 0 hata (`audit/evidence/r30-syntax.log`).
- `npm run acceptance`: yerel 75 PASS; Node v22.16.0 nedeniyle bağımlılık, lint, build, HTTP SKIP, çıkış 1 (`audit/evidence/r30-acceptance.log`). Etkileşimli tarayıcı, yük, Mac geçişi NOT RUN.

## R31 gerçek yerel kabul
- `npm run test:local`: 78 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r31-local.log`). Üç yeni senaryo: termin/gerçek kısmi mal kabul ve KPI, barkod/lot/alternatif birim/izolasyon, manuel termin ve aynı ürün ayrı satırları.
- JS/JSX ayrıştırma: 254 dosya, 0 hata (`audit/evidence/r31-syntax.log`).
- `npm run acceptance`: yerel PASS; Node v22.16.0 nedeniyle bağımlılık, lint/build/HTTP SKIP (`audit/evidence/r31-acceptance.log`); tarayıcı ve Mac geçişi NOT RUN.

## R32 gerçek yerel kabul
- `npm run test:local`: 81 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r32-local.log`). 3 yeni test: barkodlu transfer gerçek birim dönüşümü/iki hareket/tekil referans/izin/izolasyon/açık toplama kilidi; üretim maliyet mutabakatı normal/anormal fire, sıfır mamul ve bozuk kayıt dışlama; transfer hassasiyet/kapalı dönem/ikinci hareket hatasında atomik geri alma.
- JS/JSX ayrıştırma: 257 dosya, 0 hata (`audit/evidence/r32-syntax.log`).
- `npm run acceptance`: yerel 81 PASS, Node v22.16.0 nedeniyle bağımlılık/lint/build/HTTP SKIP, çıkış 1 (`audit/evidence/r32-acceptance.log`). Tarayıcı, cihaz, yük, Mac geçişi NOT RUN.

## R33 gerçek yerel kabul
- `npm run test:local`: 84 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r33-local.log`). 3 yeni test: gerçek fatura/tahsilat/ödeme nakit senaryosu ve rol/şirket; vade/döviz/iade/durum dışlaması ve bozuk/ileri tarihli kayıt kapısı; üretim mutabık iş emri ek maliyet hesaplama ve kayıt değişmezliği.
- 259 JS/JSX, 0 ayrıştırma hatası (`audit/evidence/r33-syntax.log`); lint değildir.
- `npm run acceptance`: yerel 84 PASS, Node v22.16.0 nedeniyle bağımlılık/lint/build/HTTP SKIP, çıkış 1 (`audit/evidence/r33-acceptance.log`). Tarayıcı, cihaz, Mac geçişi ve yük NOT RUN.

## R34 kabulü · 3 Aralık 2026

88 yerel test ve 1 HTTP senaryosu geçti. Lint ve üretim derlemesi başarılı. 026 → 027 sentetik yedek geçişi, bütçe onay ve sapma akışı ile İK masraf merkezi ve bordro taslağı doğrulandı. Ayrıntılar `audit/evidence/r34-acceptance.log` ve `audit/evidence/r34-browser.md` dosyalarındadır.

## R35 yerel kabul · 3 Aralık 2026
- 91/91 yerel PASS (3 yeni: bütçe kilidi/şirket ayrımı ve kaynak fiş korunması, yıllık toplam/negatif gider/bekleyen revizyon ayrımı, 027→028 sentetik yedek geçişi ve tekil olay sürümü). `audit/evidence/r35-local.log`.
- 258 JS/JSX ayrıştırma PASS, TypeScript parser ile (`audit/evidence/r35-syntax.log`); lint değildir.
- `npm run acceptance`: yerel PASS, Node v22.16.0 nedeniyle bağımlılık/lint/build/HTTP SKIP, çıkış 1 (`audit/evidence/r35-acceptance.log`). R35 tarayıcı, yük ve Mac geçişi NOT RUN. R34 test kanıtları korundu, yeni sürüm kabulü olarak sayılmaz.

## R36 kabul kaydı

R36 yerel regresyon, lint, derleme, HTTP ve tarayıcı kontrol kapsamı için `DURUM_DEVIR_R36.md` ve `audit/evidence/r36-*.log` dosyalarına bakın.

## R37 kabul kaydı

100 yerel test, sentetik 029 → 030 geçişi, lint, üretim derlemesi, geçici portlarda HTTP ve seçili Chrome akışları başarılı. Kanıt yolları ve test sınırları `DURUM_DEVIR_R37.md` belgesindedir.

## R38 kabul kaydı

R37 değişiklik öncesi 100 PASS; R38 102/102 yerel PASS, 0 FAIL, 0 SKIP. Kısmi kaynak gider dağıtımı/iptal/eşzamanlılık ve 030→031 geçişi eklendi. 265 JS/JSX dosyası ayrıştırıldı, 0 hata. Node v22.16.0 nedeniyle bağımlılık/lint/build/HTTP SKIP, kabul çıkışı 1. Chrome, yük ve gerçek veri geçişi yapılmadı. Kanıtlar `audit/evidence/r38-*.log`, kapsam `DURUM_DEVIR_R38.md`.

## R39 kabul kaydı

R38 başlangıç regresyonu 102/102 geçti. R39 hedefli 2/2 ve tam yerel 104/104 geçti. Sentetik 031 → 032 geçişi, lint, üretim derlemesi ve tek HTTP kabul senaryosu başarılı. Seçili Chrome akışları ve açık kabul kapsamı `DURUM_DEVIR_R39.md` belgesinde. Kanıtlar `audit/evidence/r39-*.log`.

## R40 kabul kaydı

R39 başlangıcı 104/104, hedefli regresyon 4/4, R40 tam yerel 105/105, lint, derleme ve HTTP 1/1 başarılı. HTTP sentetik eşzamanlı okuma denemesi 32/32 başarılı, toplam 72 ms. Chrome teklif kaydı ile teslim performansı satırını doğruladı. Ayrı R39 kaynak kopyasında geri yüklemeyi içeren 10/10 yedek/şema testi geçti. Yeni göç yok, 032 korunuyor. Tam rol ve üretim yük testi yapılmadı. Kanıtlar `audit/evidence/r40-*.log`.

## R41 kabul kaydı

2/2 hedefli, 107/107 yerel, lint, üretim derlemesi ve HTTP 1/1 başarılı. Sentetik 032 → 033 göçünde eski sipariş korundu ve politika sürümü şirket içinde tekilleştirildi. Chrome’da politika açma ve gerekçeli sipariş atama geçti. Küçük veriyle 32/32 eşzamanlı HTTP okuması, 69 ms toplam. Ayrı `r40` kaynak kopyasında 10/10 yedek/geri yükleme ve geçiş testi geçti. Büyük veri, tam rol matrisi ve üretim geçişi yapılmadı. Kanıtlar `audit/evidence/r41-*.log`.

## R42 kabul kaydı

108/108 yerel, lint, üretim derlemesi, HTTP 1/1 başarılı. Hedefli test 6.250 sentetik alış siparişinde sayfalama, SQL filtresi, Türkçe arama, şirket izolasyonu ve 5.000 satır CSV üst sınırını doğruladı. Chrome 55 siparişle sayfalar arası arama ve iki sayfadan filtrelenmiş 54 satır CSV üretimini doğruladı. Ayrı R41 kopyasında 11/11 yedek, geri yükleme ve göç testi başarılı. Şema 033, yeni göç yok. Kanıtlar `audit/evidence/r42-*.log`.

## R43 kabul kaydı

108/108 yerel, lint, üretim derlemesi ve HTTP 1/1 başarılı. Hedefli test 6.250 sipariş, 5.001 fatura ve 5.001 iadenin eksiksiz döndüğünü doğruladı. Chrome 5.001 siparişi 50 kayıtlık ekran sayfasından tek CSV olarak indirdi. SQLite 033, yeni göç yok. Kanıtlar `audit/evidence/r43-*.log`.

## R44 kabul kaydı

3/3 hedefli, 111/111 yerel, lint, üretim derlemesi, HTTP 1/1 başarılı. Küçük sentetik veri setinde 32/32 eşzamanlı HTTP okuması, 73 ms. Chrome 151 fişi, ikmalden 25 birim teklif talebi ve ziyaretin tamamlanmasını doğruladı. Ayrı R43 Git kaynak kopyasında 11/11 yedek/geri yükleme ve şema testi geçti. Şema 033, yeni göç yok. Kanıtlar `audit/evidence/r44-*.log`.

## R45 kabul kaydı

111/111 başlangıç ve 118/118 son yerel test, lint, üretim derlemesi, HTTP 1/1, beş seçili Chrome akışı ve ayrı R44 kaynak kopyasında 11/11 yedek/geri yükleme başarılı. 033 → 035 geçişinde eski kayıt ve bütünlük testleri geçti. 10.000, 50.000 ve 100.000 CSV satırı kayıpsız üretildi. Ölçüm, bellek ve sorgu planı ayrıntıları `DURUM_DEVIR_R45.md` ve `audit/evidence/r45-*.log`.

## R46 kabul kaydı

118/118 R45 başlangıcı, 122/122 final yerel, lint, derleme, HTTP 1/1 ve seçili Chrome başarılı. Güncelleme provası 034 kaynak, 035 aday ve zorlanan başarısız hedefte 034 ayrı geri dönüşü doğruladı. Gerçek yerel Ollama sentetik çıkarımı başarılı. Son HTTP CSV ölçümü 100.000, 250.000 ve 500.000 satırı kayıpsız indirdi. Ayrıntılar `DURUM_DEVIR_R46.md` ve `audit/evidence/r46-*.log`.

## R47 kabul kaydı

122/122 başlangıç, 128/128 final yerel, ESLint, üretim derlemesi, HTTP 1/1, 035 → 036 sentetik migration ve 14/14 R46 yedek/geri dönüş testi başarılı. 40/35/25 üretim, karantina çıkış denetimi, seri iadesi ve model yetkileri odak testleri geçti. 500.000 CSV satırı kayıpsız aktarıldı. Kanıtlar `audit/evidence/r47-*.log`.

Chrome’da karantina ve serbest bırakma, ERP stok ölçüleri ve iki partili üretim tamamlaması doğrulandı.

### R83 uyumluluk duzeltmesi yeniden kabul - 20261205_151142

178/178 yerel test, ESLint, uretim derlemesi ve izole HTTP kabulü PASS. Chrome bu duzeltmeden sonra yeniden calistirilmadi. Kanitlar: audit/evidence/r83-resume-20261205_151142. Canli gecis yapilmadi.

## R84 teknik aday

Aylık nakit ve bütçe karşılaştırması. Teknik kabul başarılı. Chrome ve bağımsız nakit bütçesi kabulü açık. Kanıt: audit/evidence/r84-20261205_151501/acceptance.log

## R85-R86 toplu finans teknik kabulü

Nakit bütçesi, bağımsız onay, revizyon, dönem kilidi ve yıllık entegrasyon teknik kabulden geçti. Chrome, iç transfer ayrımı ve tam banka/mizan mutabakatı açık. F PARTIAL. Ayrıntılar DURUM_DEVIR_R86.md; kanıt audit/evidence/r85-r86-20261205_153536/acceptance.log.gz.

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
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`; çok müşterili rota yükleme önizlemesi ve pasif/mükerrer durak koruması. Önizleme stok/manifesto yazmaz. 385/385 PASS, lint/build/HTTP PASS; CI 48015012352. Ayrıntılar `DURUM_DEVIR_B11_35.md` ve `audit/evidence/PANORAMA_B11_35_TEST.md`. Açık: fiili çok siparişli manifesto, sevk, teslimat/iade/maliyet mutabakatı; gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
