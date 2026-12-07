# Panorama B11.9 kabul kanıtı — 5934 tahsilat yöntemi filtresi

Tarih: 7 Aralık 2026
Kaynak commit: 15996fa668d95a41db897149bd211a92e62aef11
Önceki işlev commitleri: 9f7d55b2303c7ebf1fe4ca465b98b27880d54dee, 32bbb0c179dc478dad11850600d6fd70fbc744ab, 47443517471a42fc49ffa78f8151b79189668b5, 60c85a7078dd1032d117c45328dce90f96937fee, d272352a555034a4b30525cdaa98f7c2db6aa0fc
CI: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47785937139
Artifact: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47785937139/artifacts/16044347749
Artifact SHA-256: 39c25742cc6ae8496b0aafdcc05cb681ca30a57932c19485f2e04eec997f762b

## Kapsam
- 5934 ürün satış performansı raporuna tahsilat yöntemi filtresi eklendi: nakit, banka havalesi/EFT, kart, çek, senet.
- Eşleşme yalnız aynı şirketin SalesInvoice kaydı ve kesinleşmiş Collection kaydının allocations dizisi üzerinden yapılır. Öncelik invoice_id; kimliksiz eski dağıtımda invoice_no.
- İptal tahsilat ve dağıtılmamış tahsilat eşleşmez. Bir faturaya birden fazla kesin tahsilat yöntemi dağıtılmışsa seçilen yöntemden en az biriyle eşleşme kabul edilir.
- İade, ters kayıt ve iptal satırları event.source_doc_no ile kaynak faturaya bağlı kalır; tahsilat filtresi de aynı kaynak faturayı izler.
- UI kontrollü seçim, Zod enum doğrulaması ve sunucu SQL filtresi aynı değer kümesini kullanır.

## Regresyon kapsamı
- Banka transferi ile tahsil edilmiş fatura tek sonuç; nakit tahsil edilmiş fatura ayrı sonuç.
- İptal kart tahsilatı filtreye dahil olmaz.
- Başka şirketin kart tahsilatı yalnız kendi şirket kapsamına görünür.
- Banka transferi filtresi CSV dışa aktarımına da uygulanır.
- HTTP dışa aktarımında geçerli banka transferi kabul, geçersiz yöntem 400 doğrulaması.

## Gerçek CI sonucu
- Yerel Node testleri: 346/346 PASS, 0 FAIL.
- Lint: PASS.
- Üretim derlemesi: PASS.
- HTTP kabulü: 1/1 PASS.
- Workflow: success; tüm kabul adımları success.
- Artifact yüklendi; job logundaki artifact SHA-256 yukarıdadır.

## Sınırlar / açık kabul
- Şema 054 değişmedi; migration yok.
- Main ve canlı sistem değiştirilmedi; deploy/kurulum yapılmadı.
- 5934 ekranı Panorama ile üç çözünürlükte yan yana gerçek ekran karşılaştırmasından geçmedi; ekran TAM/PASS değildir.
- Araç, şoför ve dağıtım rotası kaynak modelleri mevcut değildir; 5934 raporunda bu filtreler henüz uygulanmış sayılmaz.
- Resmi Panorama ekran görseli ve çalışan EFE ERP ekran görüntüsü bu kanıtta yoktur (NOT_RUN).
