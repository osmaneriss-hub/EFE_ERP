# B11.14 — Araç yükleme manifestosu ve kapasite ön kontrolü

**Durum:** Geliştirme adayı; CI ve Panorama görsel kabulü bekleniyor.  
**Dal:** `development/panorama-ilk-toplu`  
**Tarih:** 7 Aralık 2026

## Kapsam
- Araç, sürücü, kaynak ana depo ve isteğe bağlı dağıtım rotası aynı şirket kapsamından okunur.
- Pasif/kullanıma kapalı araç, sürücü, depo veya rota reddedilir; distribütör ve rota varsayılan araç/sürücü uyumu doğrulanır.
- Manifesto satırları ürün kartının brüt ağırlık (g), en/boy/yükseklik (mm) değerlerinden hesaplanır. Eksik fiziksel ölçü varsa kapasite kontrolü atlanmaz; işlem reddedilir.
- Ağırlık (kg) ve hacim (m³) araç kartındaki kapasiteyle karşılaştırılır.
- Kaynak depodaki uygun lotlar FEFO sırasıyla ön tahsis planına yazılır; lot/SKT/seri snapshot'ı manifestoya kaydedilir.
- Manifesto `draft` durumunda oluşturulur. Bu aşama fiili stok çıkışı veya araç içi stok bakiyesi oluşturmaz; stok hareketi yalnız yükleme teyidi aşamasında yapılmalıdır.
- Sunucu fonksiyonu `dispatch:write` yetkisiyle korunur. Şirket kapsamı companyStore üzerinden sağlanır. Manifesto belge numarası için şirket bazlı benzersiz indeks eklendi.

## Değişen dosyalar
- `src/lib/vehicle-load.server.js`
- `src/lib/server-fns.js`
- `src/lib/database.server.js`
- `migrations/057_vehicle_load_manifest.sql`
- `tests/vehicle-load.test.js`
- `package.json`

## Test kapsamı
Yeni testler; belge anı snapshot, FEFO lot tahsisi, ağırlık/hacim hesabı, kapasite aşımı, eksik fiziksel ölçü, pasif sürücü ve yetersiz stok senaryolarını kapsar.
**Bu devir yazılırken test/lint/build/HTTP CI sonucu henüz doğrulanmadı. PASS iddiası yoktur.**

## Açık işler
- Manifesto oluşturma/inceleme ekranının Panorama yoğunluğunda tasarlanması ve tarayıcıda kabulü.
- Yükleme teyidinde lot bazlı kaynak stok çıkışı ve araç deposuna girişinin tek işlemde yapılması.
- Araç içi stok raporu, teslimat bazlı tüketim/iade, başarısız teslimatın araca/depoya dönüşü ve araç dönüş mutabakatı.
- Fotoğraf/imza/konum teslimat kanıtı.
- Panorama ile 1366×768, 1440×900 ve 1920×1080 görsel karşılaştırması.

## Güvenlik ve dağıtım
`main`, canlı veritabanı ve kurulum/deploy değiştirilmedi. Araç manifestosu henüz fiili stok hareketi üretmez.
