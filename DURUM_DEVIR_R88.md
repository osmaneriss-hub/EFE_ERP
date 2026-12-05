# R88 aday — finans virman çekirdeği

- R87 tabanı: fa37e9eab40624a6938f66bfdf315af568431109
- İki kasa hareketi/tek fiş; TL, farklı muhasebe kodu, aktif hesap, bakiye, dönem ve referans kontrolü.
- Doğrulanmış virman bütçe dış akışından ayrılır; bozuk bağlantı gerçekleşmeyi bloke eder.
- Ekstrede tekil hareket eşleştirmesi.
- İki yeni regresyon senaryosu. Yerel/HTTP/lint/build/Chrome: NOT_RUN.
- Kasa ekranı, aylık/yıllık bütçe, nakit planlama, CSV ve HTTP yetki senaryoları bağlandı; henüz çalıştırılmadı.
- Nakit planlama CSV BOM kaçış hatası düzeltildi.
- Eski manuel, dövizli ve aynı muhasebe kodlu virmanlar, ters kayıt, tam mizan mutabakatı açık.
- SQLite 043. F PARTIAL. 57/32/10/15 değişmedi.
- Canlı geçiş yok.
