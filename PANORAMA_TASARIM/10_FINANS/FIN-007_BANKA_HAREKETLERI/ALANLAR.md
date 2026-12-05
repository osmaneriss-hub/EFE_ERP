# FIN-007 · Banka hareketleri

## Filtreler

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cari | cari | 1, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Hesap | hesap | 1, 2 | 1/2 × 30 px | string | rehber | Hayır | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Hesap | Hesap rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | CashMovement.account_name | EKSİK | — |
| Para birimi | para_birimi | 2, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Para birimi | Para birimi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| İşlem tarihi | islem_tarihi | 2, 2 | 1/2 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Durum | durum | 3, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Hesap | hesap | 96 | Evet |
| Tarih | tarih | 96 | Hayır |
| Yön | yon | 96 | Hayır |
| Açıklama | aciklama | 96 | Hayır |
