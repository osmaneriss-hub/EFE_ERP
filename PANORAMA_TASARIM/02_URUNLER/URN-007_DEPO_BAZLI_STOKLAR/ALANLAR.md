# URN-007 · Depo bazlı stoklar

## Kart bağlamı

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ürün kodu | urun_kodu | 1, 1 | 1/2 × 30 px | string | rehber | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Ürün kodu | Ürün kodu rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | Product.code | src/lib/catalog-fns.js#saveMasterRecord | — |
| Ürün adı | urun_adi | 1, 2 | 1/2 × 30 px | string | giriş | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | Şema tipi kontrolü | DOĞRULANAMADI | Product.name | src/lib/catalog-fns.js#saveMasterRecord | — |
| Durum | durum | 2, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Depo | depo | 96 | Evet |
| Raf | raf | 96 | Hayır |
| Birim | birim | 96 | Hayır |
| Fiziki stok | fiziki_stok | 114 | Hayır |
| Rezerve | rezerve | 96 | Hayır |
| Kullanılabilir | kullanilabilir | 138 | Hayır |
