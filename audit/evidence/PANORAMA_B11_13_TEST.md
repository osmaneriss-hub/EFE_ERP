# Panorama B11.13 kabul kanıtı — sevk sonrası teslimat teyidi ve geçmişi

Tarih: 7 Aralık 2026
Kaynak commit: c59d384a72de96497627510e73f0230dbbbc167e
CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47801629858
Artifact: https://github.com/actions/runs/47801629858/artifacts/16051556284
Artifact SHA-256: 78858fbba925ac3b7f1ae909f3acb62d5eedb4f1904cfc9f73e3bcc481be7087

## Uygulanan
- Stok çıkışı ve irsaliye oluşturulması artık teslimatın fiziksel olarak tamamlandığı anlamına gelmez; ilk sonuç `in_transit` olarak kaydedilir.
- İrsaliye ekranında ayrı teslimat sonucu, teslim alan kişi ve teyit zamanı gösterilir.
- Yetkili kullanıcı “Teslim edildi”, “Kısmi teslimat” veya “Teslim edilemedi” işlemi yapabilir.
- Teslim edildi/kısmi teslimatta teslim alan kişi zorunludur. Kısmi/başarısız teslimatta açıklama zorunludur.
- Server-side `dispatch:write` yetkisi ve doğrulama uygulanır.
- Her teyit, zaman damgası, sonuç, teslim alan, açıklama ve actor_id ile delivery_history dizisine eklenir; geçmiş 1.000 kayıtla sınırlandırılır. Sonuç delivered olduktan sonra yeniden teyit engellenir.
- Kısmi teslimattan sonra tam teslimat teyidi yapılabilir. İrsaliye/fatura stok muhasebe statüleriyle teslimat sonucu birbirinden ayrıdır.

## Gerçek CI kabulü
- Yerel testler: 352/352 PASS, 0 FAIL, 0 SKIP.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü: 1/1 PASS.
- Workflow run 47801629858: success; artifact yüklendi.

## Açık kapsam / sınırlar
- Fotoğraf/imza/konum gibi teslimat kanıtı yükleme alanı henüz yok.
- Başarısız veya kısmi teslimat, araç stoğunu/depoya iade stok hareketini otomatik oluşturmaz; ayrı ters sevk/araç dönüş mutabakatı gerekir.
- Teslimat geçmişi JSON olay dizisi olarak tutulur; ayrı, filtrelenebilir teslimat hareketleri ekranı henüz yok.
- Panorama resmi ekran görseli ile EFE ekranının üç çözünürlükte yan yana karşılaştırması NOT_RUN. Ekran TAM/PASS ilan edilmez.
- Main/canlı/deploy değiştirilmedi.
