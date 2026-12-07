# B11.30 test kanıtı — araç dönüş stok mutabakatı

- Kabul edilen kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f
- GitHub Actions run: 47905726372 — SUCCESS
- Yerel testler: 375 PASS, 0 FAIL
- Lint: PASS
- Üretim derlemesi: PASS
- HTTP kabulü: 1 PASS, 0 FAIL
- Artifact adı: `panorama-acceptance-67547ec3cfd83d65f958cdb17bbf5f94a059f39f`
- Artifact ID: 16097397877

## Kapsam
- Fiziki teslim teyidinin sunucu tarafında zorunlu olması
- Kayıtlı dönüş sayımı ile canlı araç depo bakiyesinin lot/seri/SKT/raf/miktar karşılaştırması
- Pozitif bakiyelerin standart transfer belgesiyle ana depoya aktarılması
- Transfer kayıtları, kullanıcı/zaman/gerekçe denetim izi
- Mükerrer mutabakat engeli
- Sayımdan sonra değişen stokta işlemin reddi ve stok hareketi oluşturmama
- Seri kimliğinin transfer sırasında defterde korunması
- Negatif bakiyeli stok mutabakatının reddedilmesi ve transfer üretmemesi

## Henüz yapılmayan kabul
Gerçek tarayıcıda 1366×768, 1440×900, 1920×1080 ekran doğrulaması ve Panorama referans ekranlarıyla piksel/alan/işlev karşılaştırması.
