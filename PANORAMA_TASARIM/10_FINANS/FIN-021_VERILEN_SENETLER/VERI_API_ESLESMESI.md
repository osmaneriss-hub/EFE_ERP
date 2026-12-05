# FIN-021 · Verilen senetler

Mevcut rota **/cek-senet**. Model **Cheque**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/cek-senet.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Cari | EKSİK | EKSİK |
| Hesap | EKSİK | EKSİK |
| Para birimi | EKSİK | EKSİK |
| İşlem tarihi | EKSİK | EKSİK |
| Durum | Cheque.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [chequeAction](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
- [createCheque](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
