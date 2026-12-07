# Panorama B11.11 kabul kanıtı — sevk snapshot ve 5934 lojistik filtreleri

Tarih: 7 Aralık 2026
Kaynak commit: f79e8b470aaca6b15b2d040a952bf71b34b9b617
CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47790697892
Artifact: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47790697892/artifacts/16047110401
Artifact SHA-256: 95ebbebd45f2e304346a3b9ff4bec60b933afa8ff8678724a733647b37364e8e8

## Uygulanan
- Sevk anında irsaliyeye araç/şoför/rut referansı ve belge anı kod/plaka/ad snapshot alanları yazılır.
- Rota seçildiğinde varsayılan araç/şoför uygulanır; araç seçildiğinde varsayılan şoför alınır.
- Etkin araç, şoför ve rota kontrolü; ehliyet geçerlilik tarihi; müşteri durağının rotada bulunması; sipariş/rota/araç/şoför distribütör uyumu sunucuda doğrulanır.
- Sevk UI'sinde kalan sevk ve kısmi sevk işlemlerine araç/şoför/rut seçimi eklendi. İrsaliye listesinde plaka, şoför ve rut gösterilir.
- 5934 ürün satış performansı raporuna araç plaka/kodu, şoför adı/kodu, rut kod/ad filtreleri eklendi. Filtreler faturaya bağlı sevk irsaliyelerinin snapshot alanlarını okur; iade/ters/iptal olayları kaynak faturanın irsaliyelerini izler.
- Filtreler aynı şirket sınırında uygulanır ve CSV/Excel dışa aktarımlarına taşınır.
- Eski irsaliyelerde snapshot alanı yoksa araç/şoför/rut bilgisi tahmin edilmez; filtre eşleşmesi oluşmaz.

## Regresyon
- Sevk anında rota varsayılan araç/şoför snapshot'ı ve dispatch_at kaydı.
- Ehliyeti süresi geçmiş şoförün sevk atamasının reddi.
- 5934 araç, şoför, rut filtreleri; satış/iade/ters kayıt kapsamı; CSV dışa aktarımı.
- Aynı plaka verisi diğer şirkette bulunsa da şirket kapsamı dışına taşmaz.
- HTTP rapor uç noktası geçerli lojistik kriterleri kabul eder, geçersiz türü 400 ile reddeder.

## Gerçek CI
- Yerel testler: 351/351 PASS, 0 FAIL, 0 SKIP.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü: 1/1 PASS.
- Workflow run 47790697892: success; artifact başarıyla yüklendi.

## Açık kapsam / sınırlar
- Main ve canlı sistem değiştirilmedi; migration 055 yalnız geliştirme dalında, deploy/kurulum yapılmadı.
- Rut kartında durak/hafta günü editörü henüz yok; durak veri yapısı ve server doğrulaması var, ancak mevcut formdan durak girişi yapılamıyor.
- Araç yükleme manifestosu, yükleme miktar/kapasite denetimi, araç içi stok defteri, satış/teslimat/iadelerin araç stoğuna etkisi, araç dönüş sayımı, tahsilat/gider ve araç kapanış mutabakatı henüz yok.
- Teslimat sonucu/teslim alan/kanıt görseli için tam teslimat yönetim ekranı henüz yok; irsaliye dispatch sonucu başlangıçta delivered olarak işaretlenir.
- Panorama resmi ekran görseli ile çalışan EFE ekranının üç çözünürlükte yan yana karşılaştırması NOT_RUN. Ekran TAM/PASS değildir.
