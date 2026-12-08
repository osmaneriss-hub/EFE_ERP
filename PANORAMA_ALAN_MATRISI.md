# Alan matrisi — ilk kart karşılaştırması

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

Kapsam: R93 aktif catalog-fns.js masterEntities Zod yazma sözleşmesi, record-screens.js form ve master-data.server.js doğrulaması. Şema JSON dosyaları tek başına gerçek veri modeli değildir. KISMİ = alan var, tam referans/kabul açık. EKSİK = incelenen ortak kartın yazma sözleşmesinde yok; diğer modüllerde bulunmadığı iddia edilmez.

| Referans | EFE alanı | Açıklama | Durum |
|---|---|---|---|
| P01 | code | Ürün kodu | KISMİ |
| P01 | name | Ad | KISMİ |
| P01 | description | Açıklama | KISMİ |
| P01 | is_active | Etkinlik | KISMİ |
| P01 | unit | Temel birim | KISMİ |
| P01 | category_id | Kategori | KISMİ |
| P01 | subcategory_id | Alt kategori | KISMİ |
| P01 | product_group_id | Ürün grubu | KISMİ |
| P01 | brand_id | Marka | KISMİ |
| P01 | responsible_id | Sorumlu | KISMİ |
| P01 | barcode | Barkod | KISMİ |
| P01 | manufacturer_code | Üretici kodu (metin) | KISMİ |
| P01 | purchase_price | Alış fiyatı | KISMİ |
| P01 | selling_price | Satış fiyatı | KISMİ |
| P01 | vat_rate | Ortak KDV | KISMİ |
| P01 | serial_required | Seri zorunluluğu | KISMİ |
| P01 | min_stock | Asgari stok | KISMİ |
| P01 | safety_stock | Emniyet stoğu | KISMİ |
| P01 | max_stock | Azami stok | KISMİ |
| P01 | shelf_life_days | Raf ömrü | KISMİ |
| P01 | — | Takip kodu | EKSİK |
| P01 | — | Kısa ad | EKSİK |
| P01 | — | Distribütör kapsamı | EKSİK |
| P01 | — | Uygulama yeri | EKSİK |
| P01 | — | Onay durumu | EKSİK |
| P01 | — | Ek grup | EKSİK |
| P01 | — | Dinamik grup | EKSİK |
| P01 | — | Seviyeli gruplar | EKSİK |
| P01 | — | Merkez kodu | EKSİK |
| P01 | — | Özel kod | EKSİK |
| P01 | — | Bağımsız alış KDV | EKSİK |
| P01 | — | Ürün tipi | EKSİK |
| P01 | — | GTİP | EKSİK |
| P01 | — | Azami iskonto oran/tutar | EKSİK |
| P01 | — | Ağırlık | EKSİK |
| P01 | — | En | EKSİK |
| P01 | — | Boy | EKSİK |
| P01 | — | Yükseklik | EKSİK |
| P01 | — | Hacim | EKSİK |
| P01 | — | Litre | EKSİK |
| P01 | — | ÖTV/ÖİV tipi | EKSİK |
| P01 | — | Net/brüt vergi yöntemi | EKSİK |
| P01 | — | Seri biçimi | EKSİK |
| P01 | — | Rakip ürün işareti | EKSİK |
| P01 | — | Kampanya muafiyeti | EKSİK |
| P01 | — | Varsayılan depo/raf | EKSİK |
| P02 | code | Kod | KISMİ |
| P02 | legal_name | Unvan | KISMİ |
| P02 | party_type | Cari türü | KISMİ |
| P02 | tax_number | Vergi/T.C. | KISMİ |
| P02 | tax_office | Vergi dairesi | KISMİ |
| P02 | billing_address | Fatura adresi | KISMİ |
| P02 | phone | Telefon | KISMİ |
| P02 | email | E-posta | KISMİ |
| P02 | representative_id | Temsilci | KISMİ |
| P02 | region_id | Bölge | KISMİ |
| P02 | party_group_id | Grup | KISMİ |
| P02 | credit_limit | Kredi limiti | KISMİ |
| P02 | payment_term_days | Vade | KISMİ |
| P02 | is_active | Etkinlik | KISMİ |
| P02 | — | Kısa ad | EKSİK |
| P02 | — | Distribütör kapsamı | EKSİK |
| P02 | — | İkinci kişi | EKSİK |
| P02 | — | Özel kod | EKSİK |
| P02 | — | Müşteri barkodu | EKSİK |
| P02 | — | Merkez kod | EKSİK |
| P02 | — | Ödeme tipi | EKSİK |
| P02 | — | İzinli ödeme tipleri | EKSİK |
| P02 | — | Teslimat şekli | EKSİK |
| P02 | — | Ek grup | EKSİK |
| P02 | — | Dinamik grup | EKSİK |
| P02 | — | Yönetim hiyerarşileri | EKSİK |
| P02 | — | Posta kodu | EKSİK |
| P02 | — | Ülke | EKSİK |
| P02 | — | İkinci telefon | EKSİK |
| P02 | — | Mobil telefon | EKSİK |
| P02 | — | Faks | EKSİK |
| P02 | — | Vergi tipi | EKSİK |
| P02 | — | Ayrı VKN/TCKN | EKSİK |
| P02 | — | Çek vadesi | EKSİK |
| P02 | — | İkinci kredi limiti | EKSİK |
| P02 | — | Çek/senet risk katsayıları | EKSİK |
| P02 | — | Standart iskonto yazma alanı | EKSİK |
| P02 | — | Web adresi | EKSİK |
| P02 | — | Dağıtım sırası | EKSİK |
| P02 | — | Fiyat yetkisi | EKSİK |
| P02 | — | Sevk adresleri | EKSİK |
| P02 | — | E-fatura müşteri ayarı | EKSİK |

Birim çevrimi/barkod/fiyat ayrı ProductUnit/ProductBarcode/ProductPrice kayıtlarıyla desteklenir; beşten fazla birim, ek alanlar ve belge bağlantısı için kabul açık. P03–P51 tam alan, sekme, varsayılan ve kolon envanteri DOĞRULANAMADI.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

URN-002 kaynak eşlemesi: kategori→Product.category_id, alt kategori→subcategory_id, ana ürün grubu→product_group_id, marka→brand_id, ürün sorumlusu→responsible_id, durum→is_active, ana birim→unit, seri takibi→serial_required, raf ömrü→shelf_life_days, min/emniyet/azami stok→min_stock/safety_stock/max_stock; saveMasterRecord ile tanımlı. ProductUnit/ProductBarcode/ProductPrice ayrı ticari kayıtları mevcut. Ürün temsilcisi→Product.representative_id aday kodu: isteğe bağlı UUID veya boş değer, CatalogDefinition representative bağlantısı, temsilci adı listeye zenginleştirme ile gelir. CRM-002 Party.representative_id, region_id, party_group_id, credit_limit, payment_term_days, tax_number, tax_office, billing_address, phone, email mevcut. Tam alan bazlı karşılaştırma açık.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Product.short_name ve Party.short_name: opsiyonel 80 karakter, Zod ve JSON model, mevcut saveMasterRecord; boş değer temizler. Belge tarihi, termin, sevk sıra/miktar, kaynak belge no ve tahsilat yöntemi mevcut kayıt alanlarından. Belge kalemleri/allocations API cevabından; yanıt yoksa bilinmiyor. Tüm hedef alanlar doğrulanmadı.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Satış listelerinde sadece izinli sütunlar aranabilir, filtrelenebilir ve sıralanabilir. Rolü kısıtlı siparişlerde sahiplik filtresi, depo irsaliyesinde dar sütun maskesi kullanılır. FIN-008 yöntem etiketleri sorguya eklendi. Çoklu filtre, temsilci, hesap ve para birimi eşleşmeleri açık.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

Bağlantı alanları: party_id, lines[].product_id, order_id, delivery_note_id, delivery_note_ids[], allocations[].invoice_id, source/source_id. Sorgu şirket kapsamı, hedef izinleri, sipariş sahipliği, depo maskesi; maliyet ve billing_party ilgili panelde taşınmaz. Yeni kalıcı alan yok.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

Seçili cari kapsamı party_id üzerinden; mevcut receivablesOverview hesaplama yolu kullanılır. Açık fatura: brüt - tahsil - iade + geri ödeme; altı vade aralığı, belge sayısı, borç=brüt+geri ödeme, alacak=tahsil+iade. Yalnız açık belgeler. Cari muhasebe bakiyesiyle eşitlik iddiası yok.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

Mevcut statementImpl sonuçları: tarih, belge, açıklama, vade, borç, alacak, bakiye, devir, dönem toplamı ve kapanış. Yeni kayıt alanı yok. Belirsiz vade ayrı sınıflandırılır; invoice_date yerine vade uydurulmaz. Yeni mali tercihler eklenmedi.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

Party: default_currency (TRY/USD/EUR/GBP veya boş), default_payment_method (cash/bank_transfer/card veya boş), mevcut default_discount_rate (%0–30). JSON şema, Zod ve domain yazma doğrulaması. Satış picker yalnız satış varsayılan döviz/iskonto alanlarını verir; tahsilat tercihi ayrı collections:write okuma API'sinde.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Yeni PartyAddress ve PartyContact kayıtları; party_id, adres adı/açık adres/ülke/il/ilçe/posta kodu/varsayılan/aktiflik, kişi ad/görev/telefon/e-posta/birincil/aktiflik. SatışOrder/DeliveryNote/SalesInvoice delivery_address_snapshot şemaları güncellendi. Adres tipi henüz ayrı alan değil; tüm adresler teslimat adresidir.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Depo/raf gruplama stockLotsRaw ile mevcut kayıtlardan; lot bazında held ve expiry_date; fiziki, negatif, bloke, SKT geçmiş, satışa uygun; toplam rezervasyon, serbest stok. Seri/lot ve maliyet kolonları gerçek StockMovement alanları. Kayıtlı TL maliyeti, kaynak döviz değildir.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

ProductAlternative: product_id, alternative_id, is_active, note. Muadil ürünün güncel kod/ad/birim ve uygunluğu hesaplanır. BOM ve tedarikçi sözleşmeleri mevcut gerçek veri modelinden okunur; tedarikçi geçmişi posted alış faturası bazında, aynı fatura çift sayılmaz. Fire ve tedarikçi ürün kodu uydurulmaz.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Product width_mm,length_mm,height_mm,gross_weight_g,net_weight_g,content_ml (opsiyonel tam sayı/null), packaging_type. Dış ölçü hacmi L=mm³/1e6; net içerik ile ayrı. ProductSupplier product_id,party_id,supplier_code,unit,lead_days,is_active. PurchaseOrder/Invoice satır supplier_product_snapshot şemaları eklendi.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

ProductUnit width_mm,length_mm,height_mm,gross_weight_g,net_weight_g,content_ml (opsiyonel tam sayı/null), packaging_type; dış hacim hesaplanır. Audit görünümü id, actor_id, actor_name, entity, record_id, action, created_date, seçili alan farkları ve mevcut reason. Serbest ham before_json/after_json yanıtlanmaz. Cari telefon/e-posta/vergi/adres ve kişi adları gibi tanımlı hassas alanlar sadece değişti olarak gösterilir.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

unit_id, unit_factor girişleri, sales_unit_snapshot (unit_id,unit,base_unit,factor,order_qty,order_unit_price); mevcut qty ve unit_price temel birim olarak korunur.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

SalesReturn satırlarında mevcut sales_unit_snapshot bilgisi; kaynak sipariş miktarı ve birim ile gerçek iade qty temel birim ayrı. Satış iade listesi ve izinli ilişkili satır detayında gösterilir.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Sentetik test ürün, alternatif birim, adres, kişi, sipariş, iki sevk ve fatura, iade ve tahsilat. Gerçek üretim verisi yok; uygulama alanı değişmedi.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

Party allow_tl_cash, allow_tl_bank_transfer, allow_tl_card opsiyonel boolean. Varsayılan true; eksik eski alanlar izinli. API getCollectionPreference allowed ve method döndürür.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

Product manufacturer_id/extra_product_group_id; Party segment_id/chain_id; tanım türleri manufacturer, extra_product_group, segment, chain; PartyAddress address_type/neighborhood; belge adres kopyası neighborhood; CatalogDynamicGroup target_entity/code/name/is_active/filters, CatalogBulkChange field/definition_id/changes/reason/actor, kart batch/reason izi. Mevcut fiyat kayıtları yeniden kullanılır.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Yeni kalıcı kart alanı yok. Filtre isteği: filters[] {field,operator,value}; en çok 5, 150 karakter değer, izinli sütun, metin içerir/eşittir, sayı alt/üst sınır, boolean eşitlik. Sayısal aralıkta SQLite integer/real şartı. Mevcut ürün/cari/tanım projeksiyonları ve role maskesi korunur. Kayıtlı görünüm tarayıcı yerel tercihidir.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Kalıcı alan veya API şeması değişmedi. Yerel görünüm columnLayout {order,widths,pins} saklar; yalnız izinli mevcut kolon anahtarları; px 88–360, en çok 2 sabit kolon ve toplam 480px. CSV görünür kolonların sırasını kullanır. Yetkisi değişmiş kolonlar düşer.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Seçim verisi id + updated_date; criteria mevcut filtre/sıralama; alan allowlist: ürün marka/üretici/ek grup/sorumlu/temsilci; cari grup/segment/zincir/bölge/temsilci. CatalogBulkChange source=list ve group_id opsiyonel (eski grup kaydı korunur), yeni SQL migration yok. Gerekçe 5–240 karakter.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

İlişkili kayıt yanıtında line_scope=product; satın alma kalemlerinde izinli unit_cost, received_qty ve supplier_product_snapshot {supplier_code,unit,lead_days}. Ürün id satır filtresi; belge toplamları değiştirilmez. Cari kapsamı bütün izinli belge kalemleri. Kalıcı veri alanı/migration yok.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Alış iadesi görünümünde belge, cari, durum, iade tarihi, kaynak fatura, miktar, brüt TL, iade alacağı ve geri alınan tutar. Kayıtlı değerler kullanılır, yeniden hesaplanmaz. Ürün aidiyeti PurchaseReturn.invoice_id + line_index ve PurchaseInvoice.lines.product_id üzerinden çözülür.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Kasa ilişkili kayıt kolonları: belge, tarih, cari, hesap, yön, tutar, mahsup, kaynak türü, referans. Kimlik eşleştirmesi party_id ve kayıtlı source/source_id üzerinden. Kayıtlı tutarlar yeniden hesaplanmaz. Eski kimliksiz TL ödemeleri açık.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

CashMovement için opsiyonel party_id ve purchase_invoice_id model alanı. Yeni TL/döviz tedarikçi ödemelerinde fatura ve cari kimliği ayrı saklanacak; işlem source_id kimliği değiştirilmez. Kayıtlı tutar ve döviz mahsup hesapları korunur.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

Çek/senet: belge, cari, durum, tür, yön, banka, vade, TL tutarı. Döviz: belge, tarih, hesap, yön, döviz türü/tutarı, kur, TL karşılığı ve referans. Mevcut kayıtlı alanlar. Yeni çek tahsil/ödeme kaydında cari kimliği aktarılır.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Açık fatura brüt, tahsil, iade, geri ödeme, kalan TL alanları ortak kuruş motoru. API detailTotals tümü ve altı vade dilimi için filtreli toplam döndürür. Yeni kalıcı alan yok.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Ekstre ödeme link_status: exact veya legacy_reference; kesin kayıt için source_entity ve source_id. paymentWarnings legacy/unresolved sayaçları tüm geçmişe aittir. CSV teknik durum kodu içerir.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Fatura, tarih, vade, döviz, brüt TL, ödeme, iade, iade alacağı, geri alınan, açık borç, bekleyen geri ödeme. Toplam açık ve gecikmiş borç ile iade alacağı ayrı.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

ProductUnit isteğe bağlı contained_unit_id (boş=temel) ve contained_count (1–1000000 tam sayı veya null). İç adet yoksa bağımsız birim. Mevcut temel katsayı, barkod, fiyat ve fiziksel ölçüler korunur.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

ProductComposition: product_id, component_id, kind=deposit/bundle, qty (temel ürün başına bağlı ürün temel miktarı), is_active, reason. İleri/ters ilişkilerde kod, ad, miktar birimi, etkinlik kontrolü. Ürün tipi ayrı sınıflandırma olarak eklenmedi.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

composition_snapshot v1: temel birim, ilişki ve bileşen kimliği, kod/ad, birim, tür, temel birim başına oran, bileşen etkinliği. İzinli ilişki yanıtı iç kimlikleri/gerekçeyi sunmaz. Eski alan yoksa belirsiz, boş yeni entries ise kayıt anında ilişki yok.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Quote, SalesOrder, DeliveryNote, SalesInvoice, SalesReturn JSON modelleri: composition_snapshot {version:1,base_unit,entries}; ilişki/bileşen kimliği, tür, temel birim başına oran, kod/ad/birim/active. Mevcut kayıt biçimi korunur.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

DepositCustody: party_id, invoice_id/no, line_index, component_id, kod/ad/birim, issue/return, qty, reason, request_id, movement_date, actor_id. Kaynak maksimum, verilen, geri alınan, açık, kalan teslim; ürün ve birim bazında bakiye.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

DepositCustody kind reverse_issue/reverse_return, reversal_of asıl kimlik, raporda reversed_by ters kayıt kimliği; asıl kayıt, miktar, gerekçe, kullanıcı ve tarih korunur.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

DepositStockLink: cari, emanet hareketi, stok hareketi, fatura, ayrı bileşen satırı, temel birim, miktar, depo/raf/lot, stok tarihi, gerekçe, istek ve aktör kimliği. Kaydedilen ilişki değişmez.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

DepositStockLink: return_id ve source_issue_link_id opsiyonel. DepositStockLinkCancellation: link_id, party_id, custody_id, reason, request_id, cancelled_date, actor_id. Tarihsel link korunur.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Product.product_type opsiyonel 17 seçim; boş/bilinmeyen korunur. Depozito rehberi id, kod, ad, temel birim, tür, seri takibi, aktiflik. Fiyat/maliyet projeksiyonu yok. DI/DS satır türü ayrımı açık.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

DepositReturnDraft: DIT taslak numarası, cari/temsilci/depo kimliği ve adları, hareket tipi, işlem tarihi, vade günü/tarihi, ödeme tipi, matbu no, özel kod, açıklama, satır ürün kod/ad/temel birim/miktar/DI-DS-belirsiz/özel kod/not, revision, durum, iptal gerekçesi. Fiyat/vergi ve diğer mali alanlar açık.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

DepositReturnDraft opsiyonel satır unit_id, unit_factor, base_unit/base_qty, currency=TRY, unit_price, discount_rate, vat_rate, brüt/iskonto/net/KDV/toplam ve belge totals. Eksik fiyat null.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Satır depo miktarı (sorgu anı, temel ve seçili birim), fiyat kuralı kimliği ve tarih/cari/birim/miktar/fiyat/iskonto snapshot. Stok bakiyesi kalıcı saklanmaz.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Vade tarihi düzenlenebilir; vade günü/tarih dönüşümü ortak modül. İade depo ürünleri: ürün kimliği, kod/ad, temel miktar/birim, uyarılar; fiyat ve DI/DS bilinmiyor.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Geçici çözümleme alanları: kod/barkod metni, TAB miktar, satır hata numarası, ürün ve birim kimliği, katsayı, temel miktar. Kalıcı veri modeli değişmedi.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

delivery_address_id ve sunucuda oluşturulan delivery_address_text; aktif müşterinin aktif, delivery tipli adresi. Ödeme tipi müşteri kartındaki card/bank_transfer ile uyumlu olduğunda varsayılan; uyumsuz/boş durumda seçim gerekir.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

movement_type_id, movement_type_code, payment_account_id, payment_account_code, payment_account_name; ad/kod sunucu tarafından ana kayıttan alınır. Eski movement_type metni korunur.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

manufacturer_id, manufacturer_code, manufacturer_name, shipment_date. İsteğe bağlı alanlar; üretici ad/kodu sunucudan, sevk tarihi gerçek ISO takvim günü.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

CatalogDefinition.kind bank_definition, CashAccount.bank_id; DepositReturnDraft bank_id, bank_code, bank_name. Kanonik kod/ad sunucudan; hesap türü ve banka ilişkisi kontrolü.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

CustomerBankAssignment: party_id, account_id, account_code/name, bank_id/name, method, is_active, revision, reason. Şube, müşteri banka hesap numarası ve gerçek DBS sözleşmesi alanları açık.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

9 kayıt modeli açık sütun allowlist'i: Warehouse, Quote, SalesReturn, ForeignMovement, Expense, Cheque, FixedAsset, JournalEntry, Account. Mevcut düzenleme verileri ve rol sınırları korunur. DBS rehberi müşteri ataması filtreli.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

İzinli alanlarda eq/contains/gte/lte, en çok 5 koşul. Sayısal karşılaştırma yalnız numeric JSON; durum/yöntem/boolean etiketleri korunur. Tarih aralığı, özel kodlar ve eksik alanlar açık.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

OrganizationUnit: tür, artışlı takip, kod, ad, unvan, üst birim/banka ID ve ad, aktiflik/revizyon/gerekçe; iletişim, konum, adres, özel kod, açıklama; distribütörde uygulama yeri, grup/ek grup/seviyeli gruplar, yönetim HY, 3 telefon/faks/e-posta, vergi/web ve görev sonuç e-posta tercihi. Sınıflandırma ve görev tercihi bilgi alanıdır, yetki/otomatik gönderim değildir. Resmi distribütör üretici yetkisi, yetki şablonu, tedarikçi, sipariş yönlendirme, personel/IP/alt bayi/vade, dinamik alan ve TCKN alanı açık.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

Product: tracking_no, distributor_id, oem_code, external_code, center_code, special_code, application_area, gtip. 6 yeni liste kolonu, distribütör adı şirket kapsamlı ilişkisel sorgudan; tüm metadata admin kartında. GTİP boş veya 12 rakam biçim kontrolü, tarife doğrulaması değildir. Uygulama yeri sınıflandırması, işlem yetkisi değil. Alış/satış KDV henüz ortak vat_rate; yeni vergi tutarı uydurulmadı.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

CatalogDefinition iki yeni tür product_level1/product_level2; Product iki isteğe bağlı ID; türe göre dinamik isim projection, filtre ve CSV. Ortak kod/ad/aktiflik/üst grup. Yeni ürün kartı seviyeli grup 1/2 bağımlı rehber. Üretici kod/adı mevcut kayıtla ortak.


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
Ürün performansında data_status ve is_active alanları görünür; izinli rapor kolonları CSV kapsamına dahil.
B11 gerçek kabul 345/345 PASS; B11.1 yeni CI NOT_RUN. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Şema 054, kesin tamamlanan ekran sayısı yeniden sayılmadı.


## B11.2 — 7 Aralık 2026
B11.1 yerel 345/345, lint/build PASS; HTTP FAIL (CSV başlığının tırnaklı biçimi test beklentisiyle uyuşmadı). B11.2 test beklentisi ve hareket defteri tarih/CSV regresyonu güncellendi; üretim kaynak kodu, menü, ekran, alan, yetki ve iş kuralı değişmedi. Yeni CI ve görsel kabul NOT_RUN. Önceki kapsam sınırlamaları geçerli. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — ProductSalesPeriodReport alanları
Dönem: period_from, period_to, period_key (gün YYYY-MM-DD / ay YYYY-MM / __undated__). Boyutlar: party_code, party_name, representative_id, representative_name, representative_code, representative_status, product_code, product_name, unit. Ticari metrikler: sales_qty, sales_return_qty, sales_return_reversal_qty, sales_cancel_qty, net_sales_qty, sales_net, sales_return_net, sales_return_reversal_net, sales_cancel_net, net_sales_net, sales_cost, sales_return_cost, sales_return_reversal_cost, sales_cancel_cost, net_sales_cost, gross_profit, margin_pct. Denetim sayaçları: sales_invoice_lines, sales_return_lines, sales_return_reversal_lines, sales_cancel_lines, missing_cost_count, missing_amount_count, missing_qty_count, missing_event_date_count, missing_source_count, data_status.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama (7 Aralık 2026)
5934 Günlük Satış Raporu resmî kılavuzundaki "Gruplama" kriterine karşılık ProductSalesPeriodReport'e seçim eklendi: detay (cari×temsilci×ürün), yalnız ürün, yalnız cari, yalnız temsilci, cari×ürün, temsilci×ürün, cari×temsilci. Seçilmeyen boyutlar "Tüm cariler/temsilciler/ürünler" olarak sunulur; dönem anahtarı her zaman korunur. Aynı filtre ve gruplama CSV aktarımına taşınır. Parametre yalnız bu raporda kabul edilir; geçersiz değer ve diğer entity kullanımı reddedilir. B11.3 taban kabulü 346/346 PASS; B11.4 yeni CI NOT_RUN. Resmî referans: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Excel (Gruplu), diğer Panorama kriterlerinin tümü ve gerçek ekran görüntüsü hâlâ KISMİ/NOT_RUN.
Yeni rapor kriter alanı: report_group (detail, product, customer, representative, customer_product, representative_product, customer_representative). Yalnız ProductSalesPeriodReport için geçerlidir.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Yeni rapor filtre şeması: party_code, party_type, party_group, segment, chain, region, representative, product_code, product_type, category, subcategory, product_group, brand, manufacturer, distributor, event_type, invoice_type, document_status, doc_no, source_doc_no. Yalnız ProductSalesPeriodReport entity'sinde geçerli.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Excel (Gruplu) çalışma kitabı Detay sayfasında seçili kolonları, Gruplu sayfasında period_key ve report_group boyutlarını her durumda gösterir; kullanıcı gizlediği grup anahtarları gruplu sayfada korunur.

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
