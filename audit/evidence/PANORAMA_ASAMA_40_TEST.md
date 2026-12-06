# Aşama 40 — çift yönlü vade ve iade depo ürünleri

Kaynak: `691fbfad25def895bdc47aa7521b81239d080da8`; taban: `00db297d306e8f7388b3076af58fde926d841ab0`. Aşama 39 dal teslimi kesintiye rağmen GitHub'da doğrulandı. Node v22.16.0, /tmp/efe40, önceki /tmp/efe39 izole ES module kopyası. Yeni testler bir saf tarih testi ve iki sentetik store testi; 16 önceki test yeniden çalıştırıldı (önceki minimal gerçek SQLite sorgu/migration testleri dahil). Test komutu:

```
node --disable-warning=ExperimentalWarning --test tests/deposit-product-picker.test.js tests/deposit-return-draft.test.js tests/deposit-draft-amounts.test.js tests/deposit-draft-trade.test.js tests/deposit-return-warehouse.test.js
```

Gerçek çıktı özeti (set -eu, komut çıkışı 0):
```
1..19
# tests 19
# suites 0
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 129.638597
```
Yeni testler: due date round trip, leap year and invalid dates; return warehouse selects positive active deposit balance, no price or invented record type; wrong warehouse, role, corrupted quantity and capacity fail closed.

Test edilen 14 yerel dosya git hash-object ile GitHub adayına karşı doğrulandı:
```
03b2aedcf8f01f59451366924703b6361c49dd29 src/lib/deposit-draft-amounts.js
4476cdc9dd352db497bf39629d2d5de35448ef5a src/lib/deposit-draft-dates.js
86425114125066a7012fe0e144bc94a839489644 src/lib/deposit-draft-trade.js
bcc4c2a5a422fd52369065e75b539c884700040c src/lib/deposit-product-picker.server.js
a563e6a94ca0dfd520e988ca2b3eed69906a9029 src/lib/deposit-return-draft.server.js
ad3ada4d3e5c9fac1098068fceb9d55b732ca04c src/lib/deposit-return-warehouse.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
4b2acb2fa67ea306fa231e06740d1f20d4c78798 src/lib/product-types.js
75f3bccb8fc9de1fd8705248fdfc67b483ef9baa tests/deposit-draft-amounts.test.js
3ac2097c2b364b68171ffd733931b1b1905f3b4e tests/deposit-draft-trade.test.js
1b6b2a34ba733ed80cccddf8eacca1d1121b31a3 tests/deposit-product-picker.test.js
fe107503fcce8e415bc98a9db5867505d737a1c8 tests/deposit-return-draft.test.js
156edaf8e2ab0b87352c4b639d1fd5bed32f8d52 tests/deposit-return-warehouse.test.js
301a896716f2485e7805f0b2b3a39768caa04739 migrations/053_deposit_return_draft.sql
SHA_MATCH=14/14
```

Resmi referans https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html 06.12.2026 açıldı. Başlıkta işlem tarihi/vade günü/vade tarihi çift yönlü güncellenir; detayda iade deposu seçilince o depodaki ürünleri belgeye ekleyen İade Depo Ürünleri butonu bulunur. EFE'de mevcut vade fonksiyonu ortak istemci/sunucu modülüne taşındı; 0–3650 gün kuralı korunur, geçersiz ve geçmiş vade reddedilir. İade deposu sorgusu salt okunur; yalnız aktif returns deposu, açıkça aktif Depozito ürünleri, seçilen depo hareketlerinin üç ondalık net fiziksel toplamı. Kullanıcı teyidiyle pozitif miktarlar temel birimden yeni taslak satırı olarak eklenir. Fiyat null, kayıt tipi belirsiz; DI/DS mali kuralları uydurulmaz. Mevcut ürün tekrar eklenmez, negatif/kesirli seri/sınır dışı bakiye uyarısı, 200 satır sınırı aşılırsa işlem tamamen reddedilir. Bu sınır ve tekrar eklememe kuralı EFE taslak güvenlik kararıdır, Panorama'nın tam davranışı olarak iddia edilmez. Depo miktarı sorgu anını gösterir; iade hakkı, seri/lot tahsisi, stok rezervasyonu, parasal belge değildir. Taslağın başka depoya değiştirilmesi halinde önceki satırlar otomatik silinmez; kullanıcı satırları yeniden kontrol etmelidir. UI, gerçek companyStore/API/Zod, büyük veri, gerçek stok/seri/lot, tam migration, build/lint, Chrome ve üç çözünürlük, görsel eşdeğerlik NOT_RUN. Ana şartname 25 bölüm üç parçada açıldı. AGENTS ilgili başlangıç kuralları okundu. Yeni migration yok, aday 053; canlı veri kullanılmadı. Ana dal korunur; ara kurulum yok.
