# B11.29 — araç dönüş mutabakatı


## B11.29 — araç dönüş kontrolü
- Commit `e43cf388faac48a7e5749b9d047d56d2477db5c0`: `VehicleReturnCheck` şirket kapsamlı kaydı, 058 benzersiz manifesto indeksi, `recordVehicleReturn` sunucu fonksiyonu ve LOJ-012 dönüş kontrol paneli eklendi.
- Yükleme kilometresi manifesto snapshot'ına alınır. Yalnız teslimat ve araçtan kaynak depoya iade hareketleri tamamlanmış manifestoda dönüş kaydı açılır. Dönüş kilometresi geriye gidemez; hasar/bakım seçildiyse açıklama zorunludur.
- Araç deposundaki sıfır dışı lot/seri bakiyesi `review_required` olarak kaydedilir; stok otomatik düzeltilmez. Yakıt tutarı kaydı gider/muhasebe fişi değildir; `expense_posted=false`. Nakit gider bağlantısı, tahsilat ve depozito mutabakatı açık.
- B11.28 CI regresyonu: kısmi teslimattan sonra bir tamamlayıcı teslimat teyidi mümkün; final teyit sonrası tekrar engellenir.
- Yeni 057→058 yedek/geri yükleme testi eklendi. CI, lint, build, HTTP ve tarayıcı/Panorama görsel kabulü henüz NOT_RUN.

- CI 47882576004: 368 testten 367 PASS / 1 FAIL; tek fark, üçüncü teslimat teyidi testinin beklediği `yeniden teyit edilemez` hata metniydi. İş kuralı doğruydu; hata metni test/işlem diliyle uyumlu hale getirildi. Yeni CI bekleniyor.

- Ek veri bütünlüğü: dönüş sayımı lot + seri + SKT + raf bazında ham stok hareketlerini ayrı toplar; aynı lot altındaki farklı seri numaraları birleştirilmez. Hasarlı/bakım gerekli dönüşte araç durumu `maintenance` yapılır ve sonraki yükleme seçeneğinden çıkarılır.

- CI run 47883684654: 372 testten 370 PASS / 2 FAIL; lint, build ve HTTP PASS. Kök nedenler: 057→058 testinde mükerrer aynı-şirket kaydının beklenmeden eklenmesi ve ürün özellik regresyonunda eski `user_version=57` beklentisi. İkisi test beklentisi olarak 058'e göre düzeltildi; üretim iş mantığı değişmedi. Yeni CI bekleniyor.

- CI 47884179638 kök nedenleri: şirket izolasyonu testinde `other` şirketinin FK kaydı eksikti; seri stok testinde seri takip protokolüne uymayan genel lot/seri hareketi kullanılmıştı. Testler gerçek şirket ve `SER-<seri>` giriş akışına göre düzeltildi. Üretim kodunda bu iki test hatası nedeniyle değişiklik yapılmadı.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- Araç dönüş kontrolünde fark bulunan lot/seri bakiyeleri için LOJ-013 yetkili teslim alma akışı eklendi. Kullanıcı fiziki teslim teyidi ve en az 10 karakterlik gerekçe vermeden işlem yapılamaz.
- İşlem öncesi kayıtlı dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Yalnız doğrulanmış pozitif bakiyeler kaynak ana depoya normal depo transfer belgeleriyle aktarılır; transfer kimlikleri, kullanıcı, zaman ve gerekçe dönüş kontrolüne yazılır. Tekrar çalıştırma engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; bu iş kapsamında gider bağlantısı açılmadı.
- Kaynak commit: 0279f62be2dab8fa2bb4aef6c2897ce4f669fd4d. CI henüz yeni commit için tetiklenmedi; önceki run 47900440620 eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Bu nedenle test kabulü PASS değildir.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM olarak işaretlenmedi. Main/canlı/deploy korunur.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- LOJ-013 yetkili teslim alma akışı eklendi: fiziki teslim teyidi ve gerekçe zorunlu.
- Dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Doğrulanmış pozitif bakiyeler kaynak ana depoya standart transfer belgeleriyle aktarılır; transfer belgeleri, kullanıcı, zaman ve gerekçe dönüş kontrolünde saklanır. Mükerrer işlem engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; gider bağlantısı açık kalır.
- Son kaynak commit: 9906bb18bd0e19063f0e4fcc87a2cfb7ac5670aa. Önceki Actions run 47900440620, eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Yeni commit için Actions run kaydı oluşmadı; CI PASS değildir.
- Kaynak düzeltmeleri: ekran dosyasındaki literal satır sonları gerçek satır sonuna çevrildi; yeni regresyon testinin fonksiyon importu eklendi. Bunlar test kabulünün yerini tutmaz.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM değildir. Main/canlı/deploy korunur.

## B11.30 — araç dönüş stok mutabakatı (7 Aralık 2026)

- LOJ-013 yetkili teslim alma akışı eklendi: fiziki teslim teyidi sunucu tarafında da zorunlu, ayrıca en az 10 karakterlik gerekçe istenir.
- Dönüş sayımı ile canlı araç depo bakiyesi lot + SKT + raf + seri + miktar bazında birebir karşılaştırılır. Sayımdan sonra değişen, bloke edilmiş veya negatif bakiyeli stok otomatik aktarılmaz.
- Doğrulanmış pozitif bakiyeler kaynak ana depoya standart transfer belgeleriyle aktarılır; transfer belgeleri, kullanıcı, zaman ve gerekçe dönüş kontrolünde saklanır. Mükerrer işlem engellenir. Hasarlı/bakım durumundaki araç otomatik hizmete açılmaz.
- Yakıt tutarı gider/muhasebe kaydı değildir; gider bağlantısı açık kalır.
- Son kaynak commit: ee8042634b810fc642c43a08f7af8f606cb56e01. Önceki Actions run 47900440620 eski SHA 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı. Yeni commit için Actions run kaydı oluşmadı; CI PASS değildir.
- Gerçek tarayıcı/Panorama üç çözünürlük görsel kabulü NOT_RUN; ekran TAM değildir. Main/canlı/deploy korunur.

## B11.30 kabul düzeltme — 7 Aralık 2026

- Gerçek CI logunda Node modül ayracının önünde literal `\\n` bulunduğu kanıtlandı; `src/lib/vehicle-load.server.js` içinde gerçek satır sonuyla düzeltildi. Ekran JSX satır sonları da gerçek satıra çevrildi ve test importu eklendi.
- Negatif araç stok bakiyesinin mutabakatla ana depoya aktarılmaması için ek regresyon testi eklendi.
- Güncel kaynak SHA: 70d4a1231d962627af6426513149abf070e75dd0. Bu SHA için yeni Actions run görünmüyor. Son doğrulanabilir run 47903710880, eski SHA ee8042634b810fc642c43a08f7af8f606cb56e01 üzerinde FAIL; logda modül ayraç hatası saptandı. Son SHA için test/lint/build sonucu NOT_RUN, PASS iddiası yok.
- Test kodu ve ekran kaynak düzeltmeleri GitHub'da; Panorama gerçek tarayıcı karşılaştırması NOT_RUN. Main/canlı/deploy korunur.

## B11.30 — seri transfer defteri düzeltmesi (7 Aralık 2026)

- CI run 47904928068 gerçek hata kanıtı: seri numaralı kalan stok ana depoya transfer edilirken `warehouseTransfer` aynı seri numarasını transfer_out/transfer_in hareketlerine yeniden gönderiyor; `traceStockMovement` bunu mükerrer seri girişi olarak reddediyordu.
- `src/lib/operations.server.js` düzeltildi: transfer hareketlerinde seri kimliği tekrar gönderilmiyor; mevcut seri defterinden `traceStockMovement` tarafından ardışık hareket olarak devralınıyor. Transfer belgesinde seri numarası korunuyor.
- Regresyon testi ana depoda SN-R1/SN-R2 seri kimliklerinin korunmasını doğruluyor. Negatif stok mutabakatının reddi ve transfer üretmemesi de ayrı testte kapsanıyor.
- Güncel kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f. Bu düzeltmenin CI kabulü henüz alınmadı; son run 47904928068 bu düzeltmeden önce FAIL oldu. Son SHA için PASS iddiası yok.
- Main/canlı/deploy korunur; Panorama gerçek tarayıcı karşılaştırması NOT_RUN.

## B11.30 kabul sonucu — 7 Aralık 2026

- Kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f
- GitHub Actions run: 47905726372 — SUCCESS.
- Yerel test paketi: 375 PASS, 0 FAIL.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü (oturum, yetki, tekrar, izolasyon ve kaynak denetimi): 1 PASS, 0 FAIL.
- Kabul artifact: `panorama-acceptance-67547ec3cfd83d65f958cdb17bbf5f94a059f39f` (artifact ID 16097397877).
- Kapsanan kritik regresyon: araç dönüş stok mutabakatı, seri numaralarının transfer sırasında korunması ve negatif stokta aktarımın reddi.
- Bu PASS, kaynak/otomatik kabul kanıtıdır; gerçek tarayıcıda 1366×768, 1440×900, 1920×1080 ekran kontrolü ve Panorama ile görsel/işlevsel ekran karşılaştırması henüz yapılmadı. Ekran TAM olarak işaretlenmedi.
- Son dal başı (belge/CI yapılandırma güncellemeleri dahil): 9925ed4bf5c9052ca35550cd3e490e39eff09a2e. Kaynak kabul edilen SHA yukarıdaki 67547... commitidir.
- Main, canlı ve deploy değiştirilmedi.

## B11.31 — araç yakıt giderinin finansal entegrasyonu (7 Aralık 2026)

- Araç dönüş formunda yakıt tutarı girildiğinde aktif kasa/banka hesabı seçilir. Kasa/banka yazma yetkisi sunucu tarafında zorunludur; yetki yoksa UI gönderimi de engeller.
- Yakıt gideri `Expense` kaydına `transport` kategorisi ve 770 gider hesabıyla yazılır. Aynı transaction içinde kasa/banka çıkışı (`CashMovement`) ve yevmiye fişi (`JournalEntry`) oluşturulur.
- Bütçe kontrolü açıksa masraf merkezi zorunlu; merkez ve bütçe kontrolü mevcut `createExpenseImpl` akışından uygulanır. Yakıt gider fiş numarası dönüş kontrolüne bağlanır ve detay ekranında gösterilir.
- Yakıt tutarı pozitif olup hesap seçilmezse işlem hata verir; işlem transaction içinde olduğundan dönüş sayımı/odometre güncellemesi de geri alınır.
- CI run 47907890394 — SUCCESS; kaynak SHA 64993c7c05c214e273c2ee46992b60c9042e1bad. Yerel testler 376 PASS / 0 FAIL; Lint PASS; üretim derlemesi PASS; HTTP kabulü 1 PASS / 0 FAIL.
- Artifact: `panorama-acceptance-64993c7c05c214e273c2ee46992b60c9042e1bad`, ID 16099338556.
- Gerçek tarayıcı 1366×768, 1440×900, 1920×1080 ekran testleri ve Panorama ile görsel/işlevsel karşılaştırma henüz yapılmadı; ekran TAM olarak işaretlenmedi. Main/canlı/deploy korunur.
