# Panorama aşama 13 — test ve ekran kanıtı

Gerçek Node v22.16.0, /tmp/efe-a13, üç kaynak/test dosyası git hash-object ile GitHub blob SHA eşleşmesi doğrulandı:
- src/lib/sales-unit.server.js 80b5b79ce44b90e05af0edfcb986dd0f4fb7c59c
- src/lib/money.server.js 41a87a605f2b955d204f711c778cabe3d71b1580
- tests/sales-unit.test.js c126357fed3a4ba962013e201ae479227d529154
Komut: node --test tests/sales-unit.test.js
```
ok 1 - two boxes become 48 base units without changing money
ok 2 - rounding and incompatible units are rejected
ok 3 - serial fraction rejected and base path unchanged
ok 4 - unit options are scoped and snapshot is independent
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 108.237495
```
İzole sabit nokta hesapları ve fixture store; gerçek ERP store, sipariş/sevk/fatura/iade/muhasebe işlemleri, tam fiyat listesi yetki/API, build/lint/HTTP/Chrome ve görsel kabul NOT_RUN.

| Ekran | Kaynak değişikliği | Görsel ve kabul |
|---|---|---|
| SAT-004 Satış siparişi | Alternatif birim seçimi, kullanıcı katsayı teyidi, temel miktar, birime ait liste fiyatı, kayıpsız TL dönüşüm ve kaynak birim kopyası | KISMİ; gerçek ERP ve resmi Panorama görseli bu tur alınmadı |
| SAT-006 İrsaliye | Kaynak sipariş birim snapshot, sevk miktarı temel birim | KISMİ; gerçek zincir ve görsel NOT_RUN |
| SAT-008 Fatura | Kaynak sipariş birim bilgisi ve temel miktar; mevcut faturalama motoru | KISMİ; kısmi fatura/iade/muhasebe kabulü NOT_RUN |
| URN-004 | Önceden tanımlı etkin alternatif birimler seçilebilir | KISMİ; gerçek ekran NOT_RUN |
Tasarım kataloğu: design/panorama-ekran-katalogu dalındaki URN-004 ve SAT-004/006/008 EKRAN_TASARIMI.png; yalnız tasarım çizimi. Geliştirme dalında mevcut PNG/JPG/WebP ekran kanıtı bulunmadı.

### Zorunlu ekran görseli teslimi — kullanıcı talimatı, 6 Aralık 2026
Her geliştirme tesliminde ve her tamamlanan ekranda kullanıcıya gerçek çalışan EFE ERP ekran görüntüsü ve erişilebilen resmi Panorama referans ekran görüntüsü yan yana veya ayrı eşleştirilmiş bağlantılarla paylaşılır. Ekran ID, çözünürlük, kaynak commit, rota, test ortamı ve çekim tarihi belirtilir. Alanlar, kolonlar, butonlar, sekmeler, ekran doluluğu, veri/API bağlantısı, yetki ve iş kuralları ile test kanıtı karşılaştırılır. Görseller audit/evidence altında sürüme özel saklanır; gerçek işletme verisi veya sırlar gösterilmez. Resmi referans erişilemiyorsa veya gerçek ERP ekranı çalıştırılamıyorsa durum açıkça DOĞRULANAMADI olarak kaydedilir. Tasarım kataloğu çizimleri gerçek ekran görüntüsü yerine geçmez. KISMİ veya NOT_RUN ekranı tamamlandı/PASS olarak gösterme. Her teslimin kullanıcıya gösterilen sonucunda görsel teslim durumu mutlaka yer alır.
