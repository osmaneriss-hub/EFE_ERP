# MUH-025 · KDV kapanışı

Mevcut rota **/muhasebe/kdv-kapanisi**. Model **EKSİK**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/muhasebe.kdv-kapanisi.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
| Hesap kodu | EKSİK | EKSİK |
| Şirket | EKSİK | EKSİK |
| Mali dönem | EKSİK | EKSİK |
| Fiş türü | EKSİK | EKSİK |

## Statik sunucu adayları

- [getVatMonth](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · GET
- [postVatClose](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · POST
- [reopenVatClose](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/governance-fns.js) · POST
