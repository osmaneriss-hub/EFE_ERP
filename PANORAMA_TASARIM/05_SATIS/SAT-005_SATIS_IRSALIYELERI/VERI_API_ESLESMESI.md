# SAT-005 · Satış irsaliyeleri

Mevcut rota **/irsaliye**. Model **DeliveryNote**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/irsaliye.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Cari | EKSİK | EKSİK |
| Satış temsilcisi | EKSİK | EKSİK |
| Belge tarihi | EKSİK | EKSİK |
| Kaynak belge | EKSİK | EKSİK |
| Durum | DeliveryNote.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [createEDoc](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [invoiceDispatch](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
