# EFE ERP — R31 birikimli durum ve devir

3 Aralık 2026 · Ara çalışma kontrol noktası; nihai üretim sürümü değildir.

## Kaynak ve çalışma yöntemi
- Girdi: `EFE_ERP_TOPLU_CALISMA_R30.zip`. Ayrı çalışma dizinine açıldı; kaynak arşivi ve Mac'teki çalışan R23 (port 3001) değiştirilmedi. R31, R24–R30 kapsamını içerir. SQLite şeması 026; yeni göç yok. Ara kurulum gerekmez.
- Kurumsal yoğun ekran, ilişkili kayıt, şirket izolasyonu, sunucu yetkisi, gerçek test ve her tur MD teslim kuralı korunur. Otomatik banka bağlantısı, gerçek e-belge ve ücretli API kapsam dışıdır.

## Yeni tedarikçi teslim performansı
- `/teslim-performansi`: tedarikçi özeti, siparişler, mal kabul kalemleri ve veri uyarıları. Sipariş tarihine göre dönem seçimi, tedarikçi filtresi, arama, sıralama, sayfalama, CSV; tedarik merkezi ve teklif ekranlarına bağlantı.
- Satır bazında sipariş numarası, ürün ve sipariş satırına bağlı mal kabul lotu eşleştirilir; miktar üç ondalık sabit nokta ile hesaplanır. Kısmi mal kabul, kalan miktar, son mal kabul tarihi, zamanında alınan miktar. Aynı ürünün ayrı satırları bağımsız değerlendirilir. Bütün kalemler teslim edildiğinde en son tamamlanma tarihi kullanılır.
- Zamanında tamamlanan, geç tamamlanan, gecikmiş açık, termin bekleyen, termin yok ve inceleme kategorileri. Başarı oranı yalnız geçerli terminli tamamlanan siparişler içinde zamanında tamamlanan sipariş oranıdır. Farklı ürün miktarları toplanmaz. Taslak/iptal oran dışında; eksik tarih için varsayım yapılmaz. Mal kabul miktarı, tarih veya durum tutarsızlığında ilgili sipariş oran dışı bırakılır ve uyarı gösterilir.
- Manuel alış siparişine isteğe bağlı vaat edilen teslim tarihi eklendi; sipariş tarihinden önceki ve geçersiz takvim tarihi reddedilir. Alış siparişi listesinde sipariş tarihi ve termin sütunları. R30 teklif kaynaklı termin bağlantısı korunur. Yeni rapor satın alma okuma yetkisiyle şirket kapsamında çalışır; fiş veya stok hareketi oluşturmaz.
- Sınırlar: güncel kayıtların sipariş tarihine göre dönem raporu; geçmiş tarihli stok/risk görüntüsü veya termin revizyon geçmişi değildir. Açık siparişin bugün vadesi doluyorsa henüz gecikmiş sayılmaz. Mal kabul kalite/iade performansı, OTIF'in miktar/kalite bazlı diğer ölçüleri, termin revizyonu, ağırlıklı tedarikçi puanı, otomatik ikmal talebi, büyük veri performansı ve tarayıcı kabulü açık. Eski belgelerde mal kabul satırı uyumsuzsa inceleme gerekir.

## Yeni barkodlu depo sorgusu
- `/depo-barkod`: klavye gibi çalışan barkod okuyucu veya elle girilen barkodun tam eşleşmesi. Ana ve alternatif ürün barkodu, birim ve temel birime dönüşüm katsayısı, depo/raf/lot/SKT/miktar/durum. Arama, sıralama ve CSV; stok ekranına geçiş.
- Baştaki sıfırlar korunur, kısmi eşleşme yapılmaz. Çakışma ve pasif ürün/barkod reddedilir. Alternatif birimin ürün ilişkisi ve etkinliği kontrol edilir. Şirket izolasyonu, depo okuma yetkisi; satın alma fiyatı/maliyet döndürülmez. Fiziksel stoktur, rezervasyon düşülmez. Hareket oluşturulmaz.
- Sınırlar: seri numarası takibi, barkodla stok giriş/çıkış, toplama/sayım entegrasyonu, GS1 ayrıştırma, kamera/cihaz testi, çevrimdışı çalışma ve lot tahsisi açık. Bu salt okunur sorgu, tamamlanmış WMS sayılmaz.

## Gerçek test kanıtları
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 78 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r31-local.log`) |
| Yeni teslim performansı testi | Gerçek kısmi/tam mal kabul, geç/açık/termin yok, oran, mutabakat uyarısı, şirket ayrımı PASS |
| Yeni barkod testi | Ana/alternatif birim, gerçek lot, baştaki sıfır, pasif, çakışma, şirket ve rota kapsamı PASS |
| Yeni manuel termin testi | Geçersiz/geçmiş tarih, aynı ürün iki ayrı satır, kısmi ve tam teslim PASS |
| JS/JSX ayrıştırma | 254 dosya, 0 hata (`audit/evidence/r31-syntax.log`); lint/build yerine geçmez |
| `npm run acceptance` | Yerel 78 PASS; Node v22.16.0 nedeniyle bağımlılık, lint, build ve HTTP SKIP; tam kabul açık (`audit/evidence/r31-acceptance.log`) |
| Etkileşimli tarayıcı, fiziksel okuyucu, yük ve Mac geçişi | NOT RUN |

## Açık işler ve devam
R30 ve önceki bütün açık işler korunur. Öncelik seri numarasının stok defteri, transfer, satış/sevk, üretim ve iade ile uçtan uca güvenli entegrasyonu; barkodlu operasyonlar, kör sayım/ters kayıt, terminli ikmal, kalite ve üretim maliyeti, bütçe/finans, İK/bordro, CRM/B2B/POS, BI, AI ve kurumsal ekranların tamamı. Tüm işlevler ayrı kaynak kopyasında gerçek testle geliştirilmelidir. Nihai birikimli aday Node >=22.22.0 ve npm erişimi olan Mac'te `npm run acceptance -- --install`, tarayıcı/rol/cihaz kabulü, veri yedeği ve göç/geri dönüş provası ardından sabit port 3001'e kontrollü geçirilmelidir. Gerçek veri/parola/oturum/test SQLite/node_modules arşive dahil edilmedi. R31 ara kaynak, kurulum zorunlu değil.
