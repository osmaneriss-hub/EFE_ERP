# EFE ERP R44 durum ve devir

3 Aralık 2026 · SQLite 033 · Git etiketi `r44` · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`

Başlangıç R43 · `fec6f479ac0ac4968f481d853577d2d05c4fa93f`. Mac R23, 3001 ve işletme verisine dokunulmadı. Ara kurulum, yeni ZIP ve dış servis çağrısı yapılmadı.

## Tamamlanan iş akışları

- **Üretim maliyeti.** Açık iş emrine bağlanan kesinleşmiş 720/730 gideri, kaynak ayın açık muhasebe döneminde gerekçeyle 151’e alınır. Rapor, seçilen bitiş tarihinde 151’de bekleyen ek giderleri fiş bazında gösterir. Tamamlamada 151 tutarı mamul veya anormal fireye aktarılır. Aynı dönemin doğrudan yüklemesi mevcut hesap yoluyla sürer. Kaynak gider bütçede tekrar sayılmaz. Kapalı dönem, çift aktarım ve 151’e alınmış yüklemenin normal iptali engellenir.
- **Ana veri ve stok.** Ürün kartında emniyet ve azami stok tanımı eklendi. İkmal eşiği asgari ile emniyetin yüksek olanıdır. Azami stokun üzerindeki tahmini serbest miktar raporlanır. Eşikler temel birimde ve en çok üç ondalıkla doğrulanır. Eski ürünler emniyet sıfır, azami tanımsız davranışıyla çalışır.
- **Satın alma.** Yetkili kullanıcı alış sonrası ihtiyaçtan teklif talebi açabilir. Sunucu güncel miktarı tekrar hesaplar, değişmiş öneriyi ve açık ikmal talebi veya taslak ikmal siparişi tekrarını engeller. Masraf merkezi seçilebilir. Teklif kararı ve sipariş onayı mevcut yetki ve bütçe zincirinden geçer.
- **CRM.** Müşteri ziyareti planı, gerçekleşme tarihi ve sonuç veya gerekçeli iptal kaydı eklendi. Temsilci kendi kayıtlarını, satış yönetimi şirket içindeki kayıtları görür. Şirket sınırı ve kapanmış kaydın tekrar sonuçlandırılmaması denetlenir.

## Talep kapsamının kaynakla karşılaştırması

| İş paketi | Mevcut ve bu turda eklenen kapsam | Açık kapsam |
| --- | --- | --- |
| Kurumsal ana veri ve ürün | Üst/alt kategori, marka, üretici kodu, alternatif barkod, birim dönüşümü, temel fiyat listesi, stok hareketleri. R44’te emniyet ve azami stok. | İkiden fazla kategori seviyesi, model/varyant/renk/beden matrisi, tedarikçi ürün kodu ve çoklu tedarikçi, muadil, görsel/teknik dosya, tam fiyat geçmişi, müşteri ve tedarikçi özel fiyatlarının ortak kural sistemi, ürün kârlılığı ve toplu değişiklik. |
| Satış ve CRM | Fırsat, teklif ve sipariş bağı, temel cari/temsilci/bölge, sipariş-sevk-fatura-tahsilat işlemleri. R44’te ziyaret planı ve geçmişi. | Görev ve hatırlatma, ziyaret takvimi ve ekip ataması, gelişmiş huni/kanal, hedef ve prim, kampanya, iskonto limiti/onayı, teklif revizyonu, uçtan uca belge görünümü, müşteri kârlılığı ve kayıp analizi. |
| Satın alma ve tedarikçi | Teklif toplama, bağımsız karar, fiyat/termin karşılaştırması, TL bütçe taahhüdü, kısmi kabul/fatura ve bağlı iade. R44’te güncel ikmal önerisinden kullanıcı onaylı teklif talebi. | Ayrı satın alma talebi ve çok kademeli onay, sözleşme, ürün-tedarikçi alternatifi, kalite puanı, tam MRP entegrasyonu, döviz ve seri kısmi fatura/iade senaryoları. |
| Stok ve WMS | Seri/lot, depo/raf, depo transferi, barkod sorgusu, toplama ve sayım farkı onayı. R44’te azami üzeri stok miktarı. | Koridor/göz hiyerarşisi, karantina, tüm barkodlu işlem zinciri, kör/dönemsel sayım, defter dışı ürün/seri, yaşlandırma, devir hızı/hareketsiz stok, depo bazlı transfer önerisi ve kapsamlı stok–mizan mutabakatı. |

151 kapsamı fiili ek üretim gideridir. Malzeme yarı mamulü, 150/152 hesapları, kısmi üretim kapanışı ve 151 ters kayıt açık.

## Kabul

| Kontrol | Gerçek sonuç |
| --- | --- |
| Hedefli ve tam yerel | 3/3 ve 111/111 başarılı. Kapalı dönem geri alma, dönemler arası 151/mizan ve stok mutabakatı, eşzamanlı ikmal tekrarı, ziyaret rolü ve şirket izolasyonu. |
| SQLite ve geri yükleme | Yeni göç yok, şema 033. Ayrı R43 kaynak kopyasında 11/11 yedek, geri yükleme ve şema testi başarılı. |
| Lint, derleme, HTTP | Başarılı. HTTP 1/1. Küçük sentetik veri setinde 32/32 eşzamanlı okuma, toplam 73 ms. |
| Chrome | 151 fişi ve bakiye sekmesi, 25 birim ikmal talebi, CRM ziyaret planı ve tamamlanması başarılı. |

Kanıtlar `audit/evidence/r44-{targeted,acceptance,chrome,rollback}.log`. Tam rol matrisi, üretim ölçeğinde yük, gerçek firma verisiyle geçiş ve canlı geri dönüş provası yapılmadı. Sonraki öncelikler malzeme yarı mamulü, depo yaşlandırması ve karantina, ana veri ağaç yapısı ve CRM görevleri.
