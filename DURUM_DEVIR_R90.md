# R90 aday — gerçekleşen virman geri dönüşü

- R89 toplu tabanı 80afa4e25645f596d769f5dbb74d63f75a9b4bd8.
- Gerçek geri transferin asıl referansla bağlanması, tutarın ve yönün sunucuda türetilmesi, iki yeni hareket ve tek fiş; asıl hareketler/fiş değiştirilmez.
- Tek geri dönüş, farklı referans, kaynak bakiye, tarih, şirket ve yeni kayıt dönem kilidi. Asıl dönem değişmez. Kasa yazma yetkisi mevcut politika ile korunur; ayrı onay süreci yok.
- Nakit bütçesinde geri dönüş bağlantısı doğrulanır; virman hacmi brüt olup geri dönüşü de içerir. Bankaya talimat gönderilmez.
- Kasa ekranı ve bir yeni yerel/HTTP yetki senaryosu. Teknik kabul ve Chrome NOT_RUN.
- Aynı muhasebe kodlu/dövizli hesaplar, kısmi geri dönüş, banka kapanış bakiyesi ve büyük veri ölçümü açık. SQLite 043, F PARTIAL. Canlı geçiş yok.
