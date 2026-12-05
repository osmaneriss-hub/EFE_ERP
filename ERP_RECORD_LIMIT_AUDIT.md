# EFE ERP kayıt sınırı denetimi

## R87–R89 toplu finans adayı · GitHub geliştirme dalı

- GitHub başlangıcı R86: 6bfaf4d; Mac başlangıcı R86: 6671efc. R87 fa37e9e, R88 ef58302 + 6961c83, R89 c8a5de2. Ana dal R86 korunur.
- R87: nakit gerçekleşmeleri için sunucuda cash:read; bütçe hedefi okuma ayrı. R88: iki hareket/tek dengeli fiş üreten TL virman, bakiye/dönem/referans kontrolü, doğrulanmış virman ayrımı, ekstre hareket tekilliği, kasa/bütçe/nakit planı ve CSV. R89: bugünkü alt kayıt–yevmiye farkı, banka bağlantı denetimi, çift okuma yetkisi ve CSV.
- R86 Mac kabulü 183/183, lint/build/HTTP PASS; R87–R89 henüz çalıştırılmadı (3 yeni yerel senaryo, toplam beklenen 186; HTTP ve Chrome açık).
- F PARTIAL; 57 ana işlev / 32 tamam / 10 kısmi / 15 açık, değişmedi. SQLite 043. Virman ters kaydı, geçmiş manuel virmanlar, aynı kodlu/dövizli virman, tarihli açılış ve gerçek banka kapanış bakiyesi, büyük veri ölçümü açık. Yeni raporlar mevcut şirket kayıtlarının tamamını tarar; sabit toplam kayıt tavanı eklenmedi, performans ve bellek kabulü açık.
- Canlı geçiş/ara ERP kurulumu yapılmadı. Sonraki adım: izole toplu teknik kabul; sonra finansın kalan kapsamı, CRM/ürün, İK, AI, lot izlenebilirliği. Üretim ve bağlı işçilik son sırada.
- Ayrıntılar DURUM_DEVIR_R87.md, DURUM_DEVIR_R88.md, DURUM_DEVIR_R89.md. R86 test kanıtları Mac'te korunur; yeni kabul kanıtı henüz yok.


R53 · 4 Aralık 2026. Kaynak ağacı üzerinde SQL LIMIT, JavaScript slice, sabit limit alanları ve seçici çağrıları tarandı. Ham adaylar dosya ve satırlarıyla `audit/evidence/r53-record-limit-candidates.log` içinde. Adaylar tarih/metin kırpmalarını, tek kayıt varlık sorgularını, gerçek sayfaları ve kapasite sınırlarını da içerir. Sistem genelinde denetim açık.

| Dosya ve satır | İşlev ve sınırın amacı | Gerçek sayfalama | Durum ve kanıt |
| --- | --- | --- | --- |
| `src/lib/governance-fns.js:75` | getAuditLog, şirket denetim izi | Evet, kimlik imleci | R51 düzeltildi, `r51-http.log` ve `r51-chrome.log` |
| `src/lib/catalog-fns.js:65` | listRecords, sayfa boyutu | Evet, ofset | R51 toplam ofset tavanını kaldırdı, `r51-http.log` |
| `src/components/EntityFormDialog.jsx:10` | ReferenceSelect, ortak form | Evet, 100 kayıt | R52 düzeltildi, `r52-chrome.log` |
| `src/components/erp/Commercial.jsx:68–69` | Bayi cari ve ürün seçicisi, 500 | Hayır | Açık, 500 üzeri kabul yok |
| `src/components/erp/Commercial.jsx:101–102` | POS ürün ve cari seçicisi, 500 | Hayır | Açık, 500 üzeri kabul yok |
| `src/components/erp/StockSerialHistory.jsx:20` | Seri geçmişi ürün seçicisi, 500 | Hayır | Açık |
| `src/components/erp/ManualCollection.jsx:10–11` | Manuel tahsilat cari ve fatura seçicisi, 500 | Hayır | Açık |
| `src/lib/cash.server.js:58` | cashOverviewImpl, hesap bakiyesi yanıtında ilk 50 hesap | Hayır | Açık. Hareketler tüm kayıtlarla bakiyeye katılır, hesap listesi kesilir. |
| `src/lib/cash.server.js:68` | cashOverviewImpl, son 100 hareket özeti | Hayır, özet | Açık. Özet ile kasa hareket ekranının ayrı kapsama sahip olduğu doğrulanmalı. |
| `src/lib/finance.server.js:143,151` | Dashboard, yaklaşan SKT ve kritik stok önizlemesi | Hayır, önizleme | Altı satırlık önizleme. Tam kayıtların ayrıntı ekranında erişimi ayrıca doğrulanmalı. |
| `src/lib/workspace.server.js:10` | Çalışma alanı sürüm geçmişi, 80 | Hayır | Açık |
| `src/lib/etransform.server.js:151–153` | createPendingEDocsImpl, aday belge ve taslak eşleme, 500 | Hayır | Açık. Yerel taslak üretiminde kayıt atlama riski. |
| `src/lib/stock.server.js:13,21` | Belge sıra numarası ve varsayılan depo | Uygulanmaz | Tek satır seçimleri. Liste kapsamı tavanı değil. |

Bu sürümde gider düzeltmeleri listesi şirket kapsamındaki fişli tasfiyeleri sabit toplam tavan olmadan okur. Kayıt taramasında öne çıkan diğer yerler henüz kod ve testlerle kapatılmadı.

## R54 düzeltme ve kabul

158 R53 adayının kaynak satırı ve ön sınıfı `audit/evidence/r54-record-limit-triage.tsv` içinde. Ön sınıflama kalan her adayın çağıran ve veri kapsamının doğrulandığı anlamına gelmez.

| Yol | R54 davranışı | Kanıt |
| --- | --- | --- |
| POS ve bayi sepet ürünleri | Şirket kapsamlı SQL, 48 satırlık sayfalar ve bütün etkin katalogda ad, kod veya ana barkod araması. Bayi fiyatı oturumun bağlı carisinden gelir. | `r54-local-final.log`, 100.000; `r54-chrome.log`, 5.001; `r54-http.log`, roller ve şirket ayrımı |
| Bayi yönetiminde ürün ve cari | Ortak sayfalı referans seçicisi | Lint ve derleme; bu yönetim formu için son kayıt Chrome testi açık |
| Seri geçmişi ve manuel tahsilat | İlk 500 yerine sayfalı ürün/cari seçimi. Tahsilat açık faturaları sunucuda seçilen cariye göre 50 kayıtta sayfalanır. | Lint, derleme ve tahsilat rol reddi; iki ekranın ayrı büyük veri Chrome testi açık |
| Kasa ve banka | Hesap bakiyeleri tüm hesapları kapsar. Banka ekstresi formu ortak sayfalı hesap seçicisini kullanır. | `r54-local-final.log`, 51 ek hesap ve 510 TL toplam fark |
| Yerel e-belge taslakları | Uygun belgelerde ve mevcut taslakları eşlemede 500 sınırı kalktı. | `r54-local-final.log`, 501. belge ve tekrar |

Kalan somut örnekler e-belge ekranında son 100 taslak, kasa özetinde 100 hareket, ürün kartı hareket geçmişi, bayi sipariş geçmişi, CRM fırsatları ve çalışma alanı geçmişi. Dashboard altı satırlık önizlemelerinin ayrıntı ekranı kapsamı ayrıca doğrulanmalı. Ürün adında içerme araması tarama yapar. Büyük veri arama gecikmesi, tek işlemde taslak üretim maliyeti ve genel referans seçicisinin sunucu bellek maliyeti ölçülmedi.

## R61 yerel e-belge listesi

E-belge ekranındaki ilk 100 taslak sınırı kaldırıldı. Şirketin bütün taslaklarında ilk ve son sayfaya geçilebilir. Kaynak belge numarası ve ETTN araması şirket kapsamındaki SQLite indekslerini kullanır. XML içeriği belge açıldığında ayrıca yüklenir. Yerelde 501, 5.001 ve 100.000 taslakla son kayda erişim ve tam belge numarası/ETTN araması doğrulandı. Chrome 5.001 taslağın sonuncusunu açtı, XML içeriğini doğruladı ve belgeyi kaynak numarasıyla buldu. Yetkisiz bayi için liste ve XML uçları HTTP 403 döndürdü. Yerel 155/155, lint, derleme ve HTTP geçti. Test paketi 042 → 043 geçişini, kaynak yedeğin 042 kalmasını ve XML içeriğinin korunmasını doğruladı.

## R62 çalışma alanı

Çalışma alanı geçmişindeki 80 sürüm tavanı kaldırıldı. Yönetici şirket ve rol bazında bütün sürümlere ulaşabilir, numarayla arayabilir ve geçmiş sürümü yayınlayabilir. Chrome’da 5.001 sürüm arasından son sayfadaki 1 numaralı sürüm yayınlandı ve 235 numaralı sürüm arandı. Yerel rol ve şirket ayrımı doğrulandı. Satış kullanıcısının sorgusu HTTP 403 aldı. Regresyon 156/156, HTTP, lint ve derleme geçti. Yerel paket yedek, geçiş ve geri dönüş testlerini içerir.

## R63 teklif ve siparişler

Teklif, satış siparişi ve alış siparişi formlarında müşteri/tedarikçi ve ürün seçimi için uygulanan altı adet 500 kayıt tavanı kaldırıldı. 50 satırlık sunucu sayfaları ad veya kodla aramayı ve indeksli tam kod eşleşmesini destekler. Alış maliyeti yalnız satın alma yetkisiyle okunur. Belge kaydı seçilen ürünleri şirket ve kimlik üzerinden okur. Chrome kabulünde üç form da 5.001. ürün ve cariyi kullanarak belge oluşturdu. İki adet için satış fiyatı 37 TL ve yüzde 10 iskonto ile teklif ve sipariş neti 66,60 TL oldu. 19 TL alış birim fiyatıyla sipariş neti 38 TL oldu. İlk tarayıcı denemesinde sentetik ürün satışa yeterli stok içermiyordu. Stok girişi yapıldıktan sonra üç kayıt doğrulandı. Yerel regresyon 157/157, yedek/geçiş/geri dönüş kontrolleri, lint, derleme ve HTTP rol denetimleri geçti.

## R64

R53 taramasındaki 158 adayın satır bazında sınıflandırması audit/evidence/r64-record-limit-review.tsv dosyasında. 11 aday erişim incelemesine veya düzeltmeye açık. Denetim ayrıca ilk taramanın dışındaki gerçek sınırlara da uygulanmalıdır. 158/158 yerel regresyon, HTTP, lint ve derleme geçti. Chrome 5.001. hesabın fişini açtı. 13 lotluk panelin son sayfasında bir satır ve 13 kayıt toplamı doğrulandı.

## R65

R64 sınıflandırmasındaki 11 açık satırdan kapasite satırı kapandı. Diğer 10 satır açık. C, E, F, G, I ve J zincirleri PARTIAL. 57 işlevde 31 tamamlanan, 8 kısmi ve 18 açık. Chrome, 5.001. iş emrini buldu ve 09.00–09.45 aralığına yerleştirdi. Yerelde tamamlanmış emir ve diğer şirketin kayıtları sonuçlara girmedi. HTTP testinde satış rolü 403 aldı. Yerel regresyon 159/159, lint, derleme ve HTTP geçti.

## R67

Bayi sipariş geçmişi 100 kayıt tavanından 50 satırlık sunucu sayfalarına geçirildi. Bayi ve şirket kapsamı Chrome ve doğrudan HTTP ile doğrulandı.

## R68

Satış iadesi fatura seçicisindeki 200 kayıt tavanı kaldırıldı. Kesinleşmiş TL stok faturaları şirket kapsamında 50 satırlık sayfalarla ve tam belge numarasıyla bulunur. Arama değişince seçim ve satır sırası korunur. 163/163 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. faturayı seçip kalemini açtı ve arama değişince seçimi korudu. Chrome senaryosu seçimle sınırlıdır. İade kaydı mevcut regresyon kapsamındadır.

## R69

Depo toplama ekranındaki 100 kayıt sınırları kaldırıldı. Uygun siparişler ve toplama geçmişi şirket kapsamında bağımsız 50 satırlık sayfalarda açılır ve tam sipariş numarasıyla aranır. Chrome iki listede 5.001. kayda ulaştı. Bu senaryo liste erişimini doğrular. Toplama ve sevk işlemleri mevcut regresyon kapsamındadır.

## R70

CRM satış fırsatlarında ilk 100 kayıt sınırı kaldırıldı. Arama, filtre ve sıralama sunucuda yetkili kayıtların tamamına uygulanır. Satış temsilcisi kendi fırsatlarını, yöneticiler şirket fırsatlarını görür. CSV mevcut sayfayı içerir. Chrome 5.001. fırsatı doğrudan aramayla buldu. Yerel test şirket ayrımını, kullanıcı kapsamını, toplamı, Türkçe aramayı ve son sayfayı doğruladı.

## R71

Ürün kartı stok hareketlerindeki 100 kayıt sınırı kaldırıldı. 50 satırlık sunucu sayfaları ürün ve şirket kapsamında çalışır. Hareket sayısı ve net miktar tüm hareketler üzerinden hesaplanır. 166/166 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. hareketi açtı ve tam bakiyeyi gösterdi. Yerel test kesirli miktar, şirket ayrımı ve ilk/son sayfa bakiyesini doğruladı.

## R72

Kasa ekranı arama, filtreleme ve sıralamayı şirketin yetkili hareketlerinin tamamında uygular. Kasa özetinin son 100 hareket önizlemesi korunur ve toplam hareket sayısı yanıta eklenir. CSV mevcut liste sayfasını içerir. Chrome 5.001. kasa hareketini aramayla buldu. Yerel test 5.001 adet bir kuruşluk hareketin toplam 50,01 TL bakiye verdiğini ve diğer şirket kayıtlarının ayrıldığını doğruladı.

## R73

Pazaryeri içe aktarımında 500 cari ve aktarım geçmişinde 100 kayıt tavanı kaldırıldı. Müşteri seçimi sunucuda sayfalanır, aktarım geçmişi şirket kapsamında aranır ve sıralanır. CSV mevcut sayfayı içerir. Chrome 5.001. müşteri kartını seçti ve 5.001. aktarım kaydını buldu. Bu senaryo seçim ve geçmiş erişimini doğrular. Aktarım mevcut regresyonda, müşteri seçici rol sınırı HTTP testinde doğrulanır.

## R74

Ürün ve cari kartlarının sınıflandırma seçicilerindeki 500 kayıt sınırı kaldırıldı. Tanım türü ve varsa üst kategori sunucuda sayfalama öncesi uygulanır. Kod ve adla arama desteklenir. Chrome ürün formunda 5.001. markayı buldu ve seçti. Yerel test tür, üst tanım ve şirket kapsamını doğruladı. 169/169 yerel test, HTTP, lint ve derleme geçti.
