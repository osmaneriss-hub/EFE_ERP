# Paket 01 — Ürünler ve müşteriler (88 ekran)

6 Aralık 2026; aday kaynak `c1388067c671ef2ebce4e5b472a8432a9fd7741e`, önceki paket tabanı `a69eea60771b39010008d131bdaec3e0d012b59c`. Kapsam 45 ürün + 43 müşteri hedefi. 42 farklı kod/model/migration/test dosyası ve dört kod commit'i; 11 yeni benzersiz hedef, 38/88 birikimli doğrudan kısmi, 50 diğer. Kesin kabul 0/88. 88 ekranı inceleme ve eksik kapatma listesine bağladık; 88 ekranın uygulaması tamamlanmadı. Tasarım bağlantıları çalışan görüntü değildir. Bu rapor tam kaynak API/ekran denetimi yerine geçmez; aşağıdaki işlerin bazıları mevcut kodda kısmen bulunabilir, önce mevcut işlevi doğrula ve koru.

## Bu toplu paketin blokları

1. Product, Party ve CatalogDefinition sunucu grid'i; kapsamlı Türkçe arama, eşit filtre, kararlı sıralama, 2048 satırlık CSV akışı; kayıt toplamı. İzinli kolonlar, şirket ve rol maskesi; mevcut admin edit verisi korunur. Üretici/ek ürün grubu/segment/zincir ana veri bağlantıları.
2. Adres tipi ve mahalle; eski adresler teslimat sayılır; fatura/diğer tip teslimat seçilemez; eski belge kopyası korunur. Müşteriye özel fiyat aynı ProductPrice motoru; sahiplik ve tarih/çakışma kontrolü. Ortak kart sekmeleri ve rehber araması, kullanıcı/şirket/rol cache kapsamı.
3. Dinamik ürün/cari grubu: 1–5 AND koşulu, metin içerir/eşittir, sayısal alt/üst sınır. Canlı sorgu. Seçili kart sınıflandırma, sunucuda üyelik ve tanım türü kontrolü, tek yazma transaction yolu, gerekçe ve batch izi. UI sayfa seçimi 50, API en çok 100 kayıt; tüm grup üyelerine otomatik işlem yok. 047 migration iki indeks ve iki yeni model.

## 88 ekranın açık işleri

| Hedef | Ekran | Kaynak geliştirme izi | Kalan iş (20 kabul maddesi ayrıca zorunlu) |
|---|---|---|---|
| [URN-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-001_URUN_KARTLARI/REFERANS.md) | Ürün kartları | 17: tüm ürün listesinde arama/filtre/sıralama, tam CSV akışı | 18–20: Çoklu filtre, kolon düzeni, seçili kart sınıflandırması aday; kalan diğer toplu işlemler, gerçek kart navigasyonu, transaction ve üç çözünürlük kabulü. |
| [URN-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-002_URUN_KARTI/REFERANS.md) | Ürün kartı | 1–2, 4–12: kart temsilcisi/kısa ad/ilişkiler; 17: ortak çalışma sekmeleri ve sınıflandırma | 18 hedef sekmeyi tam bağımsız düzenle; kayıt kopyalama, dosya, yazdırma, tüm kart alanları ve bütünleşik kabul. |
| [URN-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-003_GENEL_BILGILER/REFERANS.md) | Genel bilgiler | 11: fiziksel özellikler; 17: üretici ve ek grup | Takip/özel kod, üretici kimliği, ürün tipi ve doğrulanan diğer genel alanlar; işlem motorlarıyla eşleme. |
| [URN-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-004_BIRIMLER_VE_BARKODLAR/REFERANS.md) | Birimler ve barkodlar | 12–13: alternatif birim ölçüleri ve satış; 17: ticari kart ve rehber kapsamı | Paket/koli/palet hiyerarşisi, tüm satış/alış/sevk ve döviz kanallarında birim mutabakatı. |
| [URN-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-005_FIYATLAR/REFERANS.md) | Fiyatlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Genel/özel fiyat listelerinin kart içinde tam düzeni, yürürlük, birim ve tüm kanallarda fiyat önceliği. |
| [URN-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-006_VERGILER/REFERANS.md) | Vergiler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Vergi türleri ve ürün vergi kodları; yürürlük ve e-belge/muhasebe doğrulaması. |
| [URN-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-007_DEPO_BAZLI_STOKLAR/REFERANS.md) | Depo bazlı stoklar | 9: depo stokları | Depo/raf rezervasyon tahsisi, kullanılabilir stok ve mutabakat. |
| [URN-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-008_STOK_HAREKETLERI/REFERANS.md) | Stok hareketleri | 9: hareket sorgu kapsamı | Giren/çıkan, tarihsel yürüyen bakiye, kaynak belgeye gerçek geçiş. |
| [URN-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-009_ALIS_GECMISI/REFERANS.md) | Alış geçmişi | 4: alış ilişkileri | Alış geçmişi ürün satırı miktar/tutar, tedarikçi filtresi, belge geçişi. |
| [URN-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-010_SATIS_GECMISI/REFERANS.md) | Satış geçmişi | 4: satış ilişkileri | Satış geçmişi ürün satırı miktar/tutar, müşteri filtresi, belge geçişi. |
| [URN-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-011_SERI_VE_LOT_HAREKETLERI/REFERANS.md) | Seri ve lot hareketleri | 9: seri/lot | Seri/lot hareketinden kaynak belge ve yaşam döngüsü, gerçek SQL kabulü. |
| [URN-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-012_MUADIL_URUNLER/REFERANS.md) | Muadil ürünler | 10: muadiller | Muadil seçimi için teknik uygunluk ve onay politikası; otomatik ikame yok. |
| [URN-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-013_RECETE/REFERANS.md) | Reçete | 10: reçete | Fire oranı ve çok seviyeli reçete açılımı, üretim maliyetleri. |
| [URN-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-014_DEPOZITO_ILISKILERI/REFERANS.md) | Depozito ilişkileri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Depozito ürünü, miktar, tutar, hareket, iade ve muhasebe bağlantıları. |
| [URN-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-015_TEDARIKCILER/REFERANS.md) | Tedarikçiler | 10–11: tedarikçi tanımları | Onaylı tedarikçi, alternatif tedarik birimleri, termin/fiyat sözleşmeleri ve geçmiş. |
| [URN-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-016_KAMPANYALAR/REFERANS.md) | Kampanyalar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ürün kampanya kriteri, öncelik, çakışma, ilgili promosyonlar. |
| [URN-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-017_MALIYET_GECMISI/REFERANS.md) | Maliyet geçmişi | 9: maliyet geçmişi | Kaynak döviz, tarihsel ortalama maliyet, fiş/maliyet mutabakatı. |
| [URN-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-018_EK_ALANLAR/REFERANS.md) | Ek alanlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Türlü ek alan tanımları, doğrulama, arama ve rapor bağlantıları. |
| [URN-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-019_DOSYALAR/REFERANS.md) | Dosyalar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Yetkili dosya saklama, tür/boyut kontrolü ve denetimli indirme. |
| [URN-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-020_DENETIM_GECMISI/REFERANS.md) | Denetim geçmişi | 12: denetim; 17: toplu değişiklik kimliği ve gerekçe | Alan etiketleri, tarih filtresi, tüm ilgili işlem türleri ve yetki testi. |
| [URN-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-021_URUN_KATEGORILERI/REFERANS.md) | Ürün kategorileri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Mevcut kategori tanımı ve ağaç; bağımsız liste/işlem ve tüm kolon/filtre kabulü. |
| [URN-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-022_ALT_KATEGORILER/REFERANS.md) | Alt kategoriler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Alt kategori üst bağlantısı ve kullanılan tanım koruması; tam liste/kart kabulü. |
| [URN-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-023_MARKALAR/REFERANS.md) | Markalar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Marka tanımları, kart referansları ve marka raporu; tam ekran kabulü. |
| [URN-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-024_URETICILER/REFERANS.md) | Üreticiler | 17: üretici tanımı, ürün bağlantısı ve filtre | Üretici ek kimlik/iletişim kapsamı ve bağımsız kart gerekleri. |
| [URN-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-025_URUN_GRUPLARI/REFERANS.md) | Ürün grupları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ürün grubu hiyerarşisi, grup detay ve kart kabulü. |
| [URN-026](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-026_URUN_GRUPLARI_ISLEM_KARTI/REFERANS.md) | Ürün grupları işlem kartı | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ürün grubu işlem kartı; düzenleme, bağlantılar ve bağlı ürün listesi. |
| [URN-027](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-027_EK_URUN_GRUPLARI/REFERANS.md) | Ek ürün grupları | 17: ek ürün grubu ve kart bağlantısı | Ek grup üyeliğinin çoklu gruplama ve rapor/kampanya kriterlerine genişletilmesi. |
| [URN-028](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-028_DINAMIK_GRUPLAR/REFERANS.md) | Dinamik gruplar | 17: kalıcı dinamik ürün grubu, 1–5 koşul ve canlı üyeler | Dinamik grup koşul editörü kapsamı, öncelik ve kampanya/rapor üyeliği; gerçek işlem testi. |
| [URN-029](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-029_SEVIYELI_URUN_GRUPLARI/REFERANS.md) | Seviyeli ürün grupları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Çok seviyeli ve parametrik ürün grubu hiyerarşisi; mevcut kategori ağacını koru. |
| [URN-030](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-030_BIRIMLER/REFERANS.md) | Birimler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Bağımsız birim ana veri/kartı, çevrim kullanım ilişkileri ve tüm kanallarda destek. |
| [URN-031](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-031_BARKODLAR/REFERANS.md) | Barkodlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Bağımsız barkod arama ve tekillik, birim ve belge seçim bağlantısı. |
| [URN-032](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-032_AMBALAJLAR/REFERANS.md) | Ambalajlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ambalaj tanımları, kapasite/çevrim ve lojistik bağları. |
| [URN-033](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-033_DEPOZITO_TANIMLARI/REFERANS.md) | Depozito tanımları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Depozito tanımları ve fiyat/vergi/muhasebe politikası, ters hareket. |
| [URN-034](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-034_KARMA_KOLI_TANIMLARI/REFERANS.md) | Karma koli tanımları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Karma koli bileşenleri, miktar/çevrim, rezervasyon ve satış/iade. |
| [URN-035](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-035_PAKET_URUNLER/REFERANS.md) | Paket ürünler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Paket ürün tanımı ve stok/bedel bileşen dağıtımı. |
| [URN-036](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-036_HIZMET_URUNLERI/REFERANS.md) | Hizmet ürünleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Stok dışı hizmet ürünü ve hizmet faturası/muhasebe. |
| [URN-037](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-037_DEMIRBAS_URUNLERI/REFERANS.md) | Demirbaş ürünleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Demirbaş ürün türü, sabit kıymet ve tahsis ilişkileri. |
| [URN-038](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-038_RAKIP_URUNLER/REFERANS.md) | Rakip ürünler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Rakip ürün ana verisi, eşdeğer ürün ve saha gözlemi. |
| [URN-039](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-039_URUN_OZELLIKLERI/REFERANS.md) | Ürün özellikleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Özellik sözlüğü, ürün türü, ölçü/özellik değerleri ve filtre. |
| [URN-040](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-040_URUN_ESDEGERLERI/REFERANS.md) | Ürün eşdeğerleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Bağımsız eşdeğer ürün listesi, kart muadil ilişkileri ve uygunluk onayı. |
| [URN-041](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-041_URUN_FIYATLARI/REFERANS.md) | Ürün fiyatları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Fiyat listesi ve dönem/kapsam filtresi; çakışma/öncelik ve dışa aktarım. |
| [URN-042](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-042_URUN_FIYATLARI_ISLEM_KARTI/REFERANS.md) | Ürün fiyatları işlem kartı | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Fiyat işlem kartı; birim, müşteri, para birimi, tarih ve onay. |
| [URN-043](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-043_URUN_HAREKETLERI/REFERANS.md) | Ürün hareketleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ürün hareketleri tüm depolar/işlem türleri, kaynak belge ve rapor mutabakatı. |
| [URN-044](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-044_TOPLU_URUN_GUNCELLEME/REFERANS.md) | Toplu ürün güncelleme | 17: seçili ürünlerin gerekçeli toplu sınıflandırılması | Seçili sınıflandırma var; diğer güvenli toplu alanlar, işlem önizleme, geri alma ve transaction kabulü. |
| [URN-045](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/02_URUNLER/URN-045_URUN_RAPORLARI/REFERANS.md) | Ürün raporları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Stok, satış, alış, maliyet ve ürün performans raporlarının mutabakatlı tamamlanması. |
| [CRM-001](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-001_MUSTERI_KARTLARI/REFERANS.md) | Müşteri kartları | 17: tüm cari listesinde arama/filtre/sıralama ve tam CSV | 18–20: Çoklu filtre, kolon düzeni, seçili kart sınıflandırması aday; kalan diğer toplu işlemler, tam kart navigasyonu, cari test ve gerçek kabul. |
| [CRM-002](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-002_MUSTERI_KARTI/REFERANS.md) | Müşteri kartı | 2, 4–8, 12, 16: kart ilişkileri, mali/iletişim ve TL izinleri; 17: ortak çalışma sekmeleri, özel fiyatlar ve sınıflandırma | 24 hedef sekme, eksik kart alanları, tam bağımsız kart ve kabul. |
| [CRM-003](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-003_GENEL_BILGILER/REFERANS.md) | Genel bilgiler | 17: segment ve zincir bağlantıları, genel kart altyapısı | Müşteri kimliği ve genel ticari alanlar, mağaza/şube/kanal bağlantıları. |
| [CRM-004](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-004_MALI_BILGILER/REFERANS.md) | Mali bilgiler | 5–7, 16: mali özet/tercihler/TL tahsilat izinleri | Cari muhasebe hesabı, teminat/çek riski, mükellefiyet, döviz/çek/senet politikası. |
| [CRM-005](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-005_ADRESLER/REFERANS.md) | Adresler | 8: adresler; 17: adres türü ve mahalle, teslimat doğrulaması | Sevk gün/sıra, adres yetki ve belge/UBL eşleme; fatura türü ayrı bilgi, mali fatura adresini otomatik değiştirmez. |
| [CRM-006](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-006_YETKILI_KISILER/REFERANS.md) | Yetkili kişiler | 8: kişiler | Yetkili kişi rolleri ve izinleri, iletişim detayları ve tüm kart kabulü. |
| [CRM-007](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-007_SATIS_KRITERLERI/REFERANS.md) | Satış kriterleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ürün/kanal portföyü, satış kısıtı ve iskonto/fiyat politikası tüm kanallarda. |
| [CRM-008](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-008_OZEL_FIYATLAR/REFERANS.md) | Özel fiyatlar | 17: müşteriye özel fiyatların aynı ProductPrice motorunda yönetimi | Özel fiyat önceliği/çakışma mevcut motor; tam belge ve kullanıcı kabulü. |
| [CRM-009](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-009_KAMPANYALAR/REFERANS.md) | Kampanyalar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşteriye bağlı kampanya listesi, hedefleme, bütçe ve çakışma. |
| [CRM-010](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-010_SIPARISLER/REFERANS.md) | Siparişler | 4: siparişler | Sipariş ilişkileri, filtreler, miktar/tutar toplamı, kaynak kart geçişi. |
| [CRM-011](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-011_IRSALIYELER/REFERANS.md) | İrsaliyeler | 4: irsaliyeler | İrsaliye listesi, teslimat/durum ve kaynak karta geçiş. |
| [CRM-012](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-012_FATURALAR/REFERANS.md) | Faturalar | 4: faturalar | Fatura ilişkileri, döviz ve mali toplamlar, kaynak belge geçişi. |
| [CRM-013](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-013_IADELER/REFERANS.md) | İadeler | 4: iadeler | İade türü, sebep, kaynak belge ve mali mutabakat. |
| [CRM-014](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-014_TAHSILATLAR/REFERANS.md) | Tahsilatlar | 4: tahsilatlar | Tahsilat türü/hesap/döviz, fatura eşleştirme ve kaynak kart geçişi. |
| [CRM-015](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-015_CARI_EKSTRE/REFERANS.md) | Cari ekstre | 5–6: ekstre | Sunucu sayfalama, kaynak belge geçişi, mali mutabakat. |
| [CRM-016](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-016_ACIK_FATURALAR/REFERANS.md) | Açık faturalar | 5–6: açık faturalar | Açık fatura bakiye, döviz, kaynak belge ve vade filtresi. |
| [CRM-017](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-017_RISK_VE_LIMIT/REFERANS.md) | Risk ve limit | 5–6: risk/limit | Teminat/çek/senet risk katsayısı, muhasebe bakiyesi ve tarihsel risk. |
| [CRM-018](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-018_BORC_YASLANDIRMA/REFERANS.md) | Borç yaşlandırma | 5–6: yaşlandırma | Yaşlandırma ve muhasebe mutabakatı, sunucu taraflı detay sayfalama. |
| [CRM-019](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-019_CEK_VE_SENETLER/REFERANS.md) | Çek ve senetler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Cari çek/senet ilişkileri ve risk katsayısı, portföy/vade/ciro. |
| [CRM-020](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-020_TEMSILCI_GECMISI/REFERANS.md) | Temsilci geçmişi | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Temsilci atama geçmişi, yürürlük ve portföy aktarımı. |
| [CRM-021](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-021_ZIYARETLER/REFERANS.md) | Ziyaretler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşteri ziyaretleri, rut gerçekleşme ve bağlantılı görevler. |
| [CRM-022](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-022_SOZLESMELER/REFERANS.md) | Sözleşmeler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşteri sözleşmesi, tarih/koşul/fiyat ve onay/taahhüt. |
| [CRM-023](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-023_DEMIRBAS_VE_DEPOZITOLAR/REFERANS.md) | Demirbaş ve depozitolar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşterideki demirbaş ve depozito zimmeti, iade/mali ilişki. |
| [CRM-024](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-024_EK_ALANLAR/REFERANS.md) | Ek alanlar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ek saha sözlüğü, tür/doğrulama, filtre ve rapor. |
| [CRM-025](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-025_DOSYALAR/REFERANS.md) | Dosyalar | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Yetkili dosya yükleme/indirme ve denetim izi. |
| [CRM-026](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-026_ISLEM_GECMISI/REFERANS.md) | İşlem geçmişi | 12, 16: denetim ve TL izinleri izi; 17: toplu işlem kimliği ve gerekçe | Tüm işlem türleri ve alan etiketleri, tarih filtresi, yetki kabulü. |
| [CRM-027](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-027_TEDARIKCI_KARTLARI/REFERANS.md) | Tedarikçi kartları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Tedarikçi kartı/filtre, both türü, sözleşme ve borç ilişkileri. |
| [CRM-028](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-028_POTANSIYEL_MUSTERILER/REFERANS.md) | Potansiyel müşteriler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Potansiyel müşteri ve satış fırsatından cari kartına doğrulanmış dönüşüm. |
| [CRM-029](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-029_MUSTERI_GRUPLARI/REFERANS.md) | Müşteri grupları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Cari grup tanımı, üye listesi, bağlı müşteri ve rapor kapsamı. |
| [CRM-030](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-030_DINAMIK_MUSTERI_GRUPLARI/REFERANS.md) | Dinamik müşteri grupları | 17: kalıcı dinamik cari grupları ve canlı üyelik | Canlı dinamik koşullar; üye kullanımının kampanya/portföy ve raporlarla entegrasyonu. |
| [CRM-031](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-031_MUSTERI_SEGMENTLERI/REFERANS.md) | Müşteri segmentleri | 17: müşteri segment tanımı ve kart bağlantısı | Segment üyelik ve sınıflandırma mevcut; segment bazlı fiyat/kriter/rapor ve bağımsız kart. |
| [CRM-032](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-032_ZINCIR_MUSTERI_TANIMLARI/REFERANS.md) | Zincir müşteri tanımları | 17: zincir müşteri grubu ve kart bağlantısı | Zincir üyeliği mevcut; merkez/şube hiyerarşisi, zincir ortak koşulları ve rapor. |
| [CRM-033](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-033_MUSTERI_MAGAZALARI/REFERANS.md) | Müşteri mağazaları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşteri mağaza şubeleri, adres, teslimat ve yetkili ilişkileri. |
| [CRM-034](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-034_TESLIMAT_ADRESLERI/REFERANS.md) | Teslimat adresleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Kart adres türü var; bağımsız tüm teslimat adresleri listesi ve rehberi. |
| [CRM-035](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-035_MUSTERI_SOZLESMELERI/REFERANS.md) | Müşteri sözleşmeleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşteri sözleşmeleri bağımsız liste/kart, taahhüt ve satış iş kuralları. |
| [CRM-036](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-036_ODEME_PLANLARI/REFERANS.md) | Ödeme planları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Ödeme planı, taksit, vade ve finans/muhasebe hesaplamaları. |
| [CRM-037](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-037_KREDI_LIMITLERI/REFERANS.md) | Kredi limitleri | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Mevcut kredi limiti ve risk merkezi; limit değişiklik onayı/şirket politikası. |
| [CRM-038](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-038_RISK_TANIMLARI/REFERANS.md) | Risk tanımları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Risk türleri, teminat/çek katsayıları, parametrik limit ve kredi kontrolü. |
| [CRM-039](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-039_CARI_HAREKETLER/REFERANS.md) | Cari hareketler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Tüm cari hareketler, kaynak belge, tarih ve bakiye. |
| [CRM-040](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-040_CARI_EKSTRELER/REFERANS.md) | Cari ekstreler | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Bağımsız cari ekstreler, toplu seçim, dönem ve mali mutabakat. |
| [CRM-041](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-041_MUTABAKAT/REFERANS.md) | Mutabakat | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Cari mutabakatı ve onay/yanıt geçmişi; banka mutabakatından ayrıştır. |
| [CRM-042](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-042_YASLANDIRMA/REFERANS.md) | Yaşlandırma | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Yaşlandırma toplu müşteri görünümü, filtre, belirsiz vade ve mali mutabakat. |
| [CRM-043](https://github.com/osmaneriss-hub/EFE_ERP/blob/c1c0af3fd59a7df7cd21afb9a06656381db9ed8e/PANORAMA_TASARIM/03_MUSTERILER/CRM-043_MUSTERI_RAPORLARI/REFERANS.md) | Müşteri raporları | Yeni doğrudan geliştirme kaydı yok; inceleme açık | Müşteri satış, tahsilat, risk, temsilci ve performans raporları. |

## Kabul ve görseller

Gerçek ERP PNG = 0; resmi Panorama [Ürün](https://yardim.univera.com.tr/Help/tr-TR/Urun.html) ve [Müşteri](https://yardim.univera.com.tr/Help/tr-TR/Musteri.html) referansları önceki envanterden; bu tur yeni resmi görsel doğrulaması yok. Tarayıcı engeli önceki aşama 15 kanıtında kayıtlı. Tam build/lint/HTTP/Chrome ve gerçek store transaction testleri NOT_RUN. Kısmi kaynak geliştirmeleri TAM sayılmaz. [Test kanıtı](audit/evidence/PANORAMA_PAKET_01_TEST.md).

## Devam koşulu

Aynı 88 ekran paketi içinde kalan vergi/depozito, ürün tipleri, kampanya/portföy, hiyerarşi, dosya/ek alan, rapor ve iş akışları; toplu kabul ve gerçek görsel karşılaştırma. Ara kurulum yok. Main korunur.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

URN-001/CRM-001 çoklu koşul paneli, sunucu ve CSV kapsamı, kayıtlı görünüm, sayısal aralık adaylandı. /tanimlar ortak bileşen kapsamı. 5/5 hedefli test; tam HTTP ve tarayıcı NOT_RUN. Önceden kısmi olan hedefler, sayım değişmedi: 38/88; kesin 0/88. Kolon yönetimi, seçim, gerçek görsel ve tüm ekran kabulü açık. [Kanıt](audit/evidence/PANORAMA_ASAMA_18_TEST.md).

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

URN-001/CRM-001 kolon sırası/genişlik/gizleme/sabitleme ve gerçek satır id ile detay adaylandı. 8/8 hedefli test. Tam kolon görünümünün gerçek tarayıcı kabulü, çoklu seçim, toplu işlem, kart navigasyonu, üç çözünürlük ve Panorama görsel/işleyiş karşılaştırması açık. 38/88 kısmi, 0 kesin.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

URN-001/CRM-001 seçili liste sınıflandırması ve ön inceleme eklendi; 2/2 hedefli test. Kalan gerçek store/rollback, cari senaryosu, diğer toplu işlemler, kart navigasyonu ve tüm ekran/görsel kabulü. Kısmi 38/88, kesin 0.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

URN-002/CRM-002 ayrı izinli bağlı belge sekmeleri ve ürün alış/satış kalem bağlamı geliştirildi. 10/10 SQLite, 5/5 SHA. Kalan: tam kart alanları, gerçek belge navigasyonu, vergi/depozito/diğer sekmeler, tam ERP ve görsel kabul. Önceki kısmi 38/88, kesin 0.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Mevcut ürün/cari belge sekmelerinde alış iadeleri ve belge zinciri kaynak adayları. 11/11 SQLite, 5/5 SHA. 38/88 kısmi, 0 kesin. Gerçek kart gezinmesi, bağımsız sekmeler, tam işlem ve görsel kabulü açık.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Ürün/cari ilişkili kayıtlar ve cari kasa sekmesi; iade geri ödeme, alış fatura ve kasa fişi kaynak bağları. 12/12 sorgu testi. 38/88 kısmi, 0 kesin; eski kimliksiz ödeme ve tam ekran kabulü açık.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

Mevcut cari ve alış belgesi zinciri için yeni ödeme kaynak kimliği ve çift yönlü sorgu. 13/13 hedefli test; gerçek yazma, eski ödeme, çek/senet ve görsel açık. 38/88 kısmi, kesin 0.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Mevcut cari ve alış belgesi ilişkilerine çek/senet ve döviz kapsamı. 14/14 hedefli test; gerçek mali kayıt ve görsel kabul açık. 38/88 kısmi, kesin 0.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Cari mali panel/risk/açık fatura/yaşlandırma ortak bakiye, filtreli toplam ve CSV adayları. 5/5 birim testi; gerçek entegrasyon ve görsel açık. 38/88 kısmi, 0 kesin.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Cari ekstre ödeme kimliği ve uyarıları adaylandı. 4/4 fixture store birim testi. Gerçek ekstre/mutabakat ve görsel açık. 38/88 kısmi, kesin 0.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Cari kartı tedarikçi/both açık borç ve iade alacağı ayrı görünüm; 3/3 fixture testi. Yeni kesin ekran yok, 38/88 kısmi. Gerçek kabul açık.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

Ürün birim hiyerarşisi ve ambalaj katsayı doğrulaması adaylandı; 3/3 birim testi. Depozito, karma koli, gerçek entegrasyon ve ekran kabulü açık. 38/88 kısmi, 0 kesin.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Ürün kartında depozito ve karma koli ana veri ilişkileri adaylandı. 3/3 hedefli test. Otomatik mali/stok ve gerçek ekran kabulü açık. 38/88 kısmi, 0 kesin.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

Ürün kartı depozito/karma koli bağlantılarının tarihsel belge bilgisi adaylandı. 3 yeni fixture ve 14 önceki SQLite sorgu testi PASS. Fiili stok/mali işlem ve gerçek ekran kabulü açık. 38/88 kısmi.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Mevcut ürün bağlantıları için belge şeması ve izinli sorgu ek testi. 18/18 hedefli; kesin kabul yok, 38/88 kısmi.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Cari kartında fiziksel emanet takibi; kaynak fatura ve miktar kontrolü, 4/4 gerçek SQLite/store. Yeni kesin ekran yok, 38/88 kısmi. Depozito iade faturası ve stok/mali kabul açık.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Fiziksel ambalaj emanet takibinde denetimli ters kayıt; 7/7 gerçek SQLite. Gerçek depozito iade faturası ve ekran kabulü açık. 38/88 kısmi.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Mevcut cari emanet tesliminde stok bağlantısı adaylandı; 10/10 gerçek SQLite. 38/88 kısmi, kesin 0. Diğer hareket türleri ve gerçek ekran kabulü açık.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Cari emanet stok geri alma ve denetimli eşleştirme iptali adaylandı; 3/3 hedefli test, gerçek entegrasyon ve ekran açık. 38/88 kısmi.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Ürün tipi sınıflandırması ve depozito ürün rehberi adaylandı; 4/4 hedefli test. Mevcut 38/88 kısmi, kesin 0. Bağımsız depozito iade belgesi ve gerçek ekran kabulü açık.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Bağımsız depozito taslak ekranı adaylandı; ürün rehberi ve cari referansı. 8/8 hedefli; gerçek kesin fatura ve ekran kabulü açık. Önceki 38/88 sayım yeniden doğrulanmadı.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Bağımsız depozito taslak ekranında alternatif birim ve TL ön hesap; 12/12 hedefli test. Kesin fatura ve gerçek ekran kabulü açık.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Depozito taslak satırında fiziksel stok ve fiyat önerisi; gerçek entegrasyon ve kesin fatura açık.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Bağımsız depozito taslağında çift yönlü vade ve iade deposundan ürün ekleme; 19/19 hedefli test, kesin kabul yok.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Depozito taslağında hızlı kod-barkod ve cari ekstre; 23/23 hedefli test. Kesin kabul yok.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Mevcut depozito iade taslak işlevi ilerletildi; yeni benzersiz ekran yok. Paket 38/88 kısmi; kesin kabul 0.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

Mevcut depozito taslağı ilerletildi; 38/88 kısmi, kesin 0; yeni benzersiz ekran sayımı yapılmadı.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

A44 mevcut depozito taslağı ilerletildi; 38/88 kısmi, kesin 0; yeni benzersiz ekran sayımı yapılmadı.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Mevcut depozito taslağı ve ana veri tanımları ilerletildi; 38/88 kısmi, kesin 0; yeni benzersiz ekran sayımı yok.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Müşteri hesap ataması ve depozito DBS doğrulaması eklendi; önceki 38/88 kısmi ve kesin 0 sayımı korunur.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

B01 ortak RecordScreen kapsamı ürün/cari listelerini de kapsar, önceki 38/88 kısmi korunur. Yeni çalışma modeli modül paketleri; kaynak PANORAMA_TOPLU_GELISTIRME_MODELI.md.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

Ana veri filtre motoru korunarak diğer modellere genişletildi. 38/88 önceki kısmi değişmedi; kesin 0.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

B03 yeni organizasyon çalışma alanı; ürün/cari 38/88 kısmi sayımı değişmedi.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04 T02 ürün kartı ortaklaştırması, kimlik alanı ve distribütör bağı. 15 hedef incelendi, önceki 38/88 kısmi korunur; yeni kesin kabul yok.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

T03 ürün tanım çalışma alanı mevcut ana veri üzerine; seviye 1/2, dinamik grup ve bağlı ürün. Eski 38/88 sayımı korunur; kesin kabul yok.

## B11.7 kabul onarımı — 7 Aralık 2026

Kaynak commit: aff454459c2607929e5e9d59722702cbc0396740. Önceki commit: 40ee281a5af5b3a6b746cfc36c6db14e858b3fba. GitHub Actions run 47783561992/job 146508106959: 346/346 yerel test PASS, 0 FAIL/SKIP; lint PASS; üretim derlemesi PASS; HTTP kabulü 1/1 PASS. Gerçek log ve artifact doğrulandı. Ankara teslimat şehri raporu ile aynı filtreli CSV testindeki net satış beklentisi 50 TL'den 40 TL'ye düzeltildi; üretim hesaplama kodu/şema/migration değişmedi. Kanıt: audit/evidence/PANORAMA_B11_7_TEST.md. Şema 054; migration yok. Main/canlı korunur; kurulum/deploy yapılmadı.

Sıradaki iş: 5934 satış raporunun ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtrelerinde güvenilir olay/kaynak belge ilişkilerini tek tek doğrulamak; doğrulanmayan alanı uydurmamak. Sonrasında gerçek tarayıcı ekranı ve resmi Panorama karşılaştırması (1366×768, 1440×900, 1920×1080). Bu raporun görsel kabulü NOT_RUN ve ekran TAM değildir.

## B11.8 — rapor kriterleri bağlantısı (7 Aralık 2026)

5934 günlük/aylık satış raporuna kaynak depo kod/ad filtresi eklendi. Fatura ve kaynak irsaliye stok hareketi, iade/ters kayıt/iptal kaynak fatura ilişkileriyle ve şirket kapsamıyla filtrelenir. Araç/rut/tahsilat yöntemi alanları henüz kaynak belge ilişkisiyle kanıtlanmadığından uygulanmadı. CI run 47784664046: 346/346 test, lint, build, HTTP 1/1 PASS. Ayrıntı: audit/evidence/PANORAMA_B11_8_TEST.md. Ekran görsel kabulü bekliyor.
