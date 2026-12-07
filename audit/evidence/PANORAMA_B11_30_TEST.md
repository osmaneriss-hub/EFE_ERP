# B11.30 test kanıtı ve düzeltme kaydı

- Güncel kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f
- Önceki CI run: 47904928068, SHA fe369db09c85025dc95b9144b4887b55a1d74179, FAIL.
- Kanıt: vehicle return reconciliation regresyonunda `traceStockMovement` seri numarasının daha önce kaydedildiğini bildirdi. Hata transfer_out/transfer_in hareketlerinin aynı seri_no değerini tekrar göndermesinden kaynaklandı.
- Düzeltme: `warehouseTransfer` transfer hareketlerinde serial_no tekrar göndermez; seri numarası defterdeki önceki hareketten türetilir. Transfer belgesi seri kimliğini saklar.
- Yeni regresyon: seri numaraları ana depoda korunur; negatif bakiye mutabakatı reddedilir ve transfer kaydı oluşturmaz.
- Güncel SHA için CI run henüz yok; test/lint/build NOT_RUN. PASS iddiası yoktur.

## Açık kabul
Tam test paketi, lint, üretim derlemesi, HTTP kabulü; 1366×768, 1440×900, 1920×1080 gerçek tarayıcı ekranları ve Panorama referans karşılaştırması.

## CI workflow correction — 7 Aralık 2026

- Run 47905783411 failed before job creation because the new `workflow_dispatch` block was accidentally at YAML top level instead of nested under `on:`.
- Indentation corrected. The next workflow run must be inspected before claiming acceptance.
- Source code SHA remains 67547ec3cfd83d65f958cdb17bbf5f94a059f39f; current commit changes workflow configuration only.
