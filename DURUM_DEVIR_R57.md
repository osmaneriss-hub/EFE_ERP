# EFE ERP R57 durum ve devir

4 Aralık 2026 · SQLite 042 · Git etiketi `r57`. Başlangıç `r56`, `6b6c3b3f36b118568b6546997a653eb1ec5f8c7f`. Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`.

POS ekranında kullanıcı TL kasa hesabını açılış nakdiyle açar. Aynı kasa veya kullanıcı için eşzamanlı ikinci oturum engellenir. Barkodla bulunan ürün, stok müsaitliği ve onay kuralları boyunca faturaya alınır. Nakit ve kart, faturaya ayrı yerel tahsilat ve yevmiye olarak kaydedilir. Satış toplamı ödeme toplamıyla eşit olmalıdır. Bağımsız yetkili asıl ödeme yöntemiyle kısmi iade yapabilir. Kapanışta faturalar, tahsilatlar, kasa hareketleri ve yevmiye doğrulanır. Sayım farkı gerekçesiyle kalıcı oturum kaydında tutulur.

Sentetik kabul 1.000 TL satışta 400 TL nakit ve 600 TL kart, 100 TL kısmi nakit iadesi, 100 TL açılışla 400 TL beklenen ve 395 TL sayılan kasa gösterdi. Fark −5 TL. Stok 20 → 10 → 11 adet, satış maliyeti 180 TL ve müşteri hesabı sıfır. Gerçek ödeme sağlayıcısına çağrı yok.

Yerel 151/151, yedek ve geçiş 21/21. Lint, üretim derlemesi, HTTP ve 17 Chrome kabul kaydı geçti. Kayıtlar `audit/evidence/r57-*` altındadır. Yetkisiz bayi kasa açamaz ve satış kullanıcısı iade yazamaz. Başka şirket veya kasa sahibinin işlemiyle satış reddedilir. Toplamı uyuşmayan ödeme ve seçilen ödeme tutarını aşan iade hiçbir kalıcı kayıt bırakmaz.

A ve D PASS, B, C, E, F, G, H, I ve J PARTIAL. H için tam iptal, aynı iadede birden fazla asıl ödeme yöntemi, kapanmış satışa başka oturumda iade ve POS kanal kârlılığı açık. 57 işlev, 27 tamamlanan, 10 kısmi, 20 açık. Yeni performans karşılaştırması yapılmadı. Tüm kabul verisi sentetik.
