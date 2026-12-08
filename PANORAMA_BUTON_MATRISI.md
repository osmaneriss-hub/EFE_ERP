# Buton ve liste işlemleri matrisi

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

Kaynak: RecordScreen.jsx ve AppShell.jsx, şartname §3–5. P05 rut onayı, P06 kampanya ve P03/P04 belge işlemleri ayrıntılı inceleme bekliyor.

| İşlem | Mevcut kaynak | Durum |
|---|---|---|
| Yeni / kayıt eylemleri | RecordScreen create/actions ve izin süzgeci | KISMİ |
| Kayıt detay / kapat | seçili satır detayı | KISMİ |
| Kolon sıralama, gizleme | sort, hidden | KISMİ |
| Filtre / kayıtlı görünüm | filterKey, filterValue, gridViewKey, localStorage | KISMİ |
| Sayfalama | useRecords, offset/limit | KISMİ |
| Tüm filtrelenmiş kayıtları aktar | alış için /api/purchase-export; genel listede visible/sayfa | EKSİK (genel) |
| Çoklu seçim, kolon genişliği/sırası/sabitleme, gruplama | genel RecordScreen için kaynak karşılığı doğrulanmadı | DOĞRULANAMADI |
| Sekme, kaydedilmemiş veri koruması, global arama | AppShell tek children/Outlet; global arama veya çoklu çalışma sekmesi yok | EKSİK (ortak kabuk) |
| Kaydet ve Yeni, Kaydet ve Kapat, kopyala, yazdır, PDF, dosya, geçmiş, onay ve diğer §4–5 eylemleri | ekran bazında inceleme | DOĞRULANAMADI |

Hiçbir göstermelik buton eklenmedi.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

URN-002 yeni/düzenle→saveMasterRecord; ProductTrade yeni tanım/düzenle→putProductTrade, fiyat simülasyonu→quoteProductPrice. SAT-003 onay/ret/iptal→orderAction, kısmi/kalan sevk→deliverOrder; SAT-005 irsaliyeyi faturala→invoiceDispatch; SAT-007 iptal→cancelInvoice; FIN-009 tahsilat→createCollection. Ekran eylem/rol ve durum kombinasyonlarının tamamı incelenmedi; UI kabulü NOT_RUN.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Mevcut Detay eylemi salt okunur belge kalemlerini gösterir. Tahsilat Kaydet mevcut API ile tarih ve manuel dağıtım gönderir. Yeni sahte buton veya yeni işlem yetkisi yok. Tüm buton/rol senaryoları NOT_RUN.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Mevcut Yenile, Temizle, Sütunlar ve CSV eylemleri korunarak tüm sonuçlara aktarım adaylandı; yeni buton uydurulmadı. Yardım, kapat ve diğer tasarım eylemleri kaynak/rol bazında karşılaştırılıp tamamlanacak. Gerçek buton kabulü NOT_RUN.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

Gerçek sekmeler, İzle, Kapat ve sayfalama işlevleri adaylandı. Yeni belge oluşturma/silme veya finansal aksiyon yok; tam buton matrisi kabulü açık.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

Risk ve limit, Açık faturalar, Borç yaşlandırma sekmeleri; Yenile, vade filtresi, İzle ve sayfalama; Cari ekstre yalnız ledger:read. Yeni finansal yazma/silme eylemi yok.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

Ekstreyi aç/Kapat, Yenile, başlangıç/bitiş, İzle, sayfalama, dönem CSV. İzle mevcut ekstre satır özetini açar; orijinal belge kartı değildir. CSV seçili dönem tüm hareket satırlarıdır; devir/özet satırları CSV'de bulunmaz.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

Mevcut Düzenle/Kaydet, müşteri seçimi, liste fiyatı uygula ve tahsilat yöntem seçimi gerçek veriyle bağlandı. Farklı müşteri seçilince fiyat yeniden belirlenmeli. Ödeme yöntemi seçmek tahsilat kaydı oluşturmaz.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Adres/kişi tablosu, Yeni, Düzenle/İzle, Kaydet, Kapat, Yenile, sayfalama ve pasifleştirme. Fiziksel silme yok. Sipariş adres rehberi etkin adresleri listeler.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Yeni üç görünüm, Yenile, arama/temizle, önceki/sonraki, İzle/Kapat; İzle hareket özetidir, kaynak belge kartı değildir. Mevcut ticari tanım ve fiyat simülasyonu korunur.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

Muadil Yeni/Düzenle/Kaydet/pasifleştir; her görünüm Yenile, sayfalama, İzle/Kapat. İzle ilgili satır özetidir, tam kaynak belge açılışı değildir. Diğer sekmeler salt okunur.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Mevcut Düzenle/Kaydet ile fiziksel alanlar; tedarikçi Yeni/Düzenle/İzle/Kaydet, etkin/pasif, Yenile ve sayfalama. Muadil formunda eksik boolean seçenekleri düzeltildi. Alış satırında tedarikçi kodu ve tahmini termin okunur.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

Birim mevcut Yeni/Düzenle/Kaydet, denetim Geçmişi aç, işlem türü filtresi, Yenile, Önceki/Sonraki, İzle/Kapat. Denetim görünümü salt okunur; silme veya düzeltme yapmaz.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

Satış birimi seçimi, liste fiyatını uygula, miktar önizleme, mevcut Kaydet ve belge İzle. Katsayı değişmişse tekrar seçim gerekir.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

Mevcut iade Kaydet, fatura seçimi ve ilişkili İzle/Kapat korunur; iade miktarı temel birim etiketi; tahmini tutar kesin sunucu tutarı olarak sunulmaz.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Detay butonu, ekran belirteci, liste/detay yakalama. Kaynak işlev butonları değiştirilmedi.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

Cari düzenleme/Kaydet; izinli tahsilat yöntemleri seçimde, tamamı kapalıysa Kaydet devre dışı. POS sunucuda reddeder; POS formunda yöntem görünür kalabilir.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

Arama, tam filtre, sıralama, CSV, Yeni/Düzenle, koşul ekle/kaldır, canlı üyeleri izle, seçili kartları güncelle, toplu işlem geçmişi, fiyat düzenleme ve adres türü; 50 satır UI seçimi, API en çok 100 kart. Toplu otomatik tüm üyeler yok.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Gelişmiş filtre paneli: Koşul ekle, Kaldır, Uygula, Koşulları temizle; alan türüne göre operatör seçimi; 5 sınırı, doğrulama. Mevcut görünüm Kaydet/Sil ve sonuçları CSV aktar aktif koşulları kullanır. Çalışan tarayıcı doğrulaması NOT_RUN. Kolon sırası/genişliği/sabitleme ve çoklu seçim açık.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Sütunlar panelinde sürükle/bırak ve yukarı/aşağı, genişlik sayı alanı, gizle/göster, sola sabitle ve varsayılan düzen. Kayıtlı görünüm Kaydet/Uygula düzeni taşır. Satır çift tıklaması mevcut detay seçimini açar (etkileşimli elemanlar hariç). Tarayıcı NOT_RUN. Çoklu seçim ve toplu işlem açık.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Satır/sayfa checkbox, seçim sayısı, seçimi temizle, toplu sınıflandır, seçili kayıt ön incelemesi, tanım ve gerekçe seç, uygula. En çok 100 kart; 100 üstü sayfada tek tek seçim. Gerçek tarayıcı NOT_RUN.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

Ürün kartında Alış geçmişi ve Satış geçmişi ile diğer izinli belge türleri ayrı sekmeler; cari kartında ilgili sipariş/irsaliye/fatura/iade/tahsilat ve alış belgeleri ayrı sekme. Mevcut İzle/Kapat/sayfalama korunur. Gerçek tarayıcı kabulü NOT_RUN.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Bağlı belgeleri aç/kapat, iki ek seviye salt okunur gezinme, mevcut İzle/Kapat ve sayfalama. Ürün/cari alış iadesi sekmesi rol izinleriyle açılır. UI test NOT_RUN. Ayrı düzenleme rotası yok.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Mevcut ilişkili kayıt İzle, Bağlı belgeleri aç/kapat ve sayfalama üzerinden kasa ve muhasebe bağlantıları. İzinler korunur. Yeni para hareketi oluşturan buton yok. Tarayıcı NOT_RUN.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

Mevcut İzle, Bağlı belgeleri aç/kapat, sayfalama üzerinden alış faturası → ödeme → fiş ve ters kaynak yönü. Yeni ödeme butonu yok. UI kabul NOT_RUN.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Mevcut İzle ve Bağlı belgeleri aç/kapat ile çek–fatura–fiş/kasa, döviz–kasa bağlantıları. Yeni mali işlem butonu yok. Tarayıcı NOT_RUN.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Mevcut vade filtresi, İzle, sayfalama; filtreli tüm açık faturaları CSV aktar, filtreli toplam satırı, açık fatura gerçek id üzerinden ilişkili belgeler. UI NOT_RUN.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Mevcut İzle, dönem filtresi ve CSV korunur; kesin ödeme satırının detayından ilgili kasa belgesi bağlantıları açılabilir. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Yenile, vade dilimi ve iade alacağı filtresi, filtreli CSV, 50 satır sayfalama, İzle ve bağlı belge gezinmesi. UI NOT_RUN.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

Birim yeni/düzenle formunda iç birim ve iç adet, listede iki yeni kolon. Mevcut Kaydet ve doğrulama akışı; gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Yeni ilişki, düzenle, yenile, tür seçimi, sayfalama. Ters yön salt okunur. Mevcut EntityFormDialog rehberi. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

Mevcut belge İzle/bağlı kayıtlar detayında bilgi kolonu. Yeni mali veya stok işlemi butonu yok. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Mevcut teklif ayrıntısı/İzle ile salt okunur görünüm. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

Teslim teyidi, geri alma, İzle (ilişkili belge), yenile, arama, sayfalama, filtreli hareket CSV. Kullanıcı açık teyit verir; UI NOT_RUN.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

Ters kayıt, gerekçe ile tam miktar düzeltme, düzeltildi göstergesi, çift yönlü hareket kimlikleri ve CSV kolonları. UI NOT_RUN.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

Stok kanıtı, aday tablo, Bağla, gerekçeli Kaydet, Kapat/Vazgeç; ters emanet hareketinde tarihsel gösterim. UI NOT_RUN.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

Geri alma stok kanıtı, gerekçeli bağlantı iptali ve iptal geçmişi; eski ters kayıt API export eksikliği giderildi. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Ürün kartında mevcut Yeni/Düzenle/Kaydet ve tür filtresi; depozito rehberi API kod/ad ve barkod sorgusu, sayfalama. Bağımsız iade ekranı henüz bağlı değil. UI NOT_RUN.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

Yeni, Yenile, arama, sayfalama, Düzenle/İzle, ürün/kod/barkod rehberi, satır silme, taslağı kaydet, gerekçeli iptal ve kapat. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

Hesapla salt okunur API, alternatif birim rehberi, birim fiyat ve iskonto alanları, sonuç paneli. Birim değişiminde fiyat temizlenir; eski katsayı yenilenebilir. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Sorgula, Uygula, Manuel fiyat; fiyat veya birim değişikliğinde kural bağlantısı temizleme. UI NOT_RUN.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

İade Depo Ürünleri, teyit ve ekleme sonucu/uyarılar. Vade tarihi düzenleme. UI NOT_RUN.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Hızlı / Toplu Kod Girişi, Çözümle, Satırları ekle, Kapat; Cari Bakiye / Ekstre mevcut bileşenle. Gerçek UI NOT_RUN.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

Mevcut müşteri rehberi seçimi adres ve ödeme varsayılanlarını çağırır; adres seçim listesi, Hesapla ve Kaydet mevcut akışları korunur.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

Hareket tipi ve ödeme hesabı seçimleri mevcut form, Hesapla ve Taslağı kaydet akışlarına bağlanır. Ödeme tipi/müşteri değişince hesap temizlenir.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Üretici rehberi/temizle, ürün rehberi, hızlı giriş ve iade depo ürünleri seçili üretici kapsamında. Satırlar varken üretici seçimi/temizleme engellenir; satırlar sessizce silinmez.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Banka tanımlama mevcut ana veri kaydetme; hesap bağlantıları arama/yenile/düzenle/kaydet/vazgeç; depozito banka değişince hesap temizlenir.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

Müşteri arama, önceki/sonraki, seç, yenile, yeni atama, etkinleştir/pasifleştir, vazgeç. Fiziksel silme yok. Mevcut kaydın hesap/yöntem değişimi yeni atama ve eski pasifleştirme ile yapılır.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

Ortak kolon sıra/genişlik/gizle/sabitle, kayıtlı görünüm, detay çift tıklama; 9 liste tam sonuç CSV, sunucu filtre/sıralama/sayfalama. Mevcut işlemler korunur.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

Gelişmiş filtre uygula, koşul ekle/sil/temizle, kayıtlı görünüm ve tüm sonuçları CSV aktar; standart liste bileşeni üzerinden.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

Ortak liste Yeni kart/Düzenle, etkin-pasif, yenile, arama/çoklu filtre/sıralama, kolon düzeni, kayıtlı görünüm, CSV/yazdır, detay/denetim geçmişi. Üst organizasyon sayfalı rehber ve banka tanım rehberi. Hiyerarşi kök/alt birim gezinmesi. Kaydet ve yeni, bağlı belge hareketleri, onay, kopya ve özel distribütör butonları açık.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

Mevcut Yeni/Düzenle, fiyat simülasyonu, birim/barkod, muadil/tedarikçi, depozito/paket düzenlemesi, stok geçmişi/CSV korunur. Ayrı sekmeler, lazy-mount. Kaydet ve Yeni ve ilgili belge işlevlerinin tam kabulü açık.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

Yeni/Düzenle, arama, koşullu filtre, sıralama, CSV/yazdır, kolon yönetimi, bağlı ürün listesi ve denetim sekmesi, dinamik grup düzenleme ve mevcut toplu sınıflandırma. Bağlı ürün listesi salt okunur. Eski ekranlar aynı kayıtları kullanır.


## B06.2 / T04 — 7 Aralık 2026
Kaynak 89c707091e08330a416ec99e1273b5e020102a74. /urunler mevcut rota 15 sekmeli çalışma alanına genişletildi. URN-031–045 katalog referansları incelendi; 13 resmi eşleşme doğrulanamadı, 041/042 Fiyat.html bağlantısı kayıtlı, dış sayfa ve gerçek ekran görseli bu tur doğrulanmadı. Barkod/ambalaj/fiyat/hareket/muadil mevcut ürün panelleri, tür bazlı depozito/karma koli/paket/hizmet/demirbaş/rakip listeleri, fiziksel özellikler, toplu sınıflandırma ve stok incelemesi. Tür kapsamı sunucu ve CSV'de admin ve izinli tür listesi ile sabit. CSV ürün kartı, alt kayıt satırları değil. Dinamik özellik, alt kayıt genel listesi, ana ürün depozito ilişkisi sorgusu ve tam raporlar açık. Yeni SQLite test ve teknik CI NOT_RUN; beklenen 337. Görsel/üç çözünürlük NOT_RUN. Önceki 336/336 gerçek kabul https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 değişmedi. Main ve canlı korunur. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


## B06.3 — 7 Aralık 2026
Kaynak 9bc12dbf740d61b540b8cc077cf48f5d0512ce47. URN-031/032/033/034/035/040/041/042 için 5 şirket geneli gerçek alt kayıt listesi: alternatif barkod, birim/ambalaj, fiyat, muadil, bileşim. Sunucu admin/şirket ve kolon kapsamı, filtre/sıralama/sayfalama, aynı kapsam CSV. Detay ilgili ürünün gerçek işlem paneli; yeni kayıt ürün üzerinden, ana barkod kartta; bileşim listesi iki türü birlikte gösterir. Dinamik özellik, tam rapor, gerçek ekran/Panorama görseli NOT_RUN. Şema 053; migration yok. 1 yeni SQLite test, beklenen 338; yeni CI henüz doğrulanmadı. B06.2 gerçek kabul 337/337, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47709843861 . Önceki 60/446 kısmi, kesin 0 sayımı değişmedi. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B06_3_TEST.md.


## B07 — dinamik ürün özellikleri (7 Aralık 2026)
Kaynak dbd51dfd766b1ffaa9dcdfe0a2131bd213655932. URN-018/039, şartname 18. Altı veri tipi: metin, sayı, tarih, evet/hayır, seçim, ürün referansı. Ayrı özellik tanımı ve ürün değer kayıtları, gerekçe, kart denetim izi, admin ve şirket kapsamı, sayfalı ürün paneli, şirket geneli filtre/sıralama/CSV. Migration 054 iki benzersiz indeks ve tanım lookup; eski kayıtlar değiştirilmez. Tanım kodu/tipi sabit, değer bulunan tanım seçenekleri sabit, pasifleştirme tarihçeyi korur. İsteğe bağlı alanlar; zorunluluk, genel dinamik alan motoru, belge/entegrasyon ve tam rapor açık. Resmi ekran eşleşmesi DOĞRULANAMADI, özgün EFE çözümü. Yeni test ve ekran/görsel NOT_RUN; beklenen 339. Önceki B06.3 338/338, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47710309833 . Önceki 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur, ara kurulum yok. Kanıt audit/evidence/PANORAMA_B07_TEST.md.


## B07.1 kabul düzeltmesi — 7 Aralık 2026
Kaynak 464e21f368109ed54f9615d2d62cc99e7f2b9c9b. B07 run 47710798642: 316/339 PASS, 23 FAIL (22 ortak eski şema beklentisi 053, 1 özellik değerleri testi yanlış sortKey); lint/build/HTTP PASS. Beklenen şema 054 ve izinli attribute_code sıralaması düzeltildi, 053→054 yedek/restore ve tekillik regresyonu eklendi. Üretim davranışı ve arayüz değişmedi. Beklenen 340; yeni kabul henüz doğrulanmadı. Panorama görseli NOT_RUN, kısmi/kesin sayım değişmedi. Kanıt audit/evidence/PANORAMA_B07_1_TEST.md.


## B08 — ürün raporları, 7 Aralık 2026
Kaynak 4c02406064fa67dcd8846674cb86a7a19eb4616a. URN-045/043: iki salt okunur sanal grid, fiziksel ürün stok defteri dengesi ve şirket geneli hareket defteri. İşaretli mili birim toplam, minimum/maksimum, sıfır/negatif, pasif/hareketsiz ürün, belge/depo/raf/lot/seri/maliyet, dahil tarih sınırları, şirket/admin kapsamı, filtre/sıralama/sayfalama ve tüm eşleşmeler CSV. Fiziksel bakiye satışa uygun stok değildir, farklı birimler toplanmaz. Mevcut kart stok/iz/maliyet paneline bağlanır. Güncel ad/birim tarihsel snapshot değildir. Tarihsel stok, değerleme ve kârlılık raporları açık; resmi Panorama URN-045 görseli DOĞRULANAMADI. Şema 054 değişmedi. Yeni test 341 beklenir, yeni CI ve görsel NOT_RUN. B07.1 340/340, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47712453616 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B08_TEST.md.


## B09 — dönemsel stok ve kayıtlı maliyet, 7 Aralık 2026
Kaynak a4eb5b7cab0effde473601d4d759788487544824. URN-045: başlangıç öncesi açılış, iki sınır dahil giriş/çıkış ve kapanış, kayıtlı signed total_cost kuruş toplamı, eksik maliyette ilgili tutar NULL, belirsiz tarihler ayrı sayılır ve maliyet güvenilmez. BigInt sabit nokta ve SQLite tam sayı toplamı; şirket/admin, sayfalama, filtre, sıralama, tarih kolonlu tüm CSV. Güncel kart bilgileri; finansal değerleme, geçmiş birim snapshot, tarihsel rezervasyon/karantina ve kârlılık açık. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 342 beklenir, CI NOT_RUN. B08 gerçek kabul 341/341, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713162144 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B09_TEST.md.


## B10 — ürün fatura performansı, 7 Aralık 2026
Kaynak 22e8beb771d7a5316adc043eba59500260003b87. URN-045: ürün bazlı kesinleşmiş satış/alış fatura özeti ve cari/belge anı temsilci filtreli fatura kalemleri. Tarih zorunlu; kayıtlı TL matrah, satış miktarı, alış miktarı, açıkça kayıtlı line_cost_total, iade öncesi brüt fark/marj, eksik alan sayısı. Admin/şirket, filtre/sayfa/sıralama, tarih kolonlu tüm CSV. Kayıtlı TL karşılıkları, yeniden kur yok. Eksik tutar/maliyet NULL; yalnız güncel posted faturalar, iade/iptal olaylarının netleştirilmesi ve cari/temsilci gruplanmış özetler açık. Ürün özetinde mevcut kartlar, kalemlerde kayıp kart dahil; kalemsiz/geçersiz tarihli faturalar kapsam dışı. Resmi Panorama görseli DOĞRULANAMADI, gerçek ekran NOT_RUN. Şema 054 aynı. Yeni test 343 beklenir; CI NOT_RUN. B09 342/342, lint/build/HTTP PASS https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . 60/446 kısmi, kesin 0 yeniden sayılmadı. Main/canlı korunur. Kanıt audit/evidence/PANORAMA_B10_TEST.md.


## B10.1 — gerçek kabul ve kalıcı çalışma kuralı (7 Aralık 2026)
B10 343/343 yerel, lint/build/HTTP 1/1 PASS, 0 FAIL/SKIP, run 47714141854/job 146286367205. AGENTS.md kalıcı kapasite optimizasyonu: kapsam, test, güvenlik, zorunlu ekran karşılaştırması değişmez; kısa sohbet ve ayrıntılı MD, SHA kontrolü. Bu tur yalnız MD değişikliği, ekran/şema/kod değişmedi. Görsel NOT_RUN. 60/446 kısmi, kesin 0 değişmedi. Kanıt audit/evidence/PANORAMA_B10_1_CALISMA_KURALI.md.


## B11 — kabul hatası ve onarım kaydı (7 Aralık 2026)
B11 ilk kaynak 916c1743d971752183579e5e4aaa6eb9ceb1b3a5, son kaynak bf1cf2ae36784f510522eb31a71d12786d582583. Ürün, müşteri×ürün, temsilci×ürün ve fatura/iade/iptal olay defteri adayı. Satış/alış iadesi, satış iade ters kaydı ve tarihli satış iptali olay bazlı; kayıtlı TL tutar/maliyet; eksik alan/tarih/kaynak uyarıları, admin/şirket ve filtre. Şema 054 değişmedi. Önceki gerçek koşu 47716853318/job 146295042812: 345 test, 342 PASS, 3 FAIL (SQLite datatype mismatch), HTTP 1/1 PASS; başarısız sonuç kabul değildir. Tarih parametresi 7 çift olarak düzeltildi, tanılama kaldırıldı, B10 uyumluluk beklentileri güncellendi. Son koşu 47717123255/job 146295994498 kaynak bf1cf2ae36784f510522eb31a71d12786d582583 halen çalışıyor; nihai sonuç yok. B10 son kabul 343/343. Görsel kabul NOT_RUN; resmi Panorama ekranı doğrulanamadı. İncelemede eski B10 senaryosunda eksik iptal tarihi nedeniyle net kâr/marj NULL olmalıdır; güncel beklenti 40 olabilir, yeni log ile doğrulanacak. Ayrıca ürün özetindeki >32 kolonun CSV API sınırı, tarih seçilmemiş hareket defteri ve Detay bağlantısı regresyon riski açık. Kapsam 60/446 kısmi, kesin 0 değişmedi. Main/canlı korunur; ara kurulum yok. Ayrıntı audit/evidence/PANORAMA_B11_TEST.md.


## B11.1 — 7 Aralık 2026
Hareket defteri Tarih uygula/Tüm tarihler/Detay işlemleri önceki işlevsel kapsama döndürüldü; geniş CSV korunmuş kolon yetkisiyle aday.
B11 gerçek kabul 345/345 PASS; B11.1 yeni CI NOT_RUN. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Şema 054, kesin tamamlanan ekran sayısı yeniden sayılmadı.


## B11.2 — 7 Aralık 2026
B11.1 yerel 345/345, lint/build PASS; HTTP FAIL (CSV başlığının tırnaklı biçimi test beklentisiyle uyuşmadı). B11.2 test beklentisi ve hareket defteri tarih/CSV regresyonu güncellendi; üretim kaynak kodu, menü, ekran, alan, yetki ve iş kuralı değişmedi. Yeni CI ve görsel kabul NOT_RUN. Önceki kapsam sınırlamaları geçerli. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — Günlük / aylık satış raporu kontrolleri
Başlangıç tarihi, bitiş tarihi, Tarih uygula, Günlük, Aylık; mevcut RecordScreen içindeki sunucu taraflı Yenile, arama, sıralama, gelişmiş filtre, kolon düzeni ve CSV aktarımı. Tarih aralığı olmadan rapor sorgusu engellenir. Yeni günlük/aylık seçenekleri ve CSV kolon kapsamı CI ve tarayıcı kabuline tabidir. Panorama'nın Rapor Açıklama ve Excel (Gruplu) işlevleri henüz birebir karşılanmış sayılmaz.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama (7 Aralık 2026)
5934 Günlük Satış Raporu resmî kılavuzundaki "Gruplama" kriterine karşılık ProductSalesPeriodReport'e seçim eklendi: detay (cari×temsilci×ürün), yalnız ürün, yalnız cari, yalnız temsilci, cari×ürün, temsilci×ürün, cari×temsilci. Seçilmeyen boyutlar "Tüm cariler/temsilciler/ürünler" olarak sunulur; dönem anahtarı her zaman korunur. Aynı filtre ve gruplama CSV aktarımına taşınır. Parametre yalnız bu raporda kabul edilir; geçersiz değer ve diğer entity kullanımı reddedilir. B11.3 taban kabulü 346/346 PASS; B11.4 yeni CI NOT_RUN. Resmî referans: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Excel (Gruplu), diğer Panorama kriterlerinin tümü ve gerçek ekran görüntüsü hâlâ KISMİ/NOT_RUN.
Gruplama seçicisi native select; seçenek değiştiğinde rapor sorgusu yenilenir. CSV aynı grup seçimini kullanır. CI bekleniyor.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Kriter paneli: Kriterleri uygula / Kriterleri temizle. Aynı filtreler tam sonuç CSV aktarımına taşınır. Cari ve ürün kodu tam eşleşme, katalog/temsilci/distribütör ve belge no içerir araması.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Yeni komut: Excel (Gruplu). Aynı criteria ve görünür kolon listesini POST eder. 50.000 satır üstü için CSV'ye yönlendiren açık sınır mesajı vardır.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 Günlük/Aylık Satış kırılımına kaynak depo kod/ad filtresi eklendi. Fatura doğrudan stok hareketi ve kaynak irsaliye/irsaliye stok hareketi ilişkileri şirket kapsamında eşleştirilir; iade, ters kayıt ve iptal olayları kaynak fatura numarasıyla aynı depoya bağlanır. EXISTS sorgusu olay satırlarını çoğaltmaz. UI + Zod şeması + sunucu rapor filtresi + sentetik fixture testleri güncellendi. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. CI run 47784664046: 346/346 test PASS, lint PASS, build PASS, HTTP 1/1 PASS. Şema 054, migration yok; main/deploy yok. Araç, rut ve tahsilat yöntemi filtreleri veri ilişkileri doğrulanmadığı için kapsam dışı ve açık eksiktir. Gerçek tarayıcı/Panorama ekran karşılaştırması üç çözünürlükte NOT_RUN; ekran TAM değildir.


## B11.10 — 7 Aralık 2026: lojistik ana veri temeli
Vehicle, Driver, DistributionRoute; migration 055. Şirket kapsamlı kod/plaka tekilliği, aktif/şirket içi referans ve rut durak doğrulaması. CI 47788611483: 349/349 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Görsel kabul NOT_RUN; sevk belgesi bağlantısı ve 5934 lojistik filtreleri açık.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları sevk anında yazılır; rota varsayılan araç/şoför, etkin kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporunda araç plaka/kod, şoför ad/kod ve rut kod/ad filtreleri; iade/ters/iptal kaynak fatura ilişkisi; şirket izolasyonu ve CSV/Excel kapsamı eklendi. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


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


## B11.35 — 8 Aralık 2026, günlük sevkiyat / çok müşterili yükleme hazırlığı
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Pasif durağın eski gömülü durağa geri dönüşü ve genel/adresli duraklarda mükerrer sipariş engellendi. Yetkili `getRouteVehicleLoadPreview` API seçili 1–100 farklı siparişi günün uygun rotasına bağlar; kalan miktarları ürün bazında birleştirir, sipariş/satır/durak bağlantısını korur, açık manifestosu olan siparişleri reddeder. FEFO, kaynak stok, araç/sürücü ve kapasite kontrolleri uygulanır. Önizleme stok veya manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Önceki düzeltme 40b4943: 384/384 PASS. Şema 060 değişmedi. Main/canlı/deploy korunur. Açık: fiili çok siparişli manifesto, sevk, teslimat, iade/maliyet mutabakatı; Chrome ve Panorama görsel kabulü NOT_RUN. Ekran TAM değildir.
