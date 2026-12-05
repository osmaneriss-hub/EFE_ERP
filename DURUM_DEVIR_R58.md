# EFE ERP R58 durum ve devir

4 Aralık 2026 · SQLite 042 · Git etiketi `r58`. Başlangıç `r57`, `a6f91802696daf381c8af5a0186e438f940502c1`. Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`.

## POS kapsamı

- Bağımsız yetkili, satışın asıl nakit ve kart tahsilatları dahilinde karma iade işleyebilir. Kapanmış satış fatura numarasıyla bulunur ve iade açık başka bir kasaya bağlanır. İlk kasanın kapanışı sabit kalır. Nakit iade açık kasadaki beklenen nakdi aşamaz.
- Kalan satış iptali, önceki iadeler düşüldükten sonra kalan stok ve ödeme tutarını mevcut satış iadesi ve yevmiye altyapısıyla geri alır. Satış aslı ve gerekçe saklanır. Mükerrer iptal engellenir. POS iade kaydı genel iade tersleme yolundan değiştirilemez.
- Finansal raporlar ekranında POS kanalının seçili dönemdeki satış ve iade neti, stok maliyeti ve brüt kârı vardır. Satışlar fatura, iadeler kendi iade tarihine göre döneme girer.

## Kabul

1.000 TL POS satışı 400 nakit ve 600 kart olarak işlendi. İlk 100 TL nakit iadesi sonrası kapanış korundu. Sonraki oturum 50 TL nakit ve 150 TL kart karma iadesi ile 700 TL kalan satış iptalini işledi. İkinci kasanın beklenen ve sayılan nakdi 200 TL; fark sıfır. Fiziksel stok ilk seviyesine döndü. POS net satış, maliyet ve brüt kâr iptal sonrası sıfırlandı.

Yerel 151/151, yedek ve geçiş 21/21. SQLite sürümü değişmedi. Lint, derleme, HTTP ve Chrome ham kayıtları `audit/evidence/r58-*` dizininde. İlk yerel koşuda desteklenmeyen rapor tarih filtresi düzeltildi. Kabul, geçici sentetik veritabanlarında yapıldı. Performans karşılaştırması yapılmadı.

Chrome 18 kabul kaydı. HTTP önceki rol kontrollerini korudu ve POS kârlılık raporunun satış rolüne kapalı olduğunu doğruladı. İlk yerel koşuda desteklenmeyen tarih filtresi düzeltildi. H PARTIAL → PASS. A, D, H PASS. B, C, E, F, G, I ve J PARTIAL. 57 işlev, 28 tamamlanan, 9 kısmi, 20 açık.
