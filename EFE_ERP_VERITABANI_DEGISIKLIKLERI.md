# Veritabanı ve kaynak envanteri

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

Mevcut 71 companyStore mantıksal kayıt türü, 49 şema tanımı, 43 migration. Bunlar fiziksel tablo sayısı değildir. SQL 001: companies, users, sessions, login_attempts, records, audit_log, idempotency_keys; sonraki migration'lar ayrıca incelenecek. SQLite JSON records şirket kapsamı. Bu teslimde migration değişikliği yok. Fiziksel tablo/indeks envanteri yalnız temiz sentetik SQLite'da migration uygulandıktan sonra doğrulanacak.

## Mantıksal türler
- Account
- CashAccount
- CashMovement
- Cheque
- Collection
- DeliveryNote
- EDocument
- ETransformSettings
- Expense
- FixedAsset
- JournalEntry
- Party
- Product
- PurchaseInvoice
- PurchaseOrder
- PurchaseContract
- Quote
- SalesInvoice
- SalesOrder
- SalesReturn
- StockMovement
- StockHold
- StockDisposal
- QualityLotSplit
- PosSession
- PosSale
- Warehouse
- BankStatementLine
- BillOfMaterials
- WorkOrder
- WarehouseTransfer
- LotRepack
- WarehouseLocation
- Opportunity
- CustomerVisit
- CustomerTask
- Project
- ProjectProgress
- DealerPrice
- Personnel
- Attendance
- OvertimeRequest
- Absence
- PayrollDraft
- MarketplaceOrder
- PickBatch
- WorkCenter
- CapacityDay
- CapacityDowntime
- WorkSchedule
- PurchaseReturn
- ForeignMovement
- ForeignValuationBatch
- VatClose
- AssetSchedule
- CatalogDefinition
- ProductUnit
- ProductBarcode
- ProductPrice
- RepresentativePlan
- StockCount
- SupplierRFQ
- PurchaseRequest
- Department
- CostCenter
- BudgetRevision
- JournalCostCenter
- BudgetPeriodEvent
- ExpenseBudgetPolicy
- PurchaseBudgetPolicy
- ProductionCostAllocation

## Migration dosyaları
- migrations/001_initial.sql
- migrations/002_roles.sql
- migrations/003_controls.sql
- migrations/004_operations.sql
- migrations/005_commercial.sql
- migrations/006_workspaces.sql
- migrations/007_locations.sql
- migrations/008_workforce_market.sql
- migrations/009_pick_batch.sql
- migrations/010_capacity_accounts.sql
- migrations/011_split_shipments.sql
- migrations/012_trade_adjustments.sql
- migrations/013_purchase_refund.sql
- migrations/014_sales_return_correction.sql
- migrations/015_fx_accounting.sql
- migrations/016_foreign_valuation_batch.sql
- migrations/017_project_billing.sql
- migrations/018_mfa_recovery.sql
- migrations/019_vat_close.sql
- migrations/020_vat_reopen.sql
- migrations/021_asset_schedule.sql
- migrations/022_multi_shift.sql
- migrations/023_catalog_definitions.sql
- migrations/024_product_trade.sql
- migrations/025_representative_plan.sql
- migrations/026_stock_count.sql
- migrations/027_budget_control.sql
- migrations/028_budget_period.sql
- migrations/029_stock_serial.sql
- migrations/030_expense_budget.sql
- migrations/031_partial_production_cost.sql
- migrations/032_purchase_invoice_receipt_batch.sql
- migrations/033_purchase_budget_policy.sql
- migrations/034_overtime_request.sql
- migrations/035_purchase_grid_recent.sql
- migrations/036_stock_hold.sql
- migrations/037_authorized_hold_transfer.sql
- migrations/038_payroll_draft_review.sql
- migrations/039_stock_disposal.sql
- migrations/040_audit_company_pagination.sql
- migrations/041_quality_lot_split.sql
- migrations/042_pos_session.sql
- migrations/043_edoc_lookup.sql

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

Aday değişiklik: Product JSON kaydına isteğe bağlı representative_id; schemas/Product.jsonc, catalog-fns Product Zod ve masterLinks uyumlu. records.data JSON saklama yapısı ve şirket kapsamlı denetim kullanılıyor. SQLite migration eklenmedi, mevcut şema 043 hedefi değişmedi; eski kayıtlar alan yokluğunda korunur. Migration/çalıştırma kabulü NOT_RUN.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

SQLite records JSON veri alanı kullanılır. Product/Party şema tanımı ve Zod'a opsiyonel short_name eklendi; yeni SQL migration yok. Eski kayıtlar değiştirilmedi. Fiziksel şema 043, mevcut şirket kapsamı ve denetim izi korunur.


## Panorama ilk toplu görev — aşama 3 (6 Aralık 2026)

Kod commit: `f136dd51486797813930f3fcea57921f3c6213af`.

Yeni SQL migration yok. Mevcut SQLite 043 kayıt JSON'u ve read snapshot kullanılır. Üretim verisi değiştirilmedi.


## Panorama ilk toplu görev — aşama 4 (6 Aralık 2026)

Kod commit: `11af76cf15c5b82ae06ea3dd53149a60c1200ce0`.

SQLite 043 korunur; yeni migration yok. records JSON alanları üzerinden parametreli, salt okunur sorgular.


## Panorama ilk toplu görev — aşama 5 (6 Aralık 2026)

Kod commit: `6fc78ad135cd6a92508decf0351d0f348ba30e80`.

SQLite 043 korunur. Yeni migration ve kalıcı veri alanı yok.


## Panorama ilk toplu görev — aşama 6 (6 Aralık 2026)

Kod commit: `6857859ad4eea27d646a3777d19199ecfdd83591`.

SQLite 043 korunur. Migration veya kalıcı veri değişikliği yok.


## Panorama ilk toplu görev — aşama 7 (6 Aralık 2026)

Kod commit: `f8387b1536b0ef202bd72b5f950927d4cbc436ce`.

SQLite 043; records JSON alanları. Yeni SQL migration yok. Eski eksik tercihler TRY/nakit/0; mevcut explicit değerler korunur. Yeni varsayılanlar yalnız yeni işlemlere etki eder.


## Panorama ilk toplu görev — aşama 8 (6 Aralık 2026)

Kod commitleri: `28e58273375047f9772c48b12c05629b0cf884f1`, `3ac5ec1d7ef1e9ce6b3e99fd2edd1c9aea786f06`.

Yeni 044_customer_directory.sql (aday): mevcut records JSON üzerinde müşteri bağlamı indeksi ve iki kısmi unique index. PartyAddress ve PartyContact kayıt türleri, yeni şema belgeleri, satış belge snapshot şemaları. Önceki 001–043 migration korunur; canlı DB açılmadı ve 044 uygulanmadı. İzole fixture records üzerinde 044 SQL çalıştı.


## Panorama ilk toplu görev — aşama 9 (6 Aralık 2026)

Kod commit: `31ee99fe0a759a969d6844ca65bc767b5afa8933`.

Yeni SQL migration yok. Aday şema 044 korunur; canlı DB son bilinen 043. Veri değişikliği yok.


## Panorama ilk toplu görev — aşama 10 (6 Aralık 2026)

Kod commit: `17afa7de6f485fe5ae486650e48dc2c1e553f990`.

045_product_alternatives.sql yeni aday kısmi unique index, ProductAlternative kayıt modeli. 001–044 korunur. 045 izole sentetik records tablosunda test edildi, gerçek tüm migration zinciri ve canlı DB'de uygulanmadı. Canlı son bilinen 043.


## Panorama ilk toplu görev — aşama 11 (6 Aralık 2026)

Kod commitleri: `e82a3e8709e972a89d45666367c16b3239333c0f`, `582d2d1f35c0c538c47dc16e29da68578f5d34b6`.

Yeni aday 046_product_suppliers.sql; ProductSupplier kayıt modeli ve iki unique index. Fiziksel alanlar mevcut records JSON üzerinde, ayrı SQL sütunu yok. 001–045 korunur. İzole 046 indeks kontrolü geçti; canlı DB ve tam migration zinciri uygulanmadı. Son bilinen canlı 043.


## Panorama ilk toplu görev — aşama 12 (6 Aralık 2026)

Kod commitleri: `c89b4983a972b9965d3018d93911efd9b0bc7ba3`, `1dc24c9a2313d4765e8ab95c0dd7b300a907a83c`.

Yeni migration yok; aday SQLite 046 korunur, canlı son bilinen 043. ProductUnit fiziksel alanları mevcut records JSON. Mevcut audit_log ve 040 şirket/cursor indeksi kullanılır; büyük veri performansı ölçülmedi. Canlı veri açılmadı.


## Panorama ilk toplu görev — aşama 13 (6 Aralık 2026)

Kod commit: `63d23f6f8156fe15bc4f83e6bb369fb62ccc4e58`.

Yeni migration yok. SQLite aday 046, canlı son bilinen 043. Snapshot mevcut records JSON ve SalesOrder/DeliveryNote/SalesInvoice şemaları; canlı DB açılmadı.


## Panorama ilk toplu görev — aşama 14 (6 Aralık 2026)

Kod commit: `759da3b20db5dfd948c96eb9bba879a2580e925d`.

Yeni migration yok. Aday şema 046, canlı son bilinen 043; SalesReturn JSON şema snapshot alanı eklendi. Canlı DB'ye dokunulmadı.


## Panorama ilk toplu görev — aşama 15 (6 Aralık 2026)

Kod commit: `0d5bc1d0fa95292197063388020966291f98f911`.

Yeni migration yok. Aday 046, canlı son bilinen 043. Fixture yeni geçici DB, kalıcı işletme verisi yok.


## Panorama ilk toplu görev — aşama 16 (6 Aralık 2026)

Kod commit: `ce49d1e075d77e4d4c306ae028682e1af8cb4eec`.

Yeni migration yok; aday SQLite 046. Üç opsiyonel JSON alanı, şema güncellendi. Canlı DB açılmadı.


## Panorama toplu paket 01 — aşama 17 (6 Aralık 2026)

Kod commit: `c1388067c671ef2ebce4e5b472a8432a9fd7741e`.

047_catalog_dynamic_groups.sql: iki yeni kayıt türü, grup kodu benzersizliği şirket/hedef türü/kod; işlem geçmişi indeksi. Diğer alanlar mevcut JSON, geçmiş migration 001–046 korunur. İzole 047 indeks PASS; tüm zincir/canlı NOT_RUN.

## Panorama Paket 01 — aşama 18 (6 Aralık 2026)

Kod commit: `b5c2e31098d16e58c9a54535bfdb2dde97f33e22`. Önceki teslim: `0f29cd0fc365a237e6b669f9cc15ec403b741fad`.

Yeni migration yok. Aday SQLite 047, son bilinen canlı 043. Sorgu sayısal aralıkta typeof integer/real doğrulaması yapar; veri değişmez. Tam migration zinciri NOT_RUN.

## Panorama Paket 01 — aşama 19 (6 Aralık 2026)

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`. Önceki teslim: `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`.

Yeni migration yok; aday SQLite 047, son bilinen canlı 043. Kolon görünümü browser-local; veritabanında yeni kayıt yok. Tam migration zinciri NOT_RUN.

## Panorama Paket 01 — aşama 20 (6 Aralık 2026)

Kod commit: `446405b95c43e206007b8764884a9c2464ffa6eb`. Önceki teslim: `afe0e004b2226cac5656e8a11ebef291be2a96d3`.

Yeni migration yok. CatalogBulkChange JSON şeması list kaynaklı batch için group_id yerine source=list kabul eder; eski grup_id kayıtları korunur. SQLite aday 047, son bilinen canlı 043. Tam migration/gerçek store kabulü NOT_RUN.

## Panorama Paket 01 — aşama 21 (6 Aralık 2026)

Kod commit: `50a5ab93d428e8d576fd8c847198e35257670e61`. Önceki teslim: `f7a79305383fca2c66ecd337505ee3ff4d47cf6c`.

Yeni migration yok; aday SQLite 047, son bilinen canlı 043. Sadece izinli okuma yanıtı ve JSX değişiklikleri. Canlı veri kullanılmadı.

## Panorama Paket 01 — aşama 22 (6 Aralık 2026)

Kod commit: `5b9473ae25771681887434f1640b8a6ca8a5fed3`. Önceki teslim: `e399045912c79c5cbe9451678c4bea0f8eaac9c4`.

Yeni migration yok; aday SQLite 047, son bilinen canlı 043. Mevcut records ve JSON kalem ilişkileri salt okunur kullanılır. Yeni indeks veya veri değişikliği yok; tam migration zinciri ve büyük veri performansı NOT_RUN.

## Panorama Paket 01 — aşama 23 (6 Aralık 2026)

Kod commit: `4149fb21b0a7665cca9de870e520ce2d0ee83dc3`. Önceki teslim: `4d5e61cebc609ec3334926bc9b2df6f9f786e5c2`.

Yeni migration yok; aday SQLite 047, son bilinen canlı 043. Mevcut JSON kayıtlar ve kaynak anahtarları salt okunur kullanılır. Eski kayda düzeltme, veri veya fiş üretimi yok. Tam migration ve performans NOT_RUN.

## Panorama Paket 01 — aşama 24 (6 Aralık 2026)

Kod commit: `6ce04b829fadd57e00d88e3f90a932d50b6d5495`. Önceki teslim: `f2984e3ea1131a687e88c8bfa16fcaecd465961d`.

SQL migration yok; aday 047, son bilinen canlı 043. CashMovement JSON modeline opsiyonel party_id ve purchase_invoice_id. Eski kayıtlar ve yevmiye source_id korunur; geçmiş veri düzeltmesi yok. Tam şema/model kabulü NOT_RUN.

## Panorama Paket 01 — aşama 25 (6 Aralık 2026)

Kod commit: `fcd39fba079cd7b07b2931934c86583cc1a9ce16`. Önceki teslim: `077174d0d8a9bf30b0efd129c4bfe219b9197dc8`.

SQL migration yok. Aday 047, son bilinen canlı 043. Mevcut JSON kaynak kimlikleri kullanılır; eski veri değişmez. Yeni çek tahsil/ödeme kaydına mevcut party_id alanı aktarılır. Tam store/migration NOT_RUN.

## Panorama Paket 01 — aşama 26 (6 Aralık 2026)

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Önceki teslim: `a4cbf706382795c7d2de384ac959c1b6e40c1414`.

Yeni SQL migration yok, aday 047, son bilinen canlı 043. Yeni kalıcı alan yok. API yanıtı detailTotals ile genişler. Gerçek migration zinciri NOT_RUN.

## Panorama Paket 01 — aşama 27 (6 Aralık 2026)

Kod commit: `04233a46253d045e54f8b7eb985ca81823163e1b`. Önceki teslim: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`.

Yeni SQL migration yok; aday SQLite 047, son bilinen canlı 043. Salt okunur rapor değişikliği; eski veri ve mali kayıtlar değiştirilmedi.

## Panorama Paket 01 — aşama 28 (6 Aralık 2026)

Kod commit: `5365ba8d26eef2704787777df878799d920349c4`. Önceki teslim: `33f7c7c5b1f74a41e0dab9e844957536e8a6220e`.

Yeni SQL migration yok; aday 047, son bilinen canlı 043. Mevcut PurchaseInvoice alanları salt okunur.

## Panorama Paket 01 — aşama 29 (6 Aralık 2026)

Kod commit: `64cf6b2de85b6b5ba5dbc4ea0982ea6c387a2627`. Önceki teslim: `5cb6272b88620e434e0529fadc31d283d32579cf`.

Yeni SQL migration yok; aday 047, son bilinen canlı 043. ProductUnit JSON modelinde iki opsiyonel alan; eski bağımsız birimler korunur. Gerçek model/store kabulü NOT_RUN.

## Panorama Paket 01 — aşama 30 (6 Aralık 2026)

Kod commit: `8c6a6dc95f412e81b3c05a2256b40f284baa5aa3`. Önceki teslim: `d2e92793dd698ebd39bee48c50a2c01a0bd46107`.

Yeni 048_product_composition.sql: şirket/ürün/bileşen/tür unique ve şirket/bileşen reverse indeks. ProductComposition store allowlist ve JSON model. İzole migration testi PASS; tam 001–048 zinciri NOT_RUN. Aday 048, son bilinen canlı 043. Eski veri değiştirilmedi.

## Panorama Paket 01 — aşama 31 (6 Aralık 2026)

Kod commit: `76055d22ea60fcfbfed405cbe32833b56115486a`. Önceki teslim: `a93a65eb6a070c5eb72db2d1d5000ec3c72286f3`.

SQL migration yok; aday 048, son bilinen canlı 043. Mevcut belge JSON kalemlerine opsiyonel snapshot; geçmiş veri değişmez. Tam migration ve gerçek store NOT_RUN.

## Panorama Paket 01 — aşama 31 ek doğrulama (6 Aralık 2026)

Kod: `bdc5427e1866ea9e47426b4228937f1c53617dd9`; taban: `51734de8461e6df476c73d67c3644a36f6c729c6`.

Yeni SQL migration yok; aday 048, son bilinen canlı 043. Beş JSON belge modeline mevcut snapshot şeması; model/store kabulü NOT_RUN.

## Panorama Paket 01 — aşama 32 (6 Aralık 2026)

Kod: `d4746c248dfa6cc0ff4959fce726708ca7c04d2c`; taban: `5bbfbdf83e2b30b5dec29af216949bde8d8776db`.

049_deposit_custody.sql yeni unique company/request ve company/party indeksleri, DepositCustody store allowlist/JSON model. Minimal gerçek SQLite migration testi PASS; tam zincir NOT_RUN. Aday 049, canlı son bilinen 043.

## Panorama Paket 01 — aşama 33 (6 Aralık 2026)

Kod: `d297448a9128bfb248bf64f35ca9b6157352d188`; taban: `5b860d7f8e416500c2418c32ea95374b141bee7b`.

050_deposit_custody_reversal.sql: şirket/asıl hareket unique indeksi ve DepositCustody update/delete engelleyen trigger. JSON model iki ters tür ve opsiyonel reversal_of. 049/050 izole test PASS; tam zincir ve yedek/geri yükleme uyumu NOT_RUN. Aday 050, son bilinen canlı 043.

## Panorama Paket 01 — aşama 34 (6 Aralık 2026)

Kod: `c64679ce8d02df37d9be38133f383c50c96ae3a2`; taban: `9ced096dcf2219f89a0f9d2389f534b3a818d4c7`.

051_deposit_stock_link.sql: üç şirket bazlı unique indeks ve değişmezlik triggerları. DepositStockLink allowlist/JSON model. 049–051 minimal SQLite PASS; tam zincir/geri yükleme NOT_RUN. Aday 051, canlı son bilinen 043.

## Panorama Paket 01 — aşama 35 (6 Aralık 2026)

Kod: `51a49532a88061b945f6b0f9b6141283ce4e1125`; taban: `89425e7fdb62d38585fc463da666478624e0f283`.

052_deposit_stock_link_cancel.sql iki eski unique indeks yerine aktif tekillik triggerı ve tarihsel indeksler; ayrı iptal entity'si, unique link/request, değişmezlik ve bağımlılık triggerları. Minimal SQLite PASS; gerçek 051/001–052 zinciri NOT_RUN. Aday 052, canlı son bilinen 043.

## Panorama Paket 01 — aşama 36 (6 Aralık 2026)

Kod: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`.

Product JSON modeline opsiyonel product_type. Yeni SQL migration yok; aday 052, son bilinen canlı 043. Eski veriler yeniden sınıflandırılmadı. Gerçek store kabulü NOT_RUN.

## Panorama Paket 01 — aşama 37 (6 Aralık 2026)

Kod: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`.

053_deposit_return_draft.sql şirket/doc_no unique, taslak fiziksel silme engeli; DepositReturnDraft allowlist/JSON model. Minimal SQLite PASS; tam migration/geri yükleme NOT_RUN. Aday 053, canlı son bilinen 043.

## Panorama Paket 01 — aşama 38 (6 Aralık 2026)

Kod: `a2c32e036b50e5a882a65f556deb8b3da1a474a3`; taban: `7f76d9449e1a593fac633178d9ee2d582e06ce1e`.

JSON model opsiyonel hesaplama alanları; yeni SQL migration yok, aday 053, canlı son bilinen 043. Eski kayıtlar toplu değiştirilmedi; gerçek store NOT_RUN.

## Panorama Paket 01 — aşama 39 (6 Aralık 2026)

Kod: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`.

Opsiyonel price_rule_id/price_snapshot JSON alanı; SQL migration yok, aday 053. Canlı veri değişmedi.

## Panorama Paket 01 — aşama 40 (6 Aralık 2026)

Kod: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`.

Yeni migration ve şema değişikliği yok; aday 053, canlı son bilinen 043. Eski kayıtlar değiştirilmedi.

## Panorama Paket 01 — aşama 41 (6 Aralık 2026)

Kod: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`.

Yeni migration ve şema değişikliği yok; aday 053, son bilinen canlı 043.

## Panorama Paket 01 — aşama 42 (6 Aralık 2026)

Kod: `b5e5730fb0c99e3bbe4c234d895db1ef80e323a6`; taban: `ac562051ca67d43863d1b70b26e93f088a50f076`.

DepositReturnDraft JSON şemasına isteğe bağlı iki string alan; mevcut records yapısı, aday SQLite 053, yeni migration yok. Eski taslaklar için geriye dönük zorunlu alan yok. Tam store doğrulaması NOT_RUN.

## Panorama Paket 01 — aşama 43 (6 Aralık 2026)

Kod: `3891b94b80d146157b49a0920bd790bae5ce39c0`; taban: `bfc16acaadb4eec3bb9aeb870404b51235f709c4`.

CatalogDefinition tür enum genişletildi; DepositReturnDraft JSON şeması beş isteğe bağlı string alan ile genişletildi. Yeni migration yok, aday 053. Tam store/migration NOT_RUN.

## Panorama Paket 01 — aşama 44 (6 Aralık 2026)

Kod: `31dfe4f7a9a7f4f81553e18bb7c24da96c812dc3`; taban: `76460ebbf0c19491b497ce6c60d3277c5261105c`.

Dört isteğe bağlı DepositReturnDraft JSON alanı. Mevcut üretici ana veri ilişkisi yeniden kullanılır. Yeni migration yok, aday 053. Tam store ve migration NOT_RUN.

## Panorama Paket 01 — aşama 45 (6 Aralık 2026)

Kod: `9517ebb5b435e33122de530fcef55ce323784bfd`; taban: `8acb589201c287fa98e5eecb3ba8b62ed5c87cd1`.

Mevcut JSON records modelinde CatalogDefinition yeni tür, CashAccount isteğe bağlı bank_id, DepositReturnDraft üç isteğe bağlı banka alanı. Yeni migration yok; aday 053. Şema/gerçek SQLite geçişi NOT_RUN.

## Panorama Paket 01 — aşama 46 (6 Aralık 2026)

Kod: `6411df0f5937fd80020bb61f0873245a7665d0c4`; taban: `5c4c66a24204be4f9fb9350840eb4582eeacc09a`.

CustomerBankAssignment JSON şeması ve companyStore entity allowlist eklendi. Mevcut genel records tablosu kullanılır. Yeni migration yok, aday 053; gerçek SQLite/audit/şirket izolasyonu bu tur NOT_RUN.

## Panorama B01 — toplu geliştirme modeli (6 Aralık 2026)

Kod: `b5e314a8f31f7d12b9080015e80a3d84ae42f48b`; taban: `65a3e16dd15bc92a989d5e41980725efd489490b`.

Yeni migration yok; mevcut records JSON verisi ve sorgu altyapısı kullanıldı. Aday 053. 2201 sentetik satır (2200 aynı şirket + 1 diğer şirket) minimal SQLite testinde kullanıldı, gerçek migration NOT_RUN.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

Aday 053, yeni migration yok. Yedek testlerinin güncel hedefi açık sabit 53 olarak düzeltildi, eski kaynak sürümü ve rollback kontrolleri korunuyor; gerçek tekrar sonucu henüz doğrulanmadı.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

OrganizationUnit JSON şeması ve companyStore entity allowlist. Aday 053, migration yok. Artışlı takip ve kod/ebeveyn kuralları transaction servisinde; indeks/DB-level benzersizlik henüz yok. Önceki şema ve işletme verisi değişmez.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

Product JSON şeması 8 isteğe bağlı alan, mevcut 053. Yeni migration yok. Takip numarası metadata ilk kaydında mevcut ürünler üzerinden transaction ile, DB-level benzersiz indeks yok. Eski ürünler ve belgeler değiştirilmez.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

Mevcut JSON records; iki yeni tanım türü, iki isteğe bağlı ürün ID alanı. Aday 053, migration yok; eski kayıtlar topluca değişmez. Kod tekillik ve parent kuralları transaction servisinde; yeni DB indeksi yok.


## B06.2 / T04 — 7 Aralık 2026
Kaynak 89c707091e08330a416ec99e1273b5e020102a74. /urunler mevcut rota 15 sekmeli çalışma alanına genişletildi. URN-031–045 katalog referansları incelendi; 13 resmi eşleşme doğrulanamadı, 041/042 Fiyat.html bağlantısı kayıtlı, dış sayfa ve gerçek ekran görseli bu tur doğrulanmadı. Barkod/ambalaj/fiyat/hareket/muadil mevcut ürün panelleri, tür bazlı depozito/karma koli/paket/hizmet/demirbaş/rakip listeleri, fiziksel özellikler, toplu sınıflandırma ve stok incelemesi. Tür kapsamı sunucu ve CSV'de admin ve izinli tür listesi ile sabit. CSV ürün kartı, alt kayıt satırları değil. Dinamik özellik, alt kayıt genel listesi, ana ürün depozito ilişkisi sorgusu ve tam raporlar açık. Yeni SQLite test ve teknik CI NOT_RUN; beklenen 337. Görsel/üç çözünürlük NOT_RUN. Önceki 336/336 gerçek kabul https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 değişmedi. Main ve canlı korunur. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.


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


## B10.1 — gerçek kabul ve kalıcı çalışma kuralı (7 Aralık 2026)
B10 343/343 yerel, lint/build/HTTP 1/1 PASS, 0 FAIL/SKIP, run 47714141854/job 146286367205. AGENTS.md kalıcı kapasite optimizasyonu: kapsam, test, güvenlik, zorunlu ekran karşılaştırması değişmez; kısa sohbet ve ayrıntılı MD, SHA kontrolü. Bu tur yalnız MD değişikliği, ekran/şema/kod değişmedi. Görsel NOT_RUN. 60/446 kısmi, kesin 0 değişmedi. Kanıt audit/evidence/PANORAMA_B10_1_CALISMA_KURALI.md.


## B11 — kabul hatası ve onarım kaydı (7 Aralık 2026)
B11 ilk kaynak 916c1743d971752183579e5e4aaa6eb9ceb1b3a5, son kaynak bf1cf2ae36784f510522eb31a71d12786d582583. Ürün, müşteri×ürün, temsilci×ürün ve fatura/iade/iptal olay defteri adayı. Satış/alış iadesi, satış iade ters kaydı ve tarihli satış iptali olay bazlı; kayıtlı TL tutar/maliyet; eksik alan/tarih/kaynak uyarıları, admin/şirket ve filtre. Şema 054 değişmedi. Önceki gerçek koşu 47716853318/job 146295042812: 345 test, 342 PASS, 3 FAIL (SQLite datatype mismatch), HTTP 1/1 PASS; başarısız sonuç kabul değildir. Tarih parametresi 7 çift olarak düzeltildi, tanılama kaldırıldı, B10 uyumluluk beklentileri güncellendi. Son koşu 47717123255/job 146295994498 kaynak bf1cf2ae36784f510522eb31a71d12786d582583 halen çalışıyor; nihai sonuç yok. B10 son kabul 343/343. Görsel kabul NOT_RUN; resmi Panorama ekranı doğrulanamadı. İncelemede eski B10 senaryosunda eksik iptal tarihi nedeniyle net kâr/marj NULL olmalıdır; güncel beklenti 40 olabilir, yeni log ile doğrulanacak. Ayrıca ürün özetindeki >32 kolonun CSV API sınırı, tarih seçilmemiş hareket defteri ve Detay bağlantısı regresyon riski açık. Kapsam 60/446 kısmi, kesin 0 değişmedi. Main/canlı korunur; ara kurulum yok. Ayrıntı audit/evidence/PANORAMA_B11_TEST.md.


## B11.1 — 7 Aralık 2026
B11 taban 5ed49e745e858974a72bf39ed64d387a29a95a03 gerçek kabul 345/345 PASS, lint/build/HTTP PASS: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717651004 . B11.1: ürün özetinde veri durumu/etkinlik ve 32 üzeri yetkili CSV kolonları (yalnız bu rapor 64, diğerleri 32); tarih olmadan/tek sınırla hareket defteri ve Detay geri getirildi. Yeni HTTP ve mutabakat doğrulamaları eklendi, yeni CI NOT_RUN. Şema 054 aynı, migration yok. Main/canlı korunur; ara kurulum yok. Görsel ve resmi Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI; 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt: audit/evidence/PANORAMA_B11_1_TEST.md. Sonraki iş yeni CI, dönem/grup raporları ve gerçek görsel kabul.


## B11.2 — 7 Aralık 2026
B11.1 gerçek kabul 345/345 yerel, lint/build PASS, HTTP FAIL (tırnaklı CSV başlığı beklentisi). B11.2 HTTP beklentisi ve hareket defteri tarih/CSV regresyon kontrolleri güncellendi. Üretim kodu/şema 054 değişmedi. Yeni kabul NOT_RUN; görsel/Panorama eşleşmesi DOĞRULANAMADI. Main ve canlı veri korunur, ara kurulum yok. Sonraki iş: yeni CI, dönemsel satış ve gruplandırılmış performans. Kanıt: audit/evidence/PANORAMA_B11_2_TEST.md.


## B11.3 — günlük / aylık satış performansı (7 Aralık 2026)
Kaynak taban: 245c273bec8c4c2cfdd39fc8b0cd87265be4e964. Yeni ProductSalesPeriodReport, günlük/aylık gruplama ile cari × belge anı temsilcisi × ürün düzeyinde olay-temelli satış performansı sunar. Net mikt/matrah/maliyet; satış, iade, iade ters kaydı ve iptali ayrı gösterir. Tarihi belirsiz olay ayrı __undated__ satırında, güvenilir olmayan net kârlılık NULL kalır. Günlük/aylık seçim RecordScreen -> listMasterGrid -> master-grid.server -> invoiceReportSource zincirinde taşınır. CSV dışa aktarımında bu rapor için 64 kolon sınırı; diğer ekranlarda 32 sınırı, şirket/rol/izinli kolon/tekrar kolon denetimleri korunur. Şema 054 değişmedi; migration yok. B11.2 gerçek kabul 345/345 PASS (run 47719254772); B11.3 yeni test/CI henüz NOT_RUN, bu nedenle PASS iddiası yok. Resmî Panorama 5934 raporu: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html. Referanstaki distribütör, araç, depo, rut, ödeme vb. bütün kriterler ve Excel (Gruplu) henüz eşlenmedi; durum KISMİ. Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Main/canlı korunur, ara kurulum yok. Önceki kapsam 60/446 kısmi, kesin tamamlanan 0; yeniden sayım yapılmadı. Kanıt adayı audit/evidence/PANORAMA_B11_3_TEST.md.

Veri tabanı: yeni tablo/kolon veya migration eklenmedi. Rapor, mevcut SalesInvoice/SalesReturn JSON satırları ve event tarihleri üzerinden salt-okunur SQL CTE ile hesaplanır; ProductSalesPeriodReport sanal master-grid entity'dir. PRAGMA user_version 54 korunur.


## B11.3 kabul — 7 Aralık 2026
Kaynak 2d640198dd47a80d33c0797da42718e5f7b455f4; run 47721126608/job 146308797885: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721126608 . Günlük/aylık satış raporu kod/test kabulü PASS; Panorama tüm kriterleri ve Excel (Gruplu) henüz KISMİ, gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.4 — seçilebilir gruplama adayı (7 Aralık 2026)
ProductSalesPeriodReport için dönem×boyut gruplama seçenekleri: detail, product, customer, representative, customer_product, representative_product, customer_representative. Seçilmeyen boyutlar toplu etiketle sunulur; aynı grup parametresi grid ve CSV sorgusuna aktarılır. Parametre yalnız yeni rapor entity'sinde geçerlidir. B11.3 önceki kabul: 346/346 PASS, lint/build/HTTP PASS (run 47721126608). B11.4 yeni CI NOT_RUN. Şema 054 değişmedi, migration yok. Panorama 5934'ün diğer filtreleri, Excel (Gruplu) ve görsel eşdeğerlik henüz TAM değil. Main/canlı korunur.
Yeni kolon/tablo yok; report_group yalnız sorgu parametresidir. Rapor SQL CTE ile mevcut fatura/iade kayıtlarından hesaplanır. PRAGMA user_version 54.


## B11.4 kabul — 7 Aralık 2026
Kaynak 734a2b24e0d27b2590ad36811683379bb2f62f36; run 47721869156/job 146311124527: 346/346 test PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156 . Günlük/aylık raporun yedi gruplama seçeneği ve CSV/rol kontrolleri kabul edildi. Panorama'nın bütün kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ; gerçek ekran görüntüleri NOT_RUN. Şema 054 aynı; migration yok; main/canlı korunur.


## B11.5 — 5934 rapor kriterleri, gerçek kabul (7 Aralık 2026)
Kaynak commit f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3. GitHub Actions run 47778518273: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273 . Cari kodu/türü/grubu/segment/zinciri/bölgesi; temsilci; ürün kodu/tipi/kategori/alt kategori/grubu/marka/üretici; ürün distribütörü; fatura türü/belge durumu/hareket türü/belge ve kaynak fatura no filtreleri eklendi. Filtreler toplulaştırmadan önce SQL olay kümesine uygulanır ve CSV ile aynı kriteri kullanır. Cari/ürün sınıflandırmaları güncel karttan, temsilci belge anı snapshot'tan okunur. Kod alanları tam eşleşir; katalog ve belge metin kriterleri içerir araması yapar. Ödeme/depo/araç/rut/şehir-ilçe filtreleri, güvenilir kaynak ilişkisi olmadığından henüz yoktur. Excel (Gruplu) gerçek çalışma kitabı ve görsel ekran kabulü de açık. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum yapılmadı.
Yeni tablo/kolon/migration yok. Olay kümesine Party/Product records join'leri ve CatalogDefinition/OrganizationUnit ilişkileriyle salt-okunur filtre uygulanır. PRAGMA user_version 54.


## B11.6 — gerçek Excel (Gruplu) çalışma kitabı, kabul edildi (7 Aralık 2026)
Kaynak commit f1ecd6203f6cafa60aad841e292a2a918e512126. GitHub Actions run 47780081573: 346/346 PASS, 0 FAIL/SKIP; ek HTTP kabulü 1/1 PASS; lint, üretim derlemesi ve HTTP kabulü PASS. Kanıt: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573 . Ürün Raporları > Günlük/Aylık Satış ekranına gerçek .xlsx dışa aktarımı eklendi. Çalışma kitabında Detay ve Gruplu sayfaları, dönem ve seçilen boyutlara göre grup başlıkları, alt toplam satırları ve sayısal metrikler vardır. Marj alt toplamı toplam brüt kâr/net satış üzerinden yeniden hesaplanır; eksik tutar/maliyet/miktar içeren alt toplamlar NULL kalır, sıfır varsayılmaz. Excel (Gruplu) 50.000 satıra kadar; daha büyük sonuçlarda CSV tüm kayıtları korur. Aynı rapor filtreleri ve şirket/rol kapsamı uygulanır. Şema 054 değişmedi; migration yok; main/canlı korunur; kurulum/deploy yapılmadı. Görsel Panorama karşılaştırması NOT_RUN.
Yeni tablo/kolon/migration yok. XLSX yalnız mevcut rapor sorgusundan alınan satırları paketler. Node yerleşik zlib ile Office Open XML ZIP üretilir; ek npm bağımlılığı yok. PRAGMA user_version 54.

## B11.8 — 5934 kaynak depo kriteri (7 Aralık 2026)

Kaynak commit: 3a44e63b4aceaff21f5601ec4f0b5beedfefa00b. 5934 Günlük/Aylık Satış kırılımına kaynak depo kod/ad filtresi eklendi. Fatura doğrudan stok hareketi ve kaynak irsaliye/irsaliye stok hareketi ilişkileri şirket kapsamında eşleştirilir; iade, ters kayıt ve iptal olayları kaynak fatura numarasıyla aynı depoya bağlanır. EXISTS sorgusu olay satırlarını çoğaltmaz. UI + Zod şeması + sunucu rapor filtresi + sentetik fixture testleri güncellendi. Kanıt: audit/evidence/PANORAMA_B11_8_TEST.md. CI run 47784664046: 346/346 test PASS, lint PASS, build PASS, HTTP 1/1 PASS. Şema 054, migration yok; main/deploy yok. Araç, rut ve tahsilat yöntemi filtreleri veri ilişkileri doğrulanmadığı için kapsam dışı ve açık eksiktir. Gerçek tarayıcı/Panorama ekran karşılaştırması üç çözünürlükte NOT_RUN; ekran TAM değildir.


## B11.10 — 7 Aralık 2026: lojistik ana veri temeli
Vehicle, Driver, DistributionRoute; migration 055. Şirket kapsamlı kod/plaka tekilliği, aktif/şirket içi referans ve rut durak doğrulaması. CI 47788611483: 349/349 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_10_TEST.md. Main/canlı/deploy korunur. Görsel kabul NOT_RUN; sevk belgesi bağlantısı ve 5934 lojistik filtreleri açık.


## B11.11 — sevk snapshot ve 5934 lojistik filtreleri (7 Aralık 2026)
Kaynak f79e8b470aaca6b15b2d040a952bf71b34b9b617. DeliveryNote'a araç/şoför/rut kimlik ve belge anı snapshot alanları sevk anında yazılır; rota varsayılan araç/şoför, etkin kayıt, ehliyet tarihi, müşteri durağı ve distribütör uyumu sunucuda doğrulanır. 5934 raporunda araç plaka/kod, şoför ad/kod ve rut kod/ad filtreleri; iade/ters/iptal kaynak fatura ilişkisi; şirket izolasyonu ve CSV/Excel kapsamı eklendi. CI 47790697892: 351/351 PASS, lint/build/HTTP 1/1 PASS. Kanıt audit/evidence/PANORAMA_B11_11_TEST.md. Main/canlı/deploy korunur. Açık: rut durak editörü, araç yükleme/araç içi stok/dönüş-kapanış, teslimat kanıtı. Görsel Panorama karşılaştırması NOT_RUN; ekran TAM değildir.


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
Kaynak `a130ad4645db6e9e3d55e12bab06acc3ab133c30`. Günlük rota planında pasif durak ve mükerrer sipariş engeli; yetkili çok müşterili yükleme önizleme API'si, sipariş/satır/durak bağlantıları, FEFO ve kapasite doğrulaması. Önizleme stok/manifesto yazmaz. CI 48015012352 / job 147301837069: 385/385 test, lint, build, HTTP 1/1 PASS; artifact 16147386094, SHA256 `e848e98448b21d25377129238524ddd9331e17ce5c8e2eec6fad38befbfda533`. Şema 060 değişmedi. Açık: çok siparişli fiili manifesto ve sevk, teslimat/iade/maliyet mutabakatı, gerçek Chrome ve Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
