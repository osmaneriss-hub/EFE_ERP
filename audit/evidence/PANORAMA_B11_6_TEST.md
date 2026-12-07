# B11.6 — Excel (Gruplu) kabul kaydı

## Kaynak
- Kod commit: f1ecd6203f6cafa60aad841e292a2a918e512126
- GitHub Actions: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47780081573
- Önceki B11.5 filtre kabulü: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47778518273
- Resmî Panorama referansı: https://yardim.univera.com.tr/Help/tr-TR/Rapor_5934.html

## Çalışma kitabı
- [x] Gerçek Office Open XML .xlsx ZIP paketi
- [x] Detay sayfası: kullanıcının görünür kolonları ve tüm filtrelenmiş satırlar
- [x] Gruplu sayfası: dönem + seçilen grup boyutları
- [x] Dönem/grup başlıkları ve alt toplam satırları
- [x] Miktar, net satış, maliyet, brüt kâr ve sayaç alt toplamları
- [x] Marj alt toplamı yeniden hesaplanır (toplam kâr / toplam net satış)
- [x] Eksik finansal veride subtotal NULL; sıfır varsayılmaz
- [x] Günlük/aylık gruplama ve yedi rapor gruplaması
- [x] Aynı rapor filtreleri ve yetki/company kapsamı
- [x] 50.000 satır sınırı açık; daha büyük sonuçlarda CSV kullanılır

## Kabul
- [x] 346/346 test PASS, 0 FAIL/SKIP
- [x] Ek HTTP kabulü 1/1 PASS
- [x] XLSX ZIP parçaları açılıp XML içerikleri test edildi
- [x] HTTP yanıtı XLSX içerik türü ve PK imzasıyla doğrulandı
- [x] Lint PASS
- [x] Üretim derlemesi PASS
- [x] HTTP kabulü PASS

## Kalan Panorama kapsamı
Ödeme tipi, depo, araç, rut, şehir/ilçe ve teslimat noktası filtreleri henüz kaynak sistem ilişkisi doğrulanmadığı için yok. Excel dosyasının resmi Panorama ekranıyla görsel/biçimsel eşleştirmesi ve 1366×768, 1440×900, 1920×1080 tarayıcı görüntüleri NOT_RUN. Bu nedenle 5934 raporu KISMİ; tam eşdeğerlik iddia edilmez.

Şema 054, migration yok. Main/canlı dalına merge ve kurulum yapılmadı.
