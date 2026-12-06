# B07 kabul adayı


## B06.3 gerçek teknik kabul
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47; run 47710309833/job 146274214361 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Gerçek log 338/338 PASS, 0 FAIL, 0 SKIP; yeni test 289 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Taban b35afef8a83ec692927b2a9c06fd21daec541010. URN-018/039 ve şartname 18: 6 veri tipi, ayrı tanım/değer, yönetici yetkisi, şirket kapsamı, gerekçe/denetim, seçenek ve tür koruması, ürün kartı sayfalı değer paneli, şirket geneli filtre/sıralama/CSV. Migration 054, iki benzersiz indeks ve tanım lookup; mevcut kayıtlar değiştirilmez. İsteğe bağlı özellik, zorunluluk/otomatik iş kuralı/diğer modül entegrasyonu henüz yok; tanım seçenekleri değer varsa değişmez, pasif değer tarihçede kalır, referans yalnız ürün. Yeni test adayı 339, CI/görsel NOT_RUN. Panorama özel ekranı doğrulanamadı; özgün şartname çözümü. Main ve canlı korunur, kurulum yok. Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B07_TEST.md.

Yeni SQLite testi altı tip, hatalı değer, şirket ayrımı, pasif tarihçe, filtre/CSV, denetim ve 054 migration. Çalıştırılmadı.


## B07.1 — 7 Aralık 2026: başarısız kabul onarımı
B07 kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932; run 47710798642/job 146275744934 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710798642 . Gerçek log: 339 yerel, 316 PASS, 23 FAIL, 0 SKIP; lint/build/HTTP 1/1 PASS; genel FAIL. Kök neden 22 yedek/restore ve güncelleme provasında ortak CURRENT_SCHEMA=53 (054 migration ile uyuşmuyor); 1 özellik testinde yanlış varsayılan sortKey=code (ProductAttributeValue için attribute_code geçerli). B07.1: ortak beklenen şema 54; diğer doğrulamalar ve yanlış hedef reddi korunur; yabancı şirket boş liste testinde izinli sortKey, yetkisiz kolon reddi değişmez. Yeni 053→054 gerçek yedek/geri yükleme regresyonu: eski kayıt/audit aynı, kaynak ve yedek 053, hedef 054, benzersiz tanım ve ürün-değer çifti, şirket ayrımı. Beklenen 340 test, yeni CI NOT_RUN. Üretim kodu/migration değiştirilmedi; main ve canlı korunur; ürün raporlarına geçiş kabul sonrasına bırakıldı. Görsel NOT_RUN. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.
