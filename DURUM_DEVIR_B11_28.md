# B11.28 — teslimat teyidi ve araç dönüş mutabakatı

## B11.28 — teslimat teyidi ve araç dönüş mutabakatı
- B11.27 CI import eksikliği saptandı; regresyon testi importu düzeltildi, yeni CI bekleniyor.
- Araç manifestolu sevklerde teslim teyidi tek seferlik hale getirildi. Başarısız teslimatta tüm sevk miktarı, kısmi teslimatta teslim edilmeyen miktar orijinal lot/seri referanslarıyla araç deposundan kaynak depoya transfer edilir; siparişin fiili teslim bakiyesi geri alınır ve manifesto tamamlanır. İrsaliye yalnız fiilen teslim edilen miktarı faturalanabilir bırakır.
- Legacy manifestosuz irsaliyelerde teyit stok hareketi yapmaz; mevcut davranış korunur. Seri numaralı ürünlerde kısmi seri birim bölünmesine izin verilmez.
- CI yeni commit için bekleniyor; canlı/main değişmedi. Panorama görsel kabulü ve gerçek senaryo testi açık.

## B11.28 CI düzeltmesi — legacy teslimat teyidi
- 6a8f7cc kabul koşusu 368 testten 367 PASS / 1 FAIL: `commercial.test.js` eski (manifestosuz) irsaliyede kısmi teyitten sonra teslim edildi teyidini tekrar işleyemedi.
- Tekrar teyit kilidi yalnız araç yükleme manifestosuna bağlı yeni akışta uygulanacak şekilde daraltıldı. Eski manifestosuz irsaliyelerin geçmiş davranışı ve teslimat geçmişi korunuyor; yeni araçlı sevklerde tek seferlik teyit kuralı devam ediyor.
- Ekran aksiyon görünürlüğü de aynı kurala bağlandı. Yeni commit için CI tekrar bekleniyor.

## B11.28 ek kontrol — seri numaralı araç yüklemesi
- Kaynak incelemesinde FEFO tahsisinin seri numarasını manifestoya yazdığı, fakat kesin depo transferi çağrısına aktarmadığı saptandı. Transfer çağrısına seri numarası eklendi; kaynak lot/seri eşleşmesi warehouseTransfer içinde doğrulanıyor.
- B11.29 için araç dönüşünde eksik/fazla, hasarlı, yakıt ve kilometre kayıtları ayrı ayrı ele alınacak; fiziksel sayım ve onay olmadan otomatik stok düzeltmesi yapılmayacak.

## B11.28 şema kontrolü
- Araçtan dönen teslim edilmeyen stok hareketinin `delivery_return_in` tipi StockMovement şemasına eklendi.
- Seri numarası, SKT ve raf konumları WarehouseTransfer şemasına eklendi; seri izlenebilirliği belge doğrulamasında kaybolmuyor.

## CI regresyon düzeltmesi
- 7 Aralık CI: 368 testten 367 PASS / 1 FAIL. `commercial.test.js` legacy irsaliyede ikinci teslimat teyidinin reddedilmesini bekliyordu. Tek-sefer teyit koruması manifestolu ve eski irsaliyeler için ortak hale getirildi; stok iade/transfer mantığı yalnız manifestolu akışta kalır.
- Lint, üretim derlemesi ve HTTP kabulü PASS; yerel testteki tek regresyon giderilmek üzere commit edildi. Yeni CI sonucu bekleniyor.

## B11.28 CI ikinci regresyon düzeltmesi
- 0052dc5 CI sonucu: 368 testten 367 PASS / 1 FAIL. Mevcut senaryo eski irsaliyede kısmi teslimat teyidinden sonra kalan teslimatın `delivered` olarak teyit edilmesine izin verilmesini, bu son teyitten sonra üçüncü teyidin reddedilmesini bekliyor.
- Koruma artık önceki sonuç `partial` ise bir tamamlayıcı teyide izin verir; `delivered` veya `failed` kesin teyidinden sonra tekrar işlemi engeller. Araç manifestolu akışın stok iade kontrolü ayrıca manifestonun durumunu denetlemeye devam eder.
- Yeni CI sonucu bekleniyor; test çalıştırılmadan PASS beyan edilmeyecek.
