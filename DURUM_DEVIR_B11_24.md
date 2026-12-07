# B11.24 — araç yükleme kartı

## B11.24 — araç yükleme kartı oluşturma
- B11.23 CI 47835821465: 362/362 yerel, lint/build/HTTP PASS.
- dispatch:write korumalı şirket kapsamlı ana veri seçenekleri; aktif araç/şoför/rut/ürün ve merkez depo seçimi. LOJ-010 yeni kartta çoklu ürün satırı, miktar, kapasite bilgisi, taslak kaydetme ve yeni/kapat işlemleri. Sunucu FEFO ve kapasite kontrolü korunur.
- Seçenekler regresyon testi eklendi. Büyük katalog için aramalı/sayfalı rehber, taslak düzenleme, siparişten yükleme, dönüş ve görsel kabul açık. Kaydet seçeneği kayıt sonrası kartı kapatıp detay seçer. Yeni CI NOT_RUN. Main/canlı değişmedi.
