# EFE ERP R38 durum ve devir

3 Aralık 2026 · R37 üzerine birikimli geliştirme · SQLite şeması 031

## Kaynak doğrulaması ve çalışma sınırı

- Kullanıcının yüklediği `EFE_ERP_TOPLU_CALISMA_R37.zip` arşivi ayrı çalışma dizinine çıkarıldı. ZIP bütünlük testi başarılı; iç ve ayrı `DURUM_DEVIR_R37.md` belgeleri bayt düzeyinde eşleşti. Kaynak SHA-256: `5e1ea3806ad7663840201d3869a0e1fa770e5dcc2c038bf77adc239688374742`.
- R37'nin 100 yerel testi değişiklik öncesinde yeniden geçti (`audit/evidence/r38-r37-recheck.log`). Kaynak şeması 030; R37'nin eski kabul kanıtları korunmuştur, R38 kabulü olarak sayılmaz.
- Mac'te çalışan R23 ve 3001 portuna müdahale edilmedi. Ara kurulum gerekmez. Gerçek e-belge, otomatik banka bağlantısı ve ücretli API kapsam dışı.

## Tamamlanan R38 kapsamı: kısmi fiili üretim maliyeti ve gider havuzu

- `Üretim maliyet merkezi → Fiili gider yüklemesi` ekranında aynı aya ait kesinleşmiş 720/730 kaynak gideri kısmi veya tam tutarla açık iş emrine bağlanabilir. Tutar iki ondalık basamakla doğrulanır; boş bırakılması R37'deki tam belge tutarı davranışını korur.
- Aynı kaynak gider birden fazla iş emrine bölünebilir. Aynı kaynak-iş emri çifti için bir aktif yükleme korunur; düzeltme gerekiyorsa yalnız bekleyen bağlantı iptal edilip yeniden açılır. Kesinleşmiş yükleme iptal edilmez.
- Kaynak gider bakiyesi: belge tutarı eksi bekleyen ve kesinleşmiş dağıtımlar. Bekleyen bağlantının gerekçeli iptali payı serbest bırakır. Kesinleşme, rezervasyonu kesinleşmiş paya dönüştürür; kaynağı yeniden tüketmez. Aşan veya kuruş dışı tutar engellenir; eşzamanlı yazma mevcut SQLite `BEGIN IMMEDIATE` işlem sınırında yürütülür.
- İş emri tamamlanırken kaynak belge ve yevmiye mutabakatı tekrar doğrulanır; her iş emrine yalnız kendi payı aktarılır. Mevcut 153/720/730 ve anormal fire muhasebe politikası korunur. Eski tam tutarlı bağlantılar değiştirilmez; `source_amount` olmayan kayıtlar tam kaynak olarak değerlendirilir.
- `/uretim-maliyet` ekranına cari ay gider havuzu sekmesi eklendi. Kaynak belge, tarih, hesap, toplam, bekleyen, kesinleşen, dağıtılabilir ve mutabakat durumu ayrı sütunlarda; mevcut arama, sıralama, sayfalama ve CSV altyapısı kullanılır. Cari ay havuzu raporun seçilen döneminden bağımsızdır. Havuz finans/muhasebe okuma yetkisi olan ve üretim maliyeti ekranını açabilen rollere sunulur; sunucu da aynı kontrolü uygular. Eski maliyet raporunun rol kapsamı korunur. Yeni havuzda yevmiye doğrulaması başarısız olan belge için tutarlar gösterilmez.
- Şema 031: eski kaynak belge tekilliği, kaynak belge + iş emri aktif tekilliğine dönüştürüldü; kaynak belge arama indeksi eklendi. Eski kayıtların içeriği değişmez.

## Gerçek kabul sonuçları

| Kontrol | Sonuç / kanıt |
| --- | --- |
| R37 başlangıç regresyonu | 100/100 PASS · `audit/evidence/r38-r37-recheck.log` |
| R38 hedefli iki test | 2/2 PASS · `audit/evidence/r38-focused.log` |
| R38 tam yerel regresyonu | 102/102 PASS, 0 FAIL, 0 SKIP · `audit/evidence/r38-acceptance.log` |
| Kısmi maliyet | 100,01 TL kaynak; üç iş emri, iptal, 1 kuruş aşım, 3 ondalık reddi, eşzamanlı rezervasyon, şirket izolasyonu, kaynak bakiyesi ve üç iş emrinin stok/yevmiye mutabakatı |
| 030 → 031 | Sentetik yedek ayrı kopyada yükseldi; `integrity_check=ok`, eski kayıtlar aynı, aynı çift tekrarı reddedildi, ayrı iş emri kabul edildi; kaynak 030 kaldı |
| JS/JSX ayrıştırma | 265 dosya, 0 ayrıştırma hatası (TypeScript parser) · `audit/evidence/r38-syntax.log` |
| Lint / üretim derlemesi / HTTP | SKIP; Node v22.16.0, proje >=22.22.0 istiyor. `npm run acceptance` çıkış 1. |
| Tarayıcı, gerçek veri ve yük testi | NOT RUN |

## Kalan işler ve kararlar

- Satın alma taahhüt/bütçe rezervasyonu ve blokajı, manuel kasa/yevmiye kapsamı bu turda uygulanmadı. Stok niteliğindeki satın alımlar ve gider hesapları aynı şekilde sınıflandırılmadığından otomatik bütçe düşümü dayatılmadı. Kısmi kabul, fatura, iade, iptal, dönem ve döviz kurallarıyla birlikte tasarlanıp test edilmelidir. R37 Giderler kapsamındaki politika korunur.
- Fiili maliyetin aynı ayda birden fazla iş emrine kısmi dağıtımı yapıldı. Dönemler arası gider, yarı mamul (150/151/152), çoklu masraf merkezi havuzu, süre/tarife/bordro kaynağı, dönemsel kısmi üretim tamamlaması, fiili-standard varyans ve kesinleşmiş dağıtımın ters kaydı açık. Mevcut hesap planı değişikliği uygulanmadı.
- Eski seri çıkışında satır kökeni belirsiz iade, dövizli iade, defter dışı seri sayımı, tüm ekranların kurumsal dönüşümü, İK/bordro, CRM/B2B/POS, BI ve AI entegrasyonları açık. R37 ve önceki belgelerin açık iş listeleri devam eder.
- Kaynak havuzu güncel ay ve uygun 720/730 giderleriyle sınırlı; büyük veride sunucu sayfalama/yük ölçümü yapılmadı. Yeni UI'nin gerçek etkileşimi ve yeni sunucu yetki kapısının HTTP testi açık; ayrıştırma ve alan testleri tam tarayıcı kabulünün yerine geçmez.
- Bir sonraki çalışma önce Node >=22.22.0 ve npm erişimi olan ayrı kaynak kopyasında `npm run acceptance -- --install` ve seçili Chrome akışlarını çalıştırmalıdır. Kısmi dağıtım, iptal, eşzamanlı aşım, finans/planlama rol farkı, CSV ve kaynak/yevmiye tutarları doğrulanmalıdır. Nihai R23/3001 geçişi ancak doğrulanmış ayrı veri yedeği, mizan/stok/seri karşılaştırması, yük testi ve geri dönüş provası sonrasında planlanır.
