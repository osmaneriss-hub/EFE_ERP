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
