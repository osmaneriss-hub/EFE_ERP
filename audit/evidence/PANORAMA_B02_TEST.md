# B02 — ilk tam CI sonucu ve onarım adayı

İlk gerçek CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47700655531 ; job 146243703437; commit 94498ea8ebf27e23ee5cc342d8cedf6ebca2a298. 6 Aralık 2026 20:57 UTC (7 Aralık Türkiye yerel gece öncesi). GitHub API job logu okundu.

```
# tests 322
# pass 297
# fail 25
# cancelled 0
# skipped 0
# todo 0
# duration_ms 60998.613525
✖ 5 problems (5 errors, 0 warnings)
Yerel testler FAIL
Lint FAIL
Üretim derlemesi PASS
HTTP kabulü PASS (1/1)
```

25 hata: backup.test.js 22 (21 doğrudan 53 !== 43 ve 1 yanlış hedefli güncelleme provası), commercial.test.js 4366 (admin aktörle aynı şirket belgesinin yok sayılması beklenmiş; testin varsayılan aktörü admin), deposit-draft-amounts.test.js ve deposit-draft-trade.test.js (fixture CatalogDefinition.filter eksik). Lint: panorama-screen-seed.mjs process ve console no-undef toplam 4; DepositReturnDraftScreen.jsx boş catch 1. Kurulum npm ci ve artifact upload başarılı. Yeni fixture sürüm hedefi açıkça 53; tarihsel kaynak sürümleri ve yanlış hedef geri dönüş testi korunuyor (54). İlişki testi admin erişimini, satış yetkisizliğini, diğer şirket yokluğunu ayrı test eder. İki fixture boş hareket tipi tanımı listesi döndürür; gerçek doğrulama gevşetilmedi. Lint düzeltmeleri açık Node importları ve catch açıklaması.

Onarım commit: c4a46e24123406cc0f5f938ea407c738814b05f6. GitHub run 47701697012 son kontrolde in_progress. Yeni kaynak commit: e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353. 16 standart liste profiline 1–5 ortak koşul, liste/CSV aynı SQL; rol alanları ve sahiplik korunur, özel pageReader'lar kapsam dışıdır. İlişkili kayıt özetleri önceki özel projection ile korunur. 3 yeni test: birleşik boolean/metin, sahiplik ve sayısal aralık/izinli export, kayıtlı görünüm. Henüz çalıştırılmadı; PASS sayılmaz. Önceki 7 hedefli test ve ilk tam CI sonuçları ayrı tutulur. Yeni UI, tam build/lint/HTTP ve gerçek ekran kabulü bu commit için NOT_RUN. 25 bölüm şartname tamamen okundu, resmi web görselleri yeniden açılmadı. Aday 053, main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce; canlı veri ve ara kurulum yok.

## B02 — onarımın gerçek kabul sonucu (7 Aralık 2026)

Onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6: GitHub Actions run 47701697012, job 146246961963. Gerçek job logu doğrulandı: 322 test, 322 PASS, 0 FAIL, 0 SKIP; lint PASS; üretim derlemesi PASS; HTTP 1/1 PASS. 25 önceki test hatası ve 5 lint hatası yeniden çalıştırmada giderilmiş olarak doğrulandı. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701697012 . Bu sonuç onarım commitine aittir; sonraki 16 profil filtre genişletmesi ve 3 yeni test için aynı PASS iddia edilmez. Yeni kaynak/devir commit 84c55bf1ab8cdfc5d4903866ece7ffabe30cdaeb CI sorgusu: [{"id":47701985417,"status":"in_progress","conclusion":null}]. Görsel kabul NOT_RUN. Ana dal/canlı korunur.
