# CRM-002 · Müşteri kartı

Mevcut rota **/cariler**. Model **Party**. Statik kaynak eşleşmesi, işlev kabulü yapılmadı.

[Rota kaynağı](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/cariler.jsx)

| Alan | Şema | Sunucu |
| --- | --- | --- |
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
| İlgili kişiler | EKSİK | EKSİK |
| telefonlar | EKSİK | EKSİK |
| e-posta | EKSİK | EKSİK |
| web adresi | EKSİK | EKSİK |
| ülke | EKSİK | EKSİK |
| il | EKSİK | EKSİK |
| ilçe | EKSİK | EKSİK |
| mahalle | EKSİK | EKSİK |
| açık adres ve posta kodu | EKSİK | EKSİK |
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
| Fiyat listesi | EKSİK | EKSİK |
| müşteri segmenti | EKSİK | EKSİK |
| satış kanalı | EKSİK | EKSİK |
| bölge | EKSİK | EKSİK |
| bağlı rut | EKSİK | EKSİK |
| temsilci | EKSİK | EKSİK |
| satış potansiyeli | EKSİK | EKSİK |
| satış hedefi | EKSİK | EKSİK |
| iskonto yetkisi | EKSİK | EKSİK |
| fiyat değiştirme yetkisi | EKSİK | EKSİK |
| ürün kısıtlamaları | EKSİK | EKSİK |
| Teslimat şekli | EKSİK | EKSİK |
| sevk adresleri | EKSİK | EKSİK |
| teslimat günleri | EKSİK | EKSİK |
| teslimat sırası | EKSİK | EKSİK |
| ziyaret sıklığı | EKSİK | EKSİK |
| ziyaret süresi | EKSİK | EKSİK |
| ziyaret saat aralığı ve izinli konum bilgisi | EKSİK | EKSİK |
| E-fatura bilgileri | EKSİK | EKSİK |
| merkeze faturalama | EKSİK | EKSİK |
| mağazaya teslimat | EKSİK | EKSİK |
| sipariş birleştirme | EKSİK | EKSİK |
| irsaliye tipi | EKSİK | EKSİK |
| iade kontrolü | EKSİK | EKSİK |
| risk kontrolü | EKSİK | EKSİK |
| sevkiyat engeli ve kredi kontrolü | EKSİK | EKSİK |

## Statik sunucu adayları

- [listRecords](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/lib/catalog-fns.js) · GET

Dinamik cari ayrıntı rotası [/cariler/$partyId](https://github.com/osmaneriss-hub/EFE_ERP/blob/74af63f32fd770225e3213bbb28c665e8417c290/src/routes/_authed/cariler_.$partyId.jsx).
