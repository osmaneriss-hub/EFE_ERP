# B11.5 — 5934 satış raporu kriterleri kabul kaydı

## Kaynak
- Kod commit: f3ffa6b185cef7939d0819d16f2c79ca95cfb4d3
- Önceki B11.4 gruplama kabulü: run 47721869156
- B11.5 GitHub Actions: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273
- Resmî Panorama referansı: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html

## Uygulanan kaynak bağlı kriterler
- Cari kodu (tam eşleşme), cari türü
- Cari grubu, segment, zincir, bölge
- Belge anındaki satış temsilcisi (ad/kod araması)
- Ürün kodu (tam eşleşme), ürün tipi
- Kategori, alt kategori, ürün grubu, marka, üretici
- Ürüne atanmış distribütör (OrganizationUnit/distributor)
- Fatura türü, belge durumu, hareket türü
- Belge numarası ve kaynak fatura numarası
- Tarih aralığı, günlük/aylık periyot, yedi gruplama seçeneği
- Aynı filtre kapsamı grid ve CSV aktarımında kullanılır; filtreler toplulaştırmadan önce uygulanır.

## Veri kaynağı ve anlam
- Cari sınıflandırmaları güncel Party kartından okunur.
- Ürün sınıflandırmaları güncel Product kartından okunur.
- Temsilci satış belgesindeki snapshot'tan alınır; güncel cari temsilcisi geçmiş belgeyi geriye dönük değiştirmez.
- Fatura türü SalesInvoice.invoice_type; belge durumu SalesInvoice/SalesReturn.status; hareket türü olay kayıtlarından gelir.
- Cari/ürün kodu tam eşleşir; katalog kod/ad, temsilci, distribütör ve belge numarası metin araması yapar.

## Kabul sonucu
- [x] 346/346 test PASS
- [x] 0 FAIL, 0 SKIP
- [x] Ek HTTP kabulü 1/1 PASS
- [x] Lint PASS
- [x] Üretim derlemesi PASS
- [x] HTTP kabulü PASS
- [x] Filtrelerin toplulaştırma öncesi uygulanması ve kod eşleşme sınırları test edildi
- [x] Geçersiz filtre enum'u ve başka entity üzerinde rapor filtresi reddedildi
- [x] Filtre parametreleri CSV dışa aktarımına taşındı
- [ ] Gerçek tarayıcı görüntüleri (1366×768, 1440×900, 1920×1080)
- [ ] Panorama Excel (Gruplu) birebir eşdeğerliği

## Açık kapsam
Ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtreleri henüz eklenmedi; mevcut satış faturası satırlarında bunları güvenilir biçimde bağlayan ortak bir kaynak ilişkisi doğrulanmadı. Bunlar uydurma alan olarak sunulmayacak. CSV aktarımı vardır; gerçek Excel çalışma kitabı ve grup alt toplamları henüz yoktur. Bu nedenle 5934 ekranı TAM değil, KISMİ kabul edilir.

Şema 054 değişmedi; migration yok. Main/canlı dalına merge veya kurulum yapılmadı.
