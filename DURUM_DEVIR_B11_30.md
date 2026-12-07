# B11.30 — araç dönüş stok mutabakatı

Güncel kaynak SHA: 67547ec3cfd83d65f958cdb17bbf5f94a059f39f

Araç dönüşünde fiziki teslim teyidi sunucu tarafında zorunludur. Dönüş sayımıyla canlı stok lot/seri/SKT/raf/miktar bazında eşleştirilir; değişmiş, bloke veya negatif bakiyeli stok aktarılmaz. Pozitif bakiye ana depoya standart transferle alınır; gerekçe, kullanıcı ve transfer belgeleri kaydedilir. Mükerrer mutabakat engellenir.

CI run 47904928068: FAILED. Gerçek hata, seri numarasının transfer hareketlerine yeniden verilmesi nedeniyle seri defterinin mükerrer kayıt engeline takılmasıydı. `warehouseTransfer` düzeltildi: transfer_out/transfer_in hareketleri seri kimliğini mevcut seri defterinden devralır; transfer belgesindeki seri alanı korunur. Regresyon testi ana depoda SN-R1/SN-R2 kimliklerinin korunmasını ve negatif bakiye ret davranışını kapsar.

Güncel SHA için kabul henüz doğrulanmadı. Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.

## CI workflow correction — 7 Aralık 2026

- Run 47905783411 failed before job creation because the new `workflow_dispatch` block was accidentally at YAML top level instead of nested under `on:`.
- Indentation corrected. The next workflow run must be inspected before claiming acceptance.
- Source code SHA remains 67547ec3cfd83d65f958cdb17bbf5f94a059f39f; current commit changes workflow configuration only.
