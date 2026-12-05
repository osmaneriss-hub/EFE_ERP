# EFE ERP R76 durum ve devir

SQLite 043 · Etiket `r76`. Başlangıç `r75`.

İade deposundaki kayıtlı satış iadesi lotu, fiziki kontrol gerekçesiyle ana depoya aktarılabilir. Süresi geçmiş veya zorunlu SKT bilgisi eksik lotlar aktarılamaz. Kaynak lotu doğrulanan yeni iadeler kaynak SKT bilgisini taşır.

171/171 yerel test, lint, derleme ve HTTP geçti. Yerel zincirde 20 sevk, 5 iade ve 3 yeniden sevk sonunda brüt 23, net 18 ve fiziki bakiye 2 doğrulandı. Chrome kaynak lot raporunda yeni müşterinin faturasını gösterdi. Chrome senaryosunda transfer ve ikinci satış test verisi hazırlığında sunucu üzerinden işlendi. Kanıtlar audit/evidence/r76-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. E zincirinde genel lot bölme/birleştirme ve karışık lotların ihtiyatlı miktar kapsamı açık. Üretim sona bırakıldı.
