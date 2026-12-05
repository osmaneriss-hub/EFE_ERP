# EFE ERP R36 durum ve devir

3 Aralık 2026 · R35 üzerine birikimli geliştirme · SQLite şeması 029

## Kaynak ve çalışma sınırı

R35 kaynak ZIP'i ve ayrı R35 devir belgesi İndirilenler klasöründen alındı. Ayrı devir belgesi ZIP'teki R35 belgesiyle bayt düzeyinde eşleşti. R35 arşivinin ZIP bütünlüğü doğrulandı. R35 arşivi SHA-256 değeri `f4e939197138f5b9c7f9c574bffe243b849a0c7bb640a0a77cbc2a866f877fdb`.

Kaynaklar ayrı çalışma kopyasında geliştirildi. R35 arşivi, Mac'teki çalışan R23 ve 3001 portu değiştirilmedi. Gerçek e-belge, otomatik banka bağlantısı ve ücretli API kapsamında çalışma yapılmadı.

## Seri numaralı stok

- Seri kimliği şirket ve ürün içinde benzersizdir. Numara büyük harfe dönüştürülür. Kayıt bir adetlik `SER-<seri>` lotunda tutulur. Asıl alış satırının veya manuel girişin lotu kaynak hareketinde ayrıca saklanır. 029 göçü seri lotu aramasını indeksler ve eski kayıtları yeniden sınıflandırmaz.
- **Stok** ekranında tek adetlik girişe seri numarası verilebilir. **Alış siparişleri → Kısmi mal kabul** işleminde miktar kadar virgülle ayrılmış seri girilir. Seri kayıtları asıl sipariş satırına bağlıdır ve satın alma teslim performansı raporunda sayılır. Alış iadesi, seçilen serinin asıl kabul satırından ve kabul konumundan geldiğini doğrular. Seri iadesindeki stok değeri asıl kabul hareketinden alınır.
- Depo ve raf transferinde aynı seri lotu iki hareketle taşınır. FEFO sevk ve üretim sarfı seri birimini bölmeden tahsis eder. Aynı üründe normal lot ve seri lot bir arada bulunabilir. Fatura iadesinde girilen seri ilgili satış/sevk çıkışına bağlanır. İptal ve iadenin ters kaydı seri zincirine eklenir.
- Operatör üretimi tamamlarken kabul edilen mamullerin seri numaralarını girebilir. Kalite gereken emirde seri listesi kalite kaydıyla birlikte onaylanır. Sarf ve mamul hareketi iş emri numarasından izlenir. Malzeme maliyeti raporu birden fazla seri mamul girişini toplar ve mutabıklaştırır.
- Depo sayımı mevcut seri lotunda 0 veya 1 kabul eder. Onaylı sayım eksiği seri hareketi oluşturur. **Stok → Seri numarası hareket geçmişi** ürün ve tam seri numarasına göre tarih, belge, depo, raf ve yön gösterir. Geçmiş sorgusu depo okuma yetkisine ve şirket kapsamına tabidir.
- Para ve stok kayıtları mevcut SQLite işlem sınırında yazılır. Kopya seri veya geçersiz hareket reddedildiğinde belge ve önceki kısmi yazımlar geri alınır. Değerleme mevcut stok maliyet politikasıyla çalışır.

## Harcama onayı

**Giderler → Gider / harcama talebi** üzerinden finans, doğrudan gider kaydı veya onaya gönderme seçer. Harcama talebi yönetimin gerekçeli onayı veya reddi için bekler. Talebi açan kullanıcı kendi talebine karar veremez. Finans, onaylı talebi giderleştirdiğinde kasa hareketi ve yevmiye fişi aynı işlemde oluşur. Ret, bekleyen ve yalnızca onaylanmış talepler gerçekleşen gidere girmez. Kararlar ve kesin kayıt mevcut denetim izinde saklanır. Doğrudan gider yolu önceki işleyişi korur.

## Doğrulama

| Kontrol | R36 sonucu |
| --- | --- |
| Yerel testler | 96 başarılı, 0 başarısız, 0 atlanan. R35'in 91 testi ve R36'nın 5 ek testi. |
| 028 → 029 geçişi | Sentetik yedeğin ayrı kopyasında indeks oluştu. Eski hareket ve kaynak yedeği değişmedi. |
| Lint ve üretim derlemesi | Başarılı. Node.js v22.23.5 ile çalıştırıldı. |
| HTTP kabulü | Geçici 18766 portu ve sentetik veritabanında başarılı. Seri okuma/yazma yetkisi, şirket izolasyonu, gider onay ve kesin kayıt yetkileri doğrulandı. |
| Chrome tarayıcı | Geçici 18767 portunda depo rolüyle seri mal girişi ve geçmiş araması, finans talebi → yönetim onayı → finans kesin kaydı ve satış rolünün stok ekranına erişememesi başarılı. |

Yeni yerel senaryolar, yinelenen seri nedeniyle kısmi kabulün geri alınmasını, raf transferini, irsaliye faturası ve doğrudan satış faturasını, alış/satış iadesi ve ters kaydını, üretim sarfı ve kaliteyle mamul girişini, sayım onayını ve harcamanın kesin kayıtta bir kez muhasebeleşmesini kapsar. Kanıt dosyaları `audit/evidence/r36-*.log` altında.

## Açık işler ve kabul sınırı

- Zorunlu ürün bazlı seri politikası, eski stokların fiziki seri eşleştirmesi, desteklenen en fazla 500 ürünlük ekran seçicisinin ötesinde arama, seri odaklı kamera/çevrimdışı tarama, sevk veya sarfta belirli seriyi elle seçme ve sayım oturumunda defter dışı yeni seri satırı açık.
- Aynı ürünün birden fazla satırda bulunduğu seri satış iadesi manuel mutabakat gerektirir. Seri iadesi ana ekranda numara girilerek yapılır. Dövizli iadeler ve iade deposundan ana depoya dönüş için mevcut süreç sınırlamaları devam eder.
- Fiili işçilik, makine ve genel üretim maliyeti yüklemesi, yarı mamul, fire dağıtımı ve değerleme farkları açık. Bu sürümdeki üretim maliyeti değişikliği seri girişli iş emirlerinin malzeme mutabakatını kapsar.
- Bütçe rezervasyonu ve aşım blokajı, şirket çapında zorunlu harcama onayı, kademeli limitler ve ayrı ödeme tarihi akışı açık. Diğer R35 açık işleri `ERP_MISSING_FEATURES.md` içinde sürer.
- Satın alma, toplama/sevk, iade, transfer, üretim ve sayım ekranlarının tüm etkileşimleri ile eksiksiz rol matrisi Chrome üzerinden çalıştırılmadı. İlgili seri iş mantığı yerel testlerle doğrulandı.
- Üretim verisiyle yükseltme, sabit 3001 üzerinde nihai kabul, yük testi ve gerçek felaket kurtarma çalıştırılmadı. Nihai geçişte yedeği doğrulanmış ayrı kopyaya geri yükleyip şema ve finans/stok toplamlarını karşılaştırın. R23 ve 3001 için kesinti ve geri dönüş kararı yalnız nihai kabulde alınır. R36 için ara kurulum gerekmez.
