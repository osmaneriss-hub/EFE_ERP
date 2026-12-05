# KMP-006 · Müşteriye özel fiyatlar

## Filtreler

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Müşteri grubu | musteri_grubu | 1, 1 | 1/2 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Müşteri grubu | Müşteri grubu rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Ürün grubu | urun_grubu | 1, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Başlangıç tarihi | baslangic_tarihi | 2, 1 | 1/2 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Bitiş tarihi | bitis_tarihi | 2, 2 | 1/2 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Durum | durum | 3, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Kod | kod | 96 | Evet |
| Ürün | urun | 96 | Hayır |
| Kategori | kategori | 96 | Hayır |
| Alt kategori | alt_kategori | 122 | Hayır |
| Ürün grubu | urun_grubu | 106 | Hayır |
| Marka | marka | 96 | Hayır |
| Sorumlu | sorumlu | 96 | Hayır |
| Barkod | barkod | 96 | Hayır |
| Birim | birim | 96 | Hayır |
| Alış fiyatı | alis_fiyati | 114 | Hayır |
| Satış fiyatı | satis_fiyati | 122 | Hayır |
| KDV % | kdv | 96 | Hayır |
| Asgari stok | asgari_stok | 114 | Hayır |
| Emniyet stoğu | emniyet_stogu | 130 | Hayır |
| Azami stok | azami_stok | 106 | Hayır |
| Raf ömrü | raf_omru | 96 | Hayır |
| Seri zorunlu | seri_zorunlu | 122 | Hayır |
| Etkin | etkin | 96 | Hayır |
