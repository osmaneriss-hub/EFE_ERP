# B11.26 — siparişten araç yükleme

## B11.26 — satış siparişinden araç yükleme
- B11.25 CI 47865560861: 363/363 test, lint/build/HTTP PASS.
- LOJ-010 sipariş seçimi eklendi. Yalnız approved/partially_delivered siparişler listelenir; kalan miktarlar hesaplanıp ürün satırlarına aktarılır. Sunucu sipariş durumu, kalan miktar ve aynı sipariş için açık manifesto tekrarını doğrular; belgeye sipariş/cari snapshot kaydeder.
- Tek manifesto tek satış siparişiyle sınırlıdır; çoklu sipariş konsolidasyonu ve sipariş satırı bazlı teslimat bağlama sonraki kapsamdır. Yeni CI NOT_RUN. Main/canlı değişmedi.
