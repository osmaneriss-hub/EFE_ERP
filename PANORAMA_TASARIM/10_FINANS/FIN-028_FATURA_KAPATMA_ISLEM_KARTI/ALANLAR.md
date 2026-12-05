# FIN-028 · Fatura kapatma işlem kartı

## Eşleştirme

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cari | cari | 1, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Açık fatura | acik_fatura | 1, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Tahsilat | tahsilat | 2, 1 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Kapatılan tutar | kapatilan_tutar | 2, 2 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Kalan tutar | kalan_tutar | 3, 1 | 1/2 × 30 px | decimal | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Dağıtım yöntemi | dagitim_yontemi | 3, 2 | 1/2 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Vade Tarihi | vade_tarihi | 114 | Evet |
| İşlem Tarihi | islem_tarihi | 122 | Hayır |
| Belge Tür | belge_tur | 98 | Hayır |
| Matbu No | matbu_no | 96 | Hayır |
| Belge Kod | belge_kod | 98 | Hayır |
| Yıl | yil | 96 | Hayır |
| Net Tutar | net_tutar | 98 | Hayır |
| Kalan Tutar | kalan_tutar | 114 | Hayır |
| Kapatılan Tutar | kapatilan_tutar | 146 | Hayır |
| Kapatma Durum | kapatma_durum | 130 | Hayır |
| Kapatma Tipi | kapatma_tipi | 122 | Hayır |
| ST | st | 96 | Hayır |
