# EFE ERP R39 durum ve devir belgesi

3 Aralık 2026 · Birikimli kaynak · SQLite şeması 032

## Kaynak ve çalışma sınırı

R38 ZIP ve ayrı MD, kullanıcının ilettiği İndirilenler klasöründen okundu. Arşiv bütünlüğü başarılı, içerideki `DURUM_DEVIR_R38.md` ile ayrı MD bayt düzeyinde eşleşti. Kaynak ZIP SHA-256 değeri `6288b8f1312e833c49bc5685093d06e6060bea52cd377cb7b67d7494ab6fc93d`. Şema 031, `AGENTS.md`, önceki devir ve açık işler listesi incelendi. Değişiklik öncesi 102 yerel test yeniden geçti.

Geliştirme ayrı kopyada yürütüldü. R38 kaynakları, önceki devir ve kabul kayıtları korundu. Mac R23, 3001 portu ve işletme verisi kullanılmadı. Ara ERP kurulumu yapılmadı. Gerçek e-belge, otomatik banka ve ücretli API kapsam dışı.

## Satın alma taahhüdü ve bütçe

- **Kapsam ve kurulum.** Bütçe ve mali kontrol ekranında masraf merkezi için aylık 153 Stok alım bütçesi revizyonu açılır ve ikinci yetkili tarafından onaylanır. Yeni TL siparişinde masraf merkezi seçildiğinde KDV hariç net tutar bu bütçeye bağlanır. Denetim ve raporlama sipariş ayını kullanır. Mevcut 153 stok yevmiyeleri ve Giderler bütçe politikası kendi akışlarında çalışır. Masraf merkezi seçimi isteğe bağlıdır.
- **Onay.** Taslak tutar ayırmaz. Onayda mevcut bütçe ve yönetim dönemi kontrol edilir. Onaylı bütçe bulunmazsa, dönem kilitliyse veya toplam kullanılabilir tutar yetersizse işlem engellenir. Eşzamanlı onaylar şirket kapsamındaki SQLite yazma işleminde sıralanır.
- **Mal kabulü ve fatura.** Mal kabulü rezervasyonu korur ve 153/329 tahakkukunu yapar. Bütçeli TL siparişinde tek işlemle o anda faturalanmamış mal kabulleri faturalanır. Alınan dilim gerçekleşene dönüşür, bakiye rezerve kalır. Satır neti ve KDV birikimli miktardan kuruşa yuvarlanır. Fatura yalnız ilgili 329 tahakkukunu kapatır. Eski mal kabul listesiyle gelen fatura isteği reddedilir ve aynı kabul sürümü ikinci kez fatura edilemez.
- **İptal ve iade.** Mal kabulü yoksa iptal rezervi tamamen serbest bırakır. Kısmi kabulden sonra teslim alınmayan bakiye iptal edilebilir. Alınan kısmın faturası bekliyorsa rezervi korunur. Kaynak fatura satırına bağlı stok iadesi, iade netini gerçekleşenden düşürür ve yeniden siparişe açmaz. Stok, yevmiye ve bütçe değişikliği aynı işlemde kesinleşir.
- **Ekranlar ve raporlar.** Sipariş formuna masraf merkezi seçimi, sipariş tablosuna faturalama ve kalan iptal işlemleri eklendi. Aylık/yıllık bütçe ve açık rezervasyonlar güncellendi. Tedarik görünümü kısmi faturayı açık taahhüde tekrar eklemez. Stok planlaması iptal edilen bakiyeyi beklenen girişten çıkarır.
- **Şema 032.** Eski alış faturaları olduğu gibi kalır. Siparişe bağlı yeni kısmi alış faturaları, şirket, sipariş ve mal kabul sürümü birleşimine göre tekilleştirilir. Eski siparişlerde önceki faturalama yolu sürer.

## Bu oturumdaki kabul sonuçları

| Kontrol | Sonuç |
| --- | --- |
| R38 başlangıç regresyonu | 102/102 başarılı · `audit/evidence/r39-baseline.log` |
| R39 hedefli regresyon | 2/2 başarılı · `audit/evidence/r39-targeted.log` |
| R39 tam yerel regresyon | 104/104 başarılı, 0 başarısız, 0 atlanan · `audit/evidence/r39-acceptance.log` |
| SQLite 031 → 032 | Ayrı sentetik yedekte eski satırlar aynı, `integrity_check=ok`, yeni kabul grupları ayrı fatura edilebilir, tekrar engellendi. Kaynak şema 031 kaldı. |
| Lint ve üretim derlemesi | Başarılı · Node.js 22.23.5 |
| HTTP | 1/1 başarılı · Yerel üretim derlemesi ve geçici veritabanı · Oturum, rol, izolasyon, bütçe merkezi uç noktası ve mevcut kabul senaryoları |
| Chrome | Oturum, sipariş formunda masraf merkezi seçimi, bütçe ve açık taahhüt görünümü, sipariş ekranından kısmi faturalama ve alış faturası listesi başarılı · `audit/evidence/r39-chrome.log` |

## Açık işler

- Şirket çapında zorunlu satın alma bütçesi, tekliften ya da eski siparişten gelen kayıtların bütçeye bağlanması, dövizli işlemler, seri numaralı siparişte birden fazla fatura ve kabul edilmiş fakat faturalanmamış stok iadesi açık. Fatura ve iade sonradan gerçekleşse de satın alma bütçesi sipariş ayına bağlıdır. Dönemler arası aktarım ve tarihsel bütçe anlık görüntüsü açık.
- İptal bakiyesiyle kapatılan siparişlerin teslim performansı, ayrıntılı finansal mutabakat ve tam rol kabulü açık. Chrome’da kapsamlı iptal/iade senaryoları yerine hedefli yerel testler çalıştırıldı.
- Manuel kasa ve yevmiye bütçe blokajı, 150/151/152 yarı mamul muhasebesi, dönemler arası maliyet dağıtımı, bordro kaynaklı maliyetler, İK/bordro ve kalan kurumsal ekranlar açık. Önceki seri iadesi, CRM/B2B/POS ve BI açıkları devam ediyor. Bkz. `ERP_MISSING_FEATURES.md` ve önceki devirler.
- Gerçek işletme yedeğiyle yükseltme, yük testi, tam tarayıcı kabulü, üretim geri dönüş provası ve R23/3001 geçişi yapılmadı.
