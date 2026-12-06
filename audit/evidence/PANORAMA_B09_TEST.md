# B09 teknik kabul adayı


## B08 gerçek teknik kabul
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a; run 47713162144/job 146283322506 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . Gerçek log 341/341 PASS, 0 FAIL/SKIP; yeni test 292 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Taban 6408cae658ea743eb96b3581ca63211dbc40fa11. URN-045: salt okunur ProductPeriodReport, iki tarih zorunlu; açılış < başlangıç, dönem iki sınır dahil, kapanış <= bitiş. İşaretli hareket, giriş/pozitif sunulan çıkış, kapanış; BigInt sabit nokta dönüşümleri ve SQL tam sayı toplamları, taşma hatası kapalı; kayıtlı signed total_cost kuruş toplamı, eksik maliyet ilgili tutarı NULL bırakır, geçersiz/boş tarih sayılır ve tutar güvenilmez (miktar yalnız bilinen tarih). Aktif/pasif, sıfır, şirket/admin, filtre/sayfa/sıralama, tarih kolonları dahil bütün eşleşmeler CSV. Güncel kart birimi/tanımı; geçmiş kart snapshot, finansal değerleme, tarihsel karantina/rezervasyon, kârlılık değil. Resmi Panorama ekranı DOĞRULANAMADI; özgün çözüm, gerçek görsel NOT_RUN. Yeni test 342 beklenir; CI NOT_RUN. Şema 054 değişmedi. Main/canlı korunur, ara kurulum yok; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B09_TEST.md.

Yeni SQLite regresyon: açılış, giriş, çıkış, kapanış, gelecekteki hareket hariç, eksik tutar, belirsiz tarih, pasif/sıfır, şirket ayrımı, filtreli CSV ve tarih/rol reddi. Yeni sonuç henüz yok.


## B09 gerçek teknik kabul
Kaynak a4eb5b7cab0effde473601d4d759788487544824; run 47713512914/job 146284451931 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . Gerçek log 342/342 PASS, 0 FAIL/SKIP; yeni test 293 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.
