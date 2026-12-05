# ALI-013 · Alış iadeleri

Mevcut rota **/satin-alma/iadeler**. Model **PurchaseReturn**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/satin-alma.iadeler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Tedarikçi | EKSİK | EKSİK |
| Alıcı | EKSİK | EKSİK |
| Belge tarihi | EKSİK | EKSİK |
| Kaynak belge | EKSİK | EKSİK |
| Durum | PurchaseReturn.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [settlePurchaseReturn](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
