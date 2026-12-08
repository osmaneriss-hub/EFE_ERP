# EFE ERP — 446 ekran hedefi, toplu iş listesi ve ilerleme

6 Aralık 2026. Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`; tasarım katalog commit: `c1c0af3fd59a7df7cd21afb9a06656381db9ed8e`. Aşama 1–17, yalnız doğrudan belirgin geliştirme kayıtları sayılır; aynı ortak bileşenin dolaylı etkileri ve mevcut korunmuş işlevler ayrı yeni ekran sayılmaz. Aşama 17: 11 yeni doğrudan hedef; toplam 50 kısmi hedef (38 ürün/cari, 12 diğer). 396 hedef bu yeni geliştirme sayımında değil; sıfırdan yazılacak ekran sayısı değildir. 193 ilk aday rota, 253 ilk rota eşleşmesi yok (tasarım anındaki katalog, güncel doğrulanmış rota sayısı değildir). Kesin TAM 0/446, %11,21 yalnız geliştirme kapsamı. 275 menü, 2972 alan, 3304 kolon, 3776 aksiyon, 97 sekme, 586 kural, 20 yardımcı pencere hedef envanteri; bağımsız eksik sayısı değildir.

| Modül | Hedef | Kısmi geliştirme | Diğer | İlk rota eşleşmesi |
|---|---:|---:|---:|---:|
| Organizasyon | 17 | 0 | 17 | 6 |
| Ürünler | 45 | 18 | 27 | 30 |
| Müşteriler ve cariler | 43 | 20 | 23 | 31 |
| Satış organizasyonu | 20 | 0 | 20 | 9 |
| Satış | 24 | 7 | 17 | 11 |
| Satın alma | 18 | 2 | 16 | 13 |
| Fiyat, iskonto ve kampanya | 21 | 0 | 21 | 4 |
| Stok ve depo | 25 | 0 | 25 | 19 |
| Lojistik ve dağıtım | 23 | 0 | 23 | 1 |
| Finans | 32 | 3 | 29 | 19 |
| Muhasebe | 25 | 0 | 25 | 11 |
| Üretim ve maliyet | 17 | 0 | 17 | 9 |
| Bütçe ve harcama | 12 | 0 | 12 | 10 |
| E-dönüşüm | 12 | 0 | 12 | 5 |
| İş akışı | 10 | 0 | 10 | 0 |
| Raporlama ve sistem | 61 | 0 | 61 | 15 |
| Mobil saha satış | 21 | 0 | 21 | 0 |
| Yardımcı pencereler | 20 | 0 | 20 | 0 |
| Toplam | 446 | 50 | 396 | 193 |

## Tüm ekranların listesi

Tasarım bağlantıları gerçek uygulama görüntüsü değildir. Tüm ekranlarda 20 maddeli kabul, veri/API/model/iş kuralı, gerçek ekran ve resmi Panorama karşılaştırması açık.

| ID | Modül | Ekran | İlk aday rota | Geliştirme izi | Kesin kabul |
|---|---|---|---|---|---|
| [ORG-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-001_SIRKETLER/REFERANS.md) | Organizasyon | Şirketler | /yonetim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORG-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-002_SUBELER/REFERANS.md) | Organizasyon | Şubeler | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-003_SUBELER_ISLEM_KARTI/REFERANS.md) | Organizasyon | Şubeler işlem kartı | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-004_DISTRIBUTORLER/REFERANS.md) | Organizasyon | Distribütörler | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-005_DISTRIBUTORLER_ISLEM_KARTI/REFERANS.md) | Organizasyon | Distribütörler işlem kartı | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-006_BAYILER/REFERANS.md) | Organizasyon | Bayiler | /bayi-ayarlari | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORG-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-007_BOLGE_MUDURLUKLERI/REFERANS.md) | Organizasyon | Bölge müdürlükleri | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-008_SATIS_BOLGELERI/REFERANS.md) | Organizasyon | Satış bölgeleri | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORG-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-009_SATIS_KANALLARI/REFERANS.md) | Organizasyon | Satış kanalları | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-010_ORGANIZASYON_HIYERARSISI/REFERANS.md) | Organizasyon | Organizasyon hiyerarşisi | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-011_DEPARTMANLAR/REFERANS.md) | Organizasyon | Departmanlar | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORG-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-012_MASRAF_MERKEZLERI/REFERANS.md) | Organizasyon | Masraf merkezleri | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORG-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-013_KAR_MERKEZLERI/REFERANS.md) | Organizasyon | Kâr merkezleri | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-014_IS_YERLERI/REFERANS.md) | Organizasyon | İş yerleri | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-015_DEPOLAR/REFERANS.md) | Organizasyon | Depolar | /depolar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORG-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-016_MAGAZALAR/REFERANS.md) | Organizasyon | Mağazalar | /organizasyon | B03 kaynak adayı; gerçek CI ve görsel kabul açık | KISMİ |
| [ORG-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/01_ORGANIZASYON/ORG-017_ORGANIZASYON_PARAMETRELERI/REFERANS.md) | Organizasyon | Organizasyon parametreleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-001_URUN_KARTLARI/REFERANS.md) | Ürünler | Ürün kartları | /urunler | 17: tüm ürün listesinde arama/filtre/sıralama, tam CSV akışı; 18–20: filtre, görünüm, CSV, kolon, detay, seçili sınıflandırma aday | AÇIK |
| [URN-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-002_URUN_KARTI/REFERANS.md) | Ürünler | Ürün kartı | /urunler | 1–2, 4–12: kart temsilcisi/kısa ad/ilişkiler; 17: ortak çalışma sekmeleri ve sınıflandırma | AÇIK |
| [URN-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-003_GENEL_BILGILER/REFERANS.md) | Ürünler | Genel bilgiler | /urunler | 11: fiziksel özellikler; 17: üretici ve ek grup | AÇIK |
| [URN-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-004_BIRIMLER_VE_BARKODLAR/REFERANS.md) | Ürünler | Birimler ve barkodlar | /urunler | 12–13: alternatif birim ölçüleri ve satış; 17: ticari kart ve rehber kapsamı | AÇIK |
| [URN-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-005_FIYATLAR/REFERANS.md) | Ürünler | Fiyatlar | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-006_VERGILER/REFERANS.md) | Ürünler | Vergiler | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-007_DEPO_BAZLI_STOKLAR/REFERANS.md) | Ürünler | Depo bazlı stoklar | /urunler | 9: depo stokları | AÇIK |
| [URN-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-008_STOK_HAREKETLERI/REFERANS.md) | Ürünler | Stok hareketleri | /urunler | 9: hareket sorgu kapsamı | AÇIK |
| [URN-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-009_ALIS_GECMISI/REFERANS.md) | Ürünler | Alış geçmişi | /urunler | 4: alış ilişkileri | AÇIK |
| [URN-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-010_SATIS_GECMISI/REFERANS.md) | Ürünler | Satış geçmişi | /urunler | 4: satış ilişkileri | AÇIK |
| [URN-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-011_SERI_VE_LOT_HAREKETLERI/REFERANS.md) | Ürünler | Seri ve lot hareketleri | /urunler | 9: seri/lot | AÇIK |
| [URN-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-012_MUADIL_URUNLER/REFERANS.md) | Ürünler | Muadil ürünler | /urunler | 10: muadiller | AÇIK |
| [URN-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-013_RECETE/REFERANS.md) | Ürünler | Reçete | /urunler | 10: reçete | AÇIK |
| [URN-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-014_DEPOZITO_ILISKILERI/REFERANS.md) | Ürünler | Depozito ilişkileri | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-015_TEDARIKCILER/REFERANS.md) | Ürünler | Tedarikçiler | /urunler | 10–11: tedarikçi tanımları | AÇIK |
| [URN-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-016_KAMPANYALAR/REFERANS.md) | Ürünler | Kampanyalar | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-017_MALIYET_GECMISI/REFERANS.md) | Ürünler | Maliyet geçmişi | /urunler | 9: maliyet geçmişi | AÇIK |
| [URN-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-018_EK_ALANLAR/REFERANS.md) | Ürünler | Ek alanlar | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-019_DOSYALAR/REFERANS.md) | Ürünler | Dosyalar | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-020_DENETIM_GECMISI/REFERANS.md) | Ürünler | Denetim geçmişi | /urunler | 12: denetim; 17: toplu değişiklik kimliği ve gerekçe | AÇIK |
| [URN-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-021_URUN_KATEGORILERI/REFERANS.md) | Ürünler | Ürün kategorileri | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-022_ALT_KATEGORILER/REFERANS.md) | Ürünler | Alt kategoriler | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-023_MARKALAR/REFERANS.md) | Ürünler | Markalar | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-024_URETICILER/REFERANS.md) | Ürünler | Üreticiler | EKSİK | 17: üretici tanımı, ürün bağlantısı ve filtre | AÇIK |
| [URN-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-025_URUN_GRUPLARI/REFERANS.md) | Ürünler | Ürün grupları | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-026](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-026_URUN_GRUPLARI_ISLEM_KARTI/REFERANS.md) | Ürünler | Ürün grupları işlem kartı | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-027](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-027_EK_URUN_GRUPLARI/REFERANS.md) | Ürünler | Ek ürün grupları | EKSİK | 17: ek ürün grubu ve kart bağlantısı | AÇIK |
| [URN-028](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-028_DINAMIK_GRUPLAR/REFERANS.md) | Ürünler | Dinamik gruplar | EKSİK | 17: kalıcı dinamik ürün grubu, 1–5 koşul ve canlı üyeler | AÇIK |
| [URN-029](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-029_SEVIYELI_URUN_GRUPLARI/REFERANS.md) | Ürünler | Seviyeli ürün grupları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-030](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-030_BIRIMLER/REFERANS.md) | Ürünler | Birimler | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-031](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-031_BARKODLAR/REFERANS.md) | Ürünler | Barkodlar | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-032](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-032_AMBALAJLAR/REFERANS.md) | Ürünler | Ambalajlar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-033](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-033_DEPOZITO_TANIMLARI/REFERANS.md) | Ürünler | Depozito tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-034](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-034_KARMA_KOLI_TANIMLARI/REFERANS.md) | Ürünler | Karma koli tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-035](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-035_PAKET_URUNLER/REFERANS.md) | Ürünler | Paket ürünler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-036](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-036_HIZMET_URUNLERI/REFERANS.md) | Ürünler | Hizmet ürünleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-037](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-037_DEMIRBAS_URUNLERI/REFERANS.md) | Ürünler | Demirbaş ürünleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-038](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-038_RAKIP_URUNLER/REFERANS.md) | Ürünler | Rakip ürünler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-039](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-039_URUN_OZELLIKLERI/REFERANS.md) | Ürünler | Ürün özellikleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-040](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-040_URUN_ESDEGERLERI/REFERANS.md) | Ürünler | Ürün eşdeğerleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-041](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-041_URUN_FIYATLARI/REFERANS.md) | Ürünler | Ürün fiyatları | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-042](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-042_URUN_FIYATLARI_ISLEM_KARTI/REFERANS.md) | Ürünler | Ürün fiyatları işlem kartı | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-043](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-043_URUN_HAREKETLERI/REFERANS.md) | Ürünler | Ürün hareketleri | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URN-044](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-044_TOPLU_URUN_GUNCELLEME/REFERANS.md) | Ürünler | Toplu ürün güncelleme | EKSİK | 17: seçili ürünlerin gerekçeli toplu sınıflandırılması | AÇIK |
| [URN-045](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-045_URUN_RAPORLARI/REFERANS.md) | Ürünler | Ürün raporları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-001_MUSTERI_KARTLARI/REFERANS.md) | Müşteriler ve cariler | Müşteri kartları | /cariler | 17: tüm cari listesinde arama/filtre/sıralama ve tam CSV; 18–20: filtre, görünüm, CSV, kolon, detay, seçili sınıflandırma aday | AÇIK |
| [CRM-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-002_MUSTERI_KARTI/REFERANS.md) | Müşteriler ve cariler | Müşteri kartı | /cariler | 2, 4–8, 12, 16: kart ilişkileri, mali/iletişim ve TL izinleri; 17: ortak çalışma sekmeleri, özel fiyatlar ve sınıflandırma | AÇIK |
| [CRM-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-003_GENEL_BILGILER/REFERANS.md) | Müşteriler ve cariler | Genel bilgiler | /cariler | 17: segment ve zincir bağlantıları, genel kart altyapısı | AÇIK |
| [CRM-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-004_MALI_BILGILER/REFERANS.md) | Müşteriler ve cariler | Mali bilgiler | /cariler | 5–7, 16: mali özet/tercihler/TL tahsilat izinleri | AÇIK |
| [CRM-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-005_ADRESLER/REFERANS.md) | Müşteriler ve cariler | Adresler | /cariler | 8: adresler; 17: adres türü ve mahalle, teslimat doğrulaması | AÇIK |
| [CRM-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-006_YETKILI_KISILER/REFERANS.md) | Müşteriler ve cariler | Yetkili kişiler | /cariler | 8: kişiler | AÇIK |
| [CRM-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-007_SATIS_KRITERLERI/REFERANS.md) | Müşteriler ve cariler | Satış kriterleri | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-008_OZEL_FIYATLAR/REFERANS.md) | Müşteriler ve cariler | Özel fiyatlar | /cariler | 17: müşteriye özel fiyatların aynı ProductPrice motorunda yönetimi | AÇIK |
| [CRM-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-009_KAMPANYALAR/REFERANS.md) | Müşteriler ve cariler | Kampanyalar | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-010_SIPARISLER/REFERANS.md) | Müşteriler ve cariler | Siparişler | /cariler | 4: siparişler | AÇIK |
| [CRM-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-011_IRSALIYELER/REFERANS.md) | Müşteriler ve cariler | İrsaliyeler | /cariler | 4: irsaliyeler | AÇIK |
| [CRM-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-012_FATURALAR/REFERANS.md) | Müşteriler ve cariler | Faturalar | /cariler | 4: faturalar | AÇIK |
| [CRM-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-013_IADELER/REFERANS.md) | Müşteriler ve cariler | İadeler | /cariler | 4: iadeler | AÇIK |
| [CRM-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-014_TAHSILATLAR/REFERANS.md) | Müşteriler ve cariler | Tahsilatlar | /cariler | 4: tahsilatlar | AÇIK |
| [CRM-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-015_CARI_EKSTRE/REFERANS.md) | Müşteriler ve cariler | Cari ekstre | /cariler | 5–6: ekstre | AÇIK |
| [CRM-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-016_ACIK_FATURALAR/REFERANS.md) | Müşteriler ve cariler | Açık faturalar | /cariler | 5–6: açık faturalar | AÇIK |
| [CRM-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-017_RISK_VE_LIMIT/REFERANS.md) | Müşteriler ve cariler | Risk ve limit | /cariler | 5–6: risk/limit | AÇIK |
| [CRM-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-018_BORC_YASLANDIRMA/REFERANS.md) | Müşteriler ve cariler | Borç yaşlandırma | /cariler | 5–6: yaşlandırma | AÇIK |
| [CRM-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-019_CEK_VE_SENETLER/REFERANS.md) | Müşteriler ve cariler | Çek ve senetler | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-020_TEMSILCI_GECMISI/REFERANS.md) | Müşteriler ve cariler | Temsilci geçmişi | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-021_ZIYARETLER/REFERANS.md) | Müşteriler ve cariler | Ziyaretler | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-022_SOZLESMELER/REFERANS.md) | Müşteriler ve cariler | Sözleşmeler | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-023_DEMIRBAS_VE_DEPOZITOLAR/REFERANS.md) | Müşteriler ve cariler | Demirbaş ve depozitolar | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-024_EK_ALANLAR/REFERANS.md) | Müşteriler ve cariler | Ek alanlar | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-025_DOSYALAR/REFERANS.md) | Müşteriler ve cariler | Dosyalar | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-026](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-026_ISLEM_GECMISI/REFERANS.md) | Müşteriler ve cariler | İşlem geçmişi | /cariler | 12, 16: denetim ve TL izinleri izi; 17: toplu işlem kimliği ve gerekçe | AÇIK |
| [CRM-027](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-027_TEDARIKCI_KARTLARI/REFERANS.md) | Müşteriler ve cariler | Tedarikçi kartları | /cariler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-028](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-028_POTANSIYEL_MUSTERILER/REFERANS.md) | Müşteriler ve cariler | Potansiyel müşteriler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-029](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-029_MUSTERI_GRUPLARI/REFERANS.md) | Müşteriler ve cariler | Müşteri grupları | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-030](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-030_DINAMIK_MUSTERI_GRUPLARI/REFERANS.md) | Müşteriler ve cariler | Dinamik müşteri grupları | EKSİK | 17: kalıcı dinamik cari grupları ve canlı üyelik | AÇIK |
| [CRM-031](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-031_MUSTERI_SEGMENTLERI/REFERANS.md) | Müşteriler ve cariler | Müşteri segmentleri | EKSİK | 17: müşteri segment tanımı ve kart bağlantısı | AÇIK |
| [CRM-032](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-032_ZINCIR_MUSTERI_TANIMLARI/REFERANS.md) | Müşteriler ve cariler | Zincir müşteri tanımları | EKSİK | 17: zincir müşteri grubu ve kart bağlantısı | AÇIK |
| [CRM-033](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-033_MUSTERI_MAGAZALARI/REFERANS.md) | Müşteriler ve cariler | Müşteri mağazaları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-034](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-034_TESLIMAT_ADRESLERI/REFERANS.md) | Müşteriler ve cariler | Teslimat adresleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-035](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-035_MUSTERI_SOZLESMELERI/REFERANS.md) | Müşteriler ve cariler | Müşteri sözleşmeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-036](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-036_ODEME_PLANLARI/REFERANS.md) | Müşteriler ve cariler | Ödeme planları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-037](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-037_KREDI_LIMITLERI/REFERANS.md) | Müşteriler ve cariler | Kredi limitleri | /alacak-risk | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-038](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-038_RISK_TANIMLARI/REFERANS.md) | Müşteriler ve cariler | Risk tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-039](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-039_CARI_HAREKETLER/REFERANS.md) | Müşteriler ve cariler | Cari hareketler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-040](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-040_CARI_EKSTRELER/REFERANS.md) | Müşteriler ve cariler | Cari ekstreler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-041](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-041_MUTABAKAT/REFERANS.md) | Müşteriler ve cariler | Mutabakat | /mutabakat | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-042](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-042_YASLANDIRMA/REFERANS.md) | Müşteriler ve cariler | Yaşlandırma | /alacak-risk | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [CRM-043](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-043_MUSTERI_RAPORLARI/REFERANS.md) | Müşteriler ve cariler | Müşteri raporları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-001_SATIS_MUDURLERI/REFERANS.md) | Satış organizasyonu | Satış müdürleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-002_BOLGE_MUDURLERI/REFERANS.md) | Satış organizasyonu | Bölge müdürleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-003_SUPERVIZORLER/REFERANS.md) | Satış organizasyonu | Süpervizörler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-004_SATIS_TEMSILCILERI/REFERANS.md) | Satış organizasyonu | Satış temsilcileri | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-005_SATIS_TEMSILCILERI_ISLEM_KARTI/REFERANS.md) | Satış organizasyonu | Satış temsilcileri işlem kartı | /tanimlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-006_PLASIYERLER/REFERANS.md) | Satış organizasyonu | Plasiyerler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-007_DAGITICILAR/REFERANS.md) | Satış organizasyonu | Dağıtıcılar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-008_DAGITICILAR_ISLEM_KARTI/REFERANS.md) | Satış organizasyonu | Dağıtıcılar işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-009_TEMSILCI_PORTFOYLERI/REFERANS.md) | Satış organizasyonu | Temsilci portföyleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-010_TEMSILCI_DEPOLARI/REFERANS.md) | Satış organizasyonu | Temsilci depoları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-011_RUT_TANIMLARI/REFERANS.md) | Satış organizasyonu | Rut tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-012_RUT_PLANLARI/REFERANS.md) | Satış organizasyonu | Rut planları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-013_RUT_PLANLARI_ISLEM_KARTI/REFERANS.md) | Satış organizasyonu | Rut planları işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-014_ZIYARET_TAKVIMLERI/REFERANS.md) | Satış organizasyonu | Ziyaret takvimleri | /crm | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-015_ZIYARET_GERCEKLESMELERI/REFERANS.md) | Satış organizasyonu | Ziyaret gerçekleşmeleri | /crm | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-016_SATIS_HEDEFLERI/REFERANS.md) | Satış organizasyonu | Satış hedefleri | /temsilci-performans | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-017_PRIM_TANIMLARI/REFERANS.md) | Satış organizasyonu | Prim tanımları | /temsilci-performans | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-018_PRIM_TANIMLARI_ISLEM_KARTI/REFERANS.md) | Satış organizasyonu | Prim tanımları işlem kartı | /temsilci-performans | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-019_PRIM_HESAPLAMALARI/REFERANS.md) | Satış organizasyonu | Prim hesaplamaları | /temsilci-performans | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ORS-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/04_SATIS_ORGANIZASYONU/ORS-020_PERFORMANS_RAPORLARI/REFERANS.md) | Satış organizasyonu | Performans raporları | /temsilci-performans | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-001_SATIS_TEKLIFLERI/REFERANS.md) | Satış | Satış teklifleri | /teklifler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-002_SATIS_TEKLIFLERI_BELGE_KARTI/REFERANS.md) | Satış | Satış teklifleri belge kartı | /teklifler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-003_SATIS_SIPARISLERI/REFERANS.md) | Satış | Satış siparişleri | /siparisler | 2–3: liste/filtre/CSV | AÇIK |
| [SAT-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-004_SATIS_SIPARISLERI_BELGE_KARTI/REFERANS.md) | Satış | Satış siparişleri belge kartı | /siparisler | 2,4,7–8,13: adres/tercih/alternatif birim; 17: teslimat adresinde mahalle | AÇIK |
| [SAT-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-005_SATIS_IRSALIYELERI/REFERANS.md) | Satış | Satış irsaliyeleri | /irsaliye | 2–3: liste/filtre/CSV | AÇIK |
| [SAT-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-006_SATIS_IRSALIYELERI_BELGE_KARTI/REFERANS.md) | Satış | Satış irsaliyeleri belge kartı | /irsaliye | 2,4,8,13: ilişki/adres/birim; 17: teslimat mahalle kopyasının şeması ve görünümü | AÇIK |
| [SAT-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-007_SATIS_FATURALARI/REFERANS.md) | Satış | Satış faturaları | /faturalar | 2–3: liste/filtre/CSV | AÇIK |
| [SAT-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-008_SATIS_FATURALARI_BELGE_KARTI/REFERANS.md) | Satış | Satış faturaları belge kartı | /faturalar | 2,4,8,13–14: ilişkiler ve kısmi tutarlar; 17: teslimat mahalle kopyasının şeması ve görünümü | AÇIK |
| [SAT-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-009_SATIS_IADELERI/REFERANS.md) | Satış | Satış iadeleri | /iadeler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-010_SATIS_IADELERI_BELGE_KARTI/REFERANS.md) | Satış | Satış iadeleri belge kartı | /iadeler | 14: iade birim ve tutar | AÇIK |
| [SAT-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-011_SAGLAM_IADELER/REFERANS.md) | Satış | Sağlam iadeler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-012_HASARLI_URUN_IADELERI/REFERANS.md) | Satış | Hasarlı ürün iadeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-013_IADE_TALEPLERI/REFERANS.md) | Satış | İade talepleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-014_PROFORMA_FATURALAR/REFERANS.md) | Satış | Proforma faturalar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-015_PROFORMA_FATURALAR_BELGE_KARTI/REFERANS.md) | Satış | Proforma faturalar belge kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-016_SIPARIS_KARSILAMA/REFERANS.md) | Satış | Sipariş karşılama | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-017_BEKLEYEN_SIPARISLER/REFERANS.md) | Satış | Bekleyen siparişler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-018_TOPLU_FATURALAMA/REFERANS.md) | Satış | Toplu faturalama | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-019_BELGE_BIRLESTIRME/REFERANS.md) | Satış | Belge birleştirme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-020_BELGE_BOLME/REFERANS.md) | Satış | Belge bölme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-021_BELGE_KAPATMA/REFERANS.md) | Satış | Belge kapatma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-022_FIYAT_FARKI_FATURALARI/REFERANS.md) | Satış | Fiyat farkı faturaları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-023_VADE_FARKI_ISLEMLERI/REFERANS.md) | Satış | Vade farkı işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SAT-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/05_SATIS/SAT-024_SATIS_ANALIZLERI/REFERANS.md) | Satış | Satış analizleri | /satis-analizi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-001_SATIN_ALMA_TALEPLERI/REFERANS.md) | Satın alma | Satın alma talepleri | /tedarikci-teklifleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-002_TEKLIF_TOPLAMA/REFERANS.md) | Satın alma | Teklif toplama | /tedarikci-teklifleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-003_TEDARIKCI_TEKLIFLERI/REFERANS.md) | Satın alma | Tedarikçi teklifleri | /tedarikci-teklifleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-004_TEDARIKCI_TEKLIFLERI_BELGE_KARTI/REFERANS.md) | Satın alma | Tedarikçi teklifleri belge kartı | /tedarikci-teklifleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-005_TEKLIF_KARSILASTIRMA/REFERANS.md) | Satın alma | Teklif karşılaştırma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-006_SATIN_ALMA_SIPARISLERI/REFERANS.md) | Satın alma | Satın alma siparişleri | /satin-alma | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-007_SATIN_ALMA_SIPARISLERI_BELGE_KARTI/REFERANS.md) | Satın alma | Satın alma siparişleri belge kartı | /satin-alma | 11: tedarikçi ürün kodu | AÇIK |
| [ALI-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-008_MAL_KABUL/REFERANS.md) | Satın alma | Mal kabul | /satin-alma | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-009_ALIS_IRSALIYELERI/REFERANS.md) | Satın alma | Alış irsaliyeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-010_ALIS_IRSALIYELERI_BELGE_KARTI/REFERANS.md) | Satın alma | Alış irsaliyeleri belge kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-011_ALIS_FATURALARI/REFERANS.md) | Satın alma | Alış faturaları | /satin-alma/faturalar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-012_ALIS_FATURALARI_BELGE_KARTI/REFERANS.md) | Satın alma | Alış faturaları belge kartı | /satin-alma/faturalar | 11: tedarikçi kodu şema/detay | AÇIK |
| [ALI-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-013_ALIS_IADELERI/REFERANS.md) | Satın alma | Alış iadeleri | /satin-alma/iadeler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-014_ALIS_IADELERI_BELGE_KARTI/REFERANS.md) | Satın alma | Alış iadeleri belge kartı | /satin-alma/iadeler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-015_FIYAT_FARKLARI/REFERANS.md) | Satın alma | Fiyat farkları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-016_TEDARIKCI_SOZLESMELERI/REFERANS.md) | Satın alma | Tedarikçi sözleşmeleri | /tedarikci-teklifleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-017_BEKLEYEN_ALIS_SIPARISLERI/REFERANS.md) | Satın alma | Bekleyen alış siparişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ALI-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/06_SATIN_ALMA/ALI-018_TEDARIKCI_PERFORMANSI/REFERANS.md) | Satın alma | Tedarikçi performansı | /teslim-performansi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-001_SATIS_FIYAT_LISTELERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Satış fiyat listeleri | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-002_SATIS_FIYAT_LISTELERI_ISLEM_KARTI/REFERANS.md) | Fiyat, iskonto ve kampanya | Satış fiyat listeleri işlem kartı | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-003_ALIS_FIYAT_LISTELERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Alış fiyat listeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-004_FIYAT_KRITERLERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Fiyat kriterleri | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-005_FIYAT_YETKILERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Fiyat yetkileri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-006_MUSTERIYE_OZEL_FIYATLAR/REFERANS.md) | Fiyat, iskonto ve kampanya | Müşteriye özel fiyatlar | /urunler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-007_ISKONTO_TANIMLARI/REFERANS.md) | Fiyat, iskonto ve kampanya | İskonto tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-008_PROMOSYON_TANIMLARI/REFERANS.md) | Fiyat, iskonto ve kampanya | Promosyon tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-009_KAMPANYALAR/REFERANS.md) | Fiyat, iskonto ve kampanya | Kampanyalar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-010_KAMPANYALAR_ISLEM_KARTI/REFERANS.md) | Fiyat, iskonto ve kampanya | Kampanyalar işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-011_KAMPANYA_UYGULAMA_KRITERLERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Kampanya uygulama kriterleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-012_KAMPANYA_ONCELIKLERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Kampanya öncelikleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-013_KAMPANYA_CAKISMA_KURALLARI/REFERANS.md) | Fiyat, iskonto ve kampanya | Kampanya çakışma kuralları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-014_HEDIYE_URUNLER/REFERANS.md) | Fiyat, iskonto ve kampanya | Hediye ürünler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-015_SATIS_KOTALARI/REFERANS.md) | Fiyat, iskonto ve kampanya | Satış kotaları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-016_SATIS_KISITLAMALARI/REFERANS.md) | Fiyat, iskonto ve kampanya | Satış kısıtlamaları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-017_URUN_LISTELEME_KRITERLERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Ürün listeleme kriterleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-018_MUSTERI_URUN_PORTFOYU/REFERANS.md) | Fiyat, iskonto ve kampanya | Müşteri ürün portföyü | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-019_DISTRIBUTOR_DESTEKLERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Distribütör destekleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-020_TICARI_HARCAMA_BILDIRIMLERI/REFERANS.md) | Fiyat, iskonto ve kampanya | Ticari harcama bildirimleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [KMP-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/07_KAMPANYALAR/KMP-021_SADAKAT_PROGRAMLARI/REFERANS.md) | Fiyat, iskonto ve kampanya | Sadakat programları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-001_STOK_DURUMLARI/REFERANS.md) | Stok ve depo | Stok durumları | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-002_STOK_DURUMLARI_ISLEM_KARTI/REFERANS.md) | Stok ve depo | Stok durumları işlem kartı | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-003_DEPO_KARTLARI/REFERANS.md) | Stok ve depo | Depo kartları | /depolar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-004_DEPO_KARTLARI_ISLEM_KARTI/REFERANS.md) | Stok ve depo | Depo kartları işlem kartı | /depolar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-005_RAF_VE_LOKASYONLAR/REFERANS.md) | Stok ve depo | Raf ve lokasyonlar | /raf-lokasyon | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-006_STOK_GIRISLERI/REFERANS.md) | Stok ve depo | Stok girişleri | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-007_STOK_CIKISLARI/REFERANS.md) | Stok ve depo | Stok çıkışları | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-008_DEPO_TRANSFERLERI/REFERANS.md) | Stok ve depo | Depo transferleri | /depo-transfer | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-009_DEPO_TRANSFERLERI_ISLEM_KARTI/REFERANS.md) | Stok ve depo | Depo transferleri işlem kartı | /depo-transfer | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-010_RAF_TRANSFERLERI/REFERANS.md) | Stok ve depo | Raf transferleri | /depo-transfer | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-011_STOK_REZERVASYONLARI/REFERANS.md) | Stok ve depo | Stok rezervasyonları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-012_SAYIM_PLANLARI/REFERANS.md) | Stok ve depo | Sayım planları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-013_SAYIM_FISLERI/REFERANS.md) | Stok ve depo | Sayım fişleri | /stok-sayim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-014_SAYIM_FARKLARI/REFERANS.md) | Stok ve depo | Sayım farkları | /stok-sayim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-015_SERI_NUMARALARI/REFERANS.md) | Stok ve depo | Seri numaraları | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-016_LOT_VE_PARTI_NUMARALARI/REFERANS.md) | Stok ve depo | Lot ve parti numaraları | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-017_SKT_VE_RAF_OMRU/REFERANS.md) | Stok ve depo | SKT ve raf ömrü | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-018_KARANTINA_STOKLARI/REFERANS.md) | Stok ve depo | Karantina stokları | /stok-planlama | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-019_HASARLI_STOKLAR/REFERANS.md) | Stok ve depo | Hasarlı stoklar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-020_IADE_DEPOLARI/REFERANS.md) | Stok ve depo | İade depoları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-021_MINIMUM_VE_MAKSIMUM_STOK/REFERANS.md) | Stok ve depo | Minimum ve maksimum stok | /stok-planlama | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-022_STOK_DEGERLEME/REFERANS.md) | Stok ve depo | Stok değerleme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-023_STOK_MALIYETLERI/REFERANS.md) | Stok ve depo | Stok maliyetleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-024_STOK_HAREKETLERI/REFERANS.md) | Stok ve depo | Stok hareketleri | /stok | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [DEP-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/08_STOK_DEPO/DEP-025_STOK_YASLANDIRMA/REFERANS.md) | Stok ve depo | Stok yaşlandırma | /stok-planlama | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-001_ARAC_KARTLARI/REFERANS.md) | Lojistik ve dağıtım | Araç kartları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-002_ARAC_KARTLARI_ISLEM_KARTI/REFERANS.md) | Lojistik ve dağıtım | Araç kartları işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-003_SOFORLER/REFERANS.md) | Lojistik ve dağıtım | Şoförler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-004_DAGITICILAR/REFERANS.md) | Lojistik ve dağıtım | Dağıtıcılar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-005_DAGITICILAR_ISLEM_KARTI/REFERANS.md) | Lojistik ve dağıtım | Dağıtıcılar işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-006_ARAC_STOKLARI/REFERANS.md) | Lojistik ve dağıtım | Araç stokları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-007_SEVKIYAT_PLANLAMA/REFERANS.md) | Lojistik ve dağıtım | Sevkiyat planlama | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-008_SIPARISTEN_YUKLEME/REFERANS.md) | Lojistik ve dağıtım | Siparişten yükleme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-009_ARAC_YUKLEME/REFERANS.md) | Lojistik ve dağıtım | Araç yükleme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-010_ARAC_YUKLEME_ISLEM_KARTI/REFERANS.md) | Lojistik ve dağıtım | Araç yükleme işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-011_YUKLEME_LISTELERI/REFERANS.md) | Lojistik ve dağıtım | Yükleme listeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-012_DAGITIM_ROTALARI/REFERANS.md) | Lojistik ve dağıtım | Dağıtım rotaları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-013_TESLIMAT_ISLEMLERI/REFERANS.md) | Lojistik ve dağıtım | Teslimat işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-014_TESLIMAT_ISLEMLERI_ISLEM_KARTI/REFERANS.md) | Lojistik ve dağıtım | Teslimat işlemleri işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-015_TESLIM_EDILEMEYEN_SIPARISLER/REFERANS.md) | Lojistik ve dağıtım | Teslim edilemeyen siparişler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-016_EKSIK_TESLIMATLAR/REFERANS.md) | Lojistik ve dağıtım | Eksik teslimatlar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-017_ARACTAN_URUN_IADESI/REFERANS.md) | Lojistik ve dağıtım | Araçtan ürün iadesi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-018_ARAC_DONUS_ISLEMLERI/REFERANS.md) | Lojistik ve dağıtım | Araç dönüş işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-019_ARAC_DONUS_ISLEMLERI_ISLEM_KARTI/REFERANS.md) | Lojistik ve dağıtım | Araç dönüş işlemleri işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-020_ARAC_SAYIMI/REFERANS.md) | Lojistik ve dağıtım | Araç sayımı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-021_ARAC_HESAP_KAPATMA/REFERANS.md) | Lojistik ve dağıtım | Araç hesap kapatma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-022_DEPOZITO_DONUSLERI/REFERANS.md) | Lojistik ve dağıtım | Depozito dönüşleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [LOJ-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/09_LOJISTIK/LOJ-023_DAGITIM_PERFORMANSI/REFERANS.md) | Lojistik ve dağıtım | Dağıtım performansı | /teslim-performansi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-001_KASA_KARTLARI/REFERANS.md) | Finans | Kasa kartları | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-002_KASA_KARTLARI_ISLEM_KARTI/REFERANS.md) | Finans | Kasa kartları işlem kartı | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-003_KASA_HAREKETLERI/REFERANS.md) | Finans | Kasa hareketleri | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-004_BANKA_KARTLARI/REFERANS.md) | Finans | Banka kartları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-005_BANKA_KARTLARI_ISLEM_KARTI/REFERANS.md) | Finans | Banka kartları işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-006_BANKA_HESAPLARI/REFERANS.md) | Finans | Banka hesapları | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-007_BANKA_HAREKETLERI/REFERANS.md) | Finans | Banka hareketleri | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-008_TAHSILAT_FISLERI/REFERANS.md) | Finans | Tahsilat fişleri | /tahsilatlar | 2–3: liste/filtre/CSV | AÇIK |
| [FIN-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-009_TAHSILAT_FISLERI_ISLEM_KARTI/REFERANS.md) | Finans | Tahsilat fişleri işlem kartı | /tahsilatlar | 2,4,7,16: dağıtım ve TL yöntem izni | AÇIK |
| [FIN-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-010_ODEME_FISLERI/REFERANS.md) | Finans | Ödeme fişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-011_ODEME_FISLERI_ISLEM_KARTI/REFERANS.md) | Finans | Ödeme fişleri işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-012_HAVALE_VE_EFT/REFERANS.md) | Finans | Havale ve EFT | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-013_POS_ISLEMLERI/REFERANS.md) | Finans | POS işlemleri | /pos | 16: POS tahsilat ön kontrolü | AÇIK |
| [FIN-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-014_KREDI_KARTLARI/REFERANS.md) | Finans | Kredi kartları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-015_TICARI_KARTLAR/REFERANS.md) | Finans | Ticari kartlar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-016_TICARI_KARTLAR_ISLEM_KARTI/REFERANS.md) | Finans | Ticari kartlar işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-017_DBS_ISLEMLERI/REFERANS.md) | Finans | DBS işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-018_ALINAN_CEKLER/REFERANS.md) | Finans | Alınan çekler | /cek-senet | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-019_VERILEN_CEKLER/REFERANS.md) | Finans | Verilen çekler | /cek-senet | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-020_ALINAN_SENETLER/REFERANS.md) | Finans | Alınan senetler | /cek-senet | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-021_VERILEN_SENETLER/REFERANS.md) | Finans | Verilen senetler | /cek-senet | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-022_CARI_VIRMAN/REFERANS.md) | Finans | Cari virman | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-023_KASA_VIRMAN/REFERANS.md) | Finans | Kasa virman | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-024_BANKA_VIRMAN/REFERANS.md) | Finans | Banka virman | /kasa | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-025_KUR_FARKLARI/REFERANS.md) | Finans | Kur farkları | /doviz | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-026](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-026_ODEME_PLANLARI/REFERANS.md) | Finans | Ödeme planları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-027](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-027_FATURA_KAPATMA/REFERANS.md) | Finans | Fatura kapatma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-028](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-028_FATURA_KAPATMA_ISLEM_KARTI/REFERANS.md) | Finans | Fatura kapatma işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-029](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-029_FINANSAL_RISK/REFERANS.md) | Finans | Finansal risk | /alacak-risk | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-030](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-030_FINANSAL_RISK_ISLEM_KARTI/REFERANS.md) | Finans | Finansal risk işlem kartı | /alacak-risk | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-031](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-031_NAKIT_AKISI/REFERANS.md) | Finans | Nakit akışı | /nakit-planlama | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [FIN-032](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/10_FINANS/FIN-032_BANKA_MUTABAKATI/REFERANS.md) | Finans | Banka mutabakatı | /mutabakat | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-001_HESAP_PLANI/REFERANS.md) | Muhasebe | Hesap planı | /muhasebe/hesap-plani | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-002_MUHASEBE_FISLERI/REFERANS.md) | Muhasebe | Muhasebe fişleri | /muhasebe/yevmiye | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-003_MUHASEBE_FISLERI_ISLEM_KARTI/REFERANS.md) | Muhasebe | Muhasebe fişleri işlem kartı | /muhasebe/yevmiye | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-004_MAHSUP_FISLERI/REFERANS.md) | Muhasebe | Mahsup fişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-005_TAHSIL_FISLERI/REFERANS.md) | Muhasebe | Tahsil fişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-006_TEDIYE_FISLERI/REFERANS.md) | Muhasebe | Tediye fişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-007_ACILIS_FISLERI/REFERANS.md) | Muhasebe | Açılış fişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-008_KAPANIS_FISLERI/REFERANS.md) | Muhasebe | Kapanış fişleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-009_OTOMATIK_MUHASEBE_BAGLANTILARI/REFERANS.md) | Muhasebe | Otomatik muhasebe bağlantıları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-010_MIZAN/REFERANS.md) | Muhasebe | Mizan | /muhasebe | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-011_MUAVIN_DEFTER/REFERANS.md) | Muhasebe | Muavin defter | /muhasebe/muavin | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-012_YEVMIYE_DEFTERI/REFERANS.md) | Muhasebe | Yevmiye defteri | /muhasebe/yevmiye | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-013_BUYUK_DEFTER/REFERANS.md) | Muhasebe | Büyük defter | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-014_BILANCO/REFERANS.md) | Muhasebe | Bilanço | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-015_GELIR_TABLOSU/REFERANS.md) | Muhasebe | Gelir tablosu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-016_MASRAF_MERKEZI_RAPORLARI/REFERANS.md) | Muhasebe | Masraf merkezi raporları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-017_DONEM_ISLEMLERI/REFERANS.md) | Muhasebe | Dönem işlemleri | /yonetim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-018_AY_SONU_ISLEMLERI/REFERANS.md) | Muhasebe | Ay sonu işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-019_AY_SONU_ISLEMLERI_ISLEM_KARTI/REFERANS.md) | Muhasebe | Ay sonu işlemleri işlem kartı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-020_YIL_SONU_ISLEMLERI/REFERANS.md) | Muhasebe | Yıl sonu işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-021_AMORTISMAN/REFERANS.md) | Muhasebe | Amortisman | /amortisman-cetveli | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-022_VERGI_RAPORLARI/REFERANS.md) | Muhasebe | Vergi raporları | /raporlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-023_E_DEFTER_ALTYAPISI/REFERANS.md) | Muhasebe | E-defter altyapısı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-001_URUN_RECETELERI/REFERANS.md) | Üretim ve maliyet | Ürün reçeteleri | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-002_RECETE_REVIZYONLARI/REFERANS.md) | Üretim ve maliyet | Reçete revizyonları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-003_OPERASYONLAR/REFERANS.md) | Üretim ve maliyet | Operasyonlar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-004_IS_MERKEZLERI/REFERANS.md) | Üretim ve maliyet | İş merkezleri | /kapasite | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-005_IS_EMIRLERI/REFERANS.md) | Üretim ve maliyet | İş emirleri | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-006_URETIM_PLANLAMA/REFERANS.md) | Üretim ve maliyet | Üretim planlama | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-007_MALZEME_IHTIYAC_PLANLAMA/REFERANS.md) | Üretim ve maliyet | Malzeme ihtiyaç planlama | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-008_HAMMADDE_SARFI/REFERANS.md) | Üretim ve maliyet | Hammadde sarfı | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-009_MAMUL_GIRISLERI/REFERANS.md) | Üretim ve maliyet | Mamul girişleri | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-010_YARI_MAMULLER/REFERANS.md) | Üretim ve maliyet | Yarı mamuller | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-011_FIRE_VE_HURDA/REFERANS.md) | Üretim ve maliyet | Fire ve hurda | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-012_KALITE_KONTROL/REFERANS.md) | Üretim ve maliyet | Kalite kontrol | /uretim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-013_URETIM_GERCEKLESMELERI/REFERANS.md) | Üretim ve maliyet | Üretim gerçekleşmeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-014_FIILI_MALIYET/REFERANS.md) | Üretim ve maliyet | Fiili maliyet | /uretim-maliyet | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-015_STANDART_MALIYET/REFERANS.md) | Üretim ve maliyet | Standart maliyet | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-016_MALIYET_FARKLARI/REFERANS.md) | Üretim ve maliyet | Maliyet farkları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [URT-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/12_URETIM/URT-017_GENEL_URETIM_GIDERLERI/REFERANS.md) | Üretim ve maliyet | Genel üretim giderleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-001_YILLIK_BUTCELER/REFERANS.md) | Bütçe ve harcama | Yıllık bütçeler | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-002_AYLIK_BUTCELER/REFERANS.md) | Bütçe ve harcama | Aylık bütçeler | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-003_DEPARTMAN_BUTCELERI/REFERANS.md) | Bütçe ve harcama | Departman bütçeleri | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-004_MASRAF_MERKEZI_BUTCELERI/REFERANS.md) | Bütçe ve harcama | Masraf merkezi bütçeleri | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-005_HARCAMA_TALEPLERI/REFERANS.md) | Bütçe ve harcama | Harcama talepleri | /giderler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-006_BUTCE_REZERVASYONLARI/REFERANS.md) | Bütçe ve harcama | Bütçe rezervasyonları | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-007_BUTCE_REVIZYONLARI/REFERANS.md) | Bütçe ve harcama | Bütçe revizyonları | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-008_HARCAMA_ONAYLARI/REFERANS.md) | Bütçe ve harcama | Harcama onayları | /giderler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-009_GERCEKLESEN_GIDERLER/REFERANS.md) | Bütçe ve harcama | Gerçekleşen giderler | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-010_BUTCE_SAPMALARI/REFERANS.md) | Bütçe ve harcama | Bütçe sapmaları | /butce-kontrol | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-011_SATIS_KAMPANYA_BUTCELERI/REFERANS.md) | Bütçe ve harcama | Satış kampanya bütçeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [BTC-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/13_BUTCE/BTC-012_DISTRIBUTOR_HARCAMALARI/REFERANS.md) | Bütçe ve harcama | Distribütör harcamaları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-001_E_FATURA/REFERANS.md) | E-dönüşüm | E-fatura | /e-donusum | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-002_E_ARSIV/REFERANS.md) | E-dönüşüm | E-arşiv | /e-donusum | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-003_E_IRSALIYE/REFERANS.md) | E-dönüşüm | E-irsaliye | /e-donusum | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-004_GELEN_BELGELER/REFERANS.md) | E-dönüşüm | Gelen belgeler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-005_GIDEN_BELGELER/REFERANS.md) | E-dönüşüm | Giden belgeler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-006_BELGE_DURUM_SORGULAMA/REFERANS.md) | E-dönüşüm | Belge durum sorgulama | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-007_KABUL_VE_RET_ISLEMLERI/REFERANS.md) | E-dönüşüm | Kabul ve ret işlemleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-008_XML_GORUNTULEME/REFERANS.md) | E-dönüşüm | XML görüntüleme | /e-donusum | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-009_BELGE_ESLESTIRME/REFERANS.md) | E-dönüşüm | Belge eşleştirme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-010_ENTEGRATOR_AYARLARI/REFERANS.md) | E-dönüşüm | Entegratör ayarları | /e-donusum/ayarlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-011_GONDERIM_HATA_KAYITLARI/REFERANS.md) | E-dönüşüm | Gönderim hata kayıtları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [EDO-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/14_E_DONUSUM/EDO-012_TEKRAR_GONDERIM_YONETIMI/REFERANS.md) | E-dönüşüm | Tekrar gönderim yönetimi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-001_ONAY_TANIMLARI/REFERANS.md) | İş akışı | Onay tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-002_ONAY_SEVIYELERI/REFERANS.md) | İş akışı | Onay seviyeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-003_ONAY_BEKLEYENLER/REFERANS.md) | İş akışı | Onay bekleyenler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-004_ONAYLANANLAR/REFERANS.md) | İş akışı | Onaylananlar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-005_REDDEDILENLER/REFERANS.md) | İş akışı | Reddedilenler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-006_VEKALET/REFERANS.md) | İş akışı | Vekâlet | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-007_YETKI_DEVRI/REFERANS.md) | İş akışı | Yetki devri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-008_REVIZYON_TALEPLERI/REFERANS.md) | İş akışı | Revizyon talepleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-009_ISLEM_TARIHCESI/REFERANS.md) | İş akışı | İşlem tarihçesi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [ISA-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/15_IS_AKISI/ISA-010_BILDIRIMLER/REFERANS.md) | İş akışı | Bildirimler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-001_MERKEZI_RAPOR_KUTUPHANESI/REFERANS.md) | Raporlama ve sistem | Merkezi rapor kütüphanesi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-002_KULLANICIYA_OZEL_RAPORLAR/REFERANS.md) | Raporlama ve sistem | Kullanıcıya özel raporlar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-003_KAYDEDILEN_RAPOR_FILTRELERI/REFERANS.md) | Raporlama ve sistem | Kaydedilen rapor filtreleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-004_YONETIM_PANELLERI/REFERANS.md) | Raporlama ve sistem | Yönetim panelleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-005_KULLANICILAR/REFERANS.md) | Raporlama ve sistem | Kullanıcılar | /kullanicilar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-006_ROLLER/REFERANS.md) | Raporlama ve sistem | Roller | /kullanicilar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-007_YETKILER/REFERANS.md) | Raporlama ve sistem | Yetkiler | /kullanicilar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-008_SISTEM_PARAMETRELERI/REFERANS.md) | Raporlama ve sistem | Sistem parametreleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-009_BELGE_NUMARALANDIRMA/REFERANS.md) | Raporlama ve sistem | Belge numaralandırma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-010_DINAMIK_ALAN_TANIMLARI/REFERANS.md) | Raporlama ve sistem | Dinamik alan tanımları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-011_ENTEGRASYON_AYARLARI/REFERANS.md) | Raporlama ve sistem | Entegrasyon ayarları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-012_VERI_AKTARIM_SABLONLARI/REFERANS.md) | Raporlama ve sistem | Veri aktarım şablonları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-013_DENETIM_KAYITLARI/REFERANS.md) | Raporlama ve sistem | Denetim kayıtları | /denetim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-014_SISTEM_HATA_KAYITLARI/REFERANS.md) | Raporlama ve sistem | Sistem hata kayıtları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-015_YEDEKLEME_VE_GERI_YUKLEME/REFERANS.md) | Raporlama ve sistem | Yedekleme ve geri yükleme | /yonetim | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-001_GUN_BASLANGICI/REFERANS.md) | Mobil saha satış | Gün başlangıcı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-002_GUNLUK_RUT/REFERANS.md) | Mobil saha satış | Günlük rut | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-003_MUSTERI_ZIYARETI/REFERANS.md) | Mobil saha satış | Müşteri ziyareti | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-004_MUSTERI_BILGILERI/REFERANS.md) | Mobil saha satış | Müşteri bilgileri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-005_CARI_BAKIYE/REFERANS.md) | Mobil saha satış | Cari bakiye | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-006_ACIK_FATURALAR/REFERANS.md) | Mobil saha satış | Açık faturalar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-007_URUN_KATALOGU/REFERANS.md) | Mobil saha satış | Ürün kataloğu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-008_BARKOD_OKUTMA/REFERANS.md) | Mobil saha satış | Barkod okutma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-009_SICAK_SATIS/REFERANS.md) | Mobil saha satış | Sıcak satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-010_SOGUK_SATIS/REFERANS.md) | Mobil saha satış | Soğuk satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-011_KAMPANYALAR/REFERANS.md) | Mobil saha satış | Kampanyalar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-012_SIPARIS/REFERANS.md) | Mobil saha satış | Sipariş | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-013_FATURA/REFERANS.md) | Mobil saha satış | Fatura | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-014_IADE/REFERANS.md) | Mobil saha satış | İade | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-015_TAHSILAT/REFERANS.md) | Mobil saha satış | Tahsilat | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-016_TESLIMAT/REFERANS.md) | Mobil saha satış | Teslimat | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-017_IMZA/REFERANS.md) | Mobil saha satış | İmza | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-018_ANKET/REFERANS.md) | Mobil saha satış | Anket | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-019_RAF_KONTROLU/REFERANS.md) | Mobil saha satış | Raf kontrolü | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-020_URUN_BULUNURLUGU/REFERANS.md) | Mobil saha satış | Ürün bulunurluğu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MOB-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/17_MOBIL_SAHA/MOB-021_GUN_SONU/REFERANS.md) | Mobil saha satış | Gün sonu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-016_GUNLUK_HAFTALIK_AYLIK_VE_YILLIK_SATIS/REFERANS.md) | Raporlama ve sistem | Günlük, haftalık, aylık ve yıllık satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-017_URUN_BAZLI_SATIS/REFERANS.md) | Raporlama ve sistem | Ürün bazlı satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-018_MARKA_VE_KATEGORI_BAZLI_SATIS/REFERANS.md) | Raporlama ve sistem | Marka ve kategori bazlı satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-019_MUSTERI_BAZLI_SATIS/REFERANS.md) | Raporlama ve sistem | Müşteri bazlı satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-020_TEMSILCI_BAZLI_SATIS/REFERANS.md) | Raporlama ve sistem | Temsilci bazlı satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-021_BOLGE_VE_KANAL_BAZLI_SATIS/REFERANS.md) | Raporlama ve sistem | Bölge ve kanal bazlı satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-022_BRUT_NET_SATIS/REFERANS.md) | Raporlama ve sistem | Brüt/net satış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-023_ISKONTO_VE_PROMOSYON/REFERANS.md) | Raporlama ve sistem | İskonto ve promosyon | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-024_SATIS_KARLILIGI/REFERANS.md) | Raporlama ve sistem | Satış kârlılığı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-025_IADE_ANALIZI/REFERANS.md) | Raporlama ve sistem | İade analizi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-026](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-026_HEDEF_GERCEKLESMESI/REFERANS.md) | Raporlama ve sistem | Hedef gerçekleşmesi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-027](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-027_PRIM_HESAPLAMASI/REFERANS.md) | Raporlama ve sistem | Prim hesaplaması | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-028](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-028_ZIYARET_PERFORMANSI/REFERANS.md) | Raporlama ve sistem | Ziyaret performansı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-029](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-029_AKTIF_MUSTERI_SAYISI/REFERANS.md) | Raporlama ve sistem | Aktif müşteri sayısı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-030](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-030_MUSTERI_PENETRASYONU/REFERANS.md) | Raporlama ve sistem | Müşteri penetrasyonu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-031](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-031_STOK_DURUMU/REFERANS.md) | Raporlama ve sistem | Stok durumu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-032](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-032_STOK_HAREKETLERI/REFERANS.md) | Raporlama ve sistem | Stok hareketleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-033](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-033_STOK_YASLANDIRMA/REFERANS.md) | Raporlama ve sistem | Stok yaşlandırma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-034](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-034_SKT_YAKLASAN_URUNLER/REFERANS.md) | Raporlama ve sistem | SKT yaklaşan ürünler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-035](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-035_STOK_DEVIR_HIZI/REFERANS.md) | Raporlama ve sistem | Stok devir hızı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-036](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-036_SATIN_ALMA_ANALIZI/REFERANS.md) | Raporlama ve sistem | Satın alma analizi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-037](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-037_TEDARIKCI_PERFORMANSI/REFERANS.md) | Raporlama ve sistem | Tedarikçi performansı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-038](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-038_ACIK_SIPARISLER/REFERANS.md) | Raporlama ve sistem | Açık siparişler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-039](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-039_SIPARIS_KARSILAMA_ORANI/REFERANS.md) | Raporlama ve sistem | Sipariş karşılama oranı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-040](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-040_SEVKIYAT_PERFORMANSI/REFERANS.md) | Raporlama ve sistem | Sevkiyat performansı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-041](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-041_ARAC_YUKLEME_VE_KAPANIS/REFERANS.md) | Raporlama ve sistem | Araç yükleme ve kapanış | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-042](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-042_CARI_EKSTRE/REFERANS.md) | Raporlama ve sistem | Cari ekstre | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-043](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-043_CARI_YASLANDIRMA/REFERANS.md) | Raporlama ve sistem | Cari yaşlandırma | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-044](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-044_RISK_VE_KREDI_LIMITLERI/REFERANS.md) | Raporlama ve sistem | Risk ve kredi limitleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-045](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-045_TAHSILAT_PERFORMANSI/REFERANS.md) | Raporlama ve sistem | Tahsilat performansı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-046](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-046_KASA_VE_BANKA/REFERANS.md) | Raporlama ve sistem | Kasa ve banka | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-047](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-047_NAKIT_AKISI/REFERANS.md) | Raporlama ve sistem | Nakit akışı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-048](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-048_MUHASEBE_RAPORLARI/REFERANS.md) | Raporlama ve sistem | Muhasebe raporları | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-049](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-049_BUTCE_GERCEKLESMELERI/REFERANS.md) | Raporlama ve sistem | Bütçe gerçekleşmeleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-050](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-050_URETIM_MALIYETLERI/REFERANS.md) | Raporlama ve sistem | Üretim maliyetleri | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-001_URUN_REHBERI/REFERANS.md) | Yardımcı pencereler | Ürün rehberi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-002_MUSTERI_REHBERI/REFERANS.md) | Yardımcı pencereler | Müşteri rehberi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-003_DEPO_REHBERI/REFERANS.md) | Yardımcı pencereler | Depo rehberi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-004_TEMSILCI_REHBERI/REFERANS.md) | Yardımcı pencereler | Temsilci rehberi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-005_HESAP_PLANI_REHBERI/REFERANS.md) | Yardımcı pencereler | Hesap planı rehberi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-006_COKLU_KAYIT_SECIMI/REFERANS.md) | Yardımcı pencereler | Çoklu kayıt seçimi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-007_GELISMIS_FILTRE/REFERANS.md) | Yardımcı pencereler | Gelişmiş filtre | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-008_KOLON_YONETIMI/REFERANS.md) | Yardımcı pencereler | Kolon yönetimi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-009_EXCEL_DISA_AKTAR/REFERANS.md) | Yardımcı pencereler | Excel dışa aktar | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-010_EXCEL_ICE_AL/REFERANS.md) | Yardımcı pencereler | Excel içe al | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-011_SERI_VE_LOT_SECIMI/REFERANS.md) | Yardımcı pencereler | Seri ve lot seçimi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-012_ISKONTO_VE_KAMPANYA_SIMULASYONU/REFERANS.md) | Yardımcı pencereler | İskonto ve kampanya simülasyonu | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-013_BELGE_ESLESTIRME/REFERANS.md) | Yardımcı pencereler | Belge eşleştirme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-014_ILISKILI_HAREKETLER/REFERANS.md) | Yardımcı pencereler | İlişkili hareketler | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-015_ISLEM_GECMISI/REFERANS.md) | Yardımcı pencereler | İşlem geçmişi | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-016_ONAY_VE_RET/REFERANS.md) | Yardımcı pencereler | Onay ve ret | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-017_IPTAL_VE_TERS_KAYIT/REFERANS.md) | Yardımcı pencereler | İptal ve ters kayıt | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-018_UYARI_VE_HATA/REFERANS.md) | Yardımcı pencereler | Uyarı ve hata | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-019_KAYDEDILMEMIS_DEGISIKLIK/REFERANS.md) | Yardımcı pencereler | Kaydedilmemiş değişiklik | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [YRD-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/19_YARDIMCI_PENCERELER/YRD-020_YAZDIRMA_VE_ON_IZLEME/REFERANS.md) | Yardımcı pencereler | Yazdırma ve ön izleme | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-051](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-051_CALISMA_ALANI/REFERANS.md) | Raporlama ve sistem | Çalışma alanı | EKSİK | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-052](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-052_PROJELER_VE_HAKEDIS/REFERANS.md) | Raporlama ve sistem | Projeler ve hakediş | /projeler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-053](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-053_BAYI_PORTALI/REFERANS.md) | Raporlama ve sistem | Bayi portalı | /bayi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-054](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-054_CALISMA_ALANI_TASARIMI/REFERANS.md) | Raporlama ve sistem | Çalışma alanı tasarımı | /calisma-alani | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-055](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-055_INSAN_KAYNAKLARI/REFERANS.md) | Raporlama ve sistem | İnsan kaynakları | /ik | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-056](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-056_PAZARYERI_AKTARIMI/REFERANS.md) | Raporlama ve sistem | Pazaryeri aktarımı | /pazaryeri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-057](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-057_PROFIL_VE_MFA/REFERANS.md) | Raporlama ve sistem | Profil ve MFA | /profil | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-058](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-058_DEPO_BARKOD_SORGUSU/REFERANS.md) | Raporlama ve sistem | Depo barkod sorgusu | /depo-barkod | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-059](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-059_TOPLAMA_VE_PAKETLEME/REFERANS.md) | Raporlama ve sistem | Toplama ve paketleme | /toplama | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-060](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-060_TEDARIK_VE_BORC_MERKEZI/REFERANS.md) | Raporlama ve sistem | Tedarik ve borç merkezi | /tedarik-merkezi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [SYS-061](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/16_RAPORLAMA_SISTEM/SYS-061_SABIT_KIYMETLER/REFERANS.md) | Raporlama ve sistem | Sabit kıymetler | /sabit-kiymet | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-024_DOVIZ_DEGERLEME/REFERANS.md) | Muhasebe | Döviz değerleme | /muhasebe/doviz-degerleme | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |
| [MUH-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/11_MUHASEBE/MUH-025_KDV_KAPANISI/REFERANS.md) | Muhasebe | KDV kapanışı | /muhasebe/kdv-kapanisi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | AÇIK |

## Kullanıcının toplu paket sırası

| Paket | Ekran |
|---|---:|
| Ürünler ve müşteriler | 88 |
| Satış organizasyonu, satış ve kampanyalar | 65 |
| Satın alma, stok/depo ve lojistik | 66 |
| Finans, muhasebe, bütçe ve e-dönüşüm | 81 |
| Organizasyon, üretim, iş akışı | 44 |
| Raporlama, sistem, mobil ve yardımcı pencereler | 102 |
| Toplam | 446 |

İlk paket ayrıntıları [PANORAMA_PAKET_01_URUN_CARI.md](PANORAMA_PAKET_01_URUN_CARI.md). Her teslimde 11 MD, gerçek test kanıtları, görsel durum, benzersiz ekran sayısı. Main/canlı korunur, ara kurulum yok.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Aşama 18 iki mevcut kısmi hedefi ilerletir: URN-001 ve CRM-001. 0 yeni benzersiz hedef. Kısmi 50/446 (38/88 ürün/cari), diğer 396; kesin 0. Bu bir tamamlanmış ekran sayımı değildir.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Aşama 19 iki önceden kısmi hedefi ilerletir; 0 yeni benzersiz hedef. 50/446 kısmi, 38/88 paket kısmi, 0 kesin. /tanimlar ortak etki, ayrı hedef sayılmadı.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Aşama 20 önceden kısmi iki hedefi ilerletti, 0 yeni benzersiz hedef. 50/446 kısmi, 38/88 paket kısmi, 0 kesin.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

Aşama 21 kart bağlamını iyileştirir; benzersiz alt ekran eşleştirmesi yeniden sayılmadığından kısmi 50/446, 38/88 ve kesin 0 korunur. Yeni bitmiş ekran iddiası yok.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Aşama 22 mevcut kısmi kart/bağlantı işlevlerini ilerletti. Yeni benzersiz ekran sayılmadı: 50/446 kısmi, 38/88 paket kısmi, 0 kesin.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Aşama 23 mevcut kısmi hedefleri ilerletti. Yeni benzersiz ekran sayılmadı: 50/446 kısmi, 38/88 paket kısmi, 0 kesin.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

Aşama 24 mevcut kısmi hedeflerde ilerleme; yeni benzersiz ekran yok. 50/446 kısmi, 38/88 paket kısmi, 0 kesin.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Aşama 25 mevcut kısmi hedefleri ilerletir, yeni benzersiz ekran sayılmadı. 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Aşama 26 önceden kısmi hedefleri ilerletti; yeni benzersiz ekran sayılmadı. 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Aşama 27 mevcut kısmi hedefi ilerletir; yeni benzersiz ekran sayılmadı. 50/446 genel, 38/88 paket kısmi, 0 kesin.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Aşama 28 mevcut kısmi hedefi ilerletti; 50/446 genel ve 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

Aşama 29 mevcut kısmi ürün kartı hedefini ilerletir. Yeni benzersiz ekran sayılmadı: 50/446 genel, 38/88 paket, 0 kesin.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Aşama 30 mevcut kısmi ürün kartı hedefini ilerletir; yeni benzersiz ekran sayılmadı: 50/446 genel, 38/88 paket, 0 kesin.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

Aşama 31 mevcut kısmi hedefleri ilerletti; 50/446 genel, 38/88 paket, kesin 0.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Yeni benzersiz hedef sayılmadı: 50/446 genel, 38/88 paket kısmi, 0 kesin.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Yeni benzersiz hedef sayılmadı; 50/446 genel ve 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Aşama 33 mevcut kısmi hedefi ilerletti; 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Aşama 34 mevcut kısmi hedefi ilerletti, yeni benzersiz ekran sayılmadı: 50/446 genel, 38/88 paket, kesin 0.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Yeni benzersiz hedef sayılmadı: 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Yeni benzersiz hedef sayılmadı; 50/446 genel ve 38/88 paket kısmi, kesin 0. Depozito iade ekranı bağımsız olarak açık.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Aşama 37 bağımsız taslak rotası ekler. Yeni hedef eşleştirmesi/sayımı yeniden yapılmadı; önceki 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Mevcut kısmi hedef ilerletildi, yeni hedef sayımı yok: önceki 50/446 genel, 38/88 paket, kesin 0.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Mevcut kısmi hedef ilerletildi, sayım değişmedi: önceki 50/446 ve 38/88, kesin 0.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Yeni hedef sayımı yapılmadı; önceki 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Yeni hedef sayımı yok: önceki 50/446 genel, 38/88 paket kısmi, kesin 0.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Önceki 50/446 genel ve 38/88 paket kısmi sayımı korunur; yeni kesin ekran yok.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

50/446 genel ve 38/88 paket kısmi sayımı korunur; kesin 0.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Önceki 50/446 genel ve 38/88 paket kısmi sayımı korunur; kesin 0. Simülasyondaki 15 örnek ekran geliştirme sayımına dahil edilmez.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Önceki 50/446 genel ve 38/88 paket kısmi sayımı korunur. Tam kabul yok.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Önceki 50/446 genel kısmi, 38/88 paket kısmi; yeni benzersiz ekran sayılmadı.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

Yeni model 446 benzersiz ID, 18 modül, 32 dengeli modül paketi; B01 ortak liste altyapısı. 50/446 önceki doğrudan kısmi, 38/88 paket, kesin 0. Yeni ekran sayılmadı. Ayrıntı PANORAMA_TOPLU_GELISTIRME_MODELI.md.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B02: ortak filtre ve gerçek CI onarım adayı. 50/446 önceki doğrudan kısmi; kesin 0. Yeni ekran kabulü sayılmaz.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B03 T01: ORG-002, ORG-003, ORG-004, ORG-005, ORG-007, ORG-009, ORG-010, ORG-013, ORG-014, ORG-016 kaynak adayı KISMİ; ORG-001, ORG-006, ORG-008, ORG-011, ORG-012, ORG-015 mevcut bağlantıları korunur, yeni kabul yok; ORG-017 açık. Önceki 50/446 + 10 kaynak adayı, kesin 0. Teknik ve görsel kabul ayrı.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04 T02 URN-001–015 kaynak karşılaştırması; mevcut ürün kartı alt sekmelerinin işlevleri yeniden sayılmaz. 60/446 kısmi önceki sayım, kesin 0. CI bekliyor, görsel NOT_RUN.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

B05 URN-021–029 kaynak kapsamı genişletildi, URN-017/020/030 mevcut; URN-016/018/019 açık. 60/446 önceki kısmi sayımı korunur, mükerrer sayım yok. Kesin 0.

## B05 — gerçek teknik kabul sonucu (7 Aralık 2026)

Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738, GitHub Actions run 47708028924/job 146266955981: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708028924 . Gerçek job logu doğrulandı: 334/334 yerel test PASS, 0 FAIL, 0 SKIP. Üç yeni ürün tanımı testi 285–287 PASS. Lint PASS, üretim derlemesi PASS, mevcut HTTP regresyon kabulü 1/1 PASS. Yeni ekrana özel HTTP/tarayıcı senaryosu yok; gerçek ekran ve Panorama karşılaştırması NOT_RUN. Önceki 60/446 genel, 38/88 ürün/cari kısmi sayımı korunur; kesin 0. Ana dal ve canlı veri korunur.


## B06.1 — Ürün bileşim bütünlüğü adayı (7 Aralık 2026)

Taban `7e21bfbcc8f3a707b7d955f7cebc943b427b62f9`; dal `development/panorama-ilk-toplu`. B05 gerçek CI 334/334, lint/build/HTTP PASS. B06.1: bağlı karma koli/depozito tanımları varken temel birim değişikliği (pasif tarihçe dahil) engellenir; etkin kesirli bileşen miktarı zorunlu seri takibine geçişi engeller. Şirket kapsamı mevcut store üzerinden korunur; kaynak ilişki satırları değiştirilmez. İki yeni SQLite regresyon senaryosu mevcut test dosyasına eklendi. B06.1 CI ve görsel kabul NOT_RUN; beklenen yerel 336, kesin ekran tamam sayısı artmadı. Şema 053, migration yok, main ve canlı veri korunur, ara kurulum yok. Resmi referans https://yardim.univera.com.tr/Help/tr-TR/Urun.html ürün tipi, birim, karma koli ve depozito işlevlerini doğrular; bu bütünlük kilitleri EFE'nin özgün güvenli tasarım kararıdır. B06'nın barkod/ambalaj, ürün özellik/eşdeğer, demirbaş/hizmet/rakip, fiyat ve rapor kapsamı halen açık; mevcut modüllerle ekran bazında karşılaştırılacak. Kanıt: audit/evidence/PANORAMA_B06_1_TEST.md.


## B06.1 gerçek kabul — 7 Aralık 2026
Kaynak f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; run 47708875989/job 146269639360: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Gerçek job logu: 336/336 yerel PASS, 0 FAIL, 0 SKIP, yeni testler 291–292 PASS; lint/build/HTTP 1/1 PASS. Ekran ve görsel NOT_RUN.


## B06.2 / T04 ürün çalışma alanları — 7 Aralık 2026
Taban f4a8303fe31d26ef681e1656d8e65cad9a5ab0c7; /urunler mevcut rota korunarak 15 sekmeli ürün çalışma alanı. URN-031 barkod, 032 birim/ambalaj, 033 depozito tür kartları, 034 karma koli, 035 paket, 036 hizmet, 037 demirbaş, 038 rakip, 039 fiziksel özellik, 040 muadil, 041–042 fiyat kartı/simülasyon, 043 hareket, 044 mevcut toplu sınıflandırma, 045 stok inceleme. Mevcut gerçek paneller yeniden kullanılır; alt kayıtların şirket geneli ayrı listesi/CSV ve dinamik özellik, tam raporlar, depozito ilişki ana ürünlerinin bağımsız sorgusu açık. Depozito tür listesi yalnız Depozito kartlarını kapsar; tüm ana ürünlerin ilişkileri genel ürün kartında korunur. Tür kapsamı sunucu ve CSV'de admin/allowlist/şirket ile sabit, özel tür formu türü sabit yazar; kapsamlı toplu işlem yalnız genel ve toplu sekmede. CSV ürün kartlarını içerir, alt satırları değil. Katalog 15 REFERANS.md incelendi; 13 doğrulanamayan resmi eşleşme, URN-041/042 fiyat kılavuzu bağlantısı mevcut (https://yardim.univera.com.tr/Help/tr-TR/Fiyat.html), bu tur dış sayfa/görsel yeniden erişimi yok. Özgün EFE çalışma alanı seçimi, Panorama birebir ekran iddiası yok. 1 yeni SQLite test; beklenen 337; yeni CI, ekran, 3 çözünürlük, görsel NOT_RUN. Aday şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 sayımı yeniden yapılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


## B06.3 — 7 Aralık 2026
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47. URN-031/032/033/034/035/040/041/042 için 5 şirket geneli gerçek alt kayıt listesi: alternatif barkod, birim/ambalaj, fiyat, muadil, bileşim. Sunucu admin/şirket ve kolon kapsamı, filtre/sıralama/sayfalama, aynı kapsam CSV. Detay ilgili ürünün gerçek işlem paneli; yeni kayıt ürün üzerinden, ana barkod kartta; bileşim listesi iki türü birlikte gösterir. Dinamik özellik, tam rapor, gerçek ekran/Panorama görseli NOT_RUN. Şema 053; migration yok. 1 yeni SQLite test, beklenen 338; yeni CI henüz doğrulanmadı. B06.2 gerçek kabul 337/337, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Önceki 60/446 kısmi, kesin 0 sayımı değişmedi. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932. URN-018/039, şartname 18. Altı veri tipi: metin, sayı, tarih, evet/hayır, seçim, ürün referansı. Ayrı özellik tanımı ve ürün değer kayıtları, gerekçe, kart denetim izi, admin ve şirket kapsamı, sayfalı ürün paneli, şirket geneli filtre/sıralama/CSV. Migration 054 iki benzersiz indeks ve tanım lookup; eski kayıtlar değiştirilmez. Tanım kodu/tipi sabit, değer bulunan tanım seçenekleri sabit, pasifleştirme tarihçeyi korur. İsteğe bağlı alanlar; zorunluluk, genel dinamik alan motoru, belge/entegrasyon ve tam rapor açık. Resmi ekran eşleşmesi DOĞRULANAMADI, özgün EFE çözümü. Yeni test ve ekran/görsel NOT_RUN; beklenen 339. Önceki B06.3 338/338, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B07_TEST.md.


## B07.1 — 7 Aralık 2026: başarısız kabul onarımı
B07 kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932; run 47710798642/job 146275744934 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710798642 . Gerçek log: 339 yerel, 316 PASS, 23 FAIL, 0 SKIP; lint/build/HTTP 1/1 PASS; genel FAIL. Kök neden 22 yedek/restore ve güncelleme provasında ortak CURRENT_SCHEMA=53 (054 migration ile uyuşmuyor); 1 özellik testinde yanlış varsayılan sortKey=code (ProductAttributeValue için attribute_code geçerli). B07.1: ortak beklenen şema 54; diğer doğrulamalar ve yanlış hedef reddi korunur; yabancı şirket boş liste testinde izinli sortKey, yetkisiz kolon reddi değişmez. Yeni 053→054 gerçek yedek/geri yükleme regresyonu: eski kayıt/audit aynı, kaynak ve yedek 053, hedef 054, benzersiz tanım ve ürün-değer çifti, şirket ayrımı. Beklenen 340 test, yeni CI NOT_RUN. Üretim kodu/migration değiştirilmedi; main ve canlı korunur; ürün raporlarına geçiş kabul sonrasına bırakıldı. Görsel NOT_RUN. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.


## B08 — ürün raporları, 7 Aralık 2026
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a. URN-045/043: iki salt okunur sanal grid, fiziksel ürün stok defteri dengesi ve şirket geneli hareket defteri. İşaretli mili birim toplam, minimum/maksimum, sıfır/negatif, pasif/hareketsiz ürün, belge/depo/raf/lot/seri/maliyet, dahil tarih sınırları, şirket/admin kapsamı, filtre/sıralama/sayfalama ve tüm eşleşmeler CSV. Fiziksel bakiye satışa uygun stok değildir, farklı birimler toplanmaz. Mevcut kart stok/iz/maliyet paneline bağlanır. Güncel ad/birim tarihsel snapshot değildir. Tarihsel stok, değerleme ve kârlılık raporları açık; resmi Panorama URN-045 görseli DOĞRULANAMADI. Şema 054 değişmedi. Yeni test 341 beklenir, yeni CI ve görsel NOT_RUN. B07.1 340/340, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B08_TEST.md.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Kaynak a4eb5b7cab0effde473601d4d759788487544824. URN-045: başlangıç öncesi açılış, iki sınır dahil giriş/çıkış ve kapanış, kayıtlı signed total_cost kuruş toplamı, eksik maliyette ilgili tutar NULL, belirsiz tarihler ayrı sayılır ve maliyet güvenilmez. BigInt sabit nokta ve SQLite tam sayı toplamı; şirket/admin, sayfalama, filtre, sıralama, tarih kolonlu tüm CSV. Güncel kart bilgileri; finansal değerleme, geçmiş birim snapshot, tarihsel rezervasyon/karantina ve kârlılık açık. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 342 beklenir, CI NOT_RUN. B08 gerçek kabul 341/341, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B09_TEST.md.


## B10 — ürün fatura performansı, 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87. URN-045: ürün bazlı kesinleşmiş satış/alış fatura özeti ve cari/belge anı temsilci filtreli fatura kalemleri. Tarih zorunlu; kayıtlı TL matrah, satış miktarı, alış miktarı, açıkça kayıtlı line_cost_total, iade öncesi brüt fark/marj, eksik alan sayısı. Admin/şirket, filtre/sayfa/sıralama, tarih kolonlu tüm CSV. Kayıtlı TL karşılıkları, yeniden kur yok. Eksik tutar/maliyet NULL; yalnız güncel posted faturalar, iade/iptal olaylarının netleştirilmesi ve cari/temsilci gruplanmış özetler açık. Ürün özetinde mevcut kartlar, kalemlerde kayıp kart dahil; kalemsiz/geçersiz tarihli faturalar kapsam dışı. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 343 beklenir; CI NOT_RUN. B09 342/342, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B10_TEST.md.


## B10 gerçek kabul ve kalıcı çalışma optimizasyonu — 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87; run 47714141854/job 146286367205 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47714141854. Gerçek log: 343/343 PASS, 0 FAIL/SKIP, test 294 PASS; lint/build/HTTP 1/1 PASS. Panorama gerçek ekranı NOT_RUN; önceki kapsam sınırlamaları geçerli. Kullanıcının yeni kalıcı çalışma ve sohbet kapasitesi optimizasyonu AGENTS.md dosyasına eklendi: 5–6 satır sonuç, tüm teknik ayrıntılar MD, SHA doğrulaması, zorunlu inceleme/test/görsel/kapsam aynı, main ve mevcut işlevler korunur. Bu belge turunda üretim kaynak kodu veya şema değişmez. B11 sonraki iş: iade/iptal olayları, cari/temsilci ürün performansı. Yeni CI gerekmez; B10 gerçek kabul yukarıda. 60/446 kısmi, kesin 0 yeniden sayılmadı.

## B11.7 kabul onarımı — 7 Aralık 2026

Kaynak commit aff454459c2607929e5e9d59722702cbc0396740; GitHub Actions run 47783561992/job 146508106959: 346/346 yerel test PASS, 0 FAIL/SKIP; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Ankara teslimat şehri raporu ve CSV testindeki net satış beklentisi 40 TL olarak düzeltildi; üretim kodu/şema/migration değişmedi. Kanıt: audit/evidence/PANORAMA_B11_7_TEST.md. Main/canlı korunur, kurulum/deploy yok. 5934 raporunun kalan veri ilişkileri ve üç çözünürlükte gerçek ekran/Panorama görsel kabulü açık; ekran TAM değildir.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 satış raporuna kaynak depo kod/ad filtresi eklendi; doğrudan fatura ve kaynak irsaliye stok hareketleri, iade/ters kayıt/iptal kaynak fatura bağlantısı şirket kapsamında doğrulanır. UI, Zod ve sunucu sorgusu güncellendi. CI run 47784664046: 346/346 test, lint, build ve HTTP 1/1 PASS. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. Şema 054, migration yok; main/deploy yok. Araç/rut/tahsilat yöntemi ilişkileri henüz doğrulanmadı; ekranın üç çözünürlükte görsel Panorama kabulü NOT_RUN. Ekran TAM değildir.


## B11.9 — 5934 tahsilat yöntemi filtresi (7 Aralık 2026)
Kaynak 15996fa668d95a41db897149bd211a92e62aef11. Rapor UI/Zod/sunucu filtresine nakit, banka havalesi-EFT, kart, çek ve senet eklendi. Yalnız aynı şirketin kesinleşmiş Collection.allocations dağıtımıyla SalesInvoice eşleşir; invoice_id öncelikli, eski kimliksiz kayıtta invoice_no. İptal ve dağıtılmamış tahsilat hariç; iade/ters/iptal olayları kaynak faturayı izler. Regresyon aynı fatura farklı yöntem, iptal, şirket izolasyonu ve CSV kapsamını sınar. CI run 47785937139: 346/346 PASS, 0 FAIL; lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_9_TEST.md. Şema 054, migration yok; main/canlı/deploy korunur. Panorama üç çözünürlük ekran karşılaştırması NOT_RUN; ekran TAM değildir. Araç/şoför/rota veri modelleri ve 5934 filtreleri sonraki iş.


## B11.10 — lojistik ana veri temeli (7 Aralık 2026)
Kaynak 8146bf6f6de7c998265207ef3309b91a656c4347. Vehicle, Driver ve DistributionRoute şemaları, companyStore varlıkları, admin-only master grid/menü/route ekranları, Zod kayıt doğrulaması ve migration 055 eklendi. Şirket bazında araç kodu/plaka, şoför kodu ve rut kodu tekilliği; distribütör/depo/şoför/araç/bölge etkinliği ve aynı distribütör kontrolleri; rut durak müşteri/adres sahipliği ve sıra tekilliği doğrulanır. 054→055 eski kayıt yedeği yükseltme ve izolasyon testi dahil 349/349 yerel PASS, lint/build/HTTP 1/1 PASS. CI 47788611483; kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç stok/dönüş/kapanış, irsaliye snapshot bağlantıları ve 5934 araç/şoför/rut filtreleri. Görsel Panorama karşılaştırması NOT_RUN; ekranlar TAM değildir.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. Sevk anında DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları yazılır; rota varsayılan araç/şoför uygulanır; aktif kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporuna araç plaka/kod, şoför ad/kod, rut kod/ad filtreleri eklendi; iade/ters/iptal olayları kaynak faturanın sevk irsaliyelerini izler; şirket kapsamı ve dışa aktarma korunur. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


## B11.12 — dağıtım rut durakları ve sevk snapshot (7 Aralık 2026)
- `DistributionRouteStop` bağımsız kayıt türü ve migration 056 eklendi; şirket+rota+durak sıra benzersizliği SQL indeksinde korunur.
- Yeni admin-only “Rota durakları” ekranı: rota, sıra, müşteri, müşteriye ait etkin teslimat adresi, HH:MM planlanan varış, hizmet süresi, not ve etkinlik. Müşteri/adres/rota ilişkileri sunucuda doğrulanır.
- Sevk, ilişkisel etkin durakları esas alır; rota seçilmişse en az bir etkin durak ve sipariş müşterisi eşleşmesi zorunludur. Eski gömülü rota durakları geriye uyumluluk için desteklenir.
- İrsaliyeye rota durağı ID/sıra, planlanan varış ve adres/il/ilçe snapshot alanları yazılır; irsaliye listesinde bu alanlar görünür.
- CI run 47800777099: 351/351 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Kanıt: `audit/evidence/PANORAMA_B11_12_TEST.md`; devir: `DURUM_DEVIR_B11_12.md`.
- Main/canlı/deploy değişmedi. Panorama ekran görüntüsüyle üç çözünürlükte karşılaştırma NOT_RUN; ekran TAM/PASS ilan edilmez.
- Açık: rota gün seçimi UI'si, harita/optimizasyon/araç konumu, araç yükleme ve araç içi stok-kapanış, teslimat kanıtı akışları.


## B11.13 — sevk sonrası teslimat teyidi ve geçmişi (7 Aralık 2026)
- İrsaliye oluşturulması stok çıkışını kaydeder, teslimat sonucunu `in_transit` başlatır; fiziksel teslimat ayrı teyit edilir.
- İrsaliye ekranına Teslim edildi / Kısmi teslimat / Teslim edilemedi aksiyonları eklendi. Teslim alan kişi ve kısmi/başarısız teslimat gerekçesi zorunlulukları sunucuda doğrulanır; `dispatch:write` gerekir.
- Teyit olayları zaman damgası, sonuç, teslim alan, açıklama ve authenticated actor_id ile geçmiş dizisine eklenir; delivered terminaldir.
- CI run 47801629858: 352/352 test PASS, lint PASS, üretim derlemesi PASS, HTTP 1/1 PASS. Kanıt `audit/evidence/PANORAMA_B11_13_TEST.md`, devir `DURUM_DEVIR_B11_13.md`.
- Açık: teslimat fotoğraf/imza/konum kanıtı, başarısız teslimat için araç/depoya iade ve araç dönüş mutabakatı, ayrı geçmiş ekranı. Main/canlı/deploy değişmedi; Panorama görsel kabulü NOT_RUN.


## B11.16 — lojistik araç yükleme ekranı eşleştirmesi (7 Aralık 2026)
- LOJ-009 Araç Yükleme, LOJ-010 Araç Yükleme İşlem Kartı ve LOJ-011 Yükleme Listeleri tasarım şartnamesiyle mevcut kod karşılaştırıldı.
- Mevcut backend yalnız draft manifesto ve FEFO ön tahsisi yapıyor; fiilî stok transferi/onay ve ayrı liste/kart ekranı yok.
- Sıralı geliştirme: liste/kart API+UI → taslak düzenleme → atomik/idempotent lot-seri transfer → sipariş/teslimat → iade/araç dönüş mutabakatı → üç çözünürlükte görsel kabul.
- Kabul durumları: backend draft KISMİ; UI, transfer ve mutabakat EKSİK; görsel kabul NOT_RUN. B11.15 genel CI PASS'i bu ekranlar için görsel kabul değildir.
- Ayrıntılı devir: `DURUM_DEVIR_B11_16_LOJISTIK_ESLESTIRME.md`.


## B11.33 — Haftalık dağıtım rutları ve müşteri ziyaret sıklığı (8 Aralık 2026)
- Kaynak: `2f0f95360327e375c142f7bd2f69a212fdead509`; branch `development/panorama-ilk-toplu`; SQLite şema 060. Main/canlı sistem değiştirilmedi, deploy/kurulum yapılmadı.
- Dağıtım rutlarında ISO hafta günleri (1=Pazartesi…7=Pazar), geçerlilik başlangıç/bitiş tarihleri doğrulanır. Eski rotalarda boş gün dizisi geriye dönük uyum için her gün anlamına gelir.
- Rut duraklarında 1–365 gün ziyaret sıklığı ve ilk ziyaret tarihi tanımlanır. Günlük rota plan servisi seçilen tarih için aktif/geçerli rotaları ve sıralı, ziyaret zamanı gelmiş durakları hesaplar; ertelenmiş sıklık duraklarını dışarıda bırakır.
- Plan çıktısı müşteri bazında açık/onaylı siparişlerin kalan satır ve miktarlarını içerir. Tarih, rota ve distribütör filtreleri desteklenir; saat/mesafe optimizasyonu veya harita rotası hesaplanmaz.
- Başarılı/kısmi teslimat teyidi, irsaliyedeki `route_stop_id` ile eşleşen durağın `last_visit_date`, `last_visit_delivery_note_id`, `last_visit_result` ve aktör alanlarını günceller. Başarısız teslimat ziyaret sıklığını sıfırlamaz.
- Rota ve durak ana veri formlarına çalışma günleri, geçerlilik, ziyaret sıklığı ve ilk ziyaret alanları eklendi; boş alanlar temizlenebilir. Şema 060 indeksleri günlük rota ve ziyaret vadesi sorgularını destekler.
- CI run 47926117138 / job 147001812699 SUCCESS: 382/382 yerel test PASS, 0 FAIL; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Artifact ID 16107902368; ZIP SHA-256 `c6d3a5bbdceb78d0b51b981e9bc5f259bd1feaa3205512ae4d82cd363dd87427`.
- Açık: günlük rota planı için kullanıcı ekranı, ziyaret geçmişi liste ekranı, resmi Panorama alan/işlev/görsel karşılaştırması, gerçek tarayıcı ekran kabulü ve harita/mesafe sağlayıcısı entegrasyonu. Bu teslim ekran TAM kabulü değildir.


## B11.34 — Çok adresli müşteri duraklarının sevk eşleştirmesi (8 Aralık 2026)
- Kaynak: `d805d91f4b55007c027c34511a8735ab14c8bf6f`; branch `development/panorama-ilk-toplu`. Main/canlı sistem değiştirilmedi; deploy/kurulum yapılmadı.
- Sipariş oluşturulurken seçilmiş veya cari karttan çözümlenmiş varsayılan teslimat adresinin kimliği `delivery_address_id` olarak saklanır; adres anlık görüntüsü korunur. `SalesOrder.jsonc` şeması güncellendi.
- Sevk sırasında rota durağı müşteri + seçilmiş teslimat adresi ile eşleştirilir. Aynı müşterinin birden fazla adres durağı varsa adresi olmayan sipariş sevk edilmez; yanlış adrese otomatik yönlendirme önlenir. Aynı adresin rotada yinelenmesi de reddedilir.
- Günlük rota planı açık siparişleri adres kimliğine göre doğru durağa bağlar; çok adresli müşterinin siparişleri her durağa kopyalanmaz.
- CI run 47927083355 / job 147005379224 SUCCESS: 383/383 yerel test PASS, 0 FAIL; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Artifact ID 16108197995; ZIP SHA-256 `ec2614af42c2e624927cb27eae33c5dde49d7ae706ac0805179263111407234e`.
- Açık: sipariş/manifesto ekranında rota durağı ve adres rehberinin kullanıcı akışı; günlük rota plan ekranı; Panorama görsel/işlev karşılaştırması ve Chrome çözünürlük kabulü. Ekran TAM değildir.


## B11.35 — 8 Aralık 2026
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`; çok müşterili rota yükleme önizlemesi ve pasif/mükerrer durak koruması. Önizleme stok/manifesto yazmaz. 385/385 PASS, lint/build/HTTP PASS; CI 48015012352. Ayrıntılar `DURUM_DEVIR_B11_35.md` ve `audit/evidence/PANORAMA_B11_35_TEST.md`. Açık: fiili çok siparişli manifesto, sevk, teslimat/iade/maliyet mutabakatı; gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
