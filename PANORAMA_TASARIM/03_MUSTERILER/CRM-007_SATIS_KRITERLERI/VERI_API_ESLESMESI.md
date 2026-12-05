# CRM-007 · Satış kriterleri

Mevcut rota **/cariler**. Model **Party**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/cariler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Müşteri kodu | Party.code | src/lib/catalog-fns.js#saveMasterRecord |
| Unvan | Party.legal_name | src/lib/catalog-fns.js#saveMasterRecord |
| Durum | EKSİK | EKSİK |
| Fiyat listesi | EKSİK | EKSİK |
| müşteri segmenti | EKSİK | EKSİK |
| satış kanalı | EKSİK | EKSİK |
| bölge | EKSİK | EKSİK |
| bağlı rut | EKSİK | EKSİK |
| temsilci | EKSİK | EKSİK |
| satış potansiyeli | EKSİK | EKSİK |
| satış hedefi | EKSİK | EKSİK |
| iskonto yetkisi | EKSİK | EKSİK |
| fiyat değiştirme yetkisi | EKSİK | EKSİK |
| ürün kısıtlamaları | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
