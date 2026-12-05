# EFE ERP — R26 birikimli çalışma ve devir

**3 Aralık 2026 (Türkiye saati) · Ara kontrol noktası, nihai toplu teslim değildir.**

## Kaynak ve kurulum
- Esas alınan kaynak: `EFE_ERP_TOPLU_CALISMA_R25.zip`, ayrı çalışma kopyasına açıldı. R25 ve daha eski kaynak ZIP'leri değiştirilmedi.
- Çalışan Mac kurulumu: kullanıcı bildirimiyle R23, `~/Downloads/EFE_ERP_R23_pQKAx9/EFE_ERP`, `http://localhost:3001`. R24–R26 ara kaynaklarının ayrıca kurulması istenmiyor. Mac'e doğrudan erişilmedi, işletme verisi veya canlı sistem değiştirilmedi.
- Birikimli devam kaynağı: `EFE_ERP_TOPLU_CALISMA_R26.zip`. SQLite göç sürümü 024 korunur; fiyat anı bilgisi mevcut JSON satır kayıtlarında tutulur. `AGENTS.md` kuralları ve `ERP_MISSING_FEATURES.md` açık işler esas alınır.

## R26 yapılan işler
| İş | Kapsam |
|---|---|
| Teklif ve satış siparişi liste fiyatı | Müşteri, ürün, miktar, temel birim, işlem günü ve belge döviziyle uygun fiyat kuralı önerisi. Kullanıcı liste fiyatını uygula eylemiyle seçer. |
| Sunucu doğrulaması | Seçilen kuralın kimliği, fiyat ve iskonto yazma işlemi içinde yeniden kontrol edilir. Eski/değişmiş veya başka müşteri fiyatı reddedilir. Manuel fiyat ve mevcut onay kuralları korunur. |
| Tarihsel fiyat kaydı | Teklif ve sipariş satırında kural kimliği, ad, tarih, müşteri, döviz, miktar, fiyat, iskonto saklanır. Kabul edilen teklif dönüşümünde eski fiyat korunur; fatura satırına aktarılır. |
| Teklif/sipariş ekranı | Kalem altında uygun liste fiyatı ve iskonto, açık uygulama eylemi, manuel/liste durumu. Para birimi değişince fiyat sıfırlanır; TL kart fiyatı yabancı döviz olarak önerilmez. |
| Cari risk özeti | Cari ekstre ekranında güncel açık fatura, açık sipariş, toplam satış riski, limit, kalan limit ve 30 gün aşan gecikme göstergesi. Mevcut sipariş onay hesabı ortak kullanılır. Ekstre tarih aralığından bağımsız güncel değer. |

### Tasarım kararları ve sınırlar
- Seçim otomatik zorunlu değildir; fiyat kuralı uygulanmadıkça manuel fiyat geçerli. Fiyat seçimi temel stok birimine sınırlıdır. Alternatif birim fiyatları henüz satış belgesine taşınmaz; POS/B2B/pazaryeri/satın alma fiyat akışları değiştirilmedi.
- Teklifte TRY, siparişte TRY/USD/EUR/GBP fiyat arama desteklenir; yeni uçtan uca fiyat senaryosu TRY üzerinden test edildi. Dövizli liste fiyatı, kısmi sevk faturası ve iade için yeni özgül kabul açık. Mevcut döviz ve iade regresyonları geçti. Mevcut %30 iskonto tavanı, maliyet altı satış ve onay sınırları değişmedi.
- Kredi riski mevcut satış onay hesabının raporlanmasıdır; açık fatura ve siparişleri kapsar. Çek/teminat, kredi sigortası, net alacak-borç mahsup, tarihsel risk ve dövizli/kısmi iptal risk mutabakatı ayrıca ele alınmalı. Limit sıfır ise tanımlanmamış olarak gösterilir.
- UI değişiklikleri kaynakta var; etkileşimli tarayıcı kabulü yapılmadı. Önceki R25 yerel görünüm ve sayfa bazlı filtre sınırlamaları sürer.

## Gerçek test kanıtı
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 61 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r26-local.log`) |
| Yeni fiyat testi | Müşteri/şirket kapsamı, geçersiz fiyat, fiyat değişimi, teklif dönüşümü, fatura tarihsel fiyatı, manuel yol PASS |
| Yeni cari risk testi | Açık sipariş → fatura çift sayım yok, kredi limiti, başka şirket reddi PASS |
| TypeScript sözdizimi ayrıştırması | 230 JS/JSX dosya, 0 hata (`audit/evidence/r26-syntax.log`); tip kontrolü/lint değildir |
| `npm run acceptance` | Yerel 61 PASS; bağımlılık, lint, build ve HTTP SKIP (`audit/evidence/r26-acceptance.log`) |
| Tarayıcı/rol kabulü, gerçek Mac geçişi | NOT RUN |

Engel: çalışma ortamı Node 22.16.0, proje Node >=22.22.0 gerektiriyor; bağımlılıklar kurulu değil. Önceki Mac testleri R26 için kabul sayılmaz. Sentetik test SQLite dosyaları dağıtıma dahil edilmez.

## Bir sonraki çalışma ve nihai teslim
1. Alternatif birim/barkodlu teklif/sipariş/satış/POS akışı, miktar ve fiyat yuvarlaması, kısmi sevk, iade, döviz ve maliyet kabulü; temsilci tarihsel ataması, hedef ve prim.
2. Cari ödeme koşulları, risk/teminat, yaşlandırma ve tahsilat; satın alma fiyatı, tedarikçi sözleşmesi ve onay akışları.
3. Sunucu genelinde arama/filtre/sayfalama, kullanıcı görünümü eşitlemesi, toplu işlem, gerçek ilişkili hareketler; tüm özel ekranların yoğun işlevsel ERP tasarımı.
4. WMS, üretim/MRP/MPS, muhasebe/vergi, İK/bordro, CRM, B2B/POS, pazaryeri, BI ve AI açık işleri kaynak listesinde korunur. Otomatik banka bağlantısı, canlı e-belge gönderimi, ücretli API kapsam dışıdır. CSV ve yerel banka mutabakatı korunur.
5. Nihai paket için ayrı aday kopyada Node >=22.22 ile `npm run acceptance -- --install`, tarayıcı ve rol kabulü, yedek ve göç provası, sabit port 3001 üzerinde kontrollü geçiş ve geri dönüş. Mevcut kullanıcı ve SQLite verisi korunur. Bu prosedür henüz doğrulanmadı. Kullanıcıya ara sürümü kurdurma.

Her turda ayrı Markdown devir kaydı ile birikimli kaynak güncellenir. Kurumsal, yüksek bilgi yoğunluklu ekranlar; ana veriler, ilişkiler, yetki, iş mantığı, rapor ve testler birlikte ele alınır. Tamamlanmamış çalışma bitmiş sayılmaz.
