# ALI-011 · Alış faturaları

Mevcut rota **/satin-alma/faturalar**. Model **PurchaseInvoice**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/satin-alma.faturalar.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Tedarikçi | EKSİK | EKSİK |
| Alıcı | EKSİK | EKSİK |
| Belge tarihi | EKSİK | EKSİK |
| Kaynak belge | EKSİK | EKSİK |
| Durum | PurchaseInvoice.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [payPurchaseInvoice](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [returnPurchaseInvoice](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
