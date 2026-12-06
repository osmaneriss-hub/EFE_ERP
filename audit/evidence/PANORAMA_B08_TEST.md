# B08 teknik kabul adayı


## B07.1 gerçek teknik kabul
Kaynak 464e21f368109ed54f9615d2d62cc99e7f2b9c9b; run 47712453616/job 146281059655 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . Gerçek log 340/340 PASS, 0 FAIL, 0 SKIP; 053→054 test 23 ve özellik test 291 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B08 — ürün raporları, 7 Aralık 2026
Taban 9053c9db21b7232d216e24db168d4a6059a48822. URN-045 özgün EFE çözümü, URN-043 ilişkili inceleme. İki salt okunur sanal grid: şirket geneli ürün fiziksel stok defteri dengesi (mili birim işaretli toplam, hareket sayısı, son tarih, minimum/maksimum uyarısı, sıfır/negatif, kategori/marka; pasif ve hareketsiz kart dahil), şirket geneli hareket defteri (dahil başlangıç/bitiş, ürün/depo/raf/lot/seri/SKT/belge/maliyet). Admin, şirket kapsamı, filtre/sıralama/sayfa, aynı kapsam tüm CSV, mevcut kart stok/iz/maliyet ve hareket paneli. Fiziksel miktar rezervasyonlu satışa uygun stok değildir; farklı birimler toplanmaz. Güncel ad/birim tarihsel snapshot değildir; maliyet boşsa hesaplanmaz. Yeni test 341 beklenir; CI ve görsel NOT_RUN. Tarihsel stok bakiyesi, stok değerleme, satış/alış kârlılık raporları, resmi Panorama ekranı açık. Şema 054 değişmedi, ana dal/canlı korunur. Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B08_TEST.md.

Yeni SQLite test: işaretli hareket, pasif/boş kart, eşik, tarih aralığı, filtre, şirket ayrımı, CSV, yetki, geçersiz tarih reddi. Yeni sonuç henüz yok.


## B08 gerçek teknik kabul
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a; run 47713162144/job 146283322506 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . Gerçek log 341/341 PASS, 0 FAIL/SKIP; yeni test 292 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.
