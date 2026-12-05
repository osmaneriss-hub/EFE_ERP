# EFE ERP

EFE ERP, React ve TanStack Start üzerinde çalışan, SQLite kullanan yerel ERP geliştirme sürümüdür. Bu pakette uygulama, şemalar, testler, Türkiye mevzuatı incelemesi ve eski kaynak yedeği bulunur.

## Kurulum

Node.js 22.22+ ve npm gerekir. Arşivi açın, terminalde `EFE_ERP` klasörüne girin ve çalıştırın.

```sh
npm run acceptance -- --install
```

Kabul komutu yerel testleri, kilitli bağımlılık kurulumunu, lint, derleme ve HTTP testini yürütür. Atlanan veya başarısız adımda sıfır olmayan çıkış kodu verir. Bağımlılıksız alan testleri için `npm run test:local`. Tarayıcı ve resmî kabul ayrıca yapılır.

İlk kullanıcıyı şirketiyle birlikte oluşturun. Örnekteki e-postayı, kullanıcı adını ve şirket bilgilerini değiştirin. Parolayı komut satırı argümanına yazmayın.

```sh
read -rs EFE_SETUP_PASSWORD
printf '%s' "$EFE_SETUP_PASSWORD" | npm run user:add -- efe "Şirket unvanı" admin@example.com "Yönetici" admin,accounting
unset EFE_SETUP_PASSWORD
HOST=127.0.0.1 PORT=3000 npm start
```

Ardından `http://127.0.0.1:3000/login` adresini açın. Geliştirme için `npm run dev` kullanılabilir. Veritabanı varsayılan olarak `data/efe.sqlite` yolunda oluşturulur. Başka bir dosya için `EFE_DB_PATH`, ters vekil arkasındaki üretim kökeni için `EFE_ORIGIN` ayarlanır. Uygulamayı proje dizininden başlatın. SQLite şema yükseltmeleri `migrations/` altında sürümlüdür.

Birden çok çalışma alanı için rol kodlarını virgülle verin. Rol kodları `src/lib/permissions.js` içindedir. Profil ekranında çalışma alanı, ekran yoğunluğu ve TOTP ayarları bulunur. Yetkisiz kullanıcı için haricî hesap açma URL’si bulunmaz.

## Yedek

`npm run backup -- /güvenli/ayri-konum/efe.sqlite` işlem tutarlılığını koruyarak yeni bir SQLite yedeği oluşturur. Aynı adlı dosyanın üzerine yazılmaz. Yedek ve geri yükleme kaynak veritabanını yükseltmeden SQLite bütünlük ve yabancı anahtar denetimi yapar. Geri yükleme yalnız yeni bir dosyaya yapılır:

```sh
npm run restore -- /güvenli/ayri-konum/efe.sqlite /güvenli/ayri-konum/efe-test.sqlite
```

Şifreli yedek (AES-256-GCM, scrypt; en az 16 karakterlik güçlü ve benzersiz parola) için Bash/zsh terminalinde:

```sh
read -rs EFE_BACKUP_PASSWORD
printf '%s' "$EFE_BACKUP_PASSWORD" | npm run backup -- --encrypted /güvenli/ayri-konum/efe.efebak
printf '%s' "$EFE_BACKUP_PASSWORD" | npm run restore -- --encrypted /güvenli/ayri-konum/efe.efebak /güvenli/ayri-konum/efe-test.sqlite
unset EFE_BACKUP_PASSWORD
```

Hedef klasör önceden var olmalıdır. Yedek/geri yükleme dosyaları 0600 izinlidir. İşlem sırasında hedefin yanında özel geçici klasörde şifresiz SQLite kopyası oluşur; işlem sonunda silinir. Zorla sonlandırma sonrası kalan geçici klasörler yetkili işletmeci tarafından temizlenmelidir. Güvenli/şifreli disk ve güçlü parola kullanın; parolayı yedeğin yanında saklamayın. Geri yüklenen dosyayı test ortamında `EFE_DB_PATH` ile açın; üretim dosyasının üzerine yazmayın. Bu araç üretim kurtarma tatbikatının yerine geçmez. Gerçek işletme verisi, ödeme servisi ve mali mühür yapılandırması bu sürüme dahil değildir.

## Sohbet devri

Yeni sohbette bu kaynak paketini ekleyin ve `DEVIR.md` dosyasındaki başlangıç metnini kullanın.

## Durum ve kanıt

- `ERP_CURRENT_STATUS.md` sürüm kapsamı ve ilerleme
- `ERP_MISSING_FEATURES.md` açık işlev ve mevzuat eksikleri
- `MEVZUAT_VE_KONTROLLER.md` mevzuat eşleştirmesi
- `KAYNAK_ENVANTERI.md` kaynak/kopya ayrımı
- `ERP_TEST_RESULTS.md` tekrar üretilebilir kabul sonuçları
- `audit/evidence/` komut çıktıları
- `audit/BayiERP-sohbet-kaynak-yedegi.zip` sohbet kaynaklarının değişiklik öncesi arşivi
