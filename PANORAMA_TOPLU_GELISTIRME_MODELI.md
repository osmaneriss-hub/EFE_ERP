# EFE ERP — toplu geliştirme çalışma modeli

Kullanıcı onayı: tek tek alan eklemek yerine modül paketleri ve ortak altyapı, Codex yok; 6 Aralık 2026. Ana şartname değişmez. Taban 65a3e16dd15bc92a989d5e41980725efd489490b, B01 kod b5e314a8f31f7d12b9080015e80a3d84ae42f48b. Geliştirme dalı development/panorama-ilk-toplu; main 6bfaf4d1eb5ef7ba97c6dcf5f39ebfc8644301ce korunur.

## Yürütme modeli

1. Her çalışma başında güncel SHA, AGENTS, 25 bölüm ana şartname ve son devir doğrulanır. Mevcut rota, veri modeli, API, işlem ve referans envanteri karşılaştırılır; aynı gereksinim ortak bileşene taşınır.
2. Tek alanlı aşamalar yerine ilişkili 10–20 hedeflik paket; ortak liste/kart/rehber/filtre/CSV, ticari belge başlık-satır ve fiyat motoru, stok/mali işlemler, yetki ve denetim katmanları yeniden kullanılır. Mevcut işlevler korunur. Yardımcı pencereler gerektiğinde bağlı paketle birlikte geliştirilir, çift sayılmaz. Paket listesi bir kapsam/iş takibi bölümlemesidir; sıra bağımlılığa göre değişebilir.
3. Her pakette gerçek çalışan kaynak, schema ve gerektiğinde migration, rol/şirket izolasyonu, iş kuralları, gerçek testler ve ekran karşılaştırması birlikte hazırlanır. Belirsiz Panorama mali kuralları uydurulmaz. Tam kabul için ana şartname bölüm 22'nin 20 kontrolü ve gerçek 1366/1440/1920 ekran kanıtı gerekir.
4. Ara Mac kurulumu yok. GitHub ayrı dalda artımlı commit ve beklenen SHA ile ref güncellemesi; her paket regresyon, lint, build, HTTP, mümkün olduğunda CI. CI kurulumu ve gerçek sonuç ayrı kanıttır; tam repo çalıştırılamıyorsa NOT_RUN. Son toplu kurulum ayrı yedek ve geri dönüş provasıyla yapılır.
5. Her teslimde kaynak SHA, MD devir, test çıktısı, açıklar ve gerçek ekran/karşılaştırma; tamamlanan hedef sayısı yalnız kabul kanıtıyla artar. Tahmini takvim gerçek kabul hızına göre yeniden hesaplanır, sohbet dışı otomatik kod geliştirme vaat edilmez.

## B01 ortak altyapı ilk teslim

9 gerçek mevcut rota kaynak düzeyinde ortak liste ve tam CSV motoruna bağlandı: Depolar (/depolar), Teklifler (/teklifler), Satış iadeleri (/iadeler), Döviz banka hareketleri (/doviz), Giderler (/giderler), Çek/senet (/cek-senet), Sabit kıymetler (/sabit-kiymet), Yevmiye (/muhasebe/yevmiye), Hesap planı (/muhasebe/hesap-plani). RecordScreen kullanan diğer ekranlarda genişlik/sıra/gizle/sabitle, kayıtlı görünüm ve satır çift tıklama ortaklaştırıldı; kapsam dışı özel ekranlar ayrı. DBS rehberi seçili müşteri hesabı ile sınırlandı. Yeni ekran veya kesin kabul sayısı değildir. 7/7 hedefli Node testi, 13/13 dosya blob SHA karşılaştırması; gerçek 2200 kayıt SQLite sorgusu/aktarımı. Tam React, HTTP, build, lint, migration, Panorama görseli NOT_RUN. Node 22.16.0 hedefli test; tam kabul için 22.22+ gereklidir.

## 446 hedefin 32 modül paketine ayrılması

Kaynak: PANORAMA_TOPLU_IS_LISTESI.md, 446 benzersiz ID, 18 modül. Paketler dengeli 10–20 hedef; 10 altı yok. Mevcut eski rota eşleşmeleri ve 50 kısmi hedef yeni tam kabul değildir. Paket durumları AÇIK; ilk iş B01 ortak katman, sonraki somut paket T01 ve T02, bağımlı satış/finans çalışmalarının devamı.

| Paket | Modül | Hedef | Katalog ID | Kabul |
|---|---|---:|---|---|
| T01 | Organizasyon | 17 | ORG-001, ORG-002, ORG-003, ORG-004, ORG-005, ORG-006, ORG-007, ORG-008, ORG-009, ORG-010, ORG-011, ORG-012, ORG-013, ORG-014, ORG-015, ORG-016, ORG-017 | AÇIK |
| T02 | Ürünler | 15 | URN-001, URN-002, URN-003, URN-004, URN-005, URN-006, URN-007, URN-008, URN-009, URN-010, URN-011, URN-012, URN-013, URN-014, URN-015 | AÇIK |
| T03 | Ürünler | 15 | URN-016, URN-017, URN-018, URN-019, URN-020, URN-021, URN-022, URN-023, URN-024, URN-025, URN-026, URN-027, URN-028, URN-029, URN-030 | AÇIK |
| T04 | Ürünler | 15 | URN-031, URN-032, URN-033, URN-034, URN-035, URN-036, URN-037, URN-038, URN-039, URN-040, URN-041, URN-042, URN-043, URN-044, URN-045 | AÇIK |
| T05 | Müşteriler ve cariler | 14 | CRM-001, CRM-002, CRM-003, CRM-004, CRM-005, CRM-006, CRM-007, CRM-008, CRM-009, CRM-010, CRM-011, CRM-012, CRM-013, CRM-014 | AÇIK |
| T06 | Müşteriler ve cariler | 14 | CRM-015, CRM-016, CRM-017, CRM-018, CRM-019, CRM-020, CRM-021, CRM-022, CRM-023, CRM-024, CRM-025, CRM-026, CRM-027, CRM-028 | AÇIK |
| T07 | Müşteriler ve cariler | 15 | CRM-029, CRM-030, CRM-031, CRM-032, CRM-033, CRM-034, CRM-035, CRM-036, CRM-037, CRM-038, CRM-039, CRM-040, CRM-041, CRM-042, CRM-043 | AÇIK |
| T08 | Satış organizasyonu | 20 | ORS-001, ORS-002, ORS-003, ORS-004, ORS-005, ORS-006, ORS-007, ORS-008, ORS-009, ORS-010, ORS-011, ORS-012, ORS-013, ORS-014, ORS-015, ORS-016, ORS-017, ORS-018, ORS-019, ORS-020 | AÇIK |
| T09 | Fiyat, iskonto ve kampanya | 10 | KMP-001, KMP-002, KMP-003, KMP-004, KMP-005, KMP-006, KMP-007, KMP-008, KMP-009, KMP-010 | AÇIK |
| T10 | Fiyat, iskonto ve kampanya | 11 | KMP-011, KMP-012, KMP-013, KMP-014, KMP-015, KMP-016, KMP-017, KMP-018, KMP-019, KMP-020, KMP-021 | AÇIK |
| T11 | Satış | 12 | SAT-001, SAT-002, SAT-003, SAT-004, SAT-005, SAT-006, SAT-007, SAT-008, SAT-009, SAT-010, SAT-011, SAT-012 | AÇIK |
| T12 | Satış | 12 | SAT-013, SAT-014, SAT-015, SAT-016, SAT-017, SAT-018, SAT-019, SAT-020, SAT-021, SAT-022, SAT-023, SAT-024 | AÇIK |
| T13 | Stok ve depo | 12 | DEP-001, DEP-002, DEP-003, DEP-004, DEP-005, DEP-006, DEP-007, DEP-008, DEP-009, DEP-010, DEP-011, DEP-012 | AÇIK |
| T14 | Stok ve depo | 13 | DEP-013, DEP-014, DEP-015, DEP-016, DEP-017, DEP-018, DEP-019, DEP-020, DEP-021, DEP-022, DEP-023, DEP-024, DEP-025 | AÇIK |
| T15 | Lojistik ve dağıtım | 11 | LOJ-001, LOJ-002, LOJ-003, LOJ-004, LOJ-005, LOJ-006, LOJ-007, LOJ-008, LOJ-009, LOJ-010, LOJ-011 | AÇIK |
| T16 | Lojistik ve dağıtım | 12 | LOJ-012, LOJ-013, LOJ-014, LOJ-015, LOJ-016, LOJ-017, LOJ-018, LOJ-019, LOJ-020, LOJ-021, LOJ-022, LOJ-023 | AÇIK |
| T17 | Satın alma | 18 | ALI-001, ALI-002, ALI-003, ALI-004, ALI-005, ALI-006, ALI-007, ALI-008, ALI-009, ALI-010, ALI-011, ALI-012, ALI-013, ALI-014, ALI-015, ALI-016, ALI-017, ALI-018 | AÇIK |
| T18 | Finans | 16 | FIN-001, FIN-002, FIN-003, FIN-004, FIN-005, FIN-006, FIN-007, FIN-008, FIN-009, FIN-010, FIN-011, FIN-012, FIN-013, FIN-014, FIN-015, FIN-016 | AÇIK |
| T19 | Finans | 16 | FIN-017, FIN-018, FIN-019, FIN-020, FIN-021, FIN-022, FIN-023, FIN-024, FIN-025, FIN-026, FIN-027, FIN-028, FIN-029, FIN-030, FIN-031, FIN-032 | AÇIK |
| T20 | Muhasebe | 12 | MUH-001, MUH-002, MUH-003, MUH-004, MUH-005, MUH-006, MUH-007, MUH-008, MUH-009, MUH-010, MUH-011, MUH-012 | AÇIK |
| T21 | Muhasebe | 13 | MUH-013, MUH-014, MUH-015, MUH-016, MUH-017, MUH-018, MUH-019, MUH-020, MUH-021, MUH-022, MUH-023, MUH-024, MUH-025 | AÇIK |
| T22 | Üretim ve maliyet | 17 | URT-001, URT-002, URT-003, URT-004, URT-005, URT-006, URT-007, URT-008, URT-009, URT-010, URT-011, URT-012, URT-013, URT-014, URT-015, URT-016, URT-017 | AÇIK |
| T23 | Bütçe ve harcama | 12 | BTC-001, BTC-002, BTC-003, BTC-004, BTC-005, BTC-006, BTC-007, BTC-008, BTC-009, BTC-010, BTC-011, BTC-012 | AÇIK |
| T24 | E-dönüşüm | 12 | EDO-001, EDO-002, EDO-003, EDO-004, EDO-005, EDO-006, EDO-007, EDO-008, EDO-009, EDO-010, EDO-011, EDO-012 | AÇIK |
| T25 | İş akışı | 10 | ISA-001, ISA-002, ISA-003, ISA-004, ISA-005, ISA-006, ISA-007, ISA-008, ISA-009, ISA-010 | AÇIK |
| T26 | Raporlama ve sistem | 15 | SYS-001, SYS-002, SYS-003, SYS-004, SYS-005, SYS-006, SYS-007, SYS-008, SYS-009, SYS-010, SYS-011, SYS-012, SYS-013, SYS-014, SYS-015 | AÇIK |
| T27 | Raporlama ve sistem | 15 | SYS-016, SYS-017, SYS-018, SYS-019, SYS-020, SYS-021, SYS-022, SYS-023, SYS-024, SYS-025, SYS-026, SYS-027, SYS-028, SYS-029, SYS-030 | AÇIK |
| T28 | Raporlama ve sistem | 15 | SYS-031, SYS-032, SYS-033, SYS-034, SYS-035, SYS-036, SYS-037, SYS-038, SYS-039, SYS-040, SYS-041, SYS-042, SYS-043, SYS-044, SYS-045 | AÇIK |
| T29 | Raporlama ve sistem | 16 | SYS-046, SYS-047, SYS-048, SYS-049, SYS-050, SYS-051, SYS-052, SYS-053, SYS-054, SYS-055, SYS-056, SYS-057, SYS-058, SYS-059, SYS-060, SYS-061 | AÇIK |
| T30 | Mobil saha satış | 10 | MOB-001, MOB-002, MOB-003, MOB-004, MOB-005, MOB-006, MOB-007, MOB-008, MOB-009, MOB-010 | AÇIK |
| T31 | Mobil saha satış | 11 | MOB-011, MOB-012, MOB-013, MOB-014, MOB-015, MOB-016, MOB-017, MOB-018, MOB-019, MOB-020, MOB-021 | AÇIK |
| T32 | Yardımcı pencereler | 20 | YRD-001, YRD-002, YRD-003, YRD-004, YRD-005, YRD-006, YRD-007, YRD-008, YRD-009, YRD-010, YRD-011, YRD-012, YRD-013, YRD-014, YRD-015, YRD-016, YRD-017, YRD-018, YRD-019, YRD-020 | AÇIK |

Toplam 32 paket, 446 benzersiz hedef. Son kabul 0/446; yeni geliştirme sayısı tekrar sayılmadı. Gerçek ekran kabulü olmadan TAM yazma.

## B01 — GitHub Actions toplu kabul

CI tanımı commit `94498ea8ebf27e23ee5cc342d8cedf6ebca2a298`, `.github/workflows/panorama-toplu-kabul.yml`. Sadece development/panorama-ilk-toplu kaynak değişiklikleriyle tetiklenen, salt okunur depo erişimli, Ubuntu/Node 22, npm ci ve npm run acceptance; canlı dağıtım ve üretim erişimi yok. Önceki çalışmayı iptal eden concurrency, 25 dakika üst sınır, kabul logu artifact 14 gün. İlk push sorgusunda workflow run dönmedi: CI sonucu NOT_VERIFIED, tam kabul NOT_RUN. İş akışı yapılandırıldı ancak tetiklenme/runner/izinler henüz doğrulanmadı. GitHub Actions kullanımı depo planının runner dakika kotasına tabidir. CI veya gerçek ekran kabulü olmadan TAM yok.

## Panorama B02 — 7 Aralık 2026

Taban: `157b49928b7535ddf6517312e4967260242bc6c5`; onarım: `c4a46e24123406cc0f5f938ea407c738814b05f6`; kaynak: `e6b5d0bacc1dc7290edda1e0dfdd3b65fbdb6353`.

B02: gerçek CI çalıştı, B01 kabul 297/322 PASS, 25 FAIL; lint 5 hata; build ve HTTP PASS. Onarım ve ortak filtre geliştirme commitleri kaydedildi, yeni kabul sonucu bekliyor. Modül paketleri ve kesin kabul politikası değişmez.

## B02 — onarımın gerçek kabul sonucu (7 Aralık 2026)

Onarım commit c4a46e24123406cc0f5f938ea407c738814b05f6: GitHub Actions run 47701697012, job 146246961963. Gerçek job logu doğrulandı: 322 test, 322 PASS, 0 FAIL, 0 SKIP; lint PASS; üretim derlemesi PASS; HTTP 1/1 PASS. 25 önceki test hatası ve 5 lint hatası yeniden çalıştırmada giderilmiş olarak doğrulandı. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47701697012 . Bu sonuç onarım commitine aittir; sonraki 16 profil filtre genişletmesi ve 3 yeni test için aynı PASS iddia edilmez. Yeni kaynak/devir commit 84c55bf1ab8cdfc5d4903866ece7ffabe30cdaeb CI sorgusu: [{"id":47701985417,"status":"in_progress","conclusion":null}]. Görsel kabul NOT_RUN. Ana dal/canlı korunur.

## Panorama B03 / T01 — 7 Aralık 2026

Taban `30b399316f3fe98bc6a7767011b34ca9e12cc00e`; kaynak `9b3494015525e71e8ca7502a8f26ec310a2402d4`.

T01 17 hedef incelendi; 10 kısmi kaynak adayı, 6 mevcut bağlantı, 1 parametre açık. B02 tam teknik PASS 325/325; B03 kabul bekliyor. 32 paket değişmedi; kesin ekran kapanışı yok.

## B03 — gerçek teknik kabul sonucu

Kaynak 9b3494015525e71e8ca7502a8f26ec310a2402d4, GitHub Actions run 47703399125, job 146252321040: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47703399125 . Gerçek job logu doğrulandı: 328/328 yerel test PASS, 0 FAIL, 0 SKIP. Yeni organization.test.js üç testi (279–281) PASS; HTTP kabulü 1/1 PASS ve organizasyon şirket/rol izolasyonu senaryosu logda mevcut. Lint PASS; üretim derlemesi PASS. Önceki 50 doğrudan kısmi + 10 B03 teknik kaynak kapsamı, toplam 60/446 KISMİ; 38/88 ürün/cari korunur. Kesin ekran kabulü 0/446; görsel karşılaştırma NOT_RUN. T01 kapsamı 10 kısmi, 6 mevcut bağlantı, ORG-017 açık; operasyon bağlantıları ve parametre etkileri açık. Canlı/ara kurulum yok.

## Panorama B04 / T02 — 7 Aralık 2026

Taban `3a1f98ccccd2db940b8647bcd54f7069f34efb72`; kaynak `0e4785e0f464711d1634afc37aad192d4c3428a9`.

B04 T02: 15 hedef incelendi, 12 bağımsız ürün paneli ve metadata/distribütör ilişkisi; teknik aday, görsel kabul açık. Önceki sayım korunur. T03 devam.

## B04 — gerçek teknik kabul sonucu

Kaynak 0e4785e0f464711d1634afc37aad192d4c3428a9. GitHub Actions run 47704784706/job 146256717910: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47704784706 . Job tamamlandı, conclusion success. Gerçek log: 331/331 yerel test PASS, 0 FAIL, 0 SKIP; product-identity.test.js 3/3 (285–287) PASS; lint PASS; üretim derlemesi PASS; mevcut HTTP kabulü 1/1 PASS. Yeni ürün kimliği için özel HTTP senaryosu eklenmedi; mevcut regresyon HTTP testidir. Tarayıcı/görsel/Panorama kabulü NOT_RUN. 60/446 genel kısmi, 38/88 paket kısmi, kesin 0; aynı hedefler yeniden sayılmadı. Ana dal ve canlı korunur.

## Panorama B05 / T03 — 7 Aralık 2026

Taban `8abbb5bb5877807094cf25f3fb9975eac27ece1a`; kaynak `9b11b386e07522824443d9bfbc2c67d189a99738`.

B05 T03 15 hedef incelendi; 9 hedef URN-021–029 ortak çalışma alanında kaynak iyileştirmesi; URN-017/020/030 mevcut, 3 açık. Teknik ve görsel kabul ayrı. 32 paket planı korunur.

## B05 — gerçek teknik kabul sonucu (7 Aralık 2026)

Kaynak 9b11b386e07522824443d9bfbc2c67d189a99738, GitHub Actions run 47708028924/job 146266955981: https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708028924 . Gerçek job logu doğrulandı: 334/334 yerel test PASS, 0 FAIL, 0 SKIP. Üç yeni ürün tanımı testi 285–287 PASS. Lint PASS, üretim derlemesi PASS, mevcut HTTP regresyon kabulü 1/1 PASS. Yeni ekrana özel HTTP/tarayıcı senaryosu yok; gerçek ekran ve Panorama karşılaştırması NOT_RUN. Önceki 60/446 genel, 38/88 ürün/cari kısmi sayımı korunur; kesin 0. Ana dal ve canlı veri korunur.


## B06.2 / T04 — 7 Aralık 2026
Kaynak 89c707091e08330a416ec99e1273b5e020102a74. /urunler mevcut rota 15 sekmeli çalışma alanına genişletildi. URN-031–045 katalog referansları incelendi; 13 resmi eşleşme doğrulanamadı, 041/042 Fiyat.html bağlantısı kayıtlı, dış sayfa ve gerçek ekran görseli bu tur doğrulanmadı. Barkod/ambalaj/fiyat/hareket/muadil mevcut ürün panelleri, tür bazlı depozito/karma koli/paket/hizmet/demirbaş/rakip listeleri, fiziksel özellikler, toplu sınıflandırma ve stok incelemesi. Tür kapsamı sunucu ve CSV'de admin ve izinli tür listesi ile sabit. CSV ürün kartı, alt kayıt satırları değil. Dinamik özellik, alt kayıt genel listesi, ana ürün depozito ilişkisi sorgusu ve tam raporlar açık. Yeni SQLite test ve teknik CI NOT_RUN; beklenen 337. Görsel/üç çözünürlük NOT_RUN. Önceki 336/336 gerçek kabul https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47708875989 . Şema 053, migration yok. 60/446 önceki kısmi ve kesin 0 değişmedi. Main ve canlı korunur. Kanıt audit/evidence/PANORAMA_B06_2_TEST.md.
