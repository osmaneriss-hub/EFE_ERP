# EFE ERP R47 durum ve devir

3 Aralık 2026 · Başlangıç R46 `9d968ce7d4400e52ddb097dc7c91d0ac63338c9a`

Kısmi üretim ilk aşaması tamamlandı. 151’e tam reçete sarfı yapılmış ve kalite onayı gerektirmeyen emirde, 151’e alınmış fiili giderlerle birlikte, her parti mevcut 153 mamul hesabına ve ayrı lota gider. 40/35/25 kabulü toplam 2.100,01 TL ve sıfır kalan 151 ile geçti. Eşzamanlı tekrar engellendi. Başlangıç 122/122, odak test 2/2 ve lint başarılı.

Karantina ve kalite bekleyen/bloke lot için gerekçeli durum kaydı ve serbest bırakma eklendi. Şema 036, aktif lot tekilliği ve stok çıkışı engeli içerir. Rezervasyon, sevk, fatura, POS, 151 üretim sarfı ve normal transfer odak testte engellendi. Fiziksel stok kaydı korunur ve ikmalde bloke miktar kullanılabilir stoktan ayrı gösterilir. Ayrı karantina transferi ve kalite ret tasfiyesi açık.

Yerel model kritik ve hareketsiz stok yorumunu izinli rapor ölçülerinden üretir. Yalnız sayısal toplamlar aktarılır. ERP ölçüleri ve model yorumu ayrı gösterilir. Model hata verirse ERP ölçüleri kullanılabilir. Rol ve şirket kapsamı, toplam dışına ürün adı çıkmaması ve hata metni yalıtımı test edildi.

## R47 çalışma sonucu

**Üretim.** 100 adetlik emirde 40/35/25 mamul girişlerinin maliyetleri 840,00 / 735,01 / 525,00 TL. Kalan 151 sırasıyla 1.260,01 / 525,00 / 0,00 TL. 2.000,00 TL malzeme ve 100,01 TL 151’e alınmış ek gider toplamı korunur. Her parti ayrı lot ve fiş kullanır. Eski fişler ve 153 hesap politikası korunur. Partili yol kalite onaysız iş emirleriyle sınırlı. Fireli kısmi kapanış ve 150/152 açık.

**Stok ve izlenebilirlik.** Blokaj ürün/lot kimliğiyle tüm konumlarda uygulanır. Fiziksel bakiye korunur. Alış mal kabulü ile stok kalite kararının otomatik bağlanması, reddin ayrı tasfiyesi ve yetkili karantina transferi açık. Lot izleme yön seçimi, alış kaynağı ve açıkça kaynak çıkışa bağlı seri iadesinde net sevk gösterir. Seri bağı olmayan iadelerde net miktar boş kalır.

**Yerel yapay zekâ.** Kritik ve hareketsiz stok raporlarından şirket kapsamlı sayısal ölçüler toplanır ve ayrı model yorumu gösterilir. Modelin SQL, stok, ödeme veya muhasebe yazma yolu yoktur. Kurulu qwen2.5:1.5b ile sentetik ERP denemesinde bir ihtiyaçlı ürünün ölçüleri ve gerçek model yanıtı alındı. Ölçülen süre 4.463 ms, giriş 120 ve çıkış 120 belirteç. Model yorumu genel kaldı ve son cümle çıktı sınırında kesildi. Raporun sayıları doğrudan ERP hesaplamasıdır.

**Ölçek.** CSV’de şirket başına bir, süreç başına iki eşzamanlı dışa aktarım yuvası. 500.000 kayıt 4.100 ms’de ve kayıpsız indirildi. Örneklenen sunucu tepe belleği 152 MiB. R46 eşdeğer sentetik koşuda 4.146 ms ve 138 MiB ölçüldü. Tam tarayıcı büyük veri bellek profili ve gerçek geniş kullanıcı yükü açık.

**Teknik kabul.** R46 başlangıcı 122/122 ve R47 final 128/128 yerel test geçti. Lint, üretim derlemesi ve HTTP 1/1 başarılı. 035 → 036 sentetik göçünde eski stok kaydı korundu. Ayrı R46 kaynak kopyasında 14/14 yedek ve geri yükleme testi geçti.

**Açık işler.** 150/152, kısmi kalite ve fire, karantina aktarımı ve kalite reddinin tasfiyesi öncelikli. Satın alma sözleşmesi, kademeli onay, finans, İK ve ticaret modülleri ilerleme matrisinde. Canlı veriyle güncelleme ve tam rol kabulü yapılmadı. R23, 3001 ve işletme verisine dokunulmadı. Yeni ZIP, ara kurulum, gerçek e-belge ve ücretli servis işlemi yapılmadı.

**Chrome kabulü.** Gerekçeli lot karantinası ve serbest bırakma, yerel model kapalıyken ERP ölçülerinin gösterilmesi ve operatörün iki kısmi mamul girişiyle iş emrini kapatması başarılı. Kanıtlar `audit/evidence/r47-production.log`, `r47-stock-hold.log`, `r47-trace.log`, `r47-ai.log`, `r47-ollama.log`, `r47-acceptance.log`, `r47-chrome.log`, `r47-performance.log` ve `r47-rollback.log`.
