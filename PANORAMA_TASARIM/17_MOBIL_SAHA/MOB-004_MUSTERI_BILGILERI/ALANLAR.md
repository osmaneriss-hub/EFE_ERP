# MOB-004 · Müşteri bilgileri

## Saha işlemi

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Müşteri | musteri | 1, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Müşteri | Müşteri rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Rut | rut | 1, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| İşlem tarihi | islem_tarihi | 2, 1 | 1/2 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Senkron durumu | senkron_durumu | 2, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Müşteri bilgileri sonucu | musteri_bilgileri_sonucu | 3, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Müşteri bilgileri sonucu | Müşteri bilgileri sonucu rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Kayıt kodu | kayit_kodu | 106 | Evet |
| Müşteri | musteri | 96 | Hayır |
| İşlem | islem | 96 | Hayır |
| Senkron durumu | senkron_durumu | 138 | Hayır |
