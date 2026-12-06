# B06.3 kabul adayı


## B06.2 gerçek teknik kabul
Kaynak 89c707091e08330a416ec99e1273b5e020102a74; run 47709843861/job 146272710662 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Gerçek log: 337/337 yerel PASS, 0 FAIL, 0 SKIP; yeni test 288 PASS, lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B06.3 şirket geneli ürün tanım kayıtları — 7 Aralık 2026
Taban f8f9c892212c788e76da4d1a4d21f23d6a8fcb91. URN-031/032/033/034/035/040/041/042: mevcut ürün üzerinden işlem korunarak 5 gerçek alt kayıt listesi (alternatif barkod, birim, fiyat, eşdeğer, depozito/paket bileşimi) eklendi. Şirket kapsamlı SQL bağlantıları, admin, izinli kolon, sayfa, filtre, sıralama, aynı kapsam CSV; kayıp bağlantı boş gösterilir. Detay mevcut ana ürün panelini açar; yeni kayıt ürün üzerinden yapılır; seçili alt kayıt doğrudan tek tıkla düzenlenmez. Ana barkod mevcut ürün kartı alanındadır. Bileşim listesi her üç sekmede tüm iki türü gösterir. Dinamik özellikler, tam raporlar, resmi Panorama görselleri ve tarayıcı kabulü açık. 1 yeni SQLite regresyonu, beklenen 338; yeni CI NOT_RUN. Şema 053, migration yok; önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.

Yeni test: 5 gerçek kayıt türü, şirket ayrımı, yetki, sayfalama, CSV ve izinli alan. Yeni sonuç henüz doğrulanmadı.


## B06.3 gerçek teknik kabul
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47; run 47710309833/job 146274214361 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Gerçek log 338/338 PASS, 0 FAIL, 0 SKIP; yeni test 289 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.
