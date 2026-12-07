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
