# EFE ERP — R33 birikimli durum ve devir

3 Aralık 2026 · Ara çalışma kontrol noktası; nihai üretim kabulü değildir.

## Kaynak ve sınırlar
- Girdi `EFE_ERP_TOPLU_CALISMA_R32.zip`; ayrı çalışma klasörü. Kaynak arşivi ve önceki dosya yolları korunur. Şema 026; yeni veritabanı göçü yok. Mac R23/3001 canlı test kopyasına erişilmedi, müdahale edilmedi. Ara kurulum gerekmez.
- Kurumsal yoğun ekran, sunucu yetki ve şirket kapsamı, sabit nokta hesap, gerçek test ve her tur MD standardı geçerli. Otomatik banka bağlantısı, gerçek e-belge ve ücretli API kapsam dışı.

## 1. Nakit akış planlama merkezi
- Yeni `/nakit-planlama`, Finans menüsü. Yetki `finance:plan:read` (admin, finans, üst yönetim, denetim); satın alma ve satış yönetimi dahil diğer roller bu birleşik hassas raporu açamaz. Rota ve sunucu uç noktası aynı yetkiye bağlı.
- 7–90 takvim günü, bugünü içeren günlük plan; tahsilat varsayımı %0–100 (tam sayı), ödemeler %100. Geciken açık TL faturalar bugüne, diğerleri belgelenmiş vade gününe alınır. Gerçekleşmiş tahsilat/ödeme ve iadeler açık fatura tutarından düşülür, nakit bakiyesine işlenmiş hareketler ikinci kez projeksiyona katılmaz. Tahsilat varsayımı her belge için kuruşa yuvarlanır. Başlangıç, beklenen giriş/çıkış, kapanış, en düşük gün sonu bakiye (başlangıç dahil) ve tahmini nakit açığı.
- Başlangıç: etkin, döviz hareketi olmayan kasa ve banka hesaplarının kayıtlı açılış + geçmiş/bugünkü hareketleri. POS, pasif ve herhangi bir kayıtlı döviz hareketi bulunan hesap tamamen dışarıda; ilgili hesabın TL kısmı da dahil edilmez. Bu gerçek banka bakiyesi veya defter/mizan mutabakatı değildir. Eksik para birimi alanı eski TL belge olarak yorumlanır.
- Sekmeler: günlük plan, vade detayları, kasa/banka kapsamı, plan dışı belgeler, veri kontrolü; arama, sıralama, sayfalama, CSV, kaynak modül bağlantıları yetkiye göre. Dövizli, vadesiz, dönem dışı belgeler ve vadesi belirsiz tedarikçi geri ödeme alacakları ayrı gösterilir. Geçersiz tutar, tarih, hareket veya ileri tarihli kesinleşmiş nakit/fatura/iade/ters kayıt varsa projeksiyon ve toplamlar üretilmez. Yalnız güncel kayıt anı; tarihsel bakiye değil. Vadesiz/dövizli/diğer kapsam dışı kayıtlar mevcutken rapor eksik kapsamlı bir senaryodur; banka bakiyesi, kredi limiti veya ödeme garantisi değildir.
- Açık: banka ekstre/mizan mutabakatı, döviz ve karma hesap likiditesi, çek/senet, sipariş taahhütleri, maaş/vergi/kredi/kira ve öngörülen diğer ödemeler, bütçe ve senaryo kayıtları, tarihsel nakit akışı, vadesiz borç tahmini, risk olasılıkları, banka otomatik bağlantısı kapsam dışı. Açık belge ile nakit hareketi arasında bağımsız defter mutabakatı yapılmaz. Aynı gün içi sıra ve gün içi dip ölçülmez.

## 2. Üretim ek maliyet senaryosu
- Var olan `/uretim-maliyet` ekranında açılır senaryo formu. Mutabık, kabul miktarı pozitif tamamlanmış iş emri seçilir; kullanıcı kabul edilen mamule yüklemeyi varsaydığı işçilik, makine ve genel üretim gideri TL tutarlarını girer. Sunucu mevcut malzeme maliyeti raporunu yeniden doğrular. Her tutar en fazla iki ondalık, negatif olamaz; uç nokta sınırı alan başına 1 milyar TL. Kayıtlı mamul maliyetine ek tutarlar eklenir; toplam ve kabul miktarına göre 6 ondalıklı senaryo birim maliyeti gösterilir. İş emri, stok veya yevmiye kaydı değiştirilmez. Fire maliyeti, ek maliyetlerin fireye dağılımı ve fiili genel üretim gideri tahakkuku dahil değildir.
- Bu bir senaryo hesaplamasıdır; işçilik bordro entegrasyonu, makine saati ve tarife, maliyet merkezi dağıtım anahtarları, fiili maliyet, WIP, 150/151/152, 710/720/730 akışı, standart maliyet ve fark muhasebesi tamamlanmadı. Kaynak mutabakatsızsa/sıfır mamul varsa sonuç verilmez.

## 3. Gerçek test kanıtları
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 84 PASS, 0 FAIL, 0 SKIP — `audit/evidence/r33-local.log` |
| Nakit planı 1 | Gerçek satış/alış faturası, tahsilat/ödeme, 7 günlük senaryo, %0/%50/%100, negatif kapanış, gecikmiş vade, şirket/rota yetkisi PASS |
| Nakit planı 2 | Vadesiz, dövizli, dönem dışı belge, geri ödeme alacağı, döviz hareketli hesap dışlama, tutarsız belge/ileri tarihli kayıt durdurma PASS |
| Üretim senaryosu | Gerçek tamamlanmış iş emri, küsurat doğrulama, negatif/sıfır kabul/şirket dışı/mutabakat bozuk reddi, iş emri/stok/fiş değişmezliği PASS |
| JS/JSX ayrıştırma | 259 dosya, 0 hata — `audit/evidence/r33-syntax.log` (TypeScript parser; lint/build değildir) |
| `npm run acceptance` | Yerel 84 PASS; Node v22.16.0 nedeniyle bağımlılık, lint, build, HTTP SKIP, çıkış 1 — `audit/evidence/r33-acceptance.log` |
| Tarayıcı, Mac kurulumu, cihaz ve yük testi | NOT RUN |

## 4. Kalan iş ve sonraki adım
Seri numarası uçtan uca stok takibi, tam üretim maliyet muhasebesi, kurumsal bütçe ve gider planlama, İK/bordro, CRM/B2B/POS, BI, AI, tüm ekran dönüşümü, güvenli otomatik güncelleme ve geri dönüş dahil R32 önceki açık kapsam sürer. Tam kabul için Node >=22.22.0 ve npm erişimi olan Mac'te `npm run acceptance -- --install`, etkileşimli rol/tarayıcı kabulü, ayrı yedek ve göç/geri dönüş provası gerekir. Nihai aday sabit port 3001'e kontrollü taşınır. Ara paket kurulum değildir. Gerçek işletme verisi, parola, oturum, test SQLite veya node_modules dağıtılmaz.
