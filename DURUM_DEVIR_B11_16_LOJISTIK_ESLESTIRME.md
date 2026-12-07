# EFE ERP — B11.16 Lojistik araç yükleme eşleştirmesi

Tarih: 7 Aralık 2026  
Dal: `development/panorama-ilk-toplu`

## İncelenen tasarım kaynakları
- `design/panorama-ekran-katalogu/PANORAMA_TASARIM/09_LOJISTIK/LOJ-009_ARAC_YUKLEME`
- `.../LOJ-010_ARAC_YUKLEME_ISLEM_KARTI`
- `.../LOJ-011_YUKLEME_LISTELERI`

## Bulgular
1. Mevcut `createVehicleLoadManifest` yalnızca draft kayıt üretir.
2. FEFO lot tahsisi ve kapasite hesabı var; fakat taslak kaydı stok hareketi oluşturmaz.
3. Manifest liste/kart için ayrı route ve UI bulunmuyor; araç, rota ve durak sayfaları genel RecordScreen kullanıyor.
4. Onayda kaynak depo → araç deposu transferi, idempotency, lot/seri maliyet muhafazası ve tek transaction henüz yok.
5. Teslimat, iade, araç dönüş sayımı ve fark mutabakatı tam akış olarak bağlı değil.

## Şartname alan ve eylem kapsamı
- Liste filtreleri: araç, şoför, rut, sevk tarihi, durum.
- Liste kolonları: kod, yükleme, araç, şoför, rut, sevk tarihi, durum.
- Liste eylemleri: Yeni, Düzenle, İzle, Yenile, Filtrele/temizle, kolon ayarları, Excel, Yardım, Kapat.
- Kart alanları: yükleme kodu, araç, şoför, tarih, kaynak depo, rut, siparişler, ürün toplamları, mevcut stok, yüklenen/eksik miktar, ağırlık/hacim.
- Kart eylemleri: Kaydet, Kaydet ve Yeni/Kapat, Kopyala, İzle, Yazdır, Dosya Ekle, Geçmiş, Kapat.

## Uygulama ve kabul sırası
1. Şirket kapsamlı, yetki kontrollü, sayfalı manifesto liste/detay API ve ekranları.
2. Taslak düzenleme ve sunucu tarafında stok/FEFO/seri/kapasite yeniden kontrolü.
3. Tek transaction içinde idempotent onay ve lot/seri/maliyet korumalı depo transferi.
4. Sipariş satırı tahsisi, fazla yükleme kontrolü.
5. Teslimat, kısmi/başarısız teslimat, araçtan iade, araç dönüş sayımı ve farkların ters kayıtla düzeltilmesi.
6. Gerçek UI ve API testleri; üç çözünürlükte Panorama ekran karşılaştırması.

## Kabul
- Draft manifesto backend: KISMİ.
- Liste/kart ekranları: EKSİK.
- Fiilî yükleme ve stok transferi: EKSİK.
- Araç dönüş mutabakatı: EKSİK.
- Görsel kabul: NOT_RUN.
- Genel CI son kanıtı: run 47806454346, 355/355 test + lint + build + HTTP PASS. Bu genel CI, LOJ ekranlarını görsel olarak kabul etmez.

Main, canlı veritabanı ve deployment değiştirilmedi.
