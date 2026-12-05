# EFE ERP R75 durum ve devir

SQLite 043 · Etiket `r75`. Başlangıç `r74`.

Bir satış iade satırı birden fazla kaynak lota bağlanabilir. Girilen miktarlar fatura ve kaynak stok hareketlerinin kalan miktarlarıyla doğrulanır. Bütün kalan miktar iade edildiğinde ve kaynak hareketleri tam mutabıksa sistem kaynakları otomatik bağlar. Belirsiz eski kayıtlar için kesin miktar üretilmez.

170/170 yerel test, HTTP, lint ve derleme geçti. Chrome bir iade satırını iki kaynak lota kaydetti. Yerel senaryo kaynak lot kapasitesi aşımını engelledi, kısmi iadeden sonra müşteride kalan miktarı doğruladı ve kalan iade sonrasında iki lotun netini sıfırladı. İlk yerel denemelerde test verisindeki depo seçimi ve FEFO sırası varsayımı düzeltildi. Kanıtlar audit/evidence/r75-* altında.

57 ana işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. E zincirinde genel lot bölme/birleştirme ile yeniden sevkin bütünleşik kabulü açık. Üretim sona bırakıldı.
