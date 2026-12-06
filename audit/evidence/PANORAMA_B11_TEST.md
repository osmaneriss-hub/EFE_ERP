# B11 — kabul hatası ve onarım takibi


## B11 — kabul hatası ve onarım kaydı (7 Aralık 2026)
B11 ilk kaynak 916c1743d971752183579e5e4aaa6eb9ceb1b3a5, son kaynak bf1cf2ae36784f510522eb31a71d12786d582583. Ürün, müşteri×ürün, temsilci×ürün ve fatura/iade/iptal olay defteri adayı. Satış/alış iadesi, satış iade ters kaydı ve tarihli satış iptali olay bazlı; kayıtlı TL tutar/maliyet; eksik alan/tarih/kaynak uyarıları, admin/şirket ve filtre. Şema 054 değişmedi. Önceki gerçek koşu 47716853318/job 146295042812: 345 test, 342 PASS, 3 FAIL (SQLite datatype mismatch), HTTP 1/1 PASS; başarısız sonuç kabul değildir. Tarih parametresi 7 çift olarak düzeltildi, tanılama kaldırıldı, B10 uyumluluk beklentileri güncellendi. Son koşu 47717123255/job 146295994498 kaynak bf1cf2ae36784f510522eb31a71d12786d582583 halen çalışıyor; nihai sonuç yok. B10 son kabul 343/343. Görsel kabul NOT_RUN; resmi Panorama ekranı doğrulanamadı. İncelemede eski B10 senaryosunda eksik iptal tarihi nedeniyle net kâr/marj NULL olmalıdır; güncel beklenti 40 olabilir, yeni log ile doğrulanacak. Ayrıca ürün özetindeki >32 kolonun CSV API sınırı, tarih seçilmemiş hareket defteri ve Detay bağlantısı regresyon riski açık. Kapsam 60/446 kısmi, kesin 0 değişmedi. Main/canlı korunur; ara kurulum yok. Ayrıntı audit/evidence/PANORAMA_B11_TEST.md.

## Kanıtlar
- [Başarısız koşu](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47716853318)
- [Son kaynak koşusu](https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47717123255)
- [Son kaynak commit](https://github.com/osmaneriss-hub/EFE_ERP/commit/bf1cf2ae36784f510522eb31a71d12786d582583)
- AGENTS.md SHA 3aeb18aeadfd29b5c69b0562f021dbdf69f92244; ana şartname SHA db843e676a7023e3e9e208b23d278da096f69424; otomatik protokol dfd871438784eaf936c9b83e490c8cba963d336c.
- Eski ve yeni CI sonuçlarını ayrı değerlendir. Mevcut CI bitmeden kaynak yazma. Tek yazıcı/atomik SHA kontrolü. Onarım sınırı aşılırsa BLOKE kaydı; testleri gevşetme. Görsel kanıt: yok; gerçek uygulama 1366×768, 1440×900, 1920×1080 NOT_RUN.
