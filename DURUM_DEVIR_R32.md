# EFE ERP — R32 birikimli durum ve devir

3 Aralık 2026 · Ara çalışma kontrol noktası; nihai üretim kabulü değildir.

## Kaynak ve sınırlar
- Girdi: `EFE_ERP_TOPLU_CALISMA_R31.zip`. Ayrı çalışma klasörüne açıldı, kaynak arşivi değiştirilmedi. Şema 026; yeni göç yok. Mac'te çalışan R23/3001 ortamına erişilmedi veya müdahale edilmedi. R24–R31 kapsamı korunur; ara kurulum gerekmez.
- Kurumsal ve yoğun işlevsel ekranlar, sunucu tarafında şirket izolasyonu, yetki, sabit nokta hesaplaması, gerçek test ve her tur MD teslim standardı korunur. Otomatik banka bağlantısı, gerçek e-belge ve ücretli API kapsam dışıdır.

## 1. Barkodlu lot ve raf transferi
- `/depo-barkod` ekranında depo yazma yetkisi olan kullanıcı için gerçek transfer formu: kaynak depo/raf/lot/SKT, hedef aktif ana depo ve bağlı aktif raf, okutulan barkod biriminde miktar ve tekil referans. Temel birim önizlemesi ve başarılı belge numarası, stok sorgusunu yenileme.
- Sunucu barkodu, ürün kimliğini, birim ve dönüşüm katsayısını yazma işlemi içinde yeniden doğrular. 3 ondalık miktar ve tam temsil edilebilir dönüşüm zorunludur; sessiz yuvarlama yapılmaz. Pasif, süresi geçmiş, eksik/geçersiz SKT'li veya yetersiz lot ve yanlış hedef reddedilir. Yetki kontrolü hem uç noktada hem iş mantığında. Maliyet tutarı yanıtla depo kullanıcısına verilmez.
- Mevcut `warehouseTransfer` stok defteri mekanizması kullanılır; aynı referansın tekrar kullanımı, aynı konuma taşıma ve kapalı dönem engellenir. Çıkış ve girişin toplam miktar ve stok değeri değişmez; transfer belgesi/denetim izi stok hareketleriyle aynı işlemde saklanır. Açık `picking` veya `packed` toplama emrine bağlı kaynak lot hem manuel hem barkodlu transferde kilitlenir. Muhafazakâr karar: lotun kullanılmayan kısmı da emir kapanana dek taşınamaz.
- Yeni yöntem yalnız aktif ana depolar arası veya aynı depo farklı raf transferini kapsar. SKT sorunlu lot karantina/iade transferi, seri numarası, barkodla mal kabul/sevk/sayım, fiziki okuyucu, GS1, çevrimdışı işlemler, ayrıntılı rezervasyon yeniden tahsisi, genel toplama/sevk tutarlılığı ve cihaz kabulü açık. Mevcut manuel transfer yolunda R31 öncesi kapsam dışında yeni SKT kuralı eklenmedi.

## 2. Üretim malzeme maliyet merkezi
- Yeni `/uretim-maliyet`: tamamlanmış iş emirleri, mamul özeti, gerçek sarf/mamul stok hareketleri, mutabakat uyarıları; dönem seçimi, arama, sıralama, sayfalama, CSV ve izin varsa iş emri/mizan bağlantıları. Yetki `production:cost:read`: admin, planlama, muhasebe, finans, üst yönetim ve denetim; satış/depo/operatör rolleri bu raporu açamaz.
- İş emri miktarı ve sarf/mamul/fire toplamı, ilgili şirketin stok defterindeki imzalı miktar/maliyet ve anormal fire yevmiye fişiyle karşılaştırılır. Kuruş ve miktarlar sabit nokta, mamul ağırlıklı birim maliyeti 6 ondalık. Farklı ürün miktarları tek toplamda birleştirilmez. Normal fire maliyeti mamulde; anormal fire ayrı giderde. Sıfır kabulde birim maliyet hesaplanmaz. Mutabakatsız iş emri uyarı listesinde gösterilir, tutarları rapor toplamına dahil edilmez. Mevcut fişler değişmez, yeni fiş veya stok hareketi üretilmez.
- Sınır: kayıtlı malzeme maliyeti raporu; tam üretim maliyet muhasebesi değildir. İşçilik, makine saati, genel üretim giderleri, 150/151/152 akışı, WIP, standart/gerçek maliyet ve varyans, maliyet dağıtımı, yeniden değerleme, fire türü tahsis mutabakatı ve bağımsız sahipsiz stok/yevmiye hareketi taraması açık. Mevcut tarihsel kayıtların eksik tutarları tahmin edilmez. Veri ölçeği ve tarayıcı kabulü açık.

## 3. Gerçek test kanıtı
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 81 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r32-local.log`) |
| Barkodlu transfer | Koli dönüşümü, gerçek iki stok hareketi ve değer toplamı, tekil referans, yetersiz miktar, değişen katsayı, yetki, şirket ve toplama kilidi PASS |
| Üretim maliyet raporu | Gerçek normal/anormal fire ve sıfır mamul; tutar/fiş mutabakatı, tutarsız kayıt dışlama, dönem, şirket ve rota yetkisi PASS |
| Atomik transfer | Tam temsil edilemeyen birim dönüşümü reddi, ikinci stok hareketi zorunlu hatasında önceki hareket ve transfer belgesi de geri alındı; kapalı dönem reddi PASS |
| JS/JSX ayrıştırma | 257 dosya, 0 hata (TypeScript ayrıştırıcısı; `audit/evidence/r32-syntax.log`); lint veya build değildir |
| `npm run acceptance` | Yerel 81 PASS; Node v22.16.0 nedeniyle bağımlılık, lint, üretim build, HTTP SKIP, çıkış 1 (`audit/evidence/r32-acceptance.log`) |
| Etkileşimli tarayıcı, Mac geçişi, cihaz, yük | NOT RUN |

## 4. Birikimli açık işler ve sonraki adım
R31 ve önceki açık kapsam korunur. Seri numarası stok defteri, mal kabul, sevk, transfer, sayım, üretim ve iadede atomik uçtan uca bağlanmalı. Sonraki öncelikler işçilik/makine/genel üretim gideri maliyet tasarımı, finans/bütçe/nakit akışı, İK/bordro, CRM/B2B/POS, BI, AI, tüm kurumsal ekranlar ve güvenli otomatik güncelleme. Tek nihai aday için Node >=22.22.0 ve npm erişimi olan Mac'te `npm run acceptance -- --install`, rol/tarayıcı/cihaz kabulü, veri yedekleme ve göç/geri dönüş provası ardından sabit port 3001'e kontrollü geçiş. Gerçek işletme verisi, parola, oturum, test SQLite veya node_modules dahil edilmez. R32 ara kaynak; kullanıcıya kurulum zorunlu değil.
