# BTC-004 · Masraf merkezi bütçeleri

## Filtreler

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bütçe dönemi | butce_donemi | 1, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Masraf merkezi | masraf_merkezi | 1, 2 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Masraf merkezi | Masraf merkezi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Para birimi | para_birimi | 2, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Para birimi | Para birimi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Tutar | tutar | 2, 2 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Durum | durum | 3, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Kod | kod | 96 | Evet |
| Masraf merkezi bütçeleri | masraf_merkezi_butceleri | 190 | Hayır |
| Bütçe dönemi | butce_donemi | 122 | Hayır |
| Masraf merkezi | masraf_merkezi | 138 | Hayır |
| Para birimi | para_birimi | 114 | Hayır |
| Tutar | tutar | 96 | Hayır |
| Durum | durum | 96 | Hayır |
