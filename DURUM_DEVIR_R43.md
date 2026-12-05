# EFE ERP R43 durum ve devir

3 Aralık 2026 · SQLite 033 · Git etiketi `r43` · Kalıcı kaynak `/Users/osman/Documents/Codex/EFE_ERP`

Alış siparişi, alış faturası ve alış iadesi CSV aktarımlarından 5.000 kayıt tavanı kaldırıldı. Geçerli filtre, sıralama ve görünür sütunlar uygulanır. CSV tüm eşleşmeleri içerir. Sayfalama ekranda sürer. Şirket kapsamı ve satın alma okuma yetkisi denetlenir.

**Kabul.** Hedefli test 6.250 sipariş, 5.001 fatura ve 5.001 iadenin tamamını doğruladı. Chrome, 50 satır gösteren ilk sayfadan 5.001 siparişi tek CSV’ye indirdi. Yerel 108/108, lint, üretim derlemesi ve HTTP 1/1 geçti. Şema değişmedi. Kanıtlar `audit/evidence/r43-{targeted,acceptance,chrome}.log`.

**Açık kapsam.** Çok büyük dışa aktarımlarda sunucu yanıtı ve tarayıcı belleği ölçülmedi. Diğer tabloların sunucu altyapısına taşınması, yarı mamul, dönemler arası maliyet, gerçek veri geçişi ve canlı geri dönüş açık. R23, 3001 ve işletme verisine dokunulmadı. Ara kurulum ve yeni ZIP yapılmadı.
