# Aşama 41 — hızlı / toplu kod-barkod girişi ve cari ekstre bağlantısı

Kaynak: `523dbd0a731da344a52bca5eb87820c5342a701b`; taban: `f35120e1c53b6ff147c7e3d837625747f9340546`. Önceki tur kesildi; kaynak adayının GitHub'da bulunduğu ve geliştirme dalının A40'ta kaldığı doğrulandı. A41 yerel çalışma kopyası yeni /tmp/efe-stage41-MiDqbW dizinine alındı. Node v22.16.0. Test komutu:

```
node --disable-warning=ExperimentalWarning --test tests/deposit-product-picker.test.js tests/deposit-return-draft.test.js tests/deposit-draft-amounts.test.js tests/deposit-draft-trade.test.js tests/deposit-return-warehouse.test.js tests/deposit-quick-entry.test.js
```

Gerçek tekrar çıktısı:
```
1..23
# tests 23
# suites 0
# pass 23
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 175.790422
NODE_EXIT=0
```
Yeni testler (gerçek in-memory SQLite, minimal records tablosu, sentetik veri):
```
ok 13 - exact product code preserves leading zeros and supports explicit decimal quantity
ok 14 - alternate barcode preserves selected unit and base quantity
ok 15 - ambiguous codes, nondeposit products and invalid rows reject whole batch
ok 16 - inactive and foreign alternative units, serial fractions, role and row limits fail closed
```

Yereldeki test dosyaları ve bağımlılıklarının GitHub aday blob SHA karşılaştırması:
```
03b2aedcf8f01f59451366924703b6361c49dd29 src/lib/deposit-draft-amounts.js
4476cdc9dd352db497bf39629d2d5de35448ef5a src/lib/deposit-draft-dates.js
86425114125066a7012fe0e144bc94a839489644 src/lib/deposit-draft-trade.js
bcc4c2a5a422fd52369065e75b539c884700040c src/lib/deposit-product-picker.server.js
2097adf76a4c6d7e93449bdcc0a99a01e95fec51 src/lib/deposit-quick-entry.server.js
a563e6a94ca0dfd520e988ca2b3eed69906a9029 src/lib/deposit-return-draft.server.js
ad3ada4d3e5c9fac1098068fceb9d55b732ca04c src/lib/deposit-return-warehouse.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
4b2acb2fa67ea306fa231e06740d1f20d4c78798 src/lib/product-types.js
75f3bccb8fc9de1fd8705248fdfc67b483ef9baa tests/deposit-draft-amounts.test.js
3ac2097c2b364b68171ffd733931b1b1905f3b4e tests/deposit-draft-trade.test.js
1b6b2a34ba733ed80cccddf8eacca1d1121b31a3 tests/deposit-product-picker.test.js
35b306e8fcacda46cd77bc3b82a2c5e958b0da63 tests/deposit-quick-entry.test.js
fe107503fcce8e415bc98a9db5867505d737a1c8 tests/deposit-return-draft.test.js
156edaf8e2ab0b87352c4b639d1fd5bed32f8d52 tests/deposit-return-warehouse.test.js
301a896716f2485e7805f0b2b3a39768caa04739 migrations/053_deposit_return_draft.sql
SHA_MATCH=16/16
```

Resmi referans https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html 06.12.2026 tekrar açıldı. Hızlı Giriş, Toplu Kod Girişi ve Cari Bakiye butonları doğrulandı. Tek ekranlı hızlı ürün seçiminin tamamı değil, kod/barkod üzerinden toplu ön çözümleme adaylandı. Kesin metin kodları, isteğe bağlı TAB ile miktar, 3 ondalık, başlangıç sıfırları korunur; alternatif barkod aktif ürün birimini taşır. Normal/pasif ürün, çakışan farklı ürün veya birim, yabancı şirket birimi, bozuk miktar, seri kesir, kapasite aşımı engellenir. Bir satır hatalıysa sonuçta hiçbir satır eklenmez. Tekrarlanan kodlar ayrı satırdır; birleştirme yok. 200 satır ve 32000 karakter sınırı EFE tasarım kararı; ağırlıklı barkod yok. Ön çözümleme sonrası kullanıcı Satırları ekle ile taslağa alır; stok, cari ve mali kayıt oluşmaz. Ürün rehberi barkod modu yerine birim koruyan yeni giriş kullanılır. Mevcut CustomerStatement bileşeni seçilen cari için tekrar kullanılır; yeni bakiye hesabı icat edilmedi. Cari ekstre bağlantısı yalnız kaynak düzeyinde, HTTP/React testi yapılmadı. Ekstre muhasebe defteriyle mutabakatın ayrıca doğrulanması gerekir.

NOT_RUN: gerçek API/HTTP, JSX/route/build/lint, tam ERP companyStore yazma, gerçek stok/muhasebe ve fiyat motoru, cari ekstre uçtan uca, tam migration ve tarayıcı, üç çözünürlük, Panorama görsel karşılaştırması. Şartnamenin 25 bölümü önceki A41 çalışmasında üç parça açıldı. Yeni migration yok; aday 053, son bilinen canlı 043. Main SHA bu tur 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce olarak doğrulandı. Canlı veri yok, ara kurulum yok.
