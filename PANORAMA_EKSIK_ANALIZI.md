# Eksik analizi ve geliştirme kapıları

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

## İlk doğrulanmış boşluklar

1. Genel liste araması/CSV: listRecords offset ve limit alır; RecordScreen bazı genel listelerde sadece yüklenen items üzerinde filterGrid ve visible CSV kullanır. Şartname §4'e aykırı kapsam. Öncelik: sunucu tarafı izinli filtre/sıralama, tam filtrelenmiş aktarım, şirket ve alan kapsamı, büyük veri testi.
2. AppShell: 224/56 px ve 44 px üst çubuk hedefe uygun statik sınıflar mevcut. Tek Outlet; global arama, çalışma sekmeleri ve kaydedilmemiş form koruması ortak kabukta yok.
3. Ürün ve cari ortak kart sözleşmeleri: PANORAMA_ALAN_MATRISI.md eksik alanları gösterir. Önce gerçek ilişkisel ana veri ve yetki modeli; sonra kart ve belge varsayılanları.
4. Fiziksel veritabanında records JSON modeli ve şirket anahtarı var. Şube/distribütör/depo/bölge/temsilci kapsamı sistem geneli olarak henüz doğrulanmadı. Yeni kapsam alanları tek başına güvenlik sağlamaz.

## Zorunlu sıradaki inceleme

- Resmi yardım ağacını tam keşfet; erişilemeyen sayfaları kaydet; ekran görüntülerini incele. 51 keşif, 6 ilk metin incelemesi tam sayım değildir.
- Tüm hedef menü satırlarını gerçek ekran + API + veri + yetki + test ile eşleştir; 20 kabul kontrolünü ayrı sakla.
- Ortak ekran, ana veri ve organizasyon kapsamı tasarımını sonuçlandırmadan uygulama kodu değişikliği yapılmaz. Önce analiz kapısı, sonra toplu gerçek geliştirme/migration/kabul.
- R93 işlevleri geriye götürülmez; tamamlanma yüzdesi hesaplanmadı. EFE'de daha gelişmiş olan işlevler ancak karşılaştırmalı kanıtla işaretlenir.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

Kesin doğrulanan ilk açık: URN-002 ürün temsilcisi Product master formu/Zod/masterLinks/şema içinde yoktu; aday düzeltme eklendi. Kategori, alt kategori, marka, sorumlu, seri ve stok eşiği alanları ile birim/barkod/fiyat/hareket sekmelerinin varlığı statik kaynakta görüldü; tasarımda EKSİK işaretlenmiş olması yokluk kanıtı değil. RecordScreen 94–130: satın alma grid dışında sayfalı kayıtlar üzerinde istemci filtresi ve görünür satır CSV aktarımı var; ilk altı ailede tam filtreli dışa aktarım ve sunucu sorgusu açık. Diğer alan, buton, sekme ve API eşleşmeleri DOĞRULANAMADI. Tam kapanış yok.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Kısa ad mevcut admin kayıt sözleşmesinde yoktu; aday eklendi. Belge satırları genel detay özetinde görünmüyordu; ortak salt okunur bileşen eklendi. Tahsilat tarihi şemada/API'de vardı ancak özel formda gönderilmiyordu; aday düzeltildi. Tam liste sunucu filtre/CSV, ilişkili belge geçişleri, detay yetkileri, tüm alanlar ve Panorama eşleşmeleri açık.
