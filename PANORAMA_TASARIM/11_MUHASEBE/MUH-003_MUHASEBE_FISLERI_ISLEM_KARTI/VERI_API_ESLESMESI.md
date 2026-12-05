# MUH-003 · Muhasebe fişleri işlem kartı

Mevcut rota **/muhasebe/yevmiye**. Model **JournalEntry**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/muhasebe.yevmiye.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Fiş numarası | EKSİK | EKSİK |
| fiş türü | EKSİK | EKSİK |
| tarih | JournalEntry.entry_date | EKSİK |
| mali dönem | EKSİK | EKSİK |
| şirket | EKSİK | EKSİK |
| şube | EKSİK | EKSİK |
| kaynak modül | EKSİK | EKSİK |
| kaynak belge | EKSİK | EKSİK |
| açıklama | JournalEntry.description | EKSİK |
| onay ve kayıt durumu | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [correctStockDisposal](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · POST
- [listPostedStockDisposals](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · GET
