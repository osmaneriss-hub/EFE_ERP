# CRM-003 · Genel bilgiler

Mevcut rota **/cariler**. Model **Party**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/cariler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Müşteri kodu | Party.code | src/lib/catalog-fns.js#saveMasterRecord |
| Unvan | Party.legal_name | src/lib/catalog-fns.js#saveMasterRecord |
| Durum | EKSİK | EKSİK |
| Müşteri kodu | Party.code | src/lib/catalog-fns.js#saveMasterRecord |
| unvan | Party.legal_name | src/lib/catalog-fns.js#saveMasterRecord |
| kısa ad | EKSİK | EKSİK |
| şirket | EKSİK | EKSİK |
| distribütör | EKSİK | EKSİK |
| müşteri tipi | EKSİK | EKSİK |
| aktiflik | EKSİK | EKSİK |
| onay | EKSİK | EKSİK |
| müşteri grubu | EKSİK | EKSİK |
| satış kanalı | EKSİK | EKSİK |
| bölge | EKSİK | EKSİK |
| satış temsilcisi | EKSİK | EKSİK |
| sorumlu yönetici | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
