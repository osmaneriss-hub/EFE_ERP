# Aşama 39 — depozito taslağı fiyat rehberi ve depo miktarı

Kaynak: `01f10d3eacf9a1aaabbd7de4fb0cd3a679ea0eb3`; taban: `6311b13bb042c3be92d799ea80202d70d2e77e84`. Node v22.16.0, /tmp/efe39 izole ES module dizini. 12 önceki test ve 4 yeni test; yeni testler sentetik store ve enjekte edilen fiyat motoru fixture ile. Önceki dört gerçek SQLite sorgu/migration testi dahil. İlk komutta Node exit 0 ve 16/16 çıktısı görülmesine rağmen dış araç durum 1 bildirdi; temiz tekrar aşağıdaki başarılı çıkışı verdi. Test edilen 11 dosya git hash-object ile GitHub aday bloblarıyla birebir karşılaştırıldı.

```
03b2aedcf8f01f59451366924703b6361c49dd29 src/lib/deposit-draft-amounts.js
86425114125066a7012fe0e144bc94a839489644 src/lib/deposit-draft-trade.js
bcc4c2a5a422fd52369065e75b539c884700040c src/lib/deposit-product-picker.server.js
71433923326fe6689728f319e7218028d8cb5e1e src/lib/deposit-return-draft.server.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
4b2acb2fa67ea306fa231e06740d1f20d4c78798 src/lib/product-types.js
75f3bccb8fc9de1fd8705248fdfc67b483ef9baa tests/deposit-draft-amounts.test.js
3ac2097c2b364b68171ffd733931b1b1905f3b4e tests/deposit-draft-trade.test.js
1b6b2a34ba733ed80cccddf8eacca1d1121b31a3 tests/deposit-product-picker.test.js
fe107503fcce8e415bc98a9db5867505d737a1c8 tests/deposit-return-draft.test.js
301a896716f2485e7805f0b2b3a39768caa04739 migrations/053_deposit_return_draft.sql
SHA_MATCH=11/11
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-product-picker.test.js tests/deposit-return-draft.test.js tests/deposit-draft-amounts.test.js tests/deposit-draft-trade.test.js

Temiz tekrar gerçek çıktı özeti:
```
1..16
# tests 16
# suites 0
# pass 16
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 149.255108
NODE_EXIT=0
```
Yeni dört test:
- warehouse balance is scoped, unit conversion and price criteria are explicit
- no price is null, negative physical balance is retained, role and unit checks fail closed
- selected list price is verified and records provenance; stale or mismatched rule rejected
- draft save and read-only preview both revalidate selected price and ignore supplied snapshot

Resmi referans https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html 6 Aralık 2026 yeniden açıldı: satır Depo Mik. seçili depo fiziksel miktarını ve seçilen birime göre dönüşümü gösterir; fiyat seçilen birim bazındadır. EFE'de açıkça Sorgula ile ürün/depo bakiyesi ve mevcut satış fiyat kriteri önerisi alınır. Fiziksel miktar mevcut hareket toplamı olup tarihsel belge tarihi bakiyesi, satılabilir/rezerve stok veya iade hakkı değildir. 17 adet / 6 = yaklaşık 2.833 koli; negatif bakiyeler gizlenmez. Üç ondalık dönüşüm yuvarlaması işaretlenir. Güncel fiziksel bakiye saklanmaz ve mali işlem oluşturmaz. Fiyat önerisi mevcut salesPricePreview ile ürün/cari/tarih/aday birim/miktar/TL kapsamını kullanır. Açık Uygula ile fiyat ve iskonto seçilir; kaydet ve ön hesap sunucuda kuralı yeniden doğrular, istemci snapshot'ı yok sayar. Manuel fiyata dönülebilir, birim değişiminde fiyat temizlenir. Satış fiyatı kesin iade bedeli değildir. Fiyat motoru kaynak bağlantısı eklendi; gerçek fiyat motoru ile yeni akış uçtan uca çalıştırılmadı. Sorgu sonuçları React Query üzerinden, kullanıcı yeni sorguyla güncelleyebilir. Büyük veri performansı, cache davranışı ve ekran kabulü test edilmedi.

NOT_RUN: gerçek companyStore ve gerçek salesPricePreview entegrasyonu, HTTP/Zod/adminWrite, gerçek depo hareketleri, tam migration, build/lint/JSX/Chrome, üç çözünürlük, mali/DI/DS işleyişi, fiyat kuralı eşitlikleri ve diğer regresyonlar. Ana şartname bu tur baştan sona yeniden okunmadı; AGENTS ve ilgili resmi referans açıldı. Gerçek ekran görseli yok. Yeni SQL migration yok, aday 053; canlı veriye yazılmadı. Önceki sayımlar yeniden doğrulanmadı.
