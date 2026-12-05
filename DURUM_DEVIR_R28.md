# EFE ERP — R28 birikimli çalışma ve devir

3 Aralık 2026 · Ara çalışma kontrol noktası. Nihai toplu teslim veya canlı kurulum değildir.

## Kaynak ve çalışma yöntemi
- R27 (`EFE_ERP_TOPLU_CALISMA_R27.zip`) ayrı çalışma dizininde açıldı; önceki ZIP'ler değiştirilmedi. Yeni kaynak `EFE_ERP_TOPLU_CALISMA_R28.zip`, SQLite şema 025 (yeni göç gerekmiyor).
- Mac'te son bildirilen çalışan R23: `~/Downloads/EFE_ERP_R23_pQKAx9/EFE_ERP`, port 3001. Bu tur Mac'e erişilmedi, sunucu ve işletme verisi değiştirilmedi. R24–R28 ara paketlerini yüklemek gerekmiyor.
- Kurumsal işlevsel ve yoğun ekranlar, şirket/yetki kontrolü, gerçek testler, birikimli paket ve her turda ayrı MD zorunlu. `AGENTS.md` kuralları geçerlidir. Otomatik banka bağlantısı, canlı e-belge, ücretli API çağrısı kapsam dışında.

## R28 eklenen kapsam
- `/tedarik-merkezi`: tek kompakt çalışma ekranında 7 sekme: tedarikçi özeti, açık faturalar, teslim/fatura bekleyen, geri ödeme alacakları, fiyat karşılaştırma, alış fiyat geçmişi, mutabakat uyarıları. Satın alma menüsüne bağlandı. `purchase:read` yetkisi hem rota hem sunucu fonksiyonunda aranır; sorgu şirket kapsamlıdır.
- Borç yaşlandırma: vadesi gelmemiş, 1–30, 31–60, 61–90, 91+ gün ve vade belirsiz. Kesinleşmiş fatura borcu, defter TL tutarı üzerinden ödeme, iade ve geri ödeme hakkı ile hesaplanır. Tedarikçiden beklenen iade geri ödemesi ayrı gösterilir, borçtan otomatik mahsup edilmez.
- Açık onaylı ve kısmi/tam mal kabul edilmiş fakat faturalandırılmamış alış siparişlerinde miktar ve tahmini brüt TL tutarının teslim bekleyen ve fatura bekleyen kısmı ayrılır. Faturası bulunan açık siparişin çift sayımı engellenir; uyumsuz kayıt inceleme uyarısı alır. Taslak ve iptal siparişler dışarıda kalır.
- Fiyat karşılaştırma: tarih aralığındaki kesinleşmiş alış faturaları üzerinden ürün/tedarikçi bazında miktar ağırlıklı TL birim fiyatı, en düşük/en yüksek/son fiyat, son belge ve tarih. Ayrıntı geçmişinde belge dövizi de gösterilir. İade öncesi matrah ve temel birim kullanılır; teklif veya canlı tedarikçi fiyatı değildir. Aynı tarihli belgelerde belge no/satır anahtarıyla deterministik sıralama kullanılır.
- Ekran: tedarikçi/ürün filtresi, dönem, arama, sıralama, sayfa boyutu, filtreli tüm satırların CSV aktarımı, alış sipariş/fatura ve yetkili cari ekstre bağlantıları. Dönem yalnız alış fiyatı ve dönem netini etkiler; diğer raporlar güncel bakiyedir. Üst özet tedarikçi filtresini izler. Ekran verisi şirket kapsamındaki kayıtlar tek seferde alınır; sayfalama istemci tarafıdır.

## Test kanıtları
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 67 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r28-local.log`) |
| Yeni test 1 | Gerçek sentetik alış akışı: onay, kısmi kabul, tam kabul, fatura, ödeme, iade geri ödeme alacağı, fiyat ve şirket izolasyonu PASS |
| Yeni test 2 | Sentetik belge senaryosu: ağırlıklı fiyat, dönem ayrımı, vade ve belirsiz vade, iptal/taslak dışlama, dövizli defter TL tutarı, hatalı bakiye uyarısı ve rota rolü PASS |
| JS/JSX ayrıştırma | 241 dosya, 0 sözdizimi hatası (`audit/evidence/r28-syntax.log`); lint veya tip doğrulaması değildir |
| `npm run acceptance` | Yerel 67 PASS, Node/bağımlılık, lint, build ve HTTP SKIP, çıkış 1 (`audit/evidence/r28-acceptance.log`) |
| Etkileşimli tarayıcı/rol, Mac geçişi, yük | NOT RUN |

İlk test turunda yanlış fonksiyon ismi nedeniyle yeni test başarısız oldu; test çağrısı düzeltildi ve tam 67 test tekrar geçti. Node v22.16.0; kilitli uygulama Node >=22.22.0 ve bağımlılıklar gerektiriyor. Bu sürümün tam kabulü önceki sürümlerin Mac testlerinden türetilemez. Test verileri sentetiktir, ZIP içine veritabanı/parola/oturum alınmamıştır.

## Açık sınırlar ve kararlar
- Rapor salt okunur; stok, sipariş, fatura, muhasebe veya ödemeleri değiştirmez. Sipariş yükümlülüğü sipariş fiyatında brüt TL tahminidir; 320/329 hesap bakiyesi, kur değerlemesi, vade planı, teminat ve tarihsel borç raporu değildir. Eksik/uyumsuz bazı belgeler toplam dışında tutulur ve uyarı verilir.
- Fiyat analizi gerçekleşmiş fatura matrahıdır; iade sonrası net tedarik maliyeti, alternatif birim, iskonto politikası, nakliye/gümrük ve stok maliyet katmanları, tedarikçi teklif yönetimi ve otomatik sipariş fiyatı dahil değildir. İade ve geri ödeme bilgisi ayrı rapordadır. Büyük veri ve UI etkileşim kabulü yapılmadı.
- R27 açık işlerinin tamamı korunur: alternatif birim ve barkodla satış/alış/POS, satın alma teklif/onay/tedarik süreleri, WMS sayım/seri/QR, MPS ve gelecek arz, muhasebe/vergi/e-dönüşüm, bordro, CRM/B2B/pazaryeri, BI/AI, sunucu taraflı filtre ve toplu işlemler, kurumsal özel ekranlar. Ayrıntı `ERP_MISSING_FEATURES.md` içinde.
- Sonraki öncelik: tedarikçi fiyat/teklif ve termin planlama; stok sayım/rezervasyon/tedarik ihtiyaç bağlantısı; sonrasında diğer açık modülleri tek birikimli kaynakta birleştir. Nihai paket için ayrı aday kopyada tam kabul, rol/tarayıcı, yedek/göç provası ve sabit port 3001'e kontrollü geçiş/geri dönüş gerekir. Henüz yapılmadı; ara kurulum komutu verme.
