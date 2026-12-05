# EFE ERP R34 durum ve devir

3 Aralık 2026 · R33 üzerine birikimli çalışma · SQLite şeması 027

## Teslim ve uygulama sınırı

Kaynak, `EFE_ERP_TOPLU_CALISMA_R33.zip` arşivinin ayrı kopyasıdır. R33 kaynak yolları pakette korunur. R34 birikimli kaynak ZIP’i, bu belgenin aynı kopyasını içerir. Test dosyaları, kaynakta sentetik örneklerle çalışır. Test veritabanları, oturumlar, kurulu bağımlılıklar ve derleme çıktıları teslimata dahil edilmedi. Ara kurulum yapılmadı. Canlı Mac R23 ve 3001 portuna müdahale edilmedi. Gerçek e-belge, otomatik banka bağlantısı ve ücretli API kapsam dışıdır.

## Bütçe ve mali kontrol

- Finans menüsündeki `/butce-kontrol` ekranında departman ve bağlı masraf merkezi tanımlanır. Kodlar tür ve şirket içinde tekildir. Aylık TL bütçesi masraf merkezi ve gider hesabı bazında tutulur.
- Gerekçeli her teklif numaralı revizyon açar. Aynı kapsamda bir bekleyen revizyon tutulur. Teklif sahibinden farklı yetkili kullanıcı teklifi gerekçeli olarak onaylar veya reddeder. Son onaylı revizyon rapora girer. Bekleyen ve reddedilen teklifler geçmişte görünür ve önceki onaylı tutarı değiştirmez.
- Gerçekleşen, seçilen ayın kesinleşmiş yevmiyesinde hesap planındaki gider satırlarının TL borç eksi alacak toplamıdır. Bir satır gerekçeli olarak tek bir masraf merkezine atanabilir, yeniden sınıflandırılabilir veya ataması kaldırılabilir. Sınıflandırma ayrı denetim kaydıdır ve kaynak yevmiye fişini değiştirmez. Ters gider satırları eksi olarak toplanır. Ters kaydın merkezi ayrıca atanır.
- Ekranda toplam gerçekleşen, bütçeli ve bütçesiz gerçekleşen, atanmamış gider, onaylı bütçe ve bütçeli kalan gösterilir. Bütçesiz toplam atanmamış gideri de içerir. Kalan, onaylı bütçe eksi o bütçenin gerçekleşenidir. Sıfır bütçede yüzde hesaplanmaz. Aşım izleme amaçlıdır.
- Dört görünüm, dönem, departman filtresi, arama, sıralama, sayfalama, CSV ve yevmiye satırı detayı bulunur. Finans bütçe teklif eder ve sınıflandırır, üst yönetim karar verir, muhasebe sınıflandırır, denetim okur. Sistem yöneticisinin kendi teklifini onaylaması da engellenir. Sunucu her işlemde rol ve şirket kapsamını denetler.

## İK ve bordro

İK, aktif personelin masraf merkezini gerekçeli olarak belirleyebilir veya kaldırabilir. Eski serbest metin bölüm alanı korunur. Aylık personel özeti güncel atamayı, yeni bordro taslağı ise oluşturulduğu anda geçerli departman ve merkez kodlarını gösterir. Geçmiş bordro taslaklarına geriye dönük atama yapılmadı. Taslak, mevcut elle girilen kesinti akışını kullanır. Finans ekranı İK verilerini ve taslak bordro ücretlerini çekmez.

## Doğrulama

| Kontrol | Sonuç |
| --- | --- |
| Kilitli bağımlılıklar, Node.js 22.23.5 | `npm ci` tamamlandı. |
| Yerel otomatik testler | 88 geçti, 0 başarısız, 0 atlandı. |
| 026 → 027 geçişi | Sentetik 026 yedeği ayrı hedefe geri yüklendi ve yükseltildi. Kaynak şema, personel, bordro ve yevmiye kayıtları karşılaştırıldı. |
| Lint, üretim derlemesi, HTTP | `npm run acceptance` başarılı. 1 HTTP senaryosu geçti. Geçici 18766 portunda oturum, rol, şirket izolasyonu, istek kaynağı ve bütçe rotası kontrol edildi. |
| Chrome | Finans → üst yönetim onayı, yevmiye sınıflandırma, aşım, İK erişim sınırı, personel ataması ve bordro taslağı ayrı sentetik kopyada doğrulandı. |

Kanıtlar pakette `audit/evidence/r34-acceptance.log` ve `audit/evidence/r34-browser.md` dosyalarındadır.

## Açık işler ve sonraki kabul

- Gelir ve nakit bütçesi, yıllık senaryolar, taahhütler, harcama blokajı, dönem kilidi ve çok kademeli onay açık. Kapsam, hesap planında gider olarak tanımlanan yevmiye satırlarıdır. Satır bölüştürme, otomatik gider/ters kayıt eşlemesi, merkezleri yeniden adlandırma veya pasifleştirme ve geçmiş tarihli sınıflandırma görünümü açık.
- Masraf merkezi raporunda satır atamaları güncel sınıflandırmayı gösterir. Departman bazlı kullanıcı yetkisi ve ağır veride sunucu sayfalaması/yük ölçümü açık.
- Resmî bordro, mevzuat hesabı, bordro kapama/onay, tahakkuk ve ödeme, tarihçeli personel atamaları ve bordrodan üretim gideri aktarımı açık. R33'ün önceki açık işleri `ERP_MISSING_FEATURES.md` belgesinde sürer.
- Etkileşimli CSV indirme, tüm rollerin tarayıcı kabulü, üretim yükü ve gerçek veri kopyasıyla geçiş/geri dönüş provası açık. Nihai geçişten önce işletme verisinin ayrı yedeği, geri yükleme provası, rol kabulü ve sabit 3001 adresi kontrollü bakım penceresinde doğrulanmalı.
