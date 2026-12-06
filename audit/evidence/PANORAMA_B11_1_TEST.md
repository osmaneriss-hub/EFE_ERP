# B11.1 — rapor regresyonu ve kabul kaydı


## B11.1 — rapor bütünlüğü ve regresyon onarımı (7 Aralık 2026)
Taban `5ed49e745e858974a72bf39ed64d387a29a95a03`. B11 gerçek kabul run 47717651004/job 146297617258: 345/345 PASS, 0 FAIL/SKIP; lint, build ve HTTP 1/1 PASS. Kaynak https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717651004 . B11.1 adayı: ürün net performansının 32'yi aşan yetkili kolonları için CSV sınırı yalnız ProductInvoiceSummaryReport kapsamında 64'e kadar açıldı; tüm diğer ekranlarda 32, 12 KB istek sınırı, şirket/rol, izinli kolon ve mükerrer kolon reddi korundu. Ürün hareket defteri tarihsiz, tek sınır veya iki sınırla açılır; Detay paneli geri getirildi. Ürün özetine veri durumu/etkinlik kolonları eklendi. Gerçek HTTP geniş CSV başlıkları, şirket izolasyonu, yetki ve yasak/mükerrer kolon testleri ile brüt-iptal-net mutabakat doğrulaması eklendi. Yeni CI NOT_RUN; önceki PASS yeni kaynağa aktarılmaz. Şema 054 değişmedi. Main/canlı veriye dokunulmadı, ara kurulum yok. Görsel kabul ve resmi Panorama eşleşmesi DOĞRULANAMADI (1366×768, 1440×900, 1920×1080 NOT_RUN); kapsam 60/446 kısmi, kesin 0 yeniden sayılmadı. Sıradaki görev: yeni CI sonucunu doğrula, ardından dönem/grup raporları ve gerçek ekran kabulü. Ayrıntı audit/evidence/PANORAMA_B11_1_TEST.md.

## Kabul kontrolü
- Geniş ürün raporu gerçek HTTP CSV: NOT_RUN (yeni test).
- Brüt / iptal / net miktar, TL ve maliyet: NOT_RUN (ek doğrulama).
- Tarihsiz ve tek sınır hareket ekranı, detay paneli: kod değişti; tarayıcı kabulü NOT_RUN.
- Resmi URN-045 görseli doğrulanamadı; eşdeğerlik TAM değil.
- AGENTS.md SHA 3aeb18aeadfd29b5c69b0562f021dbdf69f92244; ana şartname SHA db843e676a7023e3e9e208b23d278da096f69424 (önceki turdan değişmedi).
