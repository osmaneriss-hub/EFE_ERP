# EFE ERP R35 durum ve devir

3 Aralık 2026 · R34 üzerine birikimli çalışma · SQLite şeması 028

## Kaynak ve teslim

Yüklenen `EFE_ERP_TOPLU_CALISMA_R34(1).zip` içeriği kontrol edildi: 477 dosya, `027_budget_control.sql`, `DURUM_DEVIR_R34.md`, `audit/evidence/r34-acceptance.log` ve `audit/evidence/r34-browser.md` mevcut. ZIP CRC denetimi başarılı. Kaynak arşivi değiştirilmedi. R35 ayrı çalışma kopyasıdır; kullanıcıya ara kurulum önerilmez. Mac'teki çalışan R23 ve 3001 portuna müdahale edilmedi. Gerçek veri, banka otomatik bağlantısı, canlı e-belge ve ücretli API kapsam dışı.

## Yeni geliştirmeler

- `/butce-kontrol` üzerinde gerekçeli bütçe yönetim dönemi kilitleme ve yeniden açma. Sunucu, şirket kapsamındaki yönetim işlemini `budget:approve` yetkisiyle denetler; finansın teklif ve sınıflandırma yetkisi kilidi değiştirme yetkisi vermez. Bekleyen revizyon varsa kilitlenemez. Eski sürüm numarasına dayanan talepler ve aynı durumu tekrar eden istekler reddedilir. Olaylar eklemeli `BudgetPeriodEvent` kayıtlarında ve standart denetim izinde saklanır; 028 göçü şirket/dönem/sürüm tekilliğini ekler.
- Kilitliyken bütçe teklifi, revizyon kararı ve gider satırı masraf merkezi ataması sunucu tarafında durdurulur. Kilit muhasebe dönemini kapatmaz, yeni yevmiye fişleri veya diğer operasyonlar durmaz; bu yüzden gerçekleşen tutar değişebilir. Kaynak yevmiye fişleri değişmez. Bu aşamada bütçe aşımı yalnız uyarıdır; harcama blokajı yoktur.
- Aynı ekranda 12 aylık yıllık gider bütçesi özeti, onaylı bütçe, gerçekleşen, bütçeli/bütçesiz, atanmamış gider, kalan, onaylı kapsam ve bekleyen revizyon sayısı, kilit durumu, yıllık toplam ve CSV aktarımı eklendi. Son onaylı aylık revizyonlar kullanılır; bekleyen/reddedilen revizyonlar bütçe tutarına dahil edilmez. Ters giderler negatif işlenir. Toplamlar sabit nokta kuruş hesabıyla üretilir. Yıllık özet ayrı yıllık bütçe oluşturma/senaryo değildir; departman bazlı yıllık filtre ve büyük veri optimizasyonu açık.

## Gerçek doğrulama

| Kontrol | R35 sonucu |
|---|---|
| `npm run test:local` | 91 PASS, 0 FAIL, 0 SKIP (88 önceki + 3 yeni) |
| 027 → 028 geçişi | Sentetik yedek ayrı kopyada yükseltildi, onaylı bütçe ve kaynak değişmedi; indeks tekilliği test edildi. |
| JS/JSX ayrıştırma | `src`, `scripts`, `tests` içinde 258 dosya, 0 hata (TypeScript parser; lint değildir). |
| `npm run acceptance` | Yerel testler PASS; Node.js v22.16.0 nedeniyle bağımlılık, lint, build, HTTP SKIP; çıkış 1. |
| R35 tarayıcı ve Mac geçişi | Çalıştırılmadı. R34'ün arşivdeki eski başarılı kanıtları R35 kabulü değildir. |

Kanıtlar: `audit/evidence/r35-local.log`, `r35-syntax.log`, `r35-acceptance.log`.

## Açık kapsam ve sonraki adım

R34 açık işlerinin kilit ve yıllık özet dışında kalanları devam eder. Gerçek harcama/taahhüt blokajı, gelir/nakit bütçesi, yıllık bağımsız senaryolar, bütçe kilidinin muhasebe dönem kapamayla birlikte kabulü, bölüştürme, merkez yaşam döngüsü, geçmiş tarihli rapor ve otomatik ters kayıt ataması açık. Seri numarası, fiili üretim maliyeti, resmî bordro, CRM/B2B/POS, BI, AI, tüm ekranların kurumsal dönüşümü ve sabit portlu otomatik güncelleme/geri dönüş devam eder. Yeni kaynakta Node.js 22.22+ ile `npm run acceptance -- --install` ve ayrı sentetik tarayıcı testi (özellikle yönetim/finans/muhasebe/denetim rol ayrımı, dönem kilidi, yıllık CSV) zorunlu. Gerçek veriyle geçiş, geri dönüş, yük testi ve nihai üretim kabulü açık. Ara kurulum yok; nihai toplu pakette mevcut kullanıcı/veri/sabit 3001 korunmalıdır.
