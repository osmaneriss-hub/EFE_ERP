# EFE ERP R61 durum ve devir

4 Aralık 2026 · SQLite 043 · Git etiketi `r61`. Başlangıç `r60`, `b0946eee57fed6c891aaeb7eb842c20016852d51`.

E-belge ekranındaki ilk 100 taslak sınırı kaldırıldı. Şirketin bütün taslaklarında ilk ve son sayfaya geçilebilir. Kaynak belge numarası ve ETTN araması şirket kapsamındaki SQLite indekslerini kullanır. XML içeriği belge açıldığında ayrıca yüklenir.

Yerelde 501, 5.001 ve 100.000 taslakla son kayda erişim ve tam belge numarası/ETTN araması doğrulandı. Chrome 5.001 taslağın sonuncusunu açtı, XML içeriğini doğruladı ve belgeyi kaynak numarasıyla buldu. Yetkisiz bayi için liste ve XML uçları HTTP 403 döndürdü. Yerel 155/155, lint, derleme ve HTTP geçti. Test paketi 042 → 043 geçişini, kaynak yedeğin 042 kalmasını ve XML içeriğinin korunmasını doğruladı. Kanıtlar `audit/evidence/r61-*` altında. Geçiş üç okuma indeksi ekler. Önceki sürüme dönüş için 042 yedeği saklanır.

57 ana işlev, 31 tamamlanan, 8 kısmi, 18 açık. A, B, D, H PASS. C, E, F, G, I, J PARTIAL. Sistem genelinde 158 adayın incelemesi sürüyor. Çalışma alanı sürüm listesi 80 kayıtta kesiliyor.
