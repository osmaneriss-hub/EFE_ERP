# R93 kabul düzeltmesi

## R93 düzeltme adayı — R92 kabul sonucu

Mac üzerindeki R92 izole kabulü (6 Aralık 2026, R92_KABUL_20261206_002427): yerel FAIL, lint FAIL, build PASS, HTTP FAIL. HTTP dosyasında reverseInput aynı kapsamda iki kez tanımlanmış; R90 değişkeni r90ReverseInput olarak ayrıldı. Eski üretim ters kayıt testleri korunur. Yerel ve lint hatalarının tam ayrıntısı mevcut terminal özetinde yok; R93 tekrar kabulü henüz yapılmadı. R86 ana dal ve Mac canlı kaynak korunuyor. F PARTIAL; SQLite 043. DURUM_DEVIR_R93.md.

- R92 test kanıtı Mac: R92_KABUL_20261206_002427/acceptance.log ve R92_KABUL.md.
- R93 teknik kabul: NOT_RUN. Önce R92 tam logunun yerel ve lint bölümleri incelenmeli; HTTP yeniden çalıştırılmalı.
- Testler silinmedi, başarısızlıklar gizlenmedi. Canlı geçiş yok.

## R93 toplu kabul düzeltmesi — ikinci commit

R92 gerçek Mac kanıtı: 188 yerel test, 186 PASS / 2 FAIL / 0 SKIP; lint FAIL (tek ayrıştırma hatası), build PASS, HTTP 0/1 (ayrıştırma hatası). R90 HTTP değişken çakışması önceki R93 commit 719acdd ile giderildi. R89 testinde mevcut SQLite bank_matched_once benzersizlik kısıtının doğrudan mükerrer kayıt girişini reddetmesi artık açıkça sınanıyor; ardından ayrı hatalı tutar senaryosunda raporun geçersiz bağlantıyı tespit etmesi doğrulanıyor. Eski satın alma testinde yeni iş kuralı hata mesajı ve kayıt sayısı doğrulaması kullanılır. Üretim kodu, şema, indeks ve test adedi değiştirilmedi. R93 tekrar kabul NOT_RUN; beklenen 188 yerel ve 1 HTTP. R86 ana dal/canlı korunur. F PARTIAL, SQLite 043. R92 log: R92_KABUL_20261206_002427/acceptance.log ve R92_HATA_ANALIZI.md. DURUM_DEVIR_R93.md.
