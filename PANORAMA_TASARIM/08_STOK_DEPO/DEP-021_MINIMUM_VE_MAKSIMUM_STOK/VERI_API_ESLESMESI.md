# DEP-021 · Minimum ve maksimum stok

Mevcut rota **/stok-planlama**. Model **EKSİK**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/stok-planlama.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Ürün | EKSİK | EKSİK |
| Depo | EKSİK | EKSİK |
| Raf | EKSİK | EKSİK |
| Lot | EKSİK | EKSİK |
| Durum | EKSİK | EKSİK |

## Statik sunucu adayları

- [createReplenishmentRFQ](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/supplier-rfq-fns.js) · POST
- [getPurchaseBudgetCenters](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · GET
- [getReplenishmentOverview](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · GET
- [getStockAge](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · GET
