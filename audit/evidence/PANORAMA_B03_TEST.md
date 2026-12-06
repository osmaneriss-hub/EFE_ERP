# B03 — organizasyon kartları / T01

Taban 30b399316f3fe98bc6a7767011b34ca9e12cc00e; kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4. Önceki B02 CI 47701985417/job 146247870236, gerçek log okundu:
```
# tests 325
# pass 325
# fail 0
# skipped 0
Yerel testler PASS
Lint PASS
Üretim derlemesi PASS
HTTP kabulü PASS (1/1)
```
https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701985417

B03 CI https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 job 146252321040 in_progress. Üç yeni gerçek SQLite testi ve mevcut HTTP testine organizasyon yetki/izolasyon senaryosu eklendi. Sonuç bu belge yazılırken bilinmiyor. Testleri PASS sayma. Ekran/üç çözünürlük/Panorama karşılaştırması NOT_RUN.

T01 17 tasarım REFERANS.md dosyası okundu. 7 Aralık resmi sayfalar: https://yardim.univera.com.tr/Help/tr-TR/Dist.html ve https://yardim.univera.com.tr/Help/tr-TR/listid1072.html . İkinci referans banka şubesidir, işletme şubesi değildir. Şartname SHA db843e676a7023e3e9e208b23d278da096f69424 B02 tamamen okunan metinle aynı; bu tur tamamı yeniden okunmadı. Yeni organizasyon türleri özgün tasarım. 10 hedef kaynak adayı: ORG-002, ORG-003, ORG-004, ORG-005, ORG-007, ORG-009, ORG-010, ORG-013, ORG-014, ORG-016; eski rota bağlantıları: ORG-001, ORG-006, ORG-008, ORG-011, ORG-012, ORG-015; ORG-017 açık. 8 türün ortak liste/kartı, hiyerarşi, denetim geçmişi; 3 yeni test gerçek companyStore ve SQLite'ı hedefler. Kod tekilliği ve takip numarası yazma transaction içinde, DB-level indeks yok. Banka şubesinin bankası sabit; aktif bağlı şubede banka pasifleştirme engeli. Üst ad değişikliği alt kartların revision ve audit'ini günceller. Banka adı snapshot, banka adı değişirse eski şube kartı yeniden kayda kadar eski ad gösterebilir. Distribütör metin grupları ve görev tercihi bilgi amaçlı; operasyon/yetki/gönderim bağlantısı açık. Gerçek şirket/tenant, depo/temsilci ve ticari belge organizasyon ataması oluşturulmadı. Banka hesabı-şube ataması ve kimlik/izin/tedarikçi/alt bayi/vade alanları açık. Referans ekranların özgün EFE ekranıyla görsel kabulü yok. Aday SQLite 053, yeni migration yok; main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce, canlı/ara kurulum yok.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.
