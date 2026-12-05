# EFE ERP R48 durum ve devir

3 Aralık 2026 · Başlangıç R47 `8b591481aa962ddf8d89d3a969d7c62652b9e633`

Kalite onaylı partiler, geri gönderme, normal/anormal fire ve önceki dönem 151 bakiyesini sıfırlayan kapanış hedefli testte doğrulandı. Mevcut 153 politikası ve R47 40/35/25 akışı korunuyor.

Tedarikçi sözleşme kartında tek ürün için sabit TL fiyat, geçerlilik, asgari/toplam miktar, teslim ve ödeme vadesi tanımlanır. Bağımsız onaydan sonra mevcut satın alma ve bütçe zincirine taslak sipariş açılır. Eşzamanlı taahhüt aşımı engellendi, iptal miktarı iade etti, fatura vadesi sözleşmeden geldi.

Yetkili karantina transferi, aktif blokajı kaldırmadan mevcut depo veya raf konumları arasında çalışır. Şema 037, yalnız kayda bağlı tek bir transfer çıkışına izin verir. Diğer çıkışlar engellenir. Gerekçe ve yapan kullanıcı transfer belgesinde tutulur. Kısmi kalite kararı ve ret tasfiyesi açık.

## Kaynak ve sürüm

Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`. R48 Git etiketi `r48`, SQLite şeması 037. Ara kurulum ve ZIP hazırlanmadı. Canlı R23, 3001 portu ve işletme verisi korunmuştur.

## Ölçek ve bütçe

Üretim listesinde toplam 100 kayıt tavanı kaldırıldı. Operatör, planlama ve kalite listelerinde 50 satırlık sayfalar ve gerçek toplam görünür. Diğer ekranlardaki toplam kayıt sınırlarının denetimi açık. Bütçe ekranı, yerel modele yalnız yetkili şirketin dönem toplamlarını iletir. Model yoksa temel ölçüler ekranda kalır.

## Kabul kanıtları

- R47 başlangıç 128/128, R48 regresyon 133/133. 036 → 037 geçişinde eski stok blokajı korundu. ESLint ve üretim derlemesi geçti. Kanıt `audit/evidence/r48-acceptance.log`.
- HTTP kabulü 15 rolün altı okuma uç noktası ve 32 eşzamanlı okuma dahil geçti. Tam ekran/rol/işlem matrisi açık.
- Chrome'da operatörün gönderdiği kısmi mamulün başka kullanıcıyla onaylanması, aktif blokajı koruyan karantina transferi, gerekçeli serbest bırakma, onaylı sözleşmeden bağlı sipariş ve model yokken stok özeti geçti. Kanıt `audit/evidence/r48-chrome-expanded.log`. İlk çalıştırma yönetici ekranında operatör sayacı ararken durdu. Yeniden çalıştırmada onaydan sonra kabul ve kalan miktar iş emrinden doğrulandı.
- 500.000 satır, 14.000.031 bayt alış CSV'si 8,019 saniyede aktarıldı. Örneklenen sunucu bellek zirvesi 92 MiB. Kanıt `audit/evidence/r48-performance.log`.
- Git R47 arşivinde 15/15 yedek ve geçiş testi geçti. Güncel kabulde sentetik geri yükleme testleri geçti. İşletme verisiyle geri yükleme ve canlı sürüm geri dönüşü açık.

## Açık kapsam ve sonraki öncelikler

Kısmi kalite kararı, ret tasfiyesi, lot bölme/birleştirme ve seri dışı geri çağırma miktarı öncelikli. Sonraki bağımlılıklar kısmi 151 sarfı, 151 ters kayıt, yeniden işleme, 150/152 politikası, çok ürünlü/dövizli sözleşmeler ve revizyon. İK, muhasebe, ürün, CRM, B2B/POS ve BI paketlerinin kalan işleri `ERP_COMPLETION_MATRIX.md` ve `ERP_MISSING_FEATURES.md` içinde. Bütçe yorumu gerçek Ollama ile ayrıca doğrulanmadı. Gerçek e-belge, otomatik banka ve ücretli API kapsam dışı.
