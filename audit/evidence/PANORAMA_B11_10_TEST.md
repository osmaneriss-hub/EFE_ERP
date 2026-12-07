# Panorama B11.10 kabul kanıtı — lojistik ana veri temeli

Tarih: 7 Aralık 2026
Kaynak commit: 8146bf6f6de7c998265207ef3309b91a656c4347
CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47788611483
Artifact: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47788611483/artifacts/16045362538
Artifact SHA-256: 4dc3046727c8e411c3c287201f7e14a8fed7fdbc7a83694e1cacf3b3bc6760f9

## Uygulanan temel
- Vehicle, Driver ve DistributionRoute veri modelleri; companyStore kayıt kümesi ve admin-only record permission.
- Araç kartı: plaka, tip, marka/model, yıl, kg/m³ kapasite, distribütör, varsayılan şoför, araç deposu, kilometre ve durum.
- Şoför kartı: kod, ad-soyad, isteğe bağlı personel bağlantısı, telefon, ehliyet sınıfı/geçerlilik ve distribütör.
- Dağıtım rut kartı: kod/ad, distribütör, bölge, varsayılan araç/şoför, haftanın günleri, mesafe/süre ve sıralı durak veri yapısı.
- Yönetim menüsü ve üç ayrı master ekran rotası eklendi.
- Migration 055: şirket kapsamlı benzersiz araç kodu/plaka, şoför kodu ve dağıtım rut kodu indeksleri.
- Sunucu doğrulaması: şirket kapsamlı benzersiz kod/plaka; etkin distribütör/depo/şoför/araç/bölge; aynı distribütör hizalaması; rut duraklarının etkin müşteri ve müşteriye ait adres olması; benzersiz durak sırası.
- Lojistik master grid ilişkili distribütör, şoför, depo, bölge ve araç plakasını şirket kapsamlı kayıttan çözer.

## Regresyon ve migration kanıtı
- Sentetik SQLite: araç/şoför/rut kayıtları, normalize plaka çakışması, kod tekrarı, yanlış referans, pasif araç/şoför, durak sıra tekilliği, farklı şirket aynı kod/plaka izolasyonu.
- Grid: bağlı şoför, depo, araç plakası ve durak adedi projeksiyonu.
- 054 yedeğinden 055'e yükseltme: eski kayıtlar korunur; dört benzersiz indeks oluşur; aynı plaka aynı şirkette reddedilir, başka şirkette kabul edilir.
- 053 eski yedek yükseltmesi ve 054 ürün özellikleri testleri yeni 055 şema sürümüyle güncellendi.

## Gerçek CI
- Yerel testler: 349/349 PASS, 0 FAIL, 0 SKIP.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü: 1/1 PASS.
- Workflow run 47788611483: success; yerel test, lint, build ve HTTP adımları PASS.

## Açık kapsam / sınırlar
- Main ve canlı sistem değiştirilmedi; migration 055 yalnız geliştirme dalında, deploy/kurulum yapılmadı.
- Araç yükleme manifestosu, araç stok hareketleri, araç dönüş/kapanış, teslimat kanıtı ve sevk belgelerinin araç/şoför/rut snapshot bağlantısı henüz yapılmadı.
- Rut kartı ekranında durak listesi oluşturma/düzenleme arayüzü henüz yok; durak veri yapısı ve sunucu doğrulaması mevcut.
- 5934 raporuna araç/şoför/rut filtreleri henüz bağlanmadı.
- Panorama resmi ekran görseli ile çalışan EFE ekranının üç çözünürlükte yan yana karşılaştırması NOT_RUN. Araç/şoför/rut ekranları TAM/PASS değildir.
