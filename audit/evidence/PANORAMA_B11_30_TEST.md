# B11.30 test kanıtı — araç dönüş stok mutabakatı

- Kaynak commit: 9906bb18bd0e19063f0e4fcc87a2cfb7ac5670aa
- CI durumu: NOT_RUN / doğrulanmadı. Run 47900440620, eski commit 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı; son kaynak SHA için Actions run kaydı henüz oluşmadı.
- Bu belge PASS sonucu iddia etmez.

## Test kapsamı
- Fiziki teslim teyidi ve gerekçe zorunluluğu
- Kayıtlı dönüş sayımı ile canlı araç depo bakiyesinin lot/seri/SKT/raf/miktar karşılaştırması
- Pozitif bakiyelerin standart depo transfer belgesiyle ana depoya aktarılması
- Transfer kayıtları, kullanıcı/zaman/gerekçe denetim izi
- Mükerrer mutabakat engeli
- Sayımdan sonra değişen stokta işlemin reddi ve stok hareketi oluşturmama

## Açık kabul
Tam test paketi, lint, üretim derlemesi, HTTP kabulü; 1366×768, 1440×900, 1920×1080 gerçek tarayıcı ekranları ve Panorama referans karşılaştırması.
