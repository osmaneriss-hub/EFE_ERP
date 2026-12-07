# Panorama B11.12 kabul kanıtı — dağıtım rut durakları ve sevk snapshot

Tarih: 7 Aralık 2026
Kaynak commit: de81342a7b8436bf5e492bddd6f1c0dd3be99d39
CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47800777099
Artifact: https://github.com/actions/runs/47800777099/artifacts/16051375873
Artifact SHA-256: 30cb91fe33846abda7b70d1591d5a0517b42e14fe5ffb16ab65109a52d22d040

## Uygulanan
- DistributionRouteStop bağımsız ana veri varlığı eklendi; SQLite migration 056 aynı şirket ve rota içinde durak sıra numarasını benzersiz kılar.
- Rota durak kartında rota, sıra, müşteri, müşteriye ait etkin teslimat adresi, planlanan varış saati, hizmet süresi ve not tutulur.
- Adres seçimi müşteri kaydına bağlı doğrulanır; adresin anlık kopyası durak kaydında saklanır.
- Durak sırası çakışması, pasif rota/müşteri/adres, distribütör uyumsuzluğu ve HH:MM dışı varış saati sunucuda reddedilir.
- Yeni ayrı “Rota durakları” ekranı ve admin-only yetki sınırı eklendi.
- Sevk, ilişkisel etkin durakları esas alır; atanmış rotada en az bir etkin durak ve sipariş müşterisiyle eşleşme zorunludur. Eski gömülü durak verisi geriye dönük uyumluluk için korunur.
- Sevk irsaliyesine rota durağı ID/sıra, planlanan varış, adres nesnesi ve adres/il/ilçe snapshot alanları yazılır. Siparişin adres snapshot'ı durakta adres yoksa korunur.
- İrsaliye tablosunda araç, şoför, rut, durak sırası, planlanan varış ve teslimat adresi alanları gösterilir.

## Gerçek CI kabulü
- Yerel testler: 351/351 PASS, 0 FAIL, 0 SKIP.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü: 1/1 PASS.
- Workflow run 47800777099: success; artifact yüklendi.

## Güvenlik ve veri bütünlüğü
- Rota durağı ve teslimat adresi ana veri ekranı yönetici ile sınırlıdır.
- Durak/adres referansları şirket bağlamında çözülür; müşteri-adres ilişkisi sunucu tarafında kontrol edilir.
- Migration 056 benzersiz sıra indeksini kurar; backup migration kabul testi güncellendi.
- Testler geçersiz varış saati, yinelenen sıra, başka müşteriye ait adres, pasif durak, boş rota, yanlış müşteri durağı, sevk snapshot'ı ve admin-only erişimi kapsar.

## Açık kapsam / sınırlar
- Rota haftanın günleri alanı veri modelinde var; mevcut rota kartı formunda gün seçimi henüz sunulmuyor.
- Harita üzerinde durak sıralama/rota optimizasyonu, trafik ve gerçek zamanlı araç konumu yok.
- Araç yükleme manifestosu, kapasite aşım kontrolü, araç içi stok defteri, satış/teslimat/iade stok hareketleri, araç dönüş sayımı, tahsilat/gider ve araç kapanış mutabakatı henüz yok.
- Teslimat sonucu/teslim alan/kanıt görseli için tam teslimat yönetim akışı henüz yok; mevcut sevk akışının delivered sonucu atama/teslimat kanıtı ile aynı şey değildir.
- Panorama resmi ekran görseli ile EFE ekranının üç çözünürlükte yan yana karşılaştırması NOT_RUN. Ekran TAM/PASS ilan edilmez.
- Main ve canlı sistem değiştirilmedi; deploy/kurulum yapılmadı. Geliştirme dalı dışında değişiklik yok.
