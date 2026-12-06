# Aşama 37 — bağımsız depozito iade taslağı hedefli test kanıtı

Kaynak: `74a6d68caec6e8046f4a0fcd2cf704e90772c98a`; taban: `950fcc31356f4f7f4614d6c3b531a9c851ae4d1d`. Node v22.16.0, /tmp/efe37 izole ES module dizini. Dört yeni test (üç fixture store, bir minimal SQLite migration), önceki dört test yeniden çalıştırıldı (bir saf birim ve üç gerçek SQLite sorgu). Yerel git hash-object değerleri GitHub aday bloblarıyla karşılaştırıldı:

```
e4c7e96837e95f93459afb70765898335643ee6f src/lib/deposit-return-draft.server.js
fe107503fcce8e415bc98a9db5867505d737a1c8 tests/deposit-return-draft.test.js
301a896716f2485e7805f0b2b3a39768caa04739 migrations/053_deposit_return_draft.sql
4b2acb2fa67ea306fa231e06740d1f20d4c78798 src/lib/product-types.js
bcc4c2a5a422fd52369065e75b539c884700040c src/lib/deposit-product-picker.server.js
1b6b2a34ba733ed80cccddf8eacca1d1121b31a3 tests/deposit-product-picker.test.js
SHA_MATCH=6/6
```

Komut: node --disable-warning=ExperimentalWarning --test tests/deposit-product-picker.test.js tests/deposit-return-draft.test.js

```
TAP version 13
ok 1 - classification preserves unknown legacy type and never infers deposit
ok 2 - guide filters company, explicit active deposit type and Turkish search
ok 3 - code and active alternate barcode search does not match other companies or normal products
ok 4 - all eligible rows remain reachable by server pagination
ok 5 - independent draft saves canonical references and due date, edits and cancellation use revision
ok 6 - rejects invalid references, normal products, quantity, type and permissions
ok 7 - draft list can reach every filtered record
ok 8 - SQLite draft numbers are unique per company and drafts cannot be deleted
1..8
# tests 8
# suites 0
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 109.367387
NODE_EXIT=0
```

Resmi kaynak: https://yardim.univera.com.tr/Help/tr-TR/DepozitoIade.html (6 Aralık 2026 yeniden açıldı). Bağımsız iade fatura listesi ve başlık/satır alanları incelendi. EFE'de ayrı /depozito-iade rotası ve yönetici menüsü, taslak numarası, müşteri/temsilci/depo rehberi, hareket tipi, işlem tarihi, vade günü/tarihi, ödeme tipi, matbu no, özel kod, açıklama, yalnız aktif depozito ürünleri ve ad/kod/barkod rehberi; temel birim miktarı ve DI/DS/belirsiz kayıt tipi. DI/DS'nin anlamı ve mali davranışı tahmin edilmez. Yeni belge bağımsızdır, eski sipariş/fatura kaynağı zorunlu tutulmaz. Taslak sürüm kontrolü ve gerekçeli iptal; aynı şirkette numara unique ve fiziksel silme trigger engeli. DIT numarası kesin fatura numarası değildir. Hareket tipi geçici serbest metin; belge türü ve ödeme seçimi mali işlem üretmez. Temel birim ile sınırlı; alternatif barkodla ürün bulunur ancak barkod birimi otomatik çevrilmez. Vade gününden tarih hesaplanır; ters yön henüz yok. Müşteri seçilince kayıtlı temsilci kimliği/vade değerleri alınır, temsilci adı yeniden rehberden seçilebilir. 1–200 satır ve 0–3650 vade günü geliştirici sınırlarıdır. Liste ve başlık rehberi mevcut store üzerinden tamamını okuyup sunucuda sayfalar; büyük veri performansı doğrulanmadı.

NOT_RUN: gerçek companyStore yazma/audit/transaction/HTTP/idempotency, UI/route tree/build/lint/Chrome, tam 001–053 migration, tam şirket izolasyonu taslak yazma zinciri, diğer eski regresyonlar, yedek geri yükleme. Ürün rehberi şirket izolasyonu gerçek SQLite sorguda test edildi; taslak kayıt testleri fixture'dır. Taslakta stok miktarı, birim fiyat, alternatif birim, iskonto/vergi/döviz, distribütör, banka/hesap, sevk adresi, seri/lot, kota, promosyon, parçalı vade, iade depo ürünleri, muhasebe, cari, stok ve kesin kayıt akışları yok. Mali belge olarak kullanılamaz. Gerçek Panorama ve EFE ekran görüntüleri alınmadı; görsel ve tam işlev eşdeğerliği DOĞRULANAMADI. Şartnamenin 25 bölümü üç parçada okundu. Proje Node >=22.22.0, izole test 22.16.0. Aday 053, son bilinen canlı 043. Main başlangıç SHA 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce; canlı veri kullanılmadı.
