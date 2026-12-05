# EFE ERP R66 durum ve devir

5 Aralık 2026 · Git etiketi `r66` · SQLite 043. Başlangıç `cb474fc8ccb51c4f09564b3a432de1ebda013e79`.

Kalite yetkilisi açık iş emrinde reddedilen miktarı talimatla operatöre gönderir. Atanmış operatör kurtarılan miktarı ve yaptığı işlemi kaydeder. Bağımsız kalite onayı stok ve maliyet fişini oluşturur. Tam emir ve kısmi parti desteklenir. Kararların kaynak bildirimleri ile operatör ve onaylayan kimlikleri korunur.

100 adetlik emirde 45/30/25 sarf yapıldı. İlk 40 mamul ters kaydedilip tekrar üretildi. İkinci partide 30 kabul ve 5 yeniden işleme sonunda 35 mamul elde edildi. Son 25 mamulle 2.000 TL maliyet ve 100 adet stok mutabık çıktı. 151 bakiyesi sıfır. Ayrı testte 3 ret içinden 2 kurtarıldı, 20 TL anormal fire ve 180 TL mamul maliyeti doğrulandı. Chrome operatör ve kalite ekranlarıyla yeniden işlemeyi tamamladı. 161/161 yerel test, lint, derleme ve HTTP geçti. Kanıtlar `audit/evidence/r66-*` altında.

Üretimde yeniden işleme açık durumdan kısmiye alındı. İş emri kapanmadan önceki kabul doğrulandı. Önceden stoka girmiş ret lotunun yeni üretim emrinde işlenmesi ve ek işçilik maliyetinin ayrı izlenmesi açık. C zinciri PARTIAL. Envanter 57 işlev, 31 tamamlanan, 9 kısmi, 17 açık. A, B, D ve H PASS. E, F, G, I, J PARTIAL. Eski kayıtlar için ek veri geçişi gerekmedi.
