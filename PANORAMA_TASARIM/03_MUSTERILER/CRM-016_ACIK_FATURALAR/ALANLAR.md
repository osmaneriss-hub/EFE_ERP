# CRM-016 · Açık faturalar

## Kart bağlamı

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Müşteri kodu | musteri_kodu | 1, 1 | 1/2 × 30 px | string | rehber | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Müşteri kodu | Müşteri kodu rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | Party.code | src/lib/catalog-fns.js#saveMasterRecord | — |
| Unvan | unvan | 1, 2 | 1/2 × 30 px | string | giriş | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | Şema tipi kontrolü | DOĞRULANAMADI | Party.legal_name | src/lib/catalog-fns.js#saveMasterRecord | — |
| Durum | durum | 2, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Fatura | fatura | 96 | Evet |
| Tarih | tarih | 96 | Hayır |
| Vade | vade | 96 | Hayır |
| Toplam | toplam | 96 | Hayır |
| Tahsil edilen | tahsil_edilen | 130 | Hayır |
| Kalan | kalan | 96 | Hayır |
