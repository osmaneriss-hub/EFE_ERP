# MUH-002 · Muhasebe fişleri

Mevcut rota **/muhasebe/yevmiye**. Model **JournalEntry**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/muhasebe.yevmiye.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Hesap kodu | EKSİK | EKSİK |
| Şirket | EKSİK | EKSİK |
| Mali dönem | EKSİK | EKSİK |
| Fiş türü | EKSİK | EKSİK |
| Durum | JournalEntry.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [correctStockDisposal](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · POST
- [listPostedStockDisposals](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · GET
