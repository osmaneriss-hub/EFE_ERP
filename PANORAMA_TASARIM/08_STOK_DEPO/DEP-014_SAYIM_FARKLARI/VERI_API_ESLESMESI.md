# DEP-014 · Sayım farkları

Mevcut rota **/stok-sayim**. Model **EKSİK**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/stok-sayim.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Ürün | EKSİK | EKSİK |
| Depo | EKSİK | EKSİK |
| Raf | EKSİK | EKSİK |
| Lot | EKSİK | EKSİK |
| Durum | EKSİK | EKSİK |

## Statik sunucu adayları

- [changeStockCount](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/stock-count-fns.js) · POST
- [getStockCounts](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/stock-count-fns.js) · GET
- [openStockCount](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/stock-count-fns.js) · POST
- [recordStockCount](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/stock-count-fns.js) · POST
