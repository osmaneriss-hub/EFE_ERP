# EFE ERP — R29 birikimli çalışma ve devir

3 Aralık 2026 · Ara çalışma kontrol noktası, nihai toplu teslim değildir.

## Kaynak ve kapsam
- R28 (`EFE_ERP_TOPLU_CALISMA_R28.zip`) ayrı dizine açıldı, kaynak arşivi değiştirilmedi. Yeni kaynak `EFE_ERP_TOPLU_CALISMA_R29.zip`. SQLite şeması 025, yeni göç gerekmiyor.
- Mac üzerinde son bildirilen çalışan sürüm R23, port 3001. Bu tur Mac'e erişilmedi. Kullanıcı hesabı, mevcut işletme verisi ve sunucu değiştirilmedi. R24–R29 ara paketlerinin kurulması gerekmiyor.
- Kurumsal, yoğun ve işlevsel ekran standardı; tek birikimli kaynak, her tur ayrı MD ve gerçek kabul şartı geçerli. Otomatik banka bağlantısı, canlı e-belge ve ücretli API kapsam dışında.

## R29 eklenenler
- `/stok-planlama`: 5 sekmeli ikmal merkezi: ürün ihtiyaçları, depo/raf/lot, satış rezervasyonları, açık alış satırları, veri uyarıları. Stok menüsüne eklendi. `inventory:plan:read` yetkisi admin, planlama ve satın alma rollerinde geçerli; rota ve sunucu kontrolü uygulanır. Şirket kapsamlı salt okunur sorgu. Satış rezervasyon detayında müşteri ve fiyat bilgisi gönderilmez.
- Ürün, kategori, marka ve temel birim kırılımında kullanılabilir, SKT geçmiş/yaklaşan, kapsam dışı depo, negatif lot, rezervasyon, serbest stok, asgari stok, açık alış, tahmini serbest stok ve ihtiyaç miktarları.
- Hesap: kullanılabilir = aktif ana depodaki pozitif, SKT uygun lotlar. Serbest = kullanılabilir - açık satış rezervasyonu (onaylı, onay bekleyen, kısmen sevk edilmiş siparişlerde teslim edilmemiş miktar). Açık alış = onaylı veya kısmen teslim alınmış alış siparişlerinin henüz teslim alınmamış miktarı. Tahmini serbest = serbest + açık alış. Bugünkü ve alış sonrası ihtiyaç = max(0, asgari stok - ilgili serbest stok). Birimler farklı olduğu için üst özetlerde miktar toplamı değil ürün sayısı gösterilir.
- İade deposu ve SKT geçmiş lotlar kullanılabilir stoğa eklenmez. Negatif lot, eksik tanım, eksik zorunlu/geçersiz SKT, hatalı belge miktarı ve asgari stok tutarsızlığı inceleme gerektirir; ilgili ürün için ihtiyaç önerisi üretilmez. Pasif ürün için öneri verilmez. Lot ve belge detayları mevcut kayıtlarla ilişkilidir.
- Ekranda ürün/durum filtresi, Türkçe arama, sütun sıralama, 25–250 satırlık istemci sayfalama, seçili ürün lotuna geçiş, SKT uyarı aralığı ve filtreli CSV aktarımı. Yetkili stok ve tedarik merkezi bağlantıları.

## Test kanıtı
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 69 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r29-local.log`) |
| Yeni test 1 | Gerçek sentetik satış rezervasyonu ve alış onay/kısmi kabul/tam kabul/faturalama; SKT/iade deposu ayrımı; alış miktarı çift sayılmaz; şirket kapsamı PASS |
| Yeni test 2 | Negatif lot, hatalı teslim miktarı, pasif ürün, öneri engelleme ve rota rolü PASS |
| JS/JSX ayrıştırma | 243 dosya, 0 sözdizimi hatası (`audit/evidence/r29-syntax.log`); lint veya tip doğrulaması değildir |
| `npm run acceptance` | Yerel 69 PASS, Node/bağımlılık/lint/build/HTTP SKIP, çıkış 1 (`audit/evidence/r29-acceptance.log`) |
| Etkileşimli tarayıcı/rol, yük, Mac geçişi | NOT RUN |

İlk testte iade depo türü `return` yerine `returns` olmalıydı; test düzeltildi. İlk başarısız çıktı `r29-initial-failure.log` içinde saklandı. Son regresyon başarılı. Node v22.16.0; uygulama için >=22.22.0 ve kilitli bağımlılıklar gerekli. Bu nedenle tam kabul yapılmadı. Sentetik test veritabanı, gerçek parola ve işletme verisi pakete alınmadı.

## Açık kapsam ve kararlar
- Yeni merkez güncel kayıt anlık görüntüsü ve basit asgari stok ikmal önerisidir; tarihsel MRP, MPS, teslim tarihi veya tedarik süresi tahmini değildir. Açık alışın ne zaman teslim edileceği bilinmediğinden tahmini stok garanti değildir; üretim talepleri, ileri tarihli SKT kaybı, emniyet stoğu/ekonomik sipariş miktarı, transfer önerisi ve otomatik sipariş oluşturma dahil değildir. Alış satırlarının kaynak mal kabul hareketleriyle bağımsız mutabakatı, bozuk miktar içeren eski stok hareketlerinin satır düzeyinde hata izolasyonu, büyük veri ve tarayıcı kabulü açık. Aktif ana depo şirket toplamı kullanılır; depo bazlı rezervasyon tahsisi değildir.
- R28 açık işleri sürüyor: tedarikçi teklif ve termin performansı, WMS sayım/seri numarası/QR, üretim ve maliyet, finans, mevzuat/e-dönüşüm, bordro, CRM, B2B, POS, AI, kurumsal ekran dönüşümü ve güncelleme otomasyonu. Ayrıntı `ERP_MISSING_FEATURES.md` içinde.
- Sonraki öncelik: tedarikçi teklif ve satın alma terminleri, stok sayım oturumu ve fark onay akışı, seri numarası; ardından diğer açık modüller. Son toplu aday ayrı kopyada tam teknik/tarayıcı/rol kabulü ve yedek/göç provası sonrası sabit port 3001'e kontrollü geçiş ve geri dönüş gerektirir. Ara kurulum verilmez.
