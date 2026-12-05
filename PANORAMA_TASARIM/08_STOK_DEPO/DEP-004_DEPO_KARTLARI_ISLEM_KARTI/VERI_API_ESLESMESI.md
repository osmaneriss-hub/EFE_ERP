# DEP-004 · Depo kartları işlem kartı

Mevcut rota **/depolar**. Model **Warehouse**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/depolar.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Kod | Warehouse.code | EKSİK |
| ad | Warehouse.name | EKSİK |
| şirket | EKSİK | EKSİK |
| şube | EKSİK | EKSİK |
| depo tipi | EKSİK | EKSİK |
| sorumlu | EKSİK | EKSİK |
| adres | EKSİK | EKSİK |
| kapasite | EKSİK | EKSİK |
| raf kullanımı | EKSİK | EKSİK |
| negatif stok politikası ve durum | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
