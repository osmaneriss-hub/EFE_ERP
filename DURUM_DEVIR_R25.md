# EFE ERP — Toplu geliştirme durum ve devir kaydı

**Durum:** R25 çalışma kontrol noktası; nihai teslim değil. 3 Aralık 2026 (Türkiye saati).

## Kaynak ve kurulum
- Çalışan kullanıcı kurulumu: R23, `~/Downloads/EFE_ERP_R23_pQKAx9/EFE_ERP`, `http://localhost:3001`. Kullanıcı açıldığını bildirdi. Mac'e bu turda doğrudan erişim veya canlı değişiklik yapılmadı.
- Temel kaynak: `EFE_ERP_KURUMSAL_R24.zip`. R24 kullanıcıya ayrıca kurulması gerekmeyen ara kaynak olarak teslim edilmişti. Bu tur ayrı R25 çalışma kopyasında yürütüldü. Şema 024 korundu.
- Devam kaynağı: `EFE_ERP_TOPLU_CALISMA_R25.zip` (ara kontrol noktası; kurulum zorunlu değil). ZIP içindeki `AGENTS.md`, `DEVIR.md`, `ERP_CURRENT_STATUS.md`, `ERP_MISSING_FEATURES.md`, `ERP_TEST_RESULTS.md` ve `audit/evidence/` esas alınır.

## Kalıcı ürün ve teslim kuralları
- Kurumsal ERP derinliği: her ekranın ana verileri, ilişkileri, iş kuralları, yetkileri, raporları ve testleri birlikte tasarlanır. Sade prototip ve işlevsiz görsel kontroller kabul edilmez.
- Kompakt, yüksek bilgi yoğunluklu, sekmeli ekranlar; gerçek filtreler, tablo işlemleri, ayrıntılar, toplu eylemler ve modüller arası bağlantılar.
- Ara sürümleri zorunlu kurdurma. Birikimli tek kaynak paketini koru. Nihai güncellemede mevcut veritabanı ve hesabı koru, ayrı kopyada test, sabit portta geçiş ve geri dönüş prosedürü doğrula.
- Başarı, kısmi ilerleme veya engel fark etmeksizin her turda güncel ayrı MD dosyası ve kaynak içi devir kaydı oluştur. Çalıştırılmamış testi başarılı gösterme.
- Otomatik banka bağlantısı, canlı e-belge gönderimi ve ücretli API kapsam dışında. CSV ekstre ve yerel mutabakat korunur.

## Bu tur yapılanlar
| İş | Sonuç |
|---|---|
| Ortak kayıt ekranlarında adlandırılmış görünümler | Kaynakta eklendi: arama, filtre, sıralama, sütun seçimi, sayfa boyutu |
| Görünüm kaydetme, uygulama, silme, üzerine yazma teyidi | Kaynakta eklendi; etkileşimli tarayıcı testi açık |
| Kullanıcı/şirket/rol/ekran kapsam anahtarı | Birim testi başarılı |
| Eski sütunlar, bozuk JSON ve sayfa boyutu | Birim testi başarılı |
| Önceki işlevlerin yerel regresyonu | 59/59 başarılı |
| Mevcut Mac kurulumu, SQLite şeması | Değiştirilmedi |

Değişen kod: `src/lib/grid-tools.js`, `src/components/erp/RecordScreen.jsx`, `tests/commercial.test.js`. Görünümler yalnız tarayıcı profilinde yerel olarak saklanır; sunucu yetkisi veya veri izolasyonu mekanizması yerine geçmez. Kaydedilen arama/filtre metinleri yerel depolamada kalabilir. Filtreleme yalnız yüklenen sayfayı kapsar. Kullanıcı cihazları arasında senkronizasyon yoktur.

## Test kanıtı
| Test | Bu tur sonuç |
|---|---|
| `npm run test:local` | 59 PASS / 0 FAIL / 0 SKIP |
| `npm run acceptance` | Yerel test PASS; bağımlılık, lint, build ve HTTP SKIP |
| `node --check src/lib/grid-tools.js` | PASS |
| Tarayıcı etkileşim/rol kabulü | Çalıştırılmadı |

Kanıtlar: `audit/evidence/r25-local.log`, `audit/evidence/r25-acceptance.log`. Çalışma ortamı Node v22.16.0; proje Node >=22.22.0 istiyor. Tam teknik kabul bu nedenle mümkün olmadı. R23'ün daha önceki Mac sonuçları R25 için kabul değildir.

## Açık iş sırası
1. Ticari fiyat kurallarını teklif/sipariş/satış/POS'a işlem anı fiyat ve birim dönüşümü kaydıyla bağla; geçmiş fişleri değiştirme. İade ve döviz senaryolarını test et.
2. Cari risk, vade, kredi limiti, ödeme koşulları; temsilci hedef/prim ve tarihsel atama.
3. Sunucu genelinde filtreleme, arama, sayfalama; kullanıcı görünümü eşitlemesi, yetkili toplu işlemler, ilişkili hareketler, özel ekran dönüşümü.
4. Satın alma, WMS, MRP/MPS, kapasite, kalite, işçilik maliyeti ve üretim takibi.
5. Türkiye muhasebesi, döviz iade/kur farkı, vergi, e-dönüşüm (resmî kabul ayrı), bordro, CRM, B2B, POS, pazaryeri, BI ve AI.
6. Veri yedeği, ayrı test kopyası, tam teknik ve tarayıcı/rol kabulü, performans; tek paket ve sabit portlu güvenli geçiş ile geri dönüş.

Her iş paketi için ayrıntılı kalan kapsam kaynak içindeki `ERP_MISSING_FEATURES.md` dosyasında korunmuştur. Bu liste tamamlanmış iş olarak yorumlanmamalıdır.

## Sonraki kabul
Kaynak ayrı klasörde açılıp Node >=22.22.0 altında `npm run acceptance -- --install` çalıştırılmalı. Kullanıcıya bu kontrol noktasında ayrı kurulum yaptırılmayacak. Nihai geçişte mevcut R23 verisi SQLite yedeğiyle alınmalı, göçler yalnız aday kopyada doğrulanmalı, tarayıcıda kaydet/uygula/sil ve yetki/rol geçişleri sınanmalı. Geri dönüş tasarımı ve gerçek Mac kabulü tamamlanmadan canlıya hazır denmemeli.
