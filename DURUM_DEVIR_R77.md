# EFE ERP R77 durum ve devir

SQLite 043 · Etiket `r77`. Başlangıç `r76`.

Ana depoda aynı ürünün serisiz lotları bölünebilir veya birleştirilebilir. Kaynak ve hedef hareketleri aynı işlemde kaydedilir. Miktar ve maliyet toplamı korunur. İleri ve geri lot izleme hareketleri bağlar. Karışmış lotun sevki olası kapsamda görünür ve bu sevkte kesin kaynak miktarı gösterilmez.

172/172 yerel test, HTTP, lint ve derleme geçti. Yerel test bölme, birleştirme ve sevk zincirinde maliyet ve miktar mutabakatını doğruladı. Chrome 10 adedi 4 ve 6 adetlik iki lota böldü. İlk tarayıcı koşusunda kaydetme adımı zaman aşımına uğradı. Test düğmeyi formun içinden seçince tekrar geçti. Kanıtlar audit/evidence/r77-* altında.

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. Lot düzenleme serisiz ana depo stokları için doğrulandı. Seri takipli lotların yeniden gruplandırılması ve üretim kökeninin ihtiyatlı miktar kabulü açık. Üretim sona bırakıldı.
