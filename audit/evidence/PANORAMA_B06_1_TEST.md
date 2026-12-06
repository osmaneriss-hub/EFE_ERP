# B06.1 — aday kabul kaydı


## B06.1 — Ürün bileşim bütünlüğü adayı (7 Aralık 2026)

Taban `7e21bfbcc8f3a707b7d955f7cebc943b427b62f9`; dal `development/panorama-ilk-toplu`. B05 gerçek CI 334/334, lint/build/HTTP PASS. B06.1: bağlı karma koli/depozito tanımları varken temel birim değişikliği (pasif tarihçe dahil) engellenir; etkin kesirli bileşen miktarı zorunlu seri takibine geçişi engeller. Şirket kapsamı mevcut store üzerinden korunur; kaynak ilişki satırları değiştirilmez. İki yeni SQLite regresyon senaryosu mevcut test dosyasına eklendi. B06.1 CI ve görsel kabul NOT_RUN; beklenen yerel 336, kesin ekran tamam sayısı artmadı. Şema 053, migration yok, main ve canlı veri korunur, ara kurulum yok. Resmi referans https://yardim.univera.com.tr/Help/tr-TR/Urun.html ürün tipi, birim, karma koli ve depozito işlevlerini doğrular; bu bütünlük kilitleri EFE'nin özgün güvenli tasarım kararıdır. B06'nın barkod/ambalaj, ürün özellik/eşdeğer, demirbaş/hizmet/rakip, fiyat ve rapor kapsamı halen açık; mevcut modüllerle ekran bazında karşılaştırılacak. Kanıt: audit/evidence/PANORAMA_B06_1_TEST.md.

Testler: product-identity.test.js / iki yönlü birim kilidi, pasif ilişki, ilgisiz ürün, şirket izolasyonu, kesirli seri geçişi, geçerli tam sayı geçişi ve reddedilen işlemde kayıtların korunması. Gerçek B06.1 logu henüz yok; PASS yazılmadı.


## B06.1 gerçek kabul — 7 Aralık 2026
Kaynak f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; run 47708875989/job 146269639360: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Gerçek job logu: 336/336 yerel PASS, 0 FAIL, 0 SKIP, yeni testler 291–292 PASS; lint/build/HTTP 1/1 PASS. Ekran ve görsel NOT_RUN.
