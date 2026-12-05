# EFE ERP — R30 birikimli durum ve devir

3 Aralık 2026 · Ara kaynak kontrol noktası; nihai kurulum değildir.

## Kaynak, çalışma yöntemi ve sınırlar
- Kaynak: `EFE_ERP_TOPLU_CALISMA_R29.zip`; ayrı çalışma dizinine açıldı. Kaynak arşivine dokunulmadı. R30 tek birikimli arşivdir. Yeni SQLite şeması 026 (`026_stock_count.sql`).
- Mac üzerinde son bildirilen çalışan uygulama R23, port 3001. Bu tur Mac'e veya mevcut veritabanına erişilmedi, canlı sisteme müdahale edilmedi. R24–R30 ara kaynaklarının kurulması gerekmez.
- Kullanıcının kurumsal ve yoğun ekran standardı, birikimli kaynak ve her tur ayrı MD teslim kuralı geçerli. Otomatik banka bağlantısı, gerçek e-belge gönderimi ve ücretli API kapsam dışında. Sentetik verilerle yerel testler.

## Yeni depo sayımı ve fark onayı
- `/stok-sayim`: depo seçimi, belge numarası, açıklama, durum filtresi, arama, sayım ilerlemesi, lot/raf/SKT/temel birim/defter miktarı/sayılan miktar/fark ve hareket numarası, sıralama, yalnız farklar, CSV. Mevcut pozitif lotlar üzerinden tam depo sayımı; 1–1000 satır. Negatif lot, pasif ürün/raf/depo, hatalı SKT/lot kontrolleri. Açık sayım tekilliği SQLite indeksinde de korunur.
- Taslak → onaya sunuldu → onaylandı veya gerekçeli iptal. Taslağı oluşturan kullanıcı sayımı girer; bütün satırlar sayılmadan gönderim olmaz. Sayımı oluşturan kendi sayımını onaylayamaz. Depo rolü giriş yapar, admin fark onaylar; yetkiler sunucuda ve rotada denetlenir. Sürüm numarası eski istemci kaydını reddeder; stok defteri değişirse sayım iptal edilip yeniden açılmalıdır. Geçmiş oturumlar silinmez.
- Farklar onay anında mevcut sabit nokta ve ağırlıklı ortalama maliyet mekanizmasıyla stok defterine, 153/197 (noksan) veya 153/397 (fazla) hesaplarına işlenir. İstemci maliyet göndermez. Stok hareketi, yevmiye, denetim izi ve kapanan sayım aynı SQLite işlemi içindedir. Fark fiş numaraları saklanır. Aynı sayım tekrar işlenmez. Kapalı dönem kuralları korunur.
- Kapsam sınırı: Kör sayım, sıfır bakiyeli/yeni bulunan lot, seri numarası, kısmi raf sayımı, barkod/QR cihazı, rezervasyonların otomatik yeniden tahsisi, onaylı fark ters kayıt iş akışı ve 197/397 sonradan tasfiyesi henüz yok. Mevcut manuel stok düzeltmesi yolu korunuyor; yeni sayım süreci tüm manuel hareketler için zorunlu değildir. Yeni ekran aynı kullanıcıyla açma/onay yapmaya izin vermez; etkileşimli kabulde ayrı depo ve admin hesapları kullanılmalı. Sayım sonrasında rezervasyon/ikmal raporu ayrıca incelenmelidir.

## Yeni tedarikçi teklif ve karar merkezi
- `/tedarikci-teklifleri`: birden çok ürün içeren teklif talebi, ihtiyaç tarihi, tedarikçi ve teklif referansı, geçerlilik, teslim termini, tüm ürünlere TL net birim fiyatı. Aynı ürün sepeti için net/KDV/brüt kıyaslama, gecikmiş termin ve süresi geçen teklif işareti, detay sekmeleri, sıralama, CSV, talep arama/durum filtresi.
- Talep en çok 100 ürün, en çok 100 tam sepet teklifi. Miktar/fiyat ondalık hassasiyeti, firma ve ürün kapsamı, referans tekilliği, sürüm kontrolü, tarih ve geçerlilik doğrulaması. Yetkili satın alma rolü talep/teklif girer; satın alma onayı (mevcut admin) seçilen teklifi gerekçeyle sonuçlandırır. Talebi veya seçilen teklifi giren kişi kendi işlemini sonuçlandıramaz. Süresi geçmiş teklif veya değişen ürün birimi/KDV ile sipariş oluşturulmaz.
- Seçilen tekliften tek taslak satın alma siparişi oluşturulur; siparişte talep/teklif, ihtiyaç tarihi ve vaat edilen termin referansı saklanır. Sonuçlandırma ve taslak sipariş aynı yazma işleminde. Taslak siparişin mevcut onay, mal kabul, fatura ve ödeme süreçleri aynen korunur. Sipariş oluşturma stok veya muhasebe hareketi değildir; gerçek tedarikçiyle iletişim kurulmaz.
- Kapsam sınırı: yalnız TRY, KDV hariç net birim fiyat, temel ürün birimi ve tam sepet seçimi. Kısmi satır/çok tedarikçiye bölünmüş ödül, indirim ve dövizli teklif, tedarikçi portalı, dış teklif gönderimi, ek dosya, tedarikçi performans puanı, teslim termin sapması raporu, sonradan sipariş iptalinden RFQ tekrar açma ve ikmalden otomatik talep üretimi açık. Termin bilgisi yeni siparişte saklanır; R29 ikmal hesabı henüz termin bazlı değildir. İhtiyaç tarihinden geç terminli teklif gerekçeyle seçilebilir; geçmiş tarihli termin seçilemez.

## Gerçek test kanıtı
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 75 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r30-local.log`) |
| Yeni sayım testleri (3) | Bağımsız onay, 197/397, çift işlem/şirket kontrolü, eski stok görüntüsü, kapalı dönem, ikinci hareket hatasında atomik stok+yevmiye geri alma PASS |
| Yeni tedarikçi teklif testleri (2) | Fiyat/termin karşılaştırma, bağımsız karar, tek sipariş, eksik sepet, yanlış hassasiyet, değişen KDV ve şirket ayrımı PASS |
| Yeni 025→026 göç testi (1) | Kaynak şeması 025 kalır, ayrı kopyada eski ürün ve açık sayım tekilliği PASS |
| TypeScript JS/JSX ayrıştırma | 249 dosya, 0 sözdizimi hatası (`audit/evidence/r30-syntax.log`); lint veya tip kabulü değildir |
| `npm run acceptance` | Yerel 75 PASS; Node/bağımlılık/lint/build/HTTP SKIP, çıkış 1 (`audit/evidence/r30-acceptance.log`) |
| Tarayıcı/rol etkileşimi, yük, Mac geçişi | NOT RUN |

İlk testte `closed_periods` test SQL'inde yanlış sütun adları kullanıldı (`r30-first-local.log`); `actor_id,created_date` ile düzeltildi. Son yerel regresyon başarıyla geçti. Node v22.16.0; kilitli uygulama için >=22.22.0 ve npm bağımlılıkları gerekli. Tam kabul yapılmış sayılmaz. Gerçek işletme verisi, parola, oturum, test SQLite ve node_modules arşive alınmadı.

## Sonraki kapsam
R29 ve daha eski açık işlerin tümü korunur. Öncelik seri numarası ve barkodlu WMS, sayım ters kayıt ve rezervasyon çözümü, termin/teslim performansı ve ikmalden tedarik talebi, üretim maliyeti, bütçe/finans, İK/bordro, CRM/B2B/POS, AI ve kurumsal ekranların derinleştirilmesi. Tam nihai adayın ayrı kopyada `npm run acceptance -- --install`, tarayıcı/rol kabulü, yük ve yedek/göç provası sonrası sabit port 3001'e güvenli geçiş ve geri dönüş planı gerekir. Ara kurulum yok.
