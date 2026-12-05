# EFE ERP R37 durum ve devir

3 Aralık 2026 · R36 üzerine birikimli geliştirme · SQLite şeması 030

## Kaynak doğrulama

Masaüstü oturumunda `/mnt/data` bağlı değildi. Önceki R36 tesliminin yerel çıktı klasöründeki ZIP ve MD kullanıldı. ZIP bütünlük kontrolü temiz çıktı. `DURUM_DEVIR_R36.md` arşivdeki ve ayrı teslimdeki kopyaları bayt düzeyinde eşleşti. R36 kaynak ZIP SHA-256 değeri `e4306723dd18151574abe92edbe44d6a59bf20c18eb1d343881118ddf02af31f`. R36 lint, derleme, HTTP ve Chrome günlükleri incelendi. Değişiklikten önce 96 R36 yerel testi arşivden çıkarılmış ayrı kopyada yeniden geçti. Şema 029 ve önceki seri indeks geçişi bu koşuda doğrulandı.

R36 dosyaları ve çalışan R23 korundu. Çalışma ayrı kaynak dizininde yürütüldü. 3001 portu kullanılmadı. R37 yerel kabulü geçici portlar ve sentetik veritabanlarıyla yapıldı. Ara kurulum gerekmiyor.

## Bütçe, rezervasyon ve gider

- **Bütçe ve mali kontrol → Harcama politikası** ekranında yönetim şirketin gider blokajını gerekçeli ve sürümlü olarak açabilir. R36 uyumluluğu için başlangıçta kapalıdır. Masraf merkezi olmayan eski açık talepler önce mevcut onay/ret/iptal akışlarıyla kapatılır.
- **Giderler** ekranında ay, masraf merkezi ve gider hesabı birlikte bütçe kapsamını belirler. Merkez seçilen giderler onaylı aylık bütçeye tabidir. Şirket politikası açıkken merkez zorunludur. Mevcut varsayılan gider hesabı 770'tir.
- Talep açılışında rezervasyon oluşur. Yönetim onayı rezervasyonu taşır. Ret veya açık talebin gerekçeli iptali rezervasyonu bırakır. İptali talep sahibi ya da sistem yöneticisi yapabilir. Yönetim kendi talebine karar veremez.
- Doğrudan gider kullanılabilir bütçe kontrolünden geçer ve kesinleşir. Onaylı gider kesinleşirken kendi rezervasyonu ikinci kez düşülmez. Kasa, yevmiye, yevmiye masraf merkezi ve gider durumu tek SQLite işlemi içinde kaydedilir. Alt limite düşen bütçe revizyonunun onayı açık rezervasyon varken engellenir. Otomatik sınıflandırma giderin kaynak belgesine bağlıdır.
- Finans tablosu merkez ve hesap, bütçe merkezi gerçekleşen/rezerve/kullanılabilir tutar, açık talep listesi ve politika geçmişi gösterir. Yıllık görünüm aylık tutarları toplar. Yönetim dönem kilidi önceki yönetim işlevini korur. İş emrine yapılan maliyet aktarımı, ilk gideri bütçede yeniden saymaz.
- Sınır **Giderler** modülüdür. Satın alma siparişleri ve manuel kasa/yevmiye için işlem blokajı açık. Bu işlemler bütçe raporuna mevcut sınıflandırma kurallarıyla yansıyabilir. Kesinleşen giderin ters kaydı, çok kademeli onay, zorunlu şirket onayı ve ayrı ödeme günleri açık.

## Fiili üretim işçiliği, makine ve genel gider

- **Üretim maliyet merkezi → Fiili gider yüklemesi** ekranında muhasebe eksik 720 ve 730 hesaplarını mevcut hesapları koruyarak açabilir. Aynı aya ait, yevmiyeyle doğrulanan kesinleşmiş 720 işçilik ve 730 makine/genel gider belgesi açık iş emrine tam tutarıyla bağlanabilir. Kaynak belge bir aktif veya kesinleşmiş bağlantıda kullanılabilir. Bekleyen bağlantı gerekçeyle iptal edilebilir.
- İş emri tamamlanırken mamule düşen fiili gider stok giriş maliyetine eklenir. Normal fire yükü mamulde kalır. Anormal fire payı seçilen gider hesabına ayrılır. Denge fişi mamul payında mevcut stok hesabı 153'ü ve kaynak 720/730 hesaplarını kullanır. Malzeme sarfı, ek gider, mamul ve fire aynı işlemde kaydedilir.
- Maliyet merkezi hareket, belge, tutar, fiş ve mutabakat durumunu tablo ve CSV'de verir. Mevcut tamamlanmış iş emirleri geriye dönük değerlenmez.
- Kapsam, tek iş emri ve gider belgesinin tamamıyla sınırlıdır. Bordro/tahakkuk, iş süresi ve tarifeden otomatik hesap, kısmi dağıtım, maliyet merkezi havuzları, dönemler arası gider yükleme, kesinleşmiş yüklemenin ters kaydı, 150/151/152 ve yarı mamul, standart maliyet/varyans açık. Kaynak 720/730 gideri farklı aya sarkarsa finans bağlantıyı inceleyip iptal edebilir. Hesap eşlemesi mevcut ERP stok politikasına göre uygulanmıştır ve işletme planıyla ayrıca mutabıklaştırılmalıdır.

## Zorunlu seri ve satır bazlı iade

- Yönetici **Ürün kartları → Stok → Seri takibi** alanında adet birimli ürün için seriyi zorunlu kılabilir. Seri dışı veya tutarsız lot bakiyesi varsa politika açılamaz. Eski kartlarda varsayılan isteğe bağlıdır.
- Seri zorunluluğu şirket kapsamlı stok yazımında denetlenir. Kısmi mal kabul, manuel giriş ve üretim seri bilgisi olmadan tamamlanamaz. Sevk, sarf, sayım, transfer ve iade kabul edilen seri zincirini kullanır.
- Yeni doğrudan fatura ve irsaliye çıkışlarına kaynak satır kimliği yazılır. Aynı ürün tekrarlanıyorsa satış iadesi seçilen fatura satırıyla gerçekten çıkan seriyi doğrular. Kaynak satırı belirsiz eski seri hareketlerinde manuel mutabakat gerekir. Dövizli iadeler, iade deposundan kalite kararıyla ana depoya dönüş, geçmiş serisiz stokun fiziki eşleştirilmesi ve defter dışı yeni seri sayımı açık.

## Kabul kanıtları

| Kontrol | Gözlenen sonuç |
| --- | --- |
| R36 başlangıç regresyonu | 96 başarılı. `audit/evidence/r37-r36-recheck.log` |
| R37 yerel regresyon | 100 başarılı, 0 başarısız, 0 atlanan. Eşzamanlı talep ve kesin kayıt, ret/iptal, kuruş sınırı, şirket izolasyonu, eski lot ve yanlış satıra iade, fiili üretim ve fire doğrulandı. `audit/evidence/r37-local.log` |
| 029 → 030 | Sentetik yedeğin ayrı kopyası yükseltildi. SQLite bütünlük sorgusu başarılı. Eski seri ve gider kayıtları birebir korundu. İki yeni tekillik denetlendi ve kaynak şema 029 kaldı. Yerel test günlüğünde. |
| Lint ve üretim derlemesi | Node.js v22.23.5 ile başarılı. `audit/evidence/r37-lint.log`, `audit/evidence/r37-build.log` |
| HTTP kabulü | Geçici 18768 üzerinde 1 kabul paketi başarılı. Şirket, rol, rezervasyon, blokaj, iptal ve muhasebe hesap kurulum yetkisi denetlendi. `audit/evidence/r37-http.log` |
| Chrome | Geçici 18769 üzerinde zorunlu seri girişinde hata/başarı, seri geçmişi, politika etkinleştirme, bütçe aşımı, rezervasyon, onay ve kesin kayıt, muhasebenin iş emrine kaynak gider bağlaması ve satış rolünün stok erişim kısıtı başarılı. Üretim tamamlaması ve anormal fire yerel testte doğrulandı. `audit/evidence/r37-browser.log` |

İlk HTTP denemesinde ortam geçici port açılışını engelledi. Ayrı izinli yerel koşulda HTTP ve Chrome kabulü tamamlandı. Tam tarayıcı matrisi, gerçek veriyle yükseltme, yük testi, üretim güvenliği ve üretim geri dönüşü çalıştırılmadı. Canlı e-belge, otomatik banka ve ücretli API kapsam dışıdır.

## Nihai geçiş ve geri dönüş için kabul sırası

Nihai geçiş planlandığında önce çalışan uygulamanın sürümünü ve canlı SQLite yolunu doğrulayın. Tutarlı yedeği ayrı bir konuma geri yükleyerek açılabilirliğini, kaynak şemasını, satır sayılarını, mizan ve kasa toplamlarını, stok/lot/seri bakiyelerini kayda alın. R37'yi bu ayrı kopyada geçici portla açıp 030 yükseltmesi sonrasında aynı toplamları ve işletme rol akışlarını karşılaştırın. Kabulden sonra bakım penceresinde eski uygulama ve son doğrulanmış veritabanı yedeğini muhafaza ederek 3001 geçişi planlanabilir. Geri dönüş provasında R23'ü kendi geçiş öncesi yedeğiyle ayrı kopyada açın. R37 sonrasında oluşmuş işletme kayıtları varsa geri dönüş öncesi ayrıca mutabakat gerekir.
