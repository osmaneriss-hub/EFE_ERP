# EFE ERP R65 durum ve devir

5 Aralık 2026 · SQLite 043 · Git etiketi `r65`. Başlangıç `r64`.

Kapasite planında serbest bırakılmış iş emirlerinin 200 kayıt sınırı kaldırıldı. Planlama yetkilisi ürün adı veya emir numarasıyla arayabilir. Tam kod sorgusu belge numarası indeksini kullanır. Vardiya çizelgesi ve seçici ayrı sorgulanır.

Chrome, 5.001. iş emrini buldu ve 09.00–09.45 aralığına yerleştirdi. Yerelde tamamlanmış emir ve diğer şirketin kayıtları sonuçlara girmedi. HTTP testinde satış rolü 403 aldı. Yerel regresyon 159/159, lint, derleme ve HTTP geçti. Kanıtlar `audit/evidence/r65-*` altında.

R64 sınıflandırmasındaki 11 açık satırdan kapasite satırı kapandı. Diğer 10 satır açık. C, E, F, G, I ve J zincirleri PARTIAL. 57 işlevde 31 tamamlanan, 8 kısmi ve 18 açık. A, B, D ve H PASS. Şema değişmedi.
