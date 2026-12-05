# EFE ERP — R27 birikimli çalışma ve devir

3 Aralık 2026 (Türkiye saati) · Ara çalışma kontrol noktası; nihai toplu teslim veya canlı kurulum değildir.

## Kaynak ve koruma
- R26 `EFE_ERP_TOPLU_CALISMA_R26.zip` ayrı dizine açıldı. Önceki ZIP'ler korunur. Yeni kaynak: `EFE_ERP_TOPLU_CALISMA_R27.zip`. Şema 025.
- Mac'te kullanıcı tarafından açıldığı bildirilen R23, `~/Downloads/EFE_ERP_R23_pQKAx9/EFE_ERP`, port 3001. Mac'e doğrudan erişilmedi. R24–R27 ara sürümlerini kurma zorunluluğu yoktur. Mevcut hesap/veri/sunucu değiştirilmedi.
- `AGENTS.md` kuralları geçerlidir: işlevsel yoğun ekranlar, bütünleşik iş mantığı, ana veri/ilişkiler, yetki, şirket kapsamı, denetim, gerçek testler ve her durumda ayrı MD. Otomatik banka bağlantısı, gerçek e-belge ve ücretli API kapsam dışı.

## Yeni R27 kapsamı
| İş | Uygulama |
|---|---|
| Tarihsel temsilci ataması | Teklif anında cari temsilci kimliği/adı/tarih saklanır; kabul edilen teklif dönüşümünde ve doğrudan siparişte kaynak atama korunur. Tam/ayrı sevk faturalarına aktarılır. Proje hizmet faturasında fatura anındaki atama saklanır. |
| Aylık plan | Şirket ve temsilci/ay bazında tek net TL hedefi, prim oranı, karar referansı; revizyon kontrolü ve kayıt denetim izi. 025 indeks göçü. |
| Performans | KDV hariç TL fatura neti, iade, iade ters kaydı ve iptal ayrı olay tarihlerinde; net satış, hedef oranı ve tahmini prim. Belge ayrıntı tablosu. Eski, doğrulanmamış ve temsilcisiz belgeler ayrı görünür; geçmişe atama uydurulmaz. |
| Temsilci ekranı | `/temsilci-performans`: dönem, arama, sıralama, hedef/prim planı, detay hareketleri, CSV. Rapor izniyle okuma, sipariş onay izniyle (admin/satış yönetimi) plan yazma. |
| Alacak ve risk merkezi | `/alacak-risk`: tüm şirket carilerinin açık faturaları, vade dilimleri (vadesi gelmemiş, 1–30, 31–60, 61–90, 91+, belirsiz), tahsilat/iade/geri ödeme, açık sipariş, toplam risk, kredi limiti, kalan limit. |
| Alacak ekranı | Cari arama, temsilci kimliğine göre filtre, risk durumu, sütun sıralama, filtreli toplamlar, CSV ve fatura detayı; yetkili cari ekstre bağlantısı. Eksik vade ve negatif açık tutar uyarıları. |

## Kararlar ve açık sınırlar
- Prim, pozitif aylık net TL satış × sabit oran olarak tahmini hesaplanır. Hedef yalnız performans göstergesidir; hedef eşiği, kademeli prim, tahsilat bazlı hakediş, devir/mahsup, onaylı bordro/yevmiye ve ödeme oluşturulmaz. Plan değişiklikleri revizyon ve gerekçe ile denetim kaydına girer; dönem kilidi veya kesin prim tahakkuku değildir. Önceki dönemler revize edilebilir. Atamasız/eskilere prim verilmez. Eksik iptal/ters kayıt tarihleri incelemeye alınır, uydurulmaz. Önceki satış analizi güncel sınıflandırma üzerinden kalır; yeni rapor belge anı atamasıyla ayrı kapsamdır. Özgül proje/dövizli prim tarayıcı kabulü açık.
- Alacak raporu güncel satış belgelerinin TL defter bakiyesidir; geçmiş tarihli alacak veya 120 hesap mutabakatı, teminat, kur değerlemesi, çek/mahsup/tedarikçi borcu dahil değildir. Vade belirsiz belgeler ayrı gruba alınır. Açık sipariş hesabı mevcut satış risk kuralıyla uyumludur; dövizli/kısmi iptal özel mutabakatı açık. Temsilci/bölge güncel kart atamasına göre. Her iki rapor şirket kayıtlarını tek seferde okur; büyük veri yük testi ve sayfalama henüz yok. UI kaynakta mevcut, tarayıcıda sınanmadı.

## Gerçek test ve kanıt
| Kontrol | Sonuç |
|---|---|
| `npm run test:local` | 65 PASS, 0 FAIL, 0 SKIP (`audit/evidence/r27-local.log`) |
| Yeni test 1 | Teklif ataması, cari değişikliği, fatura, iade/ters/iptal, eski kayıt, revizyon ve şirket izolasyonu PASS |
| Yeni test 2 | Dönemler arası iade/iptal olayları, eksik tarih ve negatif ayda sıfır tahmini prim PASS |
| Yeni test 3 | Alacak yaşlandırma, tahsilat, iade, vade belirsiz, açık sipariş/risk/limit ve şirket ayrımı PASS |
| Yeni test 4 | Kısmi sevk faturaları, temsilci değişimi, risk çift saymama, atamasız yeni belge PASS |
| JS/JSX ayrıştırması | 239 dosya, 0 sözdizimi hatası (`audit/evidence/r27-syntax.log`), lint veya tip doğrulaması değildir |
| `npm run acceptance` | Yerel 65 PASS; Node/bağımlılık, lint, build, HTTP SKIP, çıkış 1 (`audit/evidence/r27-acceptance.log`) |
| Mac geçiş, tarayıcı, rol ve yük kabulü | NOT RUN |

Bu ortam Node v22.16.0, kaynak >=22.22.0 gerektiriyor; bağımlılıklar kurulu değil. Testler sentetik ayrı SQLite verileriyle yapıldı; test veritabanı dağıtıma alınmadı. 025 göçü mevcut 021 yedeğini de yükselten regresyon testinden geçiyor. Önceki Mac kabul sonuçları R27 için PASS sayılmaz.

## Sonraki toplu geliştirme
1. Alternatif birim ve barkodlu satış/alış/POS, kısmi sevk ve iade, dövizli fiyat kuralları; tedarikçi fiyat, karşılaştırma, satın alma onayı.
2. Cari adres/ödeme şartı/teminat ve risk derinliği; prim onay/gerçekleşme, tahsilat bazlı ve kademeli prim, hedef dönemi kilidi.
3. Kayıtlı görünümler için sunucu eşitlemesi, tüm veri genelinde filtre/sayfalama, toplu işlemler, ilişkili belge sekmeleri, özel modüllerin yoğun ekran dönüşümü.
4. WMS, üretim/MRP/MPS, muhasebe/vergi, İK/bordro, CRM, B2B/POS, pazaryeri, BI, AI açık işleri `ERP_MISSING_FEATURES.md` içinde korunur. Tamamlanmış sayılmaz.
5. Nihai toplu paket için ayrı aday kopya; Mac üzerinde `npm run acceptance -- --install`, rol/tarayıcı kabulü, yedek/göç provası, sabit port 3001 üzerinde kontrollü geçiş ve geri dönüş. Şu anda bu işlemler yapılmadı. Kullanıcıya ara kurulum komutu verme.
