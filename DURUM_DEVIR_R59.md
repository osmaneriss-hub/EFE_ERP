# EFE ERP R59 durum ve devir

4 Aralık 2026 · SQLite 042 · Git etiketi `r59`. Başlangıç `r58`, `3df1c9041d993217c0d5e4ad41e34b6aed11b17c`. Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`.

Tedarikçi teklif ekranı satın alma talebi, bağımsız onay/ret, talep sahibi iptali ve onaylı talepten tek RFQ oluşturmayı destekler. Karar güncel revizyon ve gerekçeyle kaydedilir. Talepten teklif ve siparişe belge bağlantısı korunur. Onaylı ürün birimi veya vergi oranı değişirse dönüşüm durur.

Sentetik zincirde satın alma talebi onaylandı, iki tedarikçi fiyatı karşılaştırıldı ve seçilen tekliften 100 TL net sipariş oluştu. Bütçede 100 TL rezerve edildi. Beş adet kalite kontrolüyle alındı, fatura işlendi ve tamamı ödendi. Son durumda rezervasyon sıfır, gerçekleşen bütçe 100 TL, tedarikçi borcu sıfır. Eşzamanlı dönüşüm tek RFQ yarattı. Şirket dışı, yetkisiz ve ön onaysız işlemler reddedildi.

Yerel 152/152. Yedek ve geçiş 21/21. SQLite şeması değişmedi. Lint, üretim derlemesi, HTTP ve 19 Chrome kabul kaydı geçti. Kanıtlar `audit/evidence/r59-*` altında. Yeni performans ölçümü yok.

A, D ve H PASS. B, C, E, F, G, I ve J PARTIAL. B için teklifin sözleşmeye bağlanması, çok kalemli fiyat revizyonu ve kısmi kabul/iadenin aynı zincirde doğrulanması açık. 57 işlev, 28 tamamlanan, 9 kısmi, 20 açık. Canlı veriye müdahale edilmedi.
