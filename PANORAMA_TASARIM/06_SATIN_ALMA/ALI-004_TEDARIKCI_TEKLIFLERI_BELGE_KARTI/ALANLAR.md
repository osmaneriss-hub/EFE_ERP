# ALI-004 · Tedarikçi teklifleri belge kartı

## Kimlik

Panel konumu 1. satır, 1. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Belge kodu | belge_kodu | 1, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| şirket | sirket | 2, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| şube | sube | 3, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | şube | şube rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| distribütör | distributor | 4, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | distribütör | distribütör rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| müşteri | musteri | 5, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | müşteri | müşteri rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| satış temsilcisi | satis_temsilcisi | 6, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | satış temsilcisi | satış temsilcisi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | musteri |
| hareket türü | hareket_turu | 7, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| kaynak depo | kaynak_depo | 8, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | kaynak depo | kaynak depo rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| mağaza | magaza | 9, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| matbu numara | matbu_numara | 10, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| müşteri sipariş numarası | musteri_siparis_numarasi | 11, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | müşteri sipariş numarası | müşteri sipariş numarası rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tarih ve vade

Panel konumu 1. satır, 2. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Belge tarihi | belge_tarihi | 1, 1 | 1/1 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| işlem saati | islem_saati | 2, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| vade günü | vade_gunu | 3, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | Belge tarihi ile vade günü/tarihi birbirini günceller. | EKSİK | EKSİK | belge_tarihi, vade_tarihi |
| vade tarihi | vade_tarihi | 4, 1 | 1/1 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | Belge tarihi ile vade günü/tarihi birbirini günceller. | EKSİK | EKSİK | belge_tarihi, vade_gunu |
| sevk tarihi | sevk_tarihi | 5, 1 | 1/1 × 30 px | date | tarih | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| açık/kapalı durumu | acik_kapali_durumu | 6, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| satış tipi | satis_tipi | 7, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| para birimi | para_birimi | 8, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | para birimi | para birimi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Döviz kuru | doviz_kuru | 9, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | para_birimi, belge_tarihi |
| Özel kod | ozel_kod | 10, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Ödeme ve sevk

Panel konumu 1. satır, 3. sütun. Genişlik 1/3. İç boşluk 8 px. Yükseklik içerikle artar.

| Alan | Teknik tasarım adı | Konum | Ölçü | Tip | Bileşen | Zorunlu | Varsayılan | Düzenleme | Yetki | Ana veri | Rehber | Doğrulama | Hesaplama | Şema | API | Bağlı alan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ödeme yöntemi | odeme_yontemi | 1, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| banka | banka | 2, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| banka hesabı | banka_hesabi | 3, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| POS | pos | 4, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| sevk adresi | sevk_adresi | 5, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | musteri |
| ödeme planı | odeme_plani | 6, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| belge açıklaması | belge_aciklamasi | 7, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| dip iskonto alanları | dip_iskonto_alanlari | 8, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Masraf merkezi | masraf_merkezi | 9, 1 | 1/1 × 30 px | reference | rehber | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | Masraf merkezi | Masraf merkezi rehberi | Ana veri seçiminde kapsam kontrolü | DOĞRULANAMADI | EKSİK | EKSİK | — |
| Proje | proje | 10, 1 | 1/1 × 30 px | text | giriş | DOĞRULANAMADI | DOĞRULANAMADI | Evet | görme, ekleme, değiştirme | — | — | DOĞRULANAMADI | DOĞRULANAMADI | EKSİK | EKSİK | — |

## Tablo kolonları

| Kolon | Teknik tasarım adı | Genişlik | Sabit |
| --- | --- | --- | --- |
| Sıra | sira | 96 | Evet |
| Ürün kodu | urun_kodu | 98 | Hayır |
| Ürün adı | urun_adi | 96 | Hayır |
| Barkod | barkod | 96 | Hayır |
| Depo | depo | 96 | Hayır |
| Mevcut stok | mevcut_stok | 114 | Hayır |
| Rezerve stok | rezerve_stok | 122 | Hayır |
| Kullanılabilir stok | kullanilabilir_stok | 178 | Hayır |
| Miktar | miktar | 96 | Hayır |
| Birim | birim | 96 | Hayır |
| Ana birim miktarı | ana_birim_miktari | 162 | Hayır |
| Birim fiyat | birim_fiyat | 114 | Hayır |
| Döviz | doviz | 96 | Hayır |
| Kayıt türü | kayit_turu | 106 | Hayır |
| Brüt tutar | brut_tutar | 106 | Hayır |
| İskonto 1 | iskonto_1 | 98 | Hayır |
| İskonto 2 | iskonto_2 | 98 | Hayır |
| İskonto 3 | iskonto_3 | 98 | Hayır |
| İskonto 4 | iskonto_4 | 98 | Hayır |
| İskonto 5 | iskonto_5 | 98 | Hayır |
| İskonto 6 | iskonto_6 | 98 | Hayır |
| İskonto 7 | iskonto_7 | 98 | Hayır |
| İskonto 8 | iskonto_8 | 98 | Hayır |
| Kampanya kodu | kampanya_kodu | 130 | Hayır |
| İskonto tutarı | iskonto_tutari | 138 | Hayır |
| Net tutar | net_tutar | 98 | Hayır |
| KDV oranı | kdv_orani | 98 | Hayır |
| KDV tutarı | kdv_tutari | 106 | Hayır |
| ÖTV/ÖİV | otv_oiv | 96 | Hayır |
| Tevkifat | tevkifat | 96 | Hayır |
| Komisyon | komisyon | 96 | Hayır |
| Genel tutar | genel_tutar | 114 | Hayır |
| Seri/lot | seri_lot | 96 | Hayır |
| SKT | skt | 96 | Hayır |
| Teslimat tarihi | teslimat_tarihi | 146 | Hayır |
| Açıklama | aciklama | 96 | Hayır |
