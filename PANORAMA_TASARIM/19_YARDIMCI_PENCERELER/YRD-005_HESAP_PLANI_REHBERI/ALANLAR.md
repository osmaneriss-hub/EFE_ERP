# YRD-005 · Hesap planı rehberi

## Hesap planı rehberi

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hesap kodu | hesap_kodu | 1, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Hesap kodu | Hesap kodu rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Hesap adı | hesap_adi | 1, 2 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Hesap adı | Hesap adı rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Hesap tipi | hesap_tipi | 2, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Hesap tipi | Hesap tipi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Son seviye | son_seviye | 2, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Durum | durum | 3, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Hesap kodu | hesap_kodu | 106 | Evet |
| Hesap adı | hesap_adi | 98 | Hayır |
| Hesap tipi | hesap_tipi | 106 | Hayır |
| Son seviye | son_seviye | 106 | Hayır |
| Durum | durum | 96 | Hayır |
