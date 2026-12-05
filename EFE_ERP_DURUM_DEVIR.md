# Panorama dönüşümü ilk envanter teslimi

Tarih: 2026-12-06. Kaynak commit: ac19acde20bad120d8cde304e2d712ffd579edc6. Teknik kabul edilmiş uygulama kodu: R93 30e03c4. Tek şartname: PANORAMA_ANA_GELISTIRME_SARTNAMESI.md.

Tek şartname talimatı ac19acd. Uygulama kodu R93 doğrulanmış temel, GitHub main R86 korunur. İlk referans taraması ve gerçek kaynak analizi: 51 referans URL, 6 ilk metin incelemesi, 45 keşif; 16 şartname menü grubu, 275 hedef menü, 119 aday eşleme; 60 AppShell bağlantısı, 71 mantıksal veri modeli, 49 şema tanım dosyası, 43 migration, 251 sunucu fonksiyonu. 11 zorunlu MD dosyası bu committe hazırlanır. Kaynak envanter aracı eklendi; gerçek çalıştırma NOT_RUN. Uygulama ve veritabanı kodu değişmedi; canlı geçiş/kurulum yok. Resmi menü ağacı erişimi kısmi; tüm referans görselleri ve tam alan/buton/iş kuralları açık. Yeni analiz aşamasının tamamı bitmeden uygulama koduna başlanmadı. Sonraki adım: tam yardım ağacı keşfi, tüm ekran/rol/API ve veri matrisi, ortak liste ve organizasyon altyapısının bütünleşik geliştirme tasarımı. Kurulum gerekmiyor.

## İlk toplu görev — statik inceleme ve URN-002 aday değişikliği

6 Aralık 2026; yeni çalışma dalı development/panorama-ilk-toplu, temel 74af63f32fd770225e3213bbb28c665e8417c290; tasarım c1c0af3fd59a7df7cd21afb9a06656381db9ed8e; R93 temel 30e03c4764c8a14b9121553314c44c59a42bd8fb. Main başlangıç 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce, değiştirilmedi. İlk aday URN-002 ürün temsilcisi (master form, liste, Zod, şirket kapsamı, JSON şema, regresyon testi). 10 ana hedef JSON ayrıştırıldı, kaynak rotalar/ortak bileşenler ve seçili servisler incelendi. Tam ekran/alan/iş kuralı analizi, tüm alt ekran PNG/SVG/MD incelemesi, kalan beş ekran ailesinin kod geliştirmesi ve tüm çalışma zamanı kabulü açık. Bu teslim teknik kabul veya kurulum değildir. Yerel yürütme ortamı kullanılmadı; tüm yeni testler NOT_RUN. Main/üretim verisi değişmedi; ara kurulum gerekmiyor.


## Panorama ilk toplu görev — aşama 2 (6 Aralık 2026)

Kod commit: `0b9dad30cd5020bfa04d0164b08f965f62094450`.

Temel 0ec8f6993df6c0377cf37b739ae3f989af39607c; aday kod 0b9dad30cd5020bfa04d0164b08f965f62094450; çalışma dalı development/panorama-ilk-toplu; tasarım c1c0af3fd59a7df7cd21afb9a06656381db9ed8e. URN/CRM kısa ad, mevcut satış belge kolonları, ortak satır detayları, FIN tarih/dağıtım özeti, oturum kapsamlı liste ve tahsilat sorgu anahtarları adaylandı. 8 kod/model/test dosyası ve 11 MD; bağlantı çağrı sınırı nedeniyle iki commit. Kalan: tam alan/PNG/SVG karşılaştırması, sunucu filtre/aktarım, bağlantılı belge açma, tüm kart sekmeleri, yetki/iş kuralları ve gerçek test. Yeni kod kabul edilmedi; canlı veri ve main değiştirilmedi; ara kurulum yok.
