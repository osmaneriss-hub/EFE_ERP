# EFE ERP geliştirme devri

## Sonraki sohbete verilecek görev

EFE ERP deposunda `development/r87-finance-security` dalının güncel SHA’sını doğrula. Bu tasarımın kaynak aldığı commit `74af63f32fd770225e3213bbb28c665e8417c290`, korunacak uygulama temeli R93 `30e03c4`. `AGENTS.md` ve tek bağlayıcı işlev şartnamesi `PANORAMA_ANA_GELISTIRME_SARTNAMESI.md` dosyasının 25 bölümünü oku. Arşivdeki [katalog](PANORAMA_TASARIM/index.html), [ekran bağlantı haritası](PANORAMA_TASARIM/EFE_ERP_EKRAN_BAGLANTI_HARITASI.md) ve [eksik analizi](PANORAMA_EKSIK_ANALIZI.md) üzerinden çalış. Her ekranın klasöründeki JSON, alanlar, butonlar ve kurallar hedef tasarımı tarif eder. Rota ve API adaylarını güncel kaynakta doğrula. Statik prototipleri işlev kabulü kanıtı olarak kullanma.

Önce ekran bağlamını, menüden açılışı, ana kaydı, izin kapsamını, mevcut bileşenleri ve gerçek okuma/yazma sözleşmesini çıkar. Eksik işlevi aynı ekran koduyla kaydet. Bir kaynak eşleşmesi kesinleşmediyse ekranı **DOĞRULANAMADI** bırak. Mevcut çalışan R93 özelliğini koru. Geliştirme ve kabulü ayrı dal ve yalıtılmış sentetik veriyle yürüt.

## Bağlam sözleşmesi

| Bağlam | Kaynak ve geçiş | Ekran davranışı |
|---|---|---|
| Oturum ve şirket | Sunucudaki doğrulanmış oturum ve yetkili şirket | Şube, distribütör, depo, temsilci ve mali dönem filtreleri yetkili kapsamdan gelir. Sekme başka şirkete ait kaydı sorgulamaz. |
| Liste → kart | Modül, ekran kodu, seçilen kayıt kimliği, işlem modu | Yeni, düzenleme ve inceleme ayrıdır. Listeye dönünce filtre, kolon düzeni, seçim ve sayfa korunur. |
| Kart → detay sekmesi | Ana kayıt kimliği, sekme kodu, ilgili kapsam | Yeni veya kaydedilmemiş kayıtta kimliğe bağlı hareketler hazır değilse boş durum göster. Birim, fiyat, stok ve hareket sekmelerini aynı ana ürüne bağla. |
| Belge → kaynak ve hedef | Belge türü, kaynak belge ve satır kimlikleri, bağlı miktar | Kısmi sevk ve faturalamada kalan miktarı göster. İrsaliye, fatura ve stok hareketi çifte sayılmasın. Bağlı kaydı bağımsız işlem yetkisiyle aç. |
| Rehber penceresi | Açan ekran/alan, izinli veri aralığı, tekli/çoklu seçim | Kod, kimlik ve açıklama döndür. Sayfa ve filtre değişimi seçimi kaybettirmesin. İptal çağıranın verisini değiştirmesin. |
| Karar ve ters kayıt | Kaynak kayıt sürümü, dönem, yetki, gerekçe | Onay, ret, iptal ve ters kayıt ayrı işlemlerdir. Sunucuda yetki/durum doğrulaması ve denetim izi gerekir. Kesinleşmiş kaynak korunur. |
| Mobil işlem | Rut, müşteri ziyareti, yerel işlem kimliği, senkron durumu | Taslak, kuyrukta, senkron ve çakışmalı durumları ayır. Aynı işlemin yeniden gönderimi mükerrer hareket oluşturmasın. |
| Rapor → hareket | Dönem, filtreler, satırın gerçek kaynak kimliği | Satırdan belgeye geçiş aynı veri kapsamıyla açılır. Detay, genel toplam ve dışa aktarma aynı kapsamdan üretilir. |

## Ekran aileleri ve açık işler

| Ekran ailesi | Geliştirme sırasında doğrulanacak bağlam ve iş |
|---|---|
| Organizasyon | Şirket/şube/distribütör kapsam hiyerarşisini doğrula. Şirket seçimi, bağlı ana veri ve yetki modeli tek bir sözleşmeye bağlansın. |
| Ürün ve stok | `URN-002` kimlik, sınıflama, birim/barkod, fiziksel, vergi ve stok panelleri. 18 alt sekme aynı ürün kimliğini taşısın. Beşten fazla birim, birim çevrimi, raf, SKT ve seri/lot kurallarını veri modeli ve API ile karşılaştır. |
| Müşteri ve cari | `CRM-002` kimlik, iletişim, operasyon ve mali yetki kapsamı. 24 alt sekme aynı cari kimliğine bağlı. Bakiye, açık sipariş riski, geciken borç, kredi limiti ve kullanılabilir limit doğrulanmış kaynaklardan hesaplanmalı. |
| Satış organizasyonu | Temsilci, rut, ziyaret ve hedef kayıtları tarihsel temsilci bilgisini korur. Rut sırası, saat, ziyaret sonucu ve toplu aktarma yetkisini doğrula. |
| Satış ve satın alma | `SAT-004` ve ilgili belge ekranlarında üç sütun başlık, ürün tablosu, toplam ve bağlantılar. İskonto 1–8, vergi, birim, seri/lot, depo ve kısmi hareketleri belge türüne göre doğrula. Teklif, sipariş, mal kabul/sevk, fatura, tahsilat/ödeme, muhasebe bağlantılarını satır düzeyinde koru. |
| Fiyat ve kampanya | Müşteri, ürün, birim, tarih, miktar, distribütör, bütçe ve belge kriterleri. Simülasyon yazma yapmaz, uygulanmayan kampanyanın gerekçesini gösterir. Öncelik, çakışma ve iade etkisi doğrulanmalı. |
| Depo, lojistik ve dağıtım | Kaynak/hedef depo, raf, seri/lot ve miktar. Araç yükleme, teslim, eksik teslim, iade ve dönüş merkez depo ve araç stoklarıyla mutabık olmalı. Karantina/bloke lot kapsamını koru. |
| Finans ve muhasebe | Cari, kasa/banka, döviz ve mali dönem. Gerçek tahsilat, kısmi eşleştirme, çek/senet, iptal, ters kayıt, borç/alacak dengesi. Bağlı hareketler ve kilitli dönem sunucu testleriyle doğrulanmalı. |
| Üretim ve bütçe | R93 reçete, parti, kalite, fiili maliyet, bütçe rezervasyonu ve onay işlevlerini kaynakta tespit et. Üretim ve bütçe akışları stok, gider ve muhasebe ile ilişkilidir. |
| E-dönüşüm, iş akışı ve sistem | Gönderim durumu harici servis teyidine dayanır. Rol, eylem ve kayıt kapsamı sunucuda doğrulanır. Çalışan ayarlar, hata kayıtları, sayfalama ve yönetim ekranlarını R93 ile karşılaştır. |
| Raporlama ve mobil | Rapor toplamını gerçek hareketle mutabık kıl. Saha uygulamasında çevrimdışı işlem, mükerrer engeli, çakışma ve kaynak türü istemci ve sunucuda doğrulanmalı. |

## Kapatılacak açıklar ve kabul sırası

1. **Referans kapsamı.** 845 kılavuz başlığı kayıtlı. 844 erişilebilir, biri HTTP 404. 403 görsel arşivlendi, 735 görsel URL’si arşivlenemedi. [Görsel envanter](PANORAMA_TASARIM/PANORAMA_GORSEL_ENVANTERI.md) ve [eşleştirme adayları](PANORAMA_TASARIM/00_ANA_KATALOG/PANORAMA_ESLESTIRME_ADAYLARI.md) ile açık eşleşmeleri kontrol et.
2. **Mevcut ekran ve davranış.** 446 hedef tasarımı 275 menü işleviyle ilişkilendir. 95 hedef tasarımın referans bağlantısı var. Geri kalan 351 tasarımda doğrudan Panorama eşleşmesi doğrulanmalı veya şartnameye dayalı EFE işlevi olarak kaydedilmeli. Mevcut kaynakta rota bulunması rol, iş kuralı ve kayıt davranışı kabulü sayılmaz.
3. **Alan ve API.** Kaynak şema ve sunucu fonksiyonunu alan bazında doğrula. Teknik adı ve hedef arayüz kimliğini karıştırma. Alanlar için zorunluluk, varsayılan, ilişkiler, yazma yetkisi, fiziksel veri karşılığı ve API sözleşmesini doldur. Eksik işaretleri kaynak yokluğu kanıtı olarak yorumlama.
4. **Öncelik.** Önce ortak AppShell, liste, form, rehber ve belge davranışı. Ardından ürün ve müşteri kartları, satış/satın alma belge zinciri, stok/lojistik, finans/muhasebe ve diğer modüller. Bu sıra bağımlılık yönetimidir. İşlev kapsamı şartnameye tabidir.
5. **Kabul.** Görsel ölçümleri, rol ve kapsam, zorunluluk, kayıt, kısmi işlem, ters kayıt, dışa aktarma ve mutabakat testleriyle tamamla. Her ekran için açık kalan gereksinimi ve kanıt yolunu Markdown’a yaz. Yalnız yürütülmüş kontrolleri PASS olarak işaretle.
