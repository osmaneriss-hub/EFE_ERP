# EFE ERP kaynak envanteri

## Sohbetten kurtarılan kaynak

“Finansal Kod Denetimi” sohbetinin sayfalarında 169 farklı kullanıcı mesajı ve içeriği alınabilen altı metin eki saptandı. İçerik ve import adlarına göre 165 dosya yoluna eşlendi. Aynı para motorunu içeren iki mesaj tek dosyaya eşlendi. Aynı mesajdaki oturum dönüş yolu ve kasa kodu kendi modüllerine ayrıldı. `audit/source-index.json` dosya yolu, mesaj kimliği veya ek adı ve SHA-256 içerir. Otuz mesaj, sohbetin düzenleme önizlemesinden ham biçimde alındı. Diğerleri sohbetin metin görünümünden alındı. Arşivlenen eski MFA yardımcılarının ikisinde görünüm şablon dizgilerini kaybetmiş olabilir. Bu dosyalar aktif uygulamada kullanılmıyor. Arşiv resmî Base44 proje dışa aktarımı olarak değerlendirilmemelidir.

Base44 editörünün dosya ağacı, eksiklerin çapraz kontrolünde kullanıldı. Sahip olunan plan ZIP indirmeye izin vermedi. Editörden kod kopyalanarak uygulamaya eklenmedi. Sohbet yedeği, eski `AGENTS.md` ve eski platform dosyalarını da içerir. Aktif bağımlılık ağacı ile yedek arasında çalıştırma ilişkisi bulunmaz.

## Sohbet kaynaklarında doğrulanamayan rota dosyaları

Editör ağacında görünür olan ve konuşmadan alınan 165 dosya arasında yer almayan 23 korumalı ekran şunlardır. EFE ERP’de bu bağlantılar yeni yerel ekranlarla karşılandı. Bu ekranların arayüzü ve bileşen bağlantıları yeni düzenlemedir.

- `cariler_.$partyId.jsx`, `cariler.jsx`, `cek-senet.jsx`, `e-donusum.ayarlar.jsx`, `e-donusum.index.jsx`
- `faturalar.jsx`, `giderler.jsx`, `iadeler.jsx`, `index.jsx`, `irsaliye.jsx`, `kasa.jsx`
- `muhasebe.hesap-plani.jsx`, `muhasebe.index.jsx`, `muhasebe.muavin.jsx`, `muhasebe.yevmiye.jsx`
- `sabit-kiymet.jsx`, `satin-alma.faturalar.jsx`, `satin-alma.index.jsx`, `siparisler.jsx`, `stok.jsx`, `tahsilatlar.jsx`, `teklifler.jsx`, `urunler.jsx`

## Diğer açık veya değiştirilmiş işlevler

- Sohbetten alınan dosyalar arasında özgün `Account.jsonc`, `Product.jsonc`, `ETransformSettings.jsonc` ve `MfaMethodSetup.jsx` doğrulanamadı. İlk üçünün yerel karşılıkları EFE ERP tarafından yazıldı. MFA kurulum ekranı yerel TOTP ile yeniden geliştirildi.
- `schemas/` içindeki aktarılan JSONC dosyaları veri sözlüğü olarak kullanılır. Uygulama erişim kuralları `permissions.js`, sunucu denetimi, SQL göçleri ve doğrulayıcılardan gelir.
- Eski platformun RLS, SDK, bellek köprüsü, OAuth/MFA, önizleme izleme ve AI API akışları tarihî kaynak yedeğindedir. Gerçek işletme verisi taşınmadı. Orijinal proje dosyaları ve canlı sistem üzerinde yazma işlemi yapılmadı.
