# EFE ERP R42 durum ve devir

3 Aralık 2026 · SQLite 033 · Git etiketi `r42` · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`

## Tamamlanan kapsam

- Alış siparişleri, alış faturaları ve alış iadeleri SQLite üzerinde şirket kapsamlı arama, tam değer filtresi, sıralama ve sayfalama kullanıyor. Sorgu toplamı ve sayfa aynı SQLite okuma işlemi içinde hesaplanır. Eşit değerler kayıt kimliğine göre kararlı sıralanır. Para ve miktar sütunları sayısal sıralanır. Durum hem kodla hem Türkçe etiketle aranabilir.
- Süzme ve sıralama ilk sayfaya döner. Görünür sütunlar, kayıtlı görünümler, işlem düğmeleri ve detaylar korunur. CSV geçerli arama, filtre, sıralama ve görünür sütunlardan 5.000 kayda kadar tüm eşleşmeleri içerir. Yazdırma ekrandaki sayfayı kullanır.
- Sunucu yalnız üç alış belgesi için izinli alanları ve mevcut satın alma okuma yetkisini kullanır. CSV, işleme özel ve görünmeyen kayıt alanlarını taşımaz.

## Kabul

| Kontrol | Sonuç |
| --- | --- |
| Tam yerel | 108/108 başarılı, 0 başarısız, 0 atlanan. |
| Hedefli veri testi | 6.250 sentetik siparişte filtre, sıralama, sayfa sınırı, şirket izolasyonu ve CSV tavanı doğrulandı. |
| SQLite ve kaynak dönüşü | Yeni göç yok. Mevcut SQLite 033. Ayrı R41 kaynak kopyasında 11/11 şema, yedek ve geri yükleme testi başarılı. |
| Lint, üretim derlemesi ve HTTP | Başarılı. HTTP yetkisiz erişim, ikinci şirketin kapsamı ve CSV yanıt alanlarını doğruladı. Mevcut küçük veri eşzamanlı okuma denemesi 32/32 geçti. |
| Chrome | İkinci sayfadaki kayıt sunucu aramasıyla bulundu. Durum filtresi, sayısal sıralama ve iki sayfadan 54 kayıt içeren CSV dosyası doğrulandı. |

Kanıtlar `audit/evidence/r42-{targeted,acceptance,chrome,rollback}.log`.

## Bekleyen işler

Yarı mamul ve dönemler arası maliyet muhasebesi sırada. Ürün, cari ve satış tablolarında sunucu filtreleme, gruplama, toplamlar, Excel çalışma kitabı, izinli toplu işlemler ve klavye kısayolları açık. Daha büyük işletme verisiyle performans, tam rol matrisi, gerçek veri yükseltmesi ve canlı geri dönüş provası yapılmadı. R23’e, 3001 portuna ve işletme verisine dokunulmadı. Ara kurulum ve yeni ZIP yapılmadı.
