# R89 aday — finans kayıt farkı denetimi

- R88 üzerine muhasebe kodu bazında kasa/banka/POS alt hesapları, açılış ve hareket bakiyesi, kesinleşmiş yevmiye ve fark raporu eklendi.
- Dövizli gruplar ve veri sorunu bulunan kapsamda karşılaştırma yapılmaz. Ekstre bağlantıları, bekleyen/mükerrer/hatalı eşleşmeler ve farklı tarihler görünür.
- Yetki: kasa ve muhasebe okuma izni birlikte gerekir. Salt okunur, otomatik fiş yok. CSV dahil.
- R87–R89 testleri: NOT_RUN. R89 bir yeni yerel ve ek HTTP yetki senaryosu içerir.
- Kapsam: bugünkü kayıtlı bakiyeler; tarihli açılış, bankanın gerçek açılış/kapanış bakiyesi, döviz değerleme ve transfer ters kaydı açık. Hesaplama şirket kapsamındaki kayıtları tarar, büyük veri performansı ölçülmedi.
- F PARTIAL. SQLite 043, envanter 57/32/10/15. Canlı geçiş yok.
