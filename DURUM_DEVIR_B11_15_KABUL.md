# EFE ERP — B11.15 Kabul ve devir

Tarih: 7 Aralık 2026

## Kaynak
- Dal: `development/panorama-ilk-toplu`
- Ürün özellik şema beklentisi düzeltmesi: `ecd0aa4c64ceb66c4405c4c5545a5466e680eb3e`
- FEFO miktar tipi düzeltmesi: `4a1cc6e08a84b2815336f875b42e913f8a7afd80`
- Devir/CI inceleme commit'i: `7f3fc93924dd25395f38e60da51ecdf0b58238b3`

## Kabul kanıtı
GitHub Actions: [47806454346](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47806454346)  
Job: `acceptance` — **SUCCESS**

| Kontrol | Sonuç |
|---|---:|
| Yerel testler | 355 PASS / 0 FAIL |
| ESLint | PASS |
| Üretim derlemesi | PASS |
| HTTP kabulü | 1 PASS / 0 FAIL |

## Düzeltmeler
- Ürün özellik testinde şema sürümü 56 yerine migration 057 ile uyumlu 57 doğrulanıyor.
- Araç yükleme FEFO tahsis miktarı, kayıt modelinin döndürdüğü sayısal 12.5 değeriyle doğrulanıyor.
- Üretim hesaplama kodu bu iki test düzeltmesi için değiştirilmedi.

## Araç yükleme kapsamı — açık
Mevcut backend yalnızca taslak manifesto ve FEFO ön tahsis snapshot'ı oluşturuyor. Taslak manifesto fiili stok çıkışı yapmıyor. Tamamlanması gerekenler:
1. Panorama yoğunluğunda manifesto liste, filtre, detay ve oluşturma ekranı.
2. Yükleme teyidinde kaynak depodan araç deposuna lot/seri bazlı transferin tek transaction içinde yapılması.
3. Aynı manifestonun çift teyidinin idempotent engellenmesi; yetki, şirket ve depo kapsamı.
4. Teslimat bazlı satış tüketimi, eksik/başarısız teslimat, iade ve araç dönüş mutabakatı.
5. Gerçek HTTP kabulü ve tarayıcı ekran testi; 1366×768, 1440×900 ve 1920×1080 görsel kontrolü.

## Güvenlik ve dağıtım
`main`, canlı veritabanı ve dağıtım değiştirilmedi. Testler atlanmadı veya devre dışı bırakılmadı. Tarayıcı/görsel kabulü bu CI çalışmasında yer almıyor; araç yükleme modülü tamamlandı olarak işaretlenemez.
