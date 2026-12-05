# ALI-006 · Satın alma siparişleri

Mevcut rota **/satin-alma**. Model **PurchaseOrder**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/satin-alma.index.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Tedarikçi | EKSİK | EKSİK |
| Alıcı | EKSİK | EKSİK |
| Belge tarihi | EKSİK | EKSİK |
| Kaynak belge | EKSİK | EKSİK |
| Durum | PurchaseOrder.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [assignPurchaseBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [purchaseAction](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [receivePurchasePart](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
