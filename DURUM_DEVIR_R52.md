# EFE ERP R52 durum ve devir

4 Aralık 2026 · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP` · Git etiketi `r52` · SQLite 040. Önceki etiket `r51`, commit `007671b7b4d1ac1f04f7c26d0e8425f38e4adff6`.

Ortak işlem formundaki kayıt referansı seçicileri 100 satırlık sunucu sayfalarıyla gezinir. Ürün, cari, depo, kasa ve diğer genel referans alanları bu bileşeni kullanır. Sayfa değişiminde seçilmiş kayıt korunur. Chrome kabulü 500 sınırının ötesindeki ürünü seçti ve o ürünle 2 adetlik stok hareketi yazdı.

Yerel 142/142, yedek ve geçiş 19/19, lint, üretim derlemesi ve HTTP geçti. HTTP 15 rol, 105 okuma, 45 yazma ve 32 eşzamanlı okuma kontrolünü korudu. İlk bütünleşik koşuda sandbox yerel HTTP dinlemeyi engelledi. Yetkili loopback tekrarı geçti. Kanıtlar `audit/evidence/r52-*.log` altında.

R51’de iki işlev, R52’de bir işlev tamamlandı. Tam modül kapanışı yok. Zincir A yerel regresyonda PASS, B–J PARTIAL. Ayrıntılı kabul matrisi ve R50/R51 karşılaştırmalı CSV ölçümü [R51 devir belgesinde](DURUM_DEVIR_R51.md). R52 için yeni CSV karşılaştırması yapılmadı.

Ayrı POS, bayi, seri, tahsilat ve katalog tanımları hâlâ kendi yükleme yollarını kullanıyor. Ortak kayıt API’si taşıma boyutunu sınırlar ve mevcut depo sorgusu kayıtları bellekte sıralar. Sistem geneli kayıt sayımı ve rapor mutabakatı, 15 rolün bütün işlem/alan/URL kabulü ve diğer P0 modül açıkları sürüyor. 150/152 işletme hesabı eşlemesi için kaynak ve kod incelemesi R51 devir belgesinde.
