# BTC-004 · Masraf merkezi bütçeleri

Mevcut rota **/butce-kontrol**. Model **EKSİK**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/butce-kontrol.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Bütçe dönemi | EKSİK | EKSİK |
| Masraf merkezi | EKSİK | EKSİK |
| Para birimi | EKSİK | EKSİK |
| Tutar | EKSİK | EKSİK |
| Durum | EKSİK | EKSİK |

## Statik sunucu adayları

- [assignBudgetLine](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [changeBudgetPeriod](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [changeExpenseBudgetPolicy](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [changePurchaseBudgetPolicy](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [createBudgetDimension](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [decideBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [explainBudgetWithAi](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [getAnnualBudgetReport](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · GET
- [getBudgetReport](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · GET
- [getCashBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · GET
- [getRevenueBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · GET
- [proposeBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [proposeCashBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
- [proposeRevenueBudget](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/budget-fns.js) · POST
