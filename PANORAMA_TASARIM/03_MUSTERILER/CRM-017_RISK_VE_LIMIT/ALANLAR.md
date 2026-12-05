# CRM-017 · Risk ve limit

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
| Bakiye | bakiye | 96 | Evet |
| Açık sipariş riski | acik_siparis_riski | 170 | Hayır |
| Vadesi geçen borç | vadesi_gecen_borc | 162 | Hayır |
| Kredi limiti | kredi_limiti | 122 | Hayır |
| Kullanılabilir limit | kullanilabilir_limit | 186 | Hayır |
