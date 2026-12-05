# EFE ERP R68 durum ve devir

5 Aralık 2026 · SQLite 043 · Git etiketi `r68`. Başlangıç `r67`.

Satış iadesi fatura seçicisindeki 200 kayıt tavanı kaldırıldı. Kesinleşmiş TL stok faturaları şirket kapsamında 50 satırlık sayfalarla ve tam belge numarasıyla bulunur. Arama değişince seçim ve satır sırası korunur.

163/163 yerel test, HTTP, lint ve derleme geçti. Chrome 5.001. faturayı seçip kalemini açtı ve arama değişince seçimi korudu. Chrome senaryosu seçimle sınırlıdır. İade kaydı mevcut regresyon kapsamındadır. Kanıtlar audit/evidence/r68-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Üretim ve bağlı işçilik sona bırakıldı.
