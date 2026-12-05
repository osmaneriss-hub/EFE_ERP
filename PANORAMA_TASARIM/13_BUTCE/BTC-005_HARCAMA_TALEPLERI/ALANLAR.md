# BTC-005 · Harcama talepleri

## Filtreler

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bütçe dönemi | butce_donemi | 1, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Masraf merkezi | masraf_merkezi | 1, 2 | 1/2 × 30 px | string | rehber | Hayır | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Masraf merkezi | Masraf merkezi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | Expense.center_code | EKSİK | — |
| Para birimi | para_birimi | 2, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Para birimi | Para birimi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Tutar | tutar | 2, 2 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Durum | durum | 3, 1 | 1/2 × 30 px | string | giriş | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | Şema tipi kontrolü | DOĞRULANAMADI | Expense.status | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Tarih | tarih | 96 | Evet |
| Açıklama | aciklama | 96 | Hayır |
| Proje | proje | 96 | Hayır |
| Masraf merkezi | masraf_merkezi | 138 | Hayır |
| Hesap | hesap | 96 | Hayır |
| Giderleşen tutar | giderlesen_tutar | 154 | Hayır |
| Kaynak talep | kaynak_talep | 122 | Hayır |
