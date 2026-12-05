# EFE ERP R80 durum ve devir

SQLite 043 · Etiket `r80`. Başlangıç `r79`.

Manuel kasa çıkışı ve yevmiye giderleri mevcut bütçe politikasına bağlandı. Aynı merkez ve gider hesabındaki borç satırları işlemden önce topluca denetlenir. Bir fişin bütçe ataması kayıtla aynı işlemde kalıcı olur.

175/175 yerel test, HTTP, lint ve derleme geçti. 100 TL bütçede 45 TL kasa gideri sonrası 60 TL yevmiye reddedildi; eşzamanlı iki 50 TL giderden biri işlendi ve 5 TL kaldı. Chrome kasa gideri formunu doğruladı. İlk tarayıcı betiğindeki sözdizimi hatası düzeltildikten sonra tekrar geçti. Kanıtlar audit/evidence/r80-* altında.

57 ana işlev, 31 tamamlanan, 10 kısmi, 16 açık. A, B, D, H ve I PASS. C, E, F, G ve J PARTIAL. F zincirinde gelir ve nakit bütçesi bağlantısı ile kısmi gerçekleşme kabulü açık. Üretim sona bırakıldı.
