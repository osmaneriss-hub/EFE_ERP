# URN-002 · Ürün kartı

Mevcut rota **/urunler**. Model **Product**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/urunler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Ürün kodu | Product.code | src/lib/catalog-fns.js#saveMasterRecord |
| takip numarası | EKSİK | EKSİK |
| ürün adı | Product.name | src/lib/catalog-fns.js#saveMasterRecord |
| kısa ad | EKSİK | EKSİK |
| açıklama | Product.description | src/lib/catalog-fns.js#saveMasterRecord |
| şirket | EKSİK | EKSİK |
| distribütör | EKSİK | EKSİK |
| durum | EKSİK | EKSİK |
| onay | EKSİK | EKSİK |
| OEM kodu | EKSİK | EKSİK |
| dış sistem kodu | EKSİK | EKSİK |
| Kullanım yeri | EKSİK | EKSİK |
| Ürün görseli | EKSİK | EKSİK |
| Kategori | EKSİK | EKSİK |
| alt kategori | EKSİK | EKSİK |
| marka | EKSİK | EKSİK |
| üretici | EKSİK | EKSİK |
| ana ürün grubu | EKSİK | EKSİK |
| ek grup | EKSİK | EKSİK |
| dinamik grup | EKSİK | EKSİK |
| seviyeli gruplar | EKSİK | EKSİK |
| merkez kodu | EKSİK | EKSİK |
| özel kodlar | EKSİK | EKSİK |
| Ürün sorumlusu | EKSİK | EKSİK |
| Ürün temsilcisi | EKSİK | EKSİK |
| Alış KDV oranı | EKSİK | EKSİK |
| Satış KDV oranı | EKSİK | EKSİK |
| GTİP | EKSİK | EKSİK |
| ÖTV | EKSİK | EKSİK |
| ÖİV | EKSİK | EKSİK |
| Vergi hesaplama yöntemi | EKSİK | EKSİK |
| Maksimum iskonto tutarı | EKSİK | EKSİK |
| Maksimum iskonto oranı | EKSİK | EKSİK |
| Alış durumu | EKSİK | EKSİK |
| Satış durumu | EKSİK | EKSİK |
| Standart alış birimi | EKSİK | EKSİK |
| Standart satış birimi | EKSİK | EKSİK |
| Kampanya uygunluğu | EKSİK | EKSİK |
| En | EKSİK | EKSİK |
| boy | EKSİK | EKSİK |
| yükseklik | EKSİK | EKSİK |
| brüt ağırlık | EKSİK | EKSİK |
| net ağırlık | EKSİK | EKSİK |
| hacim | EKSİK | EKSİK |
| litre | EKSİK | EKSİK |
| ambalaj tipi | EKSİK | EKSİK |
| Seri takibi | EKSİK | EKSİK |
| seri biçimi | EKSİK | EKSİK |
| lot takibi | EKSİK | EKSİK |
| SKT takibi | EKSİK | EKSİK |
| raf ömrü | Product.shelf_life_days | EKSİK |
| negatif stok politikası | EKSİK | EKSİK |
| minimum stok | EKSİK | EKSİK |
| maksimum stok | EKSİK | EKSİK |
| güvenlik stoğu | EKSİK | EKSİK |
| Varsayılan depo | EKSİK | EKSİK |
| Varsayılan raf | EKSİK | EKSİK |
| Ana birim | EKSİK | EKSİK |
| Alternatif birimler | EKSİK | EKSİK |
| Çevrim katsayıları | EKSİK | EKSİK |
| Barkod | Product.barcode | EKSİK |
| Ağırlık | EKSİK | EKSİK |
| Paket içi adet | EKSİK | EKSİK |
| Koli içi adet | EKSİK | EKSİK |
| Palet içi koli | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
