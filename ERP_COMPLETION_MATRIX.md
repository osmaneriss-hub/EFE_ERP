# EFE ERP ana proje ilerleme matrisi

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


5 Aralık 2026 · R83 · SQLite 043

Her satır tarif edilen modül kapsamını esas alır. Teknik kabul sütunu yalnız satırdaki kanıtta geçen işlevi belirtir. İşletme kabulü gerçek şirket süreçlerini ve verisini gerektirir.

| Modül | Başlanmadı | Altyapı hazır | Kısmen işlevsel | İşlevsel olarak tamamlandı | Teknik kabul | Nihai işletme kabulü | Kaynak, bağımlılık ve açık işler |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Üretim ve maliyet | 150/152 geçişi | Reçete, kapasite, 151 | Tam reçete sarfı, kalite onaylı kısmi mamul | Kısmi üretim, kalite iadesi ve normal/anormal fire | `r50-production.log` | Bekliyor | `src/lib/operations.server.js`, `production-cost.server.js`. Kısmi sarf ve üretim içi yeniden işleme doğrulandı. 150/152 politikası ve stoka girmiş lotun yeniden işlenmesi açık. |
| WMS, kalite ve izlenebilirlik | Kısmi kalite ve kesinleşmiş tasfiye düzeltmesi | Lot, seri ve stok çıkış tetikleyicisi | Karantina, çift yönlü köken, seri ve tek kaynaklı serisiz iade | Blokaj, yetkili transfer, serbest bırakma ve bağımsız hurda/imha | `r48-wms-final.log`, `r47-trace.log` | Bekliyor | `src/lib/stock-hold.server.js`, `lot-recall.server.js`, `migrations/037_authorized_hold_transfer.sql`. Kısmi kalite, lot bölme/birleştirme, çok kaynaklı kesin net miktar ve yeniden sevk kabulü açık. |
| Satın alma ve tedarikçi | Tedarikçi kalite puanı | RFQ, 153 bütçe, TL taahhüt | Kısmi kabul, fatura, iade | Talep, teklif, çok ürünlü sözleşme, bağımsız fiyat revizyonu, sipariş ve ödeme | `r50-contract.log`, R39–R49 kanıtları | Bekliyor | `src/lib/purchase.server.js`, `supplier-rfq.server.js`. Kademeli onay, dövizli sözleşme ve tedarikçi riski açık. |
| Finans ve muhasebe | Gelir ve nakit bütçesi | Hesap planı, mizan, muavin, kasa | Gider bütçesi, nakit senaryosu, döviz ve sabit kıymet | Mevcut mizan/yevmiye akışı | R45 üretim, R46 yerel regresyon | Bekliyor | `src/lib/accounting.server.js`, `budget.server.js`, `cash-plan.server.js`. Manuel blokaj, çok yıllı bütçe, masraf dağıtımı, tüm kaynak belge bağlantıları. |
| e-Dönüşüm | Üretimde gönderim | Yerel XML taslağı | Sentetik belge işleri | — | Mevcut regresyon | Bekliyor | `src/lib/etransform.server.js`. Güncel resmî doğrulama, imza, entegratör, e-Defter ve kabul açık. |
| İK ve bordro | Resmî bordro kesinleştirme | Personel, merkez, puantaj, izin | Taslak, fazla mesai ve bağımsız onay | Fazla mesai ve bağımsız bordro taslağı incelemesi | `r49-targeted-final.log`, `r49-chrome.log` | Bekliyor | `src/lib/workforce.server.js`. Pozisyon, sözleşme, özlük, hak ediş, avans, ücret, tahakkuk ve üretim bağlantısı açık. |
| Ürün, cari ve CRM | Teknik dosya ve model/varyant paketi | Ana veri, kategori, barkod, fırsat | Üç seviyeli ağaç, ziyaret, görev ve teklif bağı | Ürün grubu ve ziyaret takip görevi | R45 kategori ve CRM kabulü, R46 regresyon | Bekliyor | `src/lib/master-data.server.js`, `crm-visits.server.js`. Muadil, model, segment, kampanya, performans, prim ve faaliyet zinciri açık. |
| B2B, bayi ve POS | Gerçek ödeme ve kasa oturumları | Bayi fiyatı ve sipariş, POS taslağı | Yerel satış ve pazaryeri dosya alma | — | Mevcut yerel regresyon | Bekliyor | `src/lib/commercial.server.js`, `src/components/erp/Commercial.jsx`. Kredi, ödeme bölme, kasa, iade ve kampanya bağları açık. |
| Yapay zekâ | Doğal dil ve diğer analiz başlıkları | Yerel Ollama, zaman aşımı ve tek işlemlik sınır | Sayısal stok ve bütçe yorumu | Yetki kontrollü salt okunur stok ve bütçe ölçüleri | `r48-ai.log`, R47 Ollama provası | Bekliyor | `src/lib/ai-stock.server.js`, `ai.server.js`. Kalıcı kota, denetim geçmişi, model yönetimi ve diğer raporlar açık. |
| Arayüz ve ölçek | Ekranlar genelinde klavye ve bağlam menüsü | Compact ortak ekran ve sunucu sorguları | Alış CSV ve iş emri sayfalama | Üç alış belgesinin CSV akışı | `r49-r47-csv.log`, `r49-r48-csv.log` | Bekliyor | `src/lib/purchase-csv.server.js`, `src/routes/api.purchase-export.js`. Diğer tablolar, Excel, gruplama, toplu işlem ve tam rol kabulü açık. |
| Güncelleme ve geri dönüş | Canlı kaynak değiştirme | SQLite yedek, migration ve geri yükleme | Ayrı aday ve ayrı geri dönüş provası | Tek komutla veri kopyası provası | `r46-upgrade.log`, `r47-rollback.log` | Bekliyor | `scripts/rehearse-update.js`, `src/lib/update-rehearsal.server.js`. Gerçek uygulama değişimi, hizmet sağlığı ve geçiş otomasyonu açık. |
| Yetki ve kurumsal işletim | Tam rol/işletme kabulü | Şirket kapsamı, roller, oturum, mizan | 90 okuma, 45 yazma ve ek tasfiye denetimleri | — | `r50-acceptance.log`, `r50-role-matrix.md` | Bekliyor | `src/lib/permissions.js`, `scoped-request.server.js`. Tam rol matrisi, gerçek veri karşılaştırması, canlı hata ve yük provası açık. |

### R48 alt işlevlerinin teknik bağlantıları

| Alt işlev | Arayüz ve kaynak | Veri ve mutabakat | Yetki | Teknik kabul ve açık bağımlılık |
| --- | --- | --- | --- | --- |
| Kalite onaylı üretim partisi | Üretim, `Operations.jsx`, `operations.server.js` | WorkOrder kalite gönderimi ve parti geçmişi, stok girişi ve 151/153 fişi, anormal fire gideri | Atanmış operatör gönderir, ayrı kalite yetkilisi karar verir | Yerel fire ve dönem testleri, Chrome kısmi onay. 150/152, kısmi sarf ve ters kayıt açık. |
| Aktif blokajla transfer | Stok planlama, `StockHoldPanel.jsx`, `operations.server.js` | StockHold, WarehouseTransfer, StockMovement ve şema 037. Lot aynı blokajı taşır. | `production:quality` ve şirket kapsamı | Doğrudan çıkışın reddi, tek kullanım, başka şirket ve Chrome transferi geçti. Ret tasfiyesi ve kısmi karar açık. |
| Tedarikçi sözleşmesi | Satın alma, `PurchaseContracts.jsx`, `purchase.server.js` | PurchaseContract ve bağlı PurchaseOrder/PurchaseInvoice. Mevcut bütçe politikası ve taahhüt miktarı uygulanır. | `purchase:create`, bağımsız `purchase:approve` | Yerel eşzamanlılık, iptal, fiyat ve vade, Chrome bağlı sipariş. R60 çok ürün ve bağımsız revizyon kabulü geçti. |
| Bütçe yorumu | Bütçe kontrol, `butce-kontrol.jsx`, `ai-budget.server.js` | Şirket kapsamındaki dönem toplamları salt okunur, muhasebe kaydı oluşturmaz. | `budget:read`, kaynak denetimi | Model yokken özet, sentetik sağlayıcı hatası ve şirket ayrımı geçti. Gerçek Ollama bütçe kabulü ve denetim geçmişi açık. |

### R49 alt işlevleri

| Alt işlev | Arayüz ve kaynak | Veri ve entegrasyon | Yetki ve kanıt | Açık bağımlılık |
| --- | --- | --- | --- | --- |
| Seri dışı iade netlemesi | Stok planlama, `LotRecall.jsx`, `lot-recall.server.js` | StockMovement çıkış kimliği, SalesReturn/SalesInvoice/DeliveryNote bağlantıları | Şirket kapsamı ve müşteri alanı mevcut yetkiyle, `r49-targeted-final.log` | Çok kaynaklı iade ve yeniden sevk zinciri |
| Sözleşme askısı | Satın alma, `PurchaseContracts.jsx`, `purchase.server.js` | PurchaseContract durumu, sipariş/fatura ve denetim kaydı | `purchase:approve`, yerel ve Chrome | Revizyon, tarihçe ve çok ürün |
| Taslak bordro iç incelemesi | İK, `Workforce.jsx`, `workforce.server.js` | PayrollDraft, Attendance, cost center ve şema 038 | `hr:approve`, görev ayrılığı, migration ve Chrome | Resmî hesap, tahakkuk ve üretim işçiliği |

### R50 teknik bağlantıları

| İşlev | Arayüz ve kaynak | Veri ve yetki | Kanıt ve açık bağımlılık |
| --- | --- | --- | --- |
| Tasfiye | Stok planlama, `StockHoldPanel.jsx`, `stock-disposal.server.js` | StockDisposal, StockMovement, JournalEntry, 039 tetikleyicisi. Talep kalite rolü, karar ayrı tasfiye onayı. | `r50-disposal.log`, HTTP ve Chrome. Ters fiş, kısmi kalite ve tedarikçiye iade açık. |
| Lot miktarları | Stok planlama, `LotRecall.jsx`, `lot-recall.server.js` | Stok ve bloke lot, sevk ve satış iadeleri. Mevcut şirket ve müşteri alanı yetkisi. | `r50-trace.log`. Çok kaynaklı parti paylaştırması açık. |
| 151 parti mutabakatı | Üretim maliyet merkezi, `uretim-maliyet.jsx`, `production-cost.server.js` | WorkOrder, StockMovement, JournalEntry, fiili gider. Defter/kasa okuyabilen üretim maliyet kullanıcısı. | `r50-production.log`. Kısmi malzeme sarfı, 150/152, üretim ters kaydı açık. |
| Sözleşme yaşam döngüsü | Satın alma, `PurchaseContracts.jsx`, `purchase.server.js` | PurchaseContract durum geçmişi ve sabit sipariş koşulları. `purchase:approve`, yeniden etkinleştirmede görev ayrılığı. | `r50-contract.log`. R60 fiyat revizyonu ve çok ürün doğrulandı. |

### Sayılan işlev envanteri

Bu sayım her satırda açıkça sayılan ana işlevleri kapsar. Daha küçük alt işlevler ve bağımlılıklar yukarıdaki matris ile açık iş listesinde yer alır.

| Modül | Toplam | Tamamlanan | Kısmi | Açık | Sayıma giren işlevler |
| --- | ---: | ---: | ---: | ---: | --- |
| Üretim | 6 | 3 | 2 | 1 | 40/35/25, parti mutabakatı ve kısmi 151 sarfı tamam. Açık emirde son parti ve sarf ters kaydı kısmi. 150/152 açık. Kalite onayı öncesi yeniden işleme doğrulandı. |
| WMS ve lot | 6 | 4 | 2 | 0 | Bloke transfer ve atomik hurda/imha tamam. Lot miktarı kısmi. Gider hesabı düzeltmesi tamam. Miktar bazlı kalite tamam. Serisiz lot bölme ve birleştirme doğrulandı, seri kapsamı açık. |
| Satın alma | 5 | 5 | 0 | 0 | TL sözleşme, durum yaşam döngüsü, talep-ödeme, fiyat revizyonu ve çok ürün tamam. |
| Finans | 5 | 3 | 1 | 1 | Mizan ve muavin tamam. Gider bütçesi kısmi. Aylık ve yıllık gelir bütçesi doğrulandı. Nakit bütçesi açık. |
| İK | 5 | 2 | 1 | 2 | Puantaj ve bağımsız taslak incelemesi tamam. Özlük kartları kısmi. Tahakkuk ve işçilik entegrasyonu açık. |
| Ürün, satış ve CRM | 5 | 2 | 1 | 2 | Kategori ve teklif-tahsilat tamam. CRM faaliyet zinciri kısmi. Kampanya ve prim açık. |
| B2B ve POS | 4 | 4 | 0 | 0 | Bayi fiyatı, POS satış ve iade, kasa oturumu ve parçalı ödeme tamam. Bayi bütünleşik I zinciri PASS. |
| e-Dönüşüm | 3 | 1 | 0 | 2 | Yerel XML taslağı tamam. İmza ve resmî kabul açık. |
| Yapay zekâ | 4 | 1 | 1 | 2 | Yerel stok analizi tamam. Bütçe analizi kısmi. Kalıcı kota ve kullanım geçmişi açık. |
| Arayüz ve ölçek | 7 | 4 | 1 | 2 | Alış CSV, denetim izi sayfalama, genel kayıt ofseti ve ortak form referans seçicisi tamam. Ortak tablolar kısmi. Genel XLSX ve tüm sınırların denetimi açık. |
| Yetki | 4 | 1 | 1 | 2 | Test edilen okuma matrisi tamam. Yazma matrisi kısmi. Tam URL ve hassas alan kabulü açık. |
| Güncelleme | 3 | 2 | 0 | 1 | Sentetik şema geçişi ve yedek geri yükleme tamam. Canlı geri dönüş açık. |


### R51 işlev envanteri değişikliği

İki ayrı uygulama yolu ve iki doğrulama ölçütü nedeniyle arayüz ve ölçek satırına denetim izi sayfalaması ile genel kayıt ofseti eklendi. Sistem genelindeki sınır taraması açık işlev olarak sayılmaya devam ediyor. Çıkarılan işlev yok. Yukarıdaki sayım R50 ana işlev envanterinden devralındı. Talep edilen bütün alt işlevleri tek tek kapsayan yeni envanter henüz çıkarılmadı. Mevcut sayımda engelli olarak kaydedilen işlev yok. R51 teknik kabulünde arayüz ve ölçekte iki işlev geçti. Diğer modüller için bu turda yeni işlev kabulü yok.

| Kaynak ve işlev | Önceki davranış | R51 davranışı | Kanıt |
| --- | --- | --- | --- |
| `governance-fns.js/getAuditLog`, `Governance.jsx/Audit` | Son 250 satır | Şirket indeksli 100 satırlık gezinme, son sayfaya erişim | `r51-http.log`, `r51-chrome.log`, `r51-local.log` |
| `catalog-fns.js/listRecords` | 100.000 üstü ofset doğrulamada reddediliyordu | Pozitif sayfa boyutu ve negatif olmayan güvenli tamsayı ofseti | `r51-http.log`, 100.001 ofset isteği |

### R52 işlev envanteri değişikliği

Ortak işlem formunda referans seçicisi ayrı bir tarayıcı iş akışı olduğu için arayüz ve ölçek modülüne bir tamamlanan ve teknik kabulü geçen işlev eklendi. Çıkarılan işlev yok.

| Kaynak ve işlev | Önceki davranış | R52 davranışı | Kanıt |
| --- | --- | --- | --- |
| `RecordScreen.jsx/Modal` ve `EntityFormDialog.jsx/ReferenceSelect` | Kayıt referansı için en fazla 500 satır | Yetkili kayıtlar için 100 satırlık gezinme ve seçim korunumu | `r52-chrome.log`, 500 üzeri ürün ve gerçek sentetik stok hareketi |


### R53 kabul güncellemesi

WMS ve lot envanterinde tasfiye düzeltmesi, kesinleşmiş fiziki tasfiyenin gider hesabı düzeltmesi olarak uygulandı. Yevmiye ekranı, bağımsız muhasebe yetkisi, kapanmış dönem, eşzamanlı tekrar ve değişmeyen stok ile doğrulandı. İşlev toplamı değişmedi. Kalite reddinden tasfiyeye D zinciri PARTIAL. Miktar bazlı kalite ve sonraki fiziksel kararlar açık.


### R54 değerlendirmesi

Kayıt sınırı işlevinin öncelikli yolları düzeltildi. Sistem çapındaki kalan tavan ve büyük veri kabulü açık olduğundan ana işlev envanterindeki 57 satır ve 23 tamamlanan / 10 kısmi / 24 açık dağılımı korunuyor. Önceki zincir kabul durumları değişmedi.


### R55 değerlendirmesi

Üretimde kısmi sarf kısmi durumdan tamamlanana geçti. Üretim ters kaydı açık durumdan kısmiye geçti. 57 toplam, 24 tamamlanan, 10 kısmi, 23 açık. İşlev çıkarılmadı. C zinciri PARTIAL. Diğer zincir durumları değişmedi.

### R56 bütünleşik kabul

D kalite reddinden tasfiyeye PASS. Aynı mal kabul zinciri 70/20/10 ayrımı, 5 adet kısmi serbest bırakma, 4 adet tedarikçiye iade, 6 adet imha ve stok yaratmayan 120 TL mali düzeltmeyle sentetik olarak doğrulandı. Kontrollü yeniden işleme depo transferi blokajı yerel testte korudu. A PASS. B, C, E, F, G, H, I ve J PARTIAL. Envanter 57 toplam, 25 tamamlanan, 10 kısmi ve 22 açık.


### R57 değerlendirmesi

Kasa oturumu ve parçalı ödeme işlevleri tamamlandı. 57 toplam, 27 tamamlanan, 10 kısmi, 20 açık. H zincirinde nakit/kart parçalı satış, kısmi iade ve kapanış kabulü tamamlandı. Tam iptal, karışık yöntemle aynı iade, kapalı kasa sonrası iade ve kanal kârlılığı açık olduğu için H PARTIAL. A ve D PASS. Diğer zincirlerin tam kabul durumu değişmedi.


### R58 bütünleşik kabul

H POS ve kasa zinciri PASS. Kapanış sonrası ikinci oturumda karma iade, kalan satışın iptali, stok dönüşü, iki kasa mutabakatı ve POS kârlılık raporu doğrulandı. A ve D PASS. B, C, E, F, G, I ve J PARTIAL. Envanter 57 toplam, 28 tamamlanan, 9 kısmi, 20 açık.


### R59 değerlendirmesi

Onaylı satın alma talebi ve teklif bağlantısı teslim edildi. Yerelde talep, iki tedarikçi teklifi, sipariş, 153 bütçe taahhüdü, kalite, fatura ve ödeme tek senaryoda geçti. Sözleşme bağlantısı, çok kalemli fiyat revizyonu ve kısmi kabul/iade birleşimi açık olduğundan B PARTIAL. 57 işlev sayımı değişmedi. A, D, H PASS.

## R60 bütünleşik kabul

57 ana işlev, 31 tamamlanan, 8 kısmi, 18 açık. A, B, D, H PASS. C, E, F, G, I, J PARTIAL. Sıradaki kayıt sınırı işi yerel e-belge listesinin ilk 100 taslaktan sonrasına erişimdir. Üretimde 150/152 sentetik yapılandırması, yeniden işleme ve ters kayıt kabulü de açıktır.

## R61 kapsamı

E-belge liste kabulü tamamlandı. Sistem geneli kayıt sınırı işlevi açık. Envanter dağılımı değişmedi.

## R62 kapsamı

Çalışma alanı sürüm geçmişi doğrulandı. Envanter dağılımı değişmedi.

## R63 kapsamı

Teklif, satış ve alış siparişi seçicilerinde son kayıt doğrulandı. Sistem geneli kayıt erişimi açık. Envanter sayıları değişmedi.

## R64

Mizan, yevmiye ve muavinde hesap kapsamı genişletildi. Kritik stok ve son kullanma tarihi listeleri bağımsız sayfalanır, panel başlıkları tüm eşleşmelerin sayısını gösterir. Envanter sayıları değişmedi.

## R65

R64 sınıflandırmasındaki 11 açık satırdan kapasite satırı kapandı. Diğer 10 satır açık. C, E, F, G, I ve J zincirleri PARTIAL. 57 işlevde 31 tamamlanan, 8 kısmi ve 18 açık.

## R66 üretim kabulü

Üretimde yeniden işleme açık durumdan kısmiye alındı. İş emri kapanmadan önceki kabul doğrulandı. Önceden stoka girmiş ret lotunun yeni üretim emrinde işlenmesi ve ek işçilik maliyetinin ayrı izlenmesi açık. C zinciri PARTIAL. Envanter 57 işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D ve H PASS.

## R67

I zinciri PASS. Bayiye özel 40 TL birim fiyatla iki adet ürün sipariş edildi. 50 TL cari limitine karşı 96 TL sipariş bağımsız onaya düştü. Rezervasyon ikinci siparişi engelledi. Sevk ve fatura sonrası 96 TL açık sipariş, çift sayım olmadan açık faturaya geçti. Bayi yalnızca kendi siparişine bağlı belgeleri açabildi. 57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Kullanıcının talimatıyla üretim ve üretime bağlı işçilik en sona alındı. Üretim hesap politikası taslağı ayrı Git saklama kaydında korunuyor.

## R68

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim ve bağlı işçilik sona bırakıldı.

## R69

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R70

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R71

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R72

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R73

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R74

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim sona bırakıldı.

## R75

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. E zincirinde genel lot bölme/birleştirme ile yeniden sevkin bütünleşik kabulü açık. Üretim sona bırakıldı.

## R76

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. E zincirinde genel lot bölme/birleştirme ve karışık lotların ihtiyatlı miktar kapsamı açık. Üretim sona bırakıldı.

## R77

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Lot düzenleme serisiz ana depo stokları için doğrulandı. Seri takipli lotların yeniden gruplandırılması ve üretim kökeninin ihtiyatlı miktar kabulü açık. Üretim sona bırakıldı.

## R78

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Seri takip lotu bir izleme grubudur. Grup bazında fiziki stok blokajı ve üretimde karışan kaynaklar için ihtiyatlı miktar kabulü açık. Üretim sona bırakıldı.

## R79

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde manuel kasa ve yevmiye bütçe kontrolü ile gelir ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R80

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde gelir ve nakit bütçesi bağlantısı ile kısmi gerçekleşme kabulü açık. Üretim sona bırakıldı.

## R81

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde gelir ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R82

57 ana işlev, 31 tamamlanan, 11 kısmi, 15 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Gelir bütçesinde şirket düzeyinde aylık hedef teslim edildi. Yıllık gelir toplamı ve nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R83

57 ana işlev, 32 tamamlanan, 10 kısmi, 15 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Gelir bütçesinin aylık ve yıllık kabulü doğrulandı. Nakit bütçesi bağlantısı açık. Üretim sona bırakıldı.

## R84 teknik aday

Aylık nakit projeksiyonu ile gelir ve gider bütçesi karşılaştırması eklendi. Bağımsız nakit bütçesi açık. F PARTIAL. Envanter değişmedi.

## R85-R86 toplu finans teknik kabulü

Nakit bütçesi, bağımsız onay, revizyon, dönem kilidi ve yıllık entegrasyon teknik kabulden geçti. Chrome, iç transfer ayrımı ve tam banka/mizan mutabakatı açık. F PARTIAL. Ayrıntılar DURUM_DEVIR_R86.md; kanıt audit/evidence/r85-r86-20261205_153536/acceptance.log.gz.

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
