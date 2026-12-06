# B11.2 — kabul düzeltmesi


## B11.2 — kabul düzeltmesi (7 Aralık 2026)
B11.1 kaynak d39fe0d84148be6e1240460c643d49fa55db2749, run 47718144101/job 146299205299: yerel 345/345 PASS, lint/build PASS, HTTP 0/1 FAIL; gerçek CSV 43 kolonun tamamını tırnaklı döndürdü, test tırnaksız başlık bekledi. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47718144101 . B11.2: bağımsız tırnaklı başlık beklentisi düzeltildi; geniş rapor CSV şirket/rol/kolon güvenliği kontrolleri korunuyor, diğer ekran sınırı için tarih kapsamı olmayan istek kullanılıyor. Hareket defteri tüm tarihler, yalnız başlangıç, yalnız bitiş; liste ve CSV eşleşmesi ile kaynak ürün ID regresyonu eklendi. Üretim kaynak kodu, veri ve şema 054 değişmedi. Yeni kabul NOT_RUN; önceki B11.1 FAIL geçerlidir. Main/canlı korunur, ara kurulum yok; gerçek görsel ve Panorama eşleşmesi NOT_RUN/DOĞRULANAMADI. Kapsam 60/446 kısmi, kesin 0 yeniden sayılmadı. Sonraki etap yeni kabul ardından dönem/grup performansı. Kanıt audit/evidence/PANORAMA_B11_2_TEST.md.

## Kanıt sınırı
CSV başlıklarının tırnaklı biçimi gerçek CI çıktısında görüldü. Takip eden HTTP kontrolleri önceki koşuda çalışmadı. Yeni testler ve tarayıcı doğrulaması NOT_RUN. Bu tur yeni işlev teslimi değil, regresyon kabul onarımıdır.
