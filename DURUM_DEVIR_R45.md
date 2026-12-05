# EFE ERP R45 durum ve devir

3 Aralık 2026 · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP` · Başlangıç R44 · SQLite 033

## Stok yaşlandırma aşaması

Stok ve ikmal planlamasına tarih kesimli lot yaşlandırması ve son satış çıkışına göre hareketsizlik görünümü eklendi. Lot bakiyesi FIFO varsayımıyla hesaplanır. Transfer ve kaynağı doğrulanamayan girişler doğum tarihi atanarak yaşlandırılmaz. Tutarsız geçmiş raporda işaretlenir.

R44 başlangıç testi 111/111, hedefli yaşlandırma testi ve ESLint başarılı. Sonraki aşama ürün kategori hiyerarşisi ve CRM görevleri.

## Ürün kategorileri aşaması

Kategori, alt kategori ve ürün grubu olmak üzere üç seviyeli ağaç eklendi. Ürün kartı ve ana veri ekranı yeni seviyeyi kullanır. Geçersiz ebeveyn, döngü oluşturacak bağlantı, bağlı ağacın taşınması ve etkin kartta kullanılan grubun pasifleştirilmesi engellenir. Eski ürün ve kategori testiyle yeni test 2/2, ESLint başarılı.

## CRM takip görevleri aşaması

Müşteri ziyaretinden son tarih, öncelik ve sorumlu içeren takip görevi açılabilir. Sorumlu, işlemi yapan kişi veya mevcut ziyaret sorumlusudur. Görev geçmişi, gecikme, tamamlanma ve iptal rol/şirket kapsamıyla gösterilir. Eşzamanlı aynı açık görev, yetkisiz erişim ve tamamlanmış görevin tekrar sonuçlandırılması hedefli testte engellendi. ESLint başarılı.

## İK fazla mesai aşaması

Puantaj satırından gerekçeli fazla mesai talebi ve bağımsız onay veya ret eklendi. Şema 034, şirket/personel/gün başına bir etkin talebi garanti eder. Puantajı aşma ve kendi talebini onaylama engellenir. Aylık özette onaylı fazla mesai ayrı gösterilir. Çalışma toplamı ve bordro taslağına tekrar eklenmez. 033 → 034 geçişi ve İK akışı 2/2, ESLint başarılı.

## Üretim malzeme sarfı aşaması

Yetkili, açık iş emrinin tam reçetesini bir defada mevcut 153 stok hesabından 151’e sarf edebilir. Malzeme lot hareketleri ve fiş birlikte kaydedilir. Açık 151 bakiyesi maliyet merkezinde görünür ve önceden sarf edilen malzeme yeniden ihtiyaç hesabına girmez. İş emri kapanışında stok hareketleri ve kaynak fiş teyit edilip 151 çözülür. Mamul ve fire mevcut politikanın hesaplarına gider. Hedefli R44/R45 üretim testleri 2/2 ve ESLint başarılı. Kısmi sarf ve kısmi mamul kapanışı açık.

## Performans aşaması

SQLite 035 alış belgelerinin varsayılan sıralaması için kısmi indeks ekler. Sorgu planında `purchase_grid_recent` kullanıldı ve varsayılan sıralamada geçici ağaç kalktı. Türkçe aramayı koruyan bir normalizasyon iyileştirmesi uygulandı. Ölçümler ayrı süreçlerde bellek içi sentetik SQLite, yerel SQL okuması ve CSV üretimiyle yapıldı.

| Alış kaydı | İlk sayfa | Arama, filtre ve sıralama | CSV satırı | CSV okuma + üretme | Süreç tepe bellek |
| --- | ---: | ---: | ---: | ---: | ---: |
| 10.000 | 1 ms | 133 ms | 10.000 | 47 ms | 85,1 MiB |
| 50.000 | 2 ms | 675 ms | 50.000 | 231 ms | 163,6 MiB |
| 100.000 | 4 ms | 1.396 ms | 100.000 | 468 ms | 229,2 MiB |

100.000 kayıt filtreli sorgu önce 3.671 ms, sonra 1.396 ms. CSV satırları ve belge numarası tekilliği doğrulandı. HTTP serileştirme, ağ aktarımı ve tarayıcı belleği bu ölçek ölçümüne dahil değildir. Serbest metin araması ilgili şirket ve belge türündeki kayıtları tarar. CSV kayıt tavanı yoktur. Kanıt `audit/evidence/r45-performance-before.log` ve `audit/evidence/r45-performance.log`.

## Paket değerlendirmesi ve kalan kapsam

| Paket | R45 durumu ve bir sonraki açık kapsam |
| --- | --- |
| Üretim | Tam reçete 151 sarfı, açık bakiye, normal/anormal fireyle kapanış ve planlanan/kabul edilen oranı. Kısmi sarf, kısmi mamul, 150/152, yeniden işleme ve ters kayıt açık. |
| WMS | Tarih kesimli FIFO lot yaşlandırması ve satışsız gün eşiği. Kökeni belirsiz transferler işaretlenir. Devir hızı, lot köken zinciri, karantina, kalite bloke/kabul/ret, depo bazlı öneri ve tüm barkodlu hareket zinciri açık. |
| Ürün | Üç seviyeli kategori ağacı ve ürün grubu. Mevcut marka, üretici kodu ve sorumlu alanları var. Model/varyant, muadil, alternatif tedarikçi, belge, toplu işlem ve fiyat/maliyet geçmişi açık. |
| CRM | Ziyaretten görev, öncelik, son tarih ve yetki sınırı. Mevcut fırsat/teklif/sipariş bağı var. Serbest ekip ataması, takvim, cari faaliyet görünümü, huni ve temsilci analizi açık. |
| İK | Puantaja bağlı bağımsız fazla mesai onayı. Mevcut personel, merkez, izin ve bordro taslağı var. Organizasyon, hak ediş, personel belgesi ve resmî bordro açık. |
| Satın alma | Mevcut ikmalden teklif, TL bütçe ve kısmi kabul/fatura/iade korunur. Sözleşmeler, kalite puanı, kademeli talep onayı ve döviz taahhüdü açık. |
| Finans | 151 ve stok/yevmiye/mizan doğrulandı. Gelir/nakit bütçesi, kârlılık boyutları ve tam kaynak hareket zinciri açık. |
| B2B/POS/AI | Mevcut bayi fiyatı ve satış girişleri var. Limit, kasa oturumu, çoklu ödeme, iade ve yerel yapay zekâ bağlantısı açık. |
| Arayüz | Kategori ağacı ve stok yaşlandırma ekranı eklendi. Tüm ekranların dönüşümü, klavye ve toplu işlem paketi açık. |

## Son kabul

Başlangıç 111/111, son yerel regresyon 118/118, lint, üretim derlemesi ve HTTP 1/1 başarılı. Sentetik 033 → 034 → 035 göçleri eski puantaj ve sipariş verisini korudu. Chrome malzeme sarfı, yaşlandırma, kategori ağacı, CRM görev kapanışı ve bağımsız fazla mesai onayını doğruladı. Ayrı R44 kaynak kopyasında 11/11 yedek ve geri yükleme testi başarılı. Stok, 151, anormal fire ve ilgili yevmiye toplamları hedefli testte mutabık. Canlı stok, kasa ve muhasebe toplamlarının karşılaştırılması, tam rol matrisi ve canlı geri dönüş provası açık.

R23’e, 3001 portuna ve işletme verisine dokunulmadı. Ara kurulum, yeni ZIP, gerçek e-belge, banka bağlantısı ve ücretli API işlemi yapılmadı.
