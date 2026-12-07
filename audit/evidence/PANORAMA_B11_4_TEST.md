# B11.4 — seçilebilir gruplama kabul kaydı

## Kapsam
- Günlük/aylık dönem anahtarı korunur.
- Gruplama: detay, ürün, cari, temsilci, cari×ürün, temsilci×ürün, cari×temsilci.
- Hariç boyutlar "Tüm cariler/temsilciler/ürünler" olarak açıkça gösterilir.
- Grid ve CSV aynı gruplama parametresini taşır.
- Başka entity üzerinde report_group kullanımı reddedilir.

## Önceki kabul
B11.3 commit ee3cf73c96152f0af7e06f14eb89e31423cd46e1; run 47721126608/job 146308797885: 346/346 PASS, lint/build/HTTP PASS.

## Yeni kabul
- [ ] Farklı müşterilerin ürün toplamında birleştirilmesi
- [ ] Cari gruplamasında ürün/temsilci toplu gösterimi
- [ ] Temsilci×ürün gruplamasında carilerin birleştirilmesi
- [ ] Geçersiz grup ve yanlış entity reddi
- [ ] HTTP CSV aynı grup parametresini kullanır
- [ ] Lint/build/HTTP kabulü

B11.4 CI NOT_RUN. Şema 054; migration yok. Görsel kabul ve Panorama 5934 tam eşdeğerliği NOT_RUN/KISMİ.

## Gerçek kabul sonucu
- [x] Ürün grubu farklı müşterileri birleştirir
- [x] Cari gruplamasında ürün/temsilci toplu gösterimi
- [x] Temsilci×ürün gruplamasında carilerin birleştirilmesi
- [x] Geçersiz grup ve yanlış entity reddi
- [x] HTTP CSV aynı grup parametresini taşır
- [x] Lint/build/HTTP kabulü

Run 47721869156 / job 146311124527: 346/346 PASS, 0 FAIL/SKIP; ek HTTP 1/1 PASS; lint/build/HTTP PASS. https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47721869156

Görsel kabul 1366×768, 1440×900, 1920×1080 NOT_RUN. Panorama 5934'ün tüm kriterleri ve Excel (Gruplu) eşdeğerliği KISMİ.
