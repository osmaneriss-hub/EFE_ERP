# Aşama 44 — üretici kapsamı ve sevk tarihi

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`. Node v22.16.0, izole /tmp/efe-a44.Q8vqTx; komut: node --disable-warning=ExperimentalWarning --test tests/deposit-draft-manufacturer.test.js.

```
ok 1 - optional shipping date rejects impossible dates
ok 2 - manufacturer canonical snapshot and product membership
ok 3 - SQLite manufacturer scope rejects foreign and inactive records
1..3
# tests 3
# suites 0
# pass 3
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 194.757905
```

Yerel git hash-object ve GitHub blob SHA eşleşti:
- d1949e30a29019ebebb5b8b4ef8c4633268d10c2 src/lib/deposit-draft-manufacturer.js
- 4d0699763dd7521342c3b4fdcc350167e92d4509 tests/deposit-draft-manufacturer.test.js

SHA_MATCH=2/2. SQLite testi minimal sentetik records tablosunda aktif üretici, yanlış şirket, yanlış tür ve pasif kayıt sınamasıdır. İki diğer test saf ve fixture. Ürün rehberi, hızlı giriş, depo ithali, gerçek companyStore yazma ve React bağlantısı kaynak düzeyinde, doğrudan entegrasyon testi yapılmadı.

Resmi kılavuz https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html 06.12.2026 yeniden açıldı; üretici kodu ve sevk tarihi alanı doğrulandı. Kararlar: isteğe bağlı üretici, etkin manufacturer türü; seçimde ürün rehberi, hızlı kod, depo ürünleri ve kaydetme kapsamı eşleşmeli. Satır varken üretici değişimi/temizleme UI'da engelli, satırlar sessiz silinmez. Sevk tarihi isteğe bağlı, geçersiz takvim günü reddedilir; belgeler arası tarih sırası ve otomatik sevk hareketi icat edilmez. Mevcut taslak niteliği korunur. Banka ana kartı ve hiyerarşisi bu aşamada yapılmadı.

## Ayrı hedef simülasyonu

Kullanıcının talebiyle 15 örnek menü içeren EFE_ERP_HEDEF_SIMULASYON.html yerel üretildi. Chromium 1440×900, Playwright set_content ile temel arama, menü, ilgili belge navigasyonu ve yeni örnek kayıt testi PASS; JS hata sayısı 0. İlk file:// yükleme ortam tarafından ERR_BLOCKED_BY_ADMINISTRATOR ile engellendi, üretilen HTML doğrudan tarayıcı içeriği olarak test edildi. Ürün/cari/fatura simülasyon ekranları alındı. Bu prototip sentetik ve oturum içi; gerçek veri tabanı, stok veya mali hareketi yok. Görseller gerçek EFE ERP/Panorama kabulü sayılmaz. HTML ve PNG bu sohbet tesliminde ayrı; GitHub kaynak koduna prototip karıştırılmadı.

NOT_RUN: bütün önceki testler, tam store/işlem/şirket izolasyonu, HTTP, JSX, build, lint, gerçek ERP Chrome, 3 çözünürlük, resmi ekran karşılaştırması. Ana şartnamenin tamamı bu tur yeniden okunmadı. Aday 053, yeni migration yok. Main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce doğrulandı. Canlı veri ve ara kurulum yok.
