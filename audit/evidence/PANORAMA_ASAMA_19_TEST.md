# Panorama Paket 01 — aşama 19 gerçek hedefli test kanıtı

Kod commit: `900ab40edbef5d33efeaa0f3fc85811f2353cf73`, taban `721f3e36d8314cbaf7c4b3a6d3ee0acea792cee7`. Node v22.16.0; izole geçici ES module dizini, gerçek in-memory SQLite, sentetik kayıtlar. Aşağıdaki 8 dosyanın GitHub blob SHA değerleri ile yerel dosyaları eşleştirilmeden test başlatılmadı.

```
3489a9bc7eacec4e6afa592ad1cfbd92f0ed280a src/lib/catalog-groups.js
9b4c1a738dec848a6e2abe227ccc9bca9e50c96f src/lib/grid-column-layout.js
18de2e14ed86a5b2616fb1ea31ab0edff899f4cd src/lib/grid-tools.js
b1f15db3a9caca7a632b9f09ba3d15dcd9a10c17 src/lib/master-grid.js
1a12d211b3c794853b8ce5b425fba5c339cf9232 src/lib/master-grid.server.js
0df403696afd75ad2a93a48c80e2e521d6c6ac93 src/lib/permissions.js
9387fb4dfd75c61d551f5e0b2663fd1fdffa729a tests/grid-column-layout.test.js
f2c22e1379c7809f0a6a8fdf3ca4ee955c4a074a tests/master-grid.test.js
```

Komut: `node --disable-warning=ExperimentalWarning --test tests/grid-column-layout.test.js tests/master-grid.test.js`

```
GITHUB_BLOB_SHA_MATCH=8/8
TAP version 13
ok 1 - layout restricts stored keys, widths and pinned budget
ok 2 - move, hide and pinned offsets preserve column and CSV order
ok 3 - named views restore layout and strip newly forbidden columns
ok 4 - full master search, joined definitions, stable pages and company isolation
ok 5 - sales scope excludes inactive, cost, hidden classifications and secret data
ok 6 - party filters and admin edit data, definition parents, invalid SQL keys
ok 7 - advanced filters combine search, exact filter, numeric range and export scope
ok 8 - saved advanced views retain allowed criteria and drop invalid or out-of-scope rules
1..8
# tests 8
# suites 0
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1652.21738
```

3 yeni gerçek saf JS testi (kolon izin listesi, boyut sınırları, sabit sütun konumu, gizleme, CSV kolon sırası, eski/yetkisi değişmiş kayıtlı görünüm); 5 önceki regresyon (4 SQLite, 1 görünüm normalizasyonu). JSX, sürükle-bırak, sticky CSS, çift tıklama, gerçek tarayıcı, gerçek HTTP CSV ve tam uygulama kabulü NOT_RUN. Tam proje Node >=22.22.0, izole test Node 22.16.0. Yeni migration yok. Gerçek ERP ekran görüntüsü 0; önceki tasarım kataloğunda resmi ürün/müşteri görsel URL'leri kayıtlı, bu tur yeni görsel doğrulaması yok. Panorama birebir işleyiş/yerleşim kabulü DOĞRULANAMADI. Canlı işletme verisi kullanılmadı.

## Bağlam karşılaştırma kaydı
- URN-001 → URN-002 ve CRM-001 → CRM-002: referans katalogdaki liste → kart ilişkisi korundu. Mevcut satırın gerçek id'siyle detay açılır; çift tıklama kaynak adayında aynı seçili kayıt kimliğini kullanır; düğme/bağlantı/form elemanı çift tıklaması seçim tetiklemez. Yeni bağımsız kart rotası eklenmedi.
- Yetki ve şirket bağlamı mevcut listMasterGrid / masterGridScope ve React Query anahtarında korunur; kaydedilen düzen yeni bir veri erişim yetkisi vermez.
- Referanslar: https://yardim.univera.com.tr/Help/tr-TR/Urun.html ve https://yardim.univera.com.tr/Help/tr-TR/Musteri.html; tasarım dalı c1c0af3fd59a7df7cd21afb9a06656381db9ed8e, EFE_ERP_EKRAN_BAGLANTI_HARITASI.md.
- Açık: kart ve sekmelerin bağımsız tam işlevi, gerçek kaynak/hedef belge geçişleri, kullanıcı akışı ve tüm görüntü karşılaştırması; çoklu seçim ve işlem, sağ tık ve gruplayarak toplam. Hiçbir ekran TAM değil.
