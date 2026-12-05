# URN-006 · Vergiler

Mevcut rota **/urunler**. Model **Product**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/urunler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Ürün kodu | Product.code | src/lib/catalog-fns.js#saveMasterRecord |
| Ürün adı | Product.name | src/lib/catalog-fns.js#saveMasterRecord |
| Durum | EKSİK | EKSİK |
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

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
