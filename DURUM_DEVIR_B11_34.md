# DURUM_DEVIR_B11_34 — Çok adresli rota durağı ve sevk eşleştirmesi

## Kaynak ve güvenlik
- Repository: https://github.com/osmaneriss-hub/EFE_ERP
- Branch: `development/panorama-ilk-toplu`
- Kod commit: `d805d91f4b55007c027c34511a8735ab14c8bf6f`
- SQLite şema: 060 (B11.33 ile eklendi)
- Main, canlı kurulum ve deploy değiştirilmedi.

## Tamamlanan geliştirme
1. Sipariş oluşturulurken `resolveDeliveryAddress` tarafından seçilen veya varsayılan olarak bulunan adresin kimliği `delivery_address_id` alanına kaydedilir. Tarihsel adres snapshot'ı ayrıca korunur.
2. `SalesOrder.jsonc` şeması `delivery_address_id` alanını tanımlar.
3. Sevk sırasında rota durakları önce müşteri, sonra adres kimliğiyle eşleştirilir. Aynı müşterinin birden çok adres durağı varsa adresi belirtilmemiş sipariş reddedilir. Seçilen adres rotada yoksa yanlış durağa sessizce bağlanmaz.
4. Aynı adresin aynı rotada birden çok kez tanımlanması hata verir.
5. Günlük rota planı açık siparişleri teslimat adresine göre ilgili durağa atar; aynı siparişin aynı müşterinin farklı adres duraklarında çoğalması önlenir.

## Değişen kaynaklar
- `src/lib/sales.server.js`
- `src/lib/sales-docs.server.js`
- `src/lib/distribution-route-planning.server.js`
- `schemas/SalesOrder.jsonc`
- `tests/vehicle-load.test.js`

## Test kanıtı
- Workflow: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47927083355
- Job: 147005379224 — SUCCESS
- 383/383 yerel test PASS, 0 FAIL
- Lint PASS
- Üretim derlemesi PASS
- HTTP kabulü 1/1 PASS
- Artifact ID: 16108197995
- Artifact ZIP SHA-256: `ec2614af42c2e624927cb27eae33c5dde49d7ae706ac0805179263111407234e`

## Açık işler
- Günlük rota planı için kullanıcı ekranı ve ziyaret geçmişi ekranı.
- Sipariş ekranından yükleme manifestosu seçme/oluşturma akışının tamamlanması.
- Resmi Panorama alan/işlem/görsel karşılaştırması; Chrome 1366×768, 1440×900 ve 1920×1080 kabulü.
- Gerçek harita/mesafe optimizasyonu ve cihaz GPS entegrasyonu.

## Kurulum
Canlı kurulum yapılmadı. Kod geliştirme dalında; migration 060 geliştirme kaynağında kalır.
