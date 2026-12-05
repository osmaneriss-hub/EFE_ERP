# EFE ERP R56 durum ve devir

4 Aralık 2026 · SQLite 041 · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP` · Git etiketi `r56`. Başlangıç `r55`, `b80b0c87e638afd99985d7694e980109a00ab5fa`.

## Teslim ve mutabakat

- İlk ve tam serisiz alış teslimi aynı yazma işlemi içinde kalite beklemeli lot oluşturabilir. Planlama karar açar, bağımsız onaylayan kabul, karantina ve ret alt lotlarını oluşturur. Karar miktarı ve maliyeti stok hareketleriyle eşleşir. SQL tetikleyicisi kaynak, miktar, maliyet, onay ve tek kullanım bağlantısını denetler.
- Yönetilen karantina lotundan bağımsız kısmi serbest bırakma yeni kabul lotu oluşturur. Kontrollü depo transferi blokajı korur. Ret lotunun tedarikçi iadesi aynı mal kabul ve fatura satırına bağlanır. İmha onayı stok çıkışı ve yevmiye yaratır. R53 gider düzeltmesi stok hareketini değiştirmez.
- Yerel 100 adetlik kabul 70 kabul, 20 karantina ve 10 ret oldu. Karantinadan 5 adet onayla serbest bırakıldı. 2 adet yeniden işleme deposuna blokajıyla taşındı. 4 adet ret tedarikçiye iade edildi, 6 adet imha edildi. 120 TL imha gideri yeniden sınıflandırıldı. Fiziksel ve kullanılabilir stok değişmedi. Fatura iadesi stok maliyeti 80 TL.

## Kabul ve kalan işler

Yerel 149/149, 040 → 041 testi ve yedek/geçiş grubu 20/20. Lint ve üretim derlemesi geçti. HTTP, satış ve planlama rol retlerini, başka şirket reddini, bağımsız onayı ve kayıt değişmezliğini doğruladı. Ayrıntılı kayıtlar `audit/evidence/r56-*` altında.

Seri takipli, birden çok teslim partisine yayılmış alış kalemleri ve yeniden işleme üretim emri ayrı açık kapsam. Canlı işletme verisi kullanılmadı. Performans karşılaştırması yapılmadı.

Chrome 16 kabul kaydı. Aynı 100 adetlik akışta planlama 70/20/10 teklifini açtı, yönetici onayladı ve tedarikçi iadesi yazıldı. Kısmi serbest bırakma ve imha bağımsız onaylandı. Muhasebe düzeltmesinin ardından fiziksel stok 90 ve blokaj 15 adet kaldı. İlk tarayıcı koşularında seçim yüklenmeden form doldurulması ve test deposunun yanlış varsayılması giderildi.

D PARTIAL → PASS. A PASS. B, C, E, F, G, H, I ve J PARTIAL. 57 işlev, 25 tamamlanan, 10 kısmi ve 22 açık.
