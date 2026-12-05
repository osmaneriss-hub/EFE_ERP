# CRM-004 · Mali bilgiler

Mevcut rota **/cariler**. Model **Party**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/cariler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Müşteri kodu | Party.code | src/lib/catalog-fns.js#saveMasterRecord |
| Unvan | Party.legal_name | src/lib/catalog-fns.js#saveMasterRecord |
| Durum | EKSİK | EKSİK |
| Vergi dairesi | EKSİK | EKSİK |
| VKN | EKSİK | EKSİK |
| TCKN | EKSİK | EKSİK |
| mükellefiyet tipi | EKSİK | EKSİK |
| cari muhasebe hesabı | EKSİK | EKSİK |
| döviz türü | EKSİK | EKSİK |
| ödeme şekli | EKSİK | EKSİK |
| izin verilen ödeme yöntemleri | EKSİK | EKSİK |
| vade | Party.payment_term_days | EKSİK |
| çek vadesi | EKSİK | EKSİK |
| kredi limitleri | EKSİK | EKSİK |
| çek/senet risk katsayıları | EKSİK | EKSİK |
| standart iskonto | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET
