# EFE ERP R55 durum ve devir

4 Aralık 2026 · SQLite 040 · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP` · Git etiketi `r55`. Başlangıç `r54`, `ea9431f7118e21f77582321e07e3d6dc71e68f5a`.

## İşlevler

- Kısmi sarf birikimli reçete miktarı üzerinden yapılır. Her sarf kendi stok hareketlerine ve 151/153 fişine bağlanır. Üretim partisi sarf edilmemiş miktarı aşamaz. Malzeme ihtiyacı fiilen sarf edilmemiş kısmı gösterir.
- Açık iş emrinde son fişli, firesiz, seri takipsiz ve kullanılmamış mamul partisi gerekçeli ters stok ve yevmiye ile geri alınır. Daha sonra hareket, aktif blokaj veya toplama görevi olan lot reddedilir. Yeniden üretim yeni parti numarası alır.
- Açık emirde henüz mamul veya fire maliyetine aktarılmamış son kısmi malzeme sarfı 153/151 ters fişi ve aynı lot, depo, raf ve SKT’ye dönüş hareketiyle geri alınır. Seri takipli sarf kapsamı açık.
- Üretim maliyet ekranı kısmi sarf sırası, birikimli miktar, 151 fişi ve ters fişi gösterir. Tarihsel tam reçete akışı korunur.

## Kabul

R54 başlangıç 146/146. R55 147/147, yedek ve geçiş 19/19. SQLite şeması değişmedi. 100 adetlik iş emrinde 45/30/25 mamul karşılığı farklı sarflar ve 40/35/25 üretim doğrulandı. İlk 40 adetlik parti ve kullanılmamış malzeme terslendi, ardından yeniden sarf ve üretim yapıldı. Stok hareketi görmüş diğer parti ters kayda kapandı. İş emri 100 kabul, sıfır 151 ve stok/fiş mutabakatıyla kapandı. Testte sonradan düşülen 1 adet sonrasında fiziksel mamul 99 adettir. Zaman kontrolü ayrı işlemlerle aynı muhasebe gününde koşuldu. Yeni dönemler arası senaryo ayrıca açık.

Lint ve üretim derlemesi geçti. HTTP mevcut 105 okuma, 45 yazma, 32 eşzamanlı okuma kontrollerini korudu ve satış rolünün yeni sunucu işlemlerine erişimini reddetti. Chrome, 151 sarfı, mamul ters fişi ve malzeme ters fişini üretim maliyet ekranında doğruladı. İlk lint koşusunda eksik ekran importu bulunup düzeltildi. Kanıtlar `/Users/osman/Documents/Codex/EFE_ERP/audit/evidence/r55-*` altında.

## Envanter ve açık kapsam

57 işlev. 24 tamamlanan, 10 kısmi, 23 açık. Üretim 6 işlev, 3 tamamlanan, 1 kısmi, 2 açık. A PASS. B, C, D, E, F, G, H, I ve J PARTIAL. PARTIAL → PASS geçişi yok.

C için tamamlanmış emri yeniden açma, seri takipli/eski/fireli parti ters kaydı, yeniden işleme, dönemler arası yeni ters işlem kabulü ve 150/152 yapılandırması açık. Canlı hesap değişikliği onaylı hesap politikası, açılış bakiyesi ve devreden stok mutabakatı gerektiriyor. Bu turda kayıt sınırı kaldırılmadı. D, H ve diğer zincirlerin geliştirmesi bu committe yok. Son karşılaştırmalı CSV ölçümü R51’de, R55 performansı ölçülmedi. Kabul sentetik veritabanlarıyla yürütüldü.
