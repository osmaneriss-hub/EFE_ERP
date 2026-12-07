# B11.30 test kanıtı — araç dönüş stok mutabakatı

- Kaynak commit: ee8042634b810fc642c43a08f7af8f606cb56e01
- CI durumu: NOT_RUN / doğrulanmadı. Run 47900440620, eski commit 22806dcc8d1ae141917f871eeae0ab3089945b31 üzerinde QUEUED kaldı; son kaynak SHA için Actions run kaydı henüz oluşmadı.
- Bu belge PASS sonucu iddia etmez.

## Test kapsamı
- Fiziki teslim teyidinin sunucu tarafında zorunlu olması
- Kayıtlı dönüş sayımı ile canlı araç depo bakiyesinin lot/seri/SKT/raf/miktar karşılaştırması
- Pozitif bakiyelerin standart transfer belgesiyle ana depoya aktarılması
- Transfer kayıtları, kullanıcı/zaman/gerekçe denetim izi
- Mükerrer mutabakat engeli
- Sayımdan sonra değişen stokta işlemin reddi ve stok hareketi oluşturmama

## Açık kabul
Tam test paketi, lint, üretim derlemesi, HTTP kabulü; 1366×768, 1440×900, 1920×1080 gerçek tarayıcı ekranları ve Panorama referans karşılaştırması.
