# DEP-002 · Stok durumları işlem kartı

Mevcut rota **/stok**. Model **EKSİK**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/stok.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Ürün | EKSİK | EKSİK |
| Marka/Mevsim | EKSİK | EKSİK |
| Marka/Grup | EKSİK | EKSİK |
| Stok | EKSİK | EKSİK |
| İsk 1/2/3/4/5 | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [getStockLots](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · GET
- [postStock](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
