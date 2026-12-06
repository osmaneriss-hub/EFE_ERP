# Panorama Paket 01 — aşama 27 hedefli test kanıtı

Kod: `04233a46253d045e54f8b7eb985ca81823163e1b`, taban: `90e1261ff0228dfeab7d2490c25d58b1d01979a2`. Node v22.16.0, /tmp/efe-a27 izole ES module dizini. Gerçek Node birim testleri, sentetik store fixture; gerçek SQLite veya ERP store kullanılmadı. GitHub blob SHA değerleri yerel git hash-object ile test öncesinde doğrulandı.

```
22e48981852bd421120cb98c23c9fb990290d0ec src/lib/statement-payment-links.js
ae7b366f946f83a26aac0c1faeb5b7fe3e227f8d tests/statement-payment-links.test.js
SHA_MATCH=2/2
```

Komut: node --test tests/statement-payment-links.test.js

```
TAP version 13
ok 1 - exact invoice and party identity wins, changed reference and split payments remain linked
ok 2 - legacy unique reference is explicitly unverified and does not invent invoice id
ok 3 - duplicate reference including cancelled invoice and contradictory identities are not linked
ok 4 - no invoices never silently matches other party payments
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 114.83181
NODE_EXIT=0
```

Gerçek test edilen yardımcı fonksiyon, üç ödeme sorgusunun birleştirilmesi ve id tekilleştirmesi, kesin fatura/cari/yön kontrolü, değişmiş referans, parçalı ödeme, kimliksiz eski tekil referansın açıkça doğrulanmamış etiketle korunması, iptal edilmiş faturalar dahil mükerrer referans, çelişkili açık kimlik ve yanlış yönün hariç tutulması. Fixture kapsamı şirket store sözleşmesini taklit eder; gerçek şirket izolasyonu ve sorgu operatörü kabulü değildir. Önceki testler bu tur yeniden çalıştırılmadı.

Mevcut bakiye davranışı mümkün olduğunca korunmuştur: kimliksiz, şirket içinde tekil belge numarasıyla eşleşen eski ödeme tutarı mevcut ekstreye dahil kalır; kimlik doğrulanmış sayılmaz ve kaynağa kesin bağlantı verilmez. Çelişkili veya belirsiz adaylar hariç tutulur ve sayısı tüm geçmiş kapsamıyla gösterilir. Bu, rapor bakiyesini önceki sürümden farklılaştırabilir; kullanıcı verisi değiştirilmedi. Muhasebe mutabakatı ve geçmiş kayıt onarımı yapılmadı. Kesin ödeme satırı mevcut kasa hareketi id'si ile izinli ilişkili kayıtları açar. Ekstre CSV'sinde teknik link_status kodu bulunur. Node proje gereği >=22.22.0, izole ortam 22.16.0. Gerçek store/SQL, tam ekstre entegrasyonu, HTTP/Zod, JSX, CSV indirme, build/lint, Chrome, performans, migration ve mali mutabakat NOT_RUN. Gerçek EFE görseli 0; yeni resmi Panorama görseli yok; görsel ve tam işlev kabulü DOĞRULANAMADI. Kesin ekran kabulü 0. Yeni SQL migration yok.
