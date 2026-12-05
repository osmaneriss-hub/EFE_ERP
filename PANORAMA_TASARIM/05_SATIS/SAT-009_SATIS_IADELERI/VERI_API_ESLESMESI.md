# SAT-009 · Satış iadeleri

Mevcut rota **/iadeler**. Model **SalesReturn**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/iadeler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Cari | EKSİK | EKSİK |
| Satış temsilcisi | EKSİK | EKSİK |
| Belge tarihi | EKSİK | EKSİK |
| Kaynak belge | EKSİK | EKSİK |
| Durum | SalesReturn.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [correctSalesReturn](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [matchLegacyReturn](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [refundAccounts](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · GET
