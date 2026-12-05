# URN-006 · Vergiler

## Kart bağlamı

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ürün kodu | urun_kodu | 1, 1 | 1/2 × 30 px | string | rehber | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Ürün kodu | Ürün kodu rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | Product.code | src/lib/catalog-fns.js#saveMasterRecord | — |
| Ürün adı | urun_adi | 1, 2 | 1/2 × 30 px | string | giriş | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | Şema tipi kontrolü | DOĞRULANAMADI | Product.name | src/lib/catalog-fns.js#saveMasterRecord | — |
| Durum | durum | 2, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Vergiler

Panel konumu 1. satır, 2. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Alış KDV oranı | alis_kdv_orani | 1, 1 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Satış KDV oranı | satis_kdv_orani | 1, 2 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| GTİP | gtip | 2, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| ÖTV | otv | 2, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| ÖİV | oiv | 3, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Vergi hesaplama yöntemi | vergi_hesaplama_yontemi | 3, 2 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Vergi hesaplama yöntemi | Vergi hesaplama yöntemi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Maksimum iskonto tutarı | maksimum_iskonto_tutari | 4, 1 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Maksimum iskonto oranı | maksimum_iskonto_orani | 4, 2 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Alış durumu | alis_durumu | 5, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Satış durumu | satis_durumu | 5, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Standart alış birimi | standart_alis_birimi | 6, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Standart alış birimi | Standart alış birimi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Standart satış birimi | standart_satis_birimi | 6, 2 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Standart satış birimi | Standart satış birimi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Kampanya uygunluğu | kampanya_uygunlugu | 7, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Alış KDV oranı | alis_kdv_orani | 138 | Evet |
| Satış KDV oranı | satis_kdv_orani | 146 | Hayır |
| GTİP | gtip | 96 | Hayır |
| ÖTV | otv | 96 | Hayır |
| ÖİV | oiv | 96 | Hayır |
| Vergi hesaplama yöntemi | vergi_hesaplama_yontemi | 190 | Hayır |
| Maksimum iskonto tutarı | maksimum_iskonto_tutari | 190 | Hayır |
| Maksimum iskonto oranı | maksimum_iskonto_orani | 190 | Hayır |
| Alış durumu | alis_durumu | 114 | Hayır |
| Satış durumu | satis_durumu | 122 | Hayır |
| Standart alış birimi | standart_alis_birimi | 186 | Hayır |
| Standart satış birimi | standart_satis_birimi | 190 | Hayır |
| Kampanya uygunluğu | kampanya_uygunlugu | 170 | Hayır |
