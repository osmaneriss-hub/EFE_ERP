# EFE ERP R62 durum ve devir

4 Aralık 2026 · Git etiketi `r62` · SQLite 043. Başlangıç `r61`, `715a3018336c0d774cee397c6312061689e981b9`.

Çalışma alanı geçmişindeki 80 sürüm tavanı kaldırıldı. Yönetici şirket ve rol bazında bütün sürümlere ulaşabilir, numarayla arayabilir ve geçmiş sürümü yayınlayabilir.

Chrome’da 5.001 sürüm arasından son sayfadaki 1 numaralı sürüm yayınlandı ve 235 numaralı sürüm arandı. Yerel rol ve şirket ayrımı doğrulandı. Satış kullanıcısının sorgusu HTTP 403 aldı. Regresyon 156/156, HTTP, lint ve derleme geçti. Yerel paket yedek, geçiş ve geri dönüş testlerini içerir. Kanıtlar `audit/evidence/r62-*` altında. Mevcut şirket, rol ve sürüm birincil anahtarı kullanıldı.

57 ana işlev, 31 tamamlanan, 8 kısmi, 18 açık. A, B, D, H PASS. C, E, F, G, I, J PARTIAL. Teklif, satış ve alış formlarında kalan 500 kayıt sınırları ve üretim yeniden işleme kapsamı açık.
