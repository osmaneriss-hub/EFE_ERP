# Panorama Paket 01 — aşama 26 hedefli test kanıtı

Kod commit: `6f4fd191bb356607489ccf377a5c0f2e21d4b0f9`. Taban: `a4cbf706382795c7d2de384ac959c1b6e40c1414`. Node v22.16.0, /tmp/efe-a26 izole ES module dizini. Gerçek JS birim testleri, sentetik tutar örnekleri; SQLite kullanılmadı. Adaydan alınan dosyaların git hash-object değerleri eşleştirilmeden test başlatılmadı.

```
c4a84983934053677fe8d80f763c0b64766519de src/lib/receivable-balance.js
3a6454033ce6348df6add1ea5f06b14b1af50144 tests/receivable-balance.test.js
41a87a605f2b955d204f711c778cabe3d71b1580 src/lib/money.server.js
7b0755150b0c79601afe6341ccd87f189ea3e73c src/lib/receivable-aging.js
38a015a96431cee73e7cb16bdd3261293a1370b7 tests/receivable-aging.test.js
GITHUB_BLOB_SHA_MATCH=5/5
```

Komut: node --test tests/receivable-balance.test.js tests/receivable-aging.test.js

```
TAP version 13
ok 1 - vade dilimleri ve sınır günleri
ok 2 - eksik ve hatalı vade bilinmiyor; eski veya uydurma vade yok
ok 3 - shared invoice balance uses exact cents including returns and refunds
ok 4 - aging boundaries and unknown dates remain distinct
ok 5 - all filtered invoice totals and aging agree in cents
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 124.059811
NODE_EXIT=0
```

3 yeni birim testi + 2 önceki yaşlandırma testi. Gerçek BigInt kuruş hesabı, negatif/sıfır bakiye, iade ve geri ödeme, 1/30/31 gün sınırları, hatalı vade, filtreli toplam ve yaşlandırma toplamı. Önceki SQLite test paketi bu tur yeniden çalıştırılmadı. İlk aday 43e17c09 yayımlanmadı: tarayıcıdan sunucu para yardımcısına import kaldırıldı, toplamlar sunucuda üretilir. Mevcut sipariş onayındaki 30 gün karşılaştırması aynen korundu. Son aday 6f4fd191.

receivablesOverview/customerReceivables gerçek store çağrıları, sales.exposure ve statement entegrasyonu, gerçek CSV tarayıcı indirmesi, ilişkili belge UI, Zod/HTTP, build/lint/Chrome, SQLite migration, muhasebe mutabakatı ve performans NOT_RUN. Node proje şartı >=22.22.0, test 22.16.0. Yeni SQL migration yok. Cari risk hâlâ güncel satış faturası ve açık sipariş kapsamıdır; teminat, çek/senet katsayısı, geçmiş risk, kur değerlemesi ve muhasebe mutabakatı dahil değil. Eski veri ve onay politikası değiştirilmedi. Ana şartname açıldı ve ilgili bölümler incelendi; tamamının yeniden okunduğu doğrulanmadı. Gerçek EFE görseli 0, yeni resmi Panorama görseli yok; DOĞRULANAMADI. Kesin ekran kabulü 0.
