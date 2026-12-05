# SAT-003 · Satış siparişleri

## Filtreler

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cari | cari | 1, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Satış temsilcisi | satis_temsilcisi | 1, 2 | 1/2 × 30 px | reference | rehber | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Satış temsilcisi | Satış temsilcisi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Belge tarihi | belge_tarihi | 2, 1 | 1/2 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Kaynak belge | kaynak_belge | 2, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Durum | durum | 3, 1 | 1/2 × 30 px | string | giriş | Evet | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | Şema tipi kontrolü | DOĞRULANAMADI | SalesOrder.status | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Sıra | sira | 96 | Evet |
| Ürün | urun | 96 | Hayır |
| Miktar | miktar | 96 | Hayır |
| Kod | kod | 96 | Hayır |
| Yıl | yil | 96 | Hayır |
| Tip | tip | 96 | Hayır |
| Tutar | tutar | 96 | Hayır |
| Belge No | belge_no | 96 | Hayır |
| Makbuz No | makbuz_no | 98 | Hayır |
| Vade Tarihi | vade_tarihi | 114 | Hayır |
| Ödeme Tarihi | odeme_tarihi | 122 | Hayır |
| Banka | banka | 96 | Hayır |
| Şube | sube | 96 | Hayır |
| Çek No | cek_no | 96 | Hayır |
| Kazanılan Puan | kazanilan_puan | 138 | Hayır |
| Tutar Karşılığı | tutar_karsiligi | 146 | Hayır |
| Kullanım Yüzdesi | kullanim_yuzdesi | 154 | Hayır |
| Dağıtılacak Satır Toplamı | dagitilacak_satir_toplami | 190 | Hayır |
