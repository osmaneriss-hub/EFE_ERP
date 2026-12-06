# Aşama 36 — ürün tipleri ve depozito ürün rehberi

Kaynak: `4055da9688f5858c7ad95223cac576ef9a2ebd9e`; taban: `e84db0ac861fd7c4695009dc4eae773e38184753`. Node v22.16.0, /tmp/efe36 izole ES module dizini. Bir saf birim testi, üç gerçek in-memory SQLite sorgu testi; sentetik kayıtlar, minimal records tablosu. Test sonrası yerel git hash-object ile GitHub blob SHA karşılaştırıldı:

```
4b2acb2fa67ea306fa231e06740d1f20d4c78798 src/lib/product-types.js
bcc4c2a5a422fd52369065e75b539c884700040c src/lib/deposit-product-picker.server.js
1b6b2a34ba733ed80cccddf8eacca1d1121b31a3 tests/deposit-product-picker.test.js
SHA_MATCH=3/3
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-product-picker.test.js

```
TAP version 13
ok 1 - classification preserves unknown legacy type and never infers deposit
ok 2 - guide filters company, explicit active deposit type and Turkish search
ok 3 - code and active alternate barcode search does not match other companies or normal products
ok 4 - all eligible rows remain reachable by server pagination
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 103.367615
```

Resmi Panorama referansları 6 Aralık 2026 tarihinde yeniden açıldı: https://yardim.univera.com.tr/Help/tr-TR/Urun.html ve https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html. Ürün ekranındaki 12 tür ile ana şartname §7'deki ek üretim/ürün türleri birleştirilerek 17 seçim tanımlandı. Ürün kartı alanı, mevcut master grid alanı/filtre/sıralama/export kapsamı, JSON model, sunucu Zod ve ana veri doğrulama noktası güncellendi. Mevcut kayıtlar değiştirilmez; boş tür bilinmiyor anlamında korunur, depozito türü isimden çıkarılmaz. Yeni bağımsız depozito iade belgesi için yönetici kapsamlı sunucu rehberi eklendi: yalnız aynı şirkette açıkça Depozito ve aktif olarak tanımlanmış ürünler, Türkçe ad/kod araması, tam kod, ana veya aktif alternatif barkodla arama, 50 kayıt sayfası. 121 kayıt üç sayfada erişilebilir. Rehber fiyat/maliyet alanı döndürmez; alternatif barkod birim çözümleme ve çakışan barkodun kesin seçimi gelecekteki belge iş akışında ayrıca doğrulanmalıdır. Ürün türü yalnız sınıflandırmadır; stok, fiyat, muhasebe veya belge davranışını bu aşamada otomatik değiştirmez.

Önemli kapsam düzeltmesi: Panorama depozito iade belgesi bağımsızdır; sipariş/irsaliye kaynağı zorunlu değildir. Sadece depozito ürünleri ve DI/DS satır kayıt tipleri içerir. DI/DS'nin ayrı anlamları ve muhasebe etkileri bu kaynakta açıklanmadığı için uydurulmadı. Önceki fiziksel emanet ve stok mutabakatı sistemi korunur, bağımsız depozito iade faturası olarak sayılmaz. Yeni rehber henüz bağımsız iade formuna bağlanmadı. Belge başlığı, satır, fiyat, vergi, iskonto, ödeme, vade, depo, seri/lot, durum/onay, muhasebe ve iptal akışları açık.

NOT_RUN: gerçek ürün kartı kaydetme/companyStore, master grid regresyonu, HTTP/Zod entegrasyonu, tarayıcı, JSX, build/lint, önceki regresyonlar, tam migration zinciri, performans, muhasebe ve stok entegrasyonu. Proje Node >=22.22.0; hedefli ortam 22.16.0. Yeni migration yok, aday 052. Ana şartname 25 bölüm üç parça halinde tam olarak açıldı ve incelendi. Gerçek ekran görüntüsü ve resmi görsel karşılaştırma yok; kesin ekran kabulü 0. Canlı veri kullanılmadı. Ara kurulum yok.
