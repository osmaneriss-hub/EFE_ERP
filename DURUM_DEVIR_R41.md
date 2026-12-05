# EFE ERP R41 durum ve devir

3 Aralık 2026 · SQLite 033 · Git etiketi `r41` · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`

## Tamamlanan kapsam

- Bütçe ve mali kontrol ekranında yetkili, TL stok alımı bütçe politikasını gerekçeli ve sürümlü olarak açıp kapatabilir. Atanmamış açık TL siparişi varken etkinleştirme engellenir. Politika etkinse yeni TL siparişi masraf merkezi olmadan onaylanamaz. Dövizli siparişlerin mevcut yolu sürer. Politika kapatılsa da masraf merkezi atanmış siparişlerin bütçe denetimi devam eder.
- Taslak, onaylı ve henüz faturalanmamış kısmi/tam mal kabul durumundaki TL siparişleri gerekçeyle bütçeye bağlanabilir. Taslak rezervi onayda, onaylı sipariş rezervi atamada açılır. Kaynak mal kabul, sipariş miktarı ve 329 tahakkuku eşleşmelidir. Atama yetkili tarafından bir kez yapılır ve işlem izi tutulur.
- Doğrudan alış siparişi formunda masraf merkezi artık sunucu doğrulamasından geçerek kayda yazılır. Sipariş tablosunda merkez kodu gösterilir.
- Şema 033, politika sürümünü şirket başına tekilleştirir. R40 Git etiketi geri dönüş noktası olarak duruyor.

## Kabul

| Kontrol | Sonuç |
| --- | --- |
| Hedefli ve tam yerel | 2/2 ve 107/107 başarılı. |
| SQLite 032 → 033 | Ayrı sentetik yedek, eski kayıtlar ve bütünlük kontrolü başarılı. Kaynak 032 olarak kaldı. |
| Lint, üretim derlemesi ve HTTP | Başarılı. HTTP 1/1, politika ve atama yetkileri ile doğrudan sipariş alanı dahil. |
| Chrome | Şirket politikası etkinleştirildi ve mevcut sipariş gerekçesiyle stok bütçesine bağlandı. |
| Sentetik eşzamanlı HTTP | Küçük veri setinde 32/32 okuma, toplam 69 ms. |
| Kaynak geri dönüşü ve yedek | Ayrı `r40` kopyasında 10/10 yedek/geri yükleme ve şema testi başarılı. |

Kanıtlar `audit/evidence/r41-{targeted,acceptance,chrome,rollback-backup}.log`.

## Bekleyen işler

Ortak tablolarda sunucu filtreleme ve sayfalama, yarı mamul ve dönemler arası maliyet muhasebesi sonraki öncelikler. Faturalanmış veya kaynak hareketi mutabık olmayan eski siparişler, faturasız mal kabul iadesi, döviz bütçesi ve seri numaralı siparişte çoklu fatura açık. Tam rol matrisi, üretim ölçeğinde yük, gerçek veriyle yükseltme ve canlı geri dönüş yapılmadı. Mac R23, 3001 ve işletme verisine dokunulmadı. Ara ERP kurulumu ve yeni ZIP yapılmadı.
