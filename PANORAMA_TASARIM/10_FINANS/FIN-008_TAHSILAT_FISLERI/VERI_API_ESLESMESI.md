# FIN-008 · Tahsilat fişleri

Mevcut rota **/tahsilatlar**. Model **Collection**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/tahsilatlar.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Cari | EKSİK | EKSİK |
| Hesap | EKSİK | EKSİK |
| Para birimi | EKSİK | EKSİK |
| İşlem tarihi | EKSİK | EKSİK |
| Durum | Collection.status | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
- [createCollection](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/server-fns.js) · POST
