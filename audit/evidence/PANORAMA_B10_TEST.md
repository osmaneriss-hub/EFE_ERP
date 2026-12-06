# B10 teknik kabul adayı


## B09 gerçek teknik kabul
Kaynak a4eb5b7cab0effde473601d4d759788487544824; run 47713512914/job 146284451931 https://github.com/osmaneriss-hub/EFE_ERP/actions/runs/47713512914 . Gerçek log 342/342 PASS, 0 FAIL/SKIP; yeni test 293 PASS; lint/build/HTTP 1/1 PASS. Görsel NOT_RUN.


## B10 — ürün fatura performansı (7 Aralık 2026)
Taban b8ef617d2d9823bd782519056ab929e1566a406c. URN-045: iki salt okunur sanal grid, tarih aralığı zorunlu. Ürün bazlı kesinleşmiş satış/alış fatura miktar ve KDV hariç kayıtlı TL tutarları, açıkça kayıtlı line_cost_total ile iade öncesi brüt fark/marj, eksik alan sayısı; cari ve belge anı temsilci adı filtrelenebilen fatura kalemleri. SQL sabit nokta tam sayı toplamları, eksik maliyet/tutar NULL, company/admin, sayfa/sıralama/filtre/tarih dahil tüm CSV. Döviz yeniden çevrilmez. Yalnız güncel posted faturalar; iadeler, iptal/reversal olaylarının dönemsel muhasebesi, kârlılık netleştirmesi, geçersiz tarihli/kalemsiz belgeler kapsam dışı; mevcut ürün özeti kayıp kartı dışlar, kalem listesi gösterir. Temsilci/cari gruplanmış özet değil, filtrelenebilir detay. Net dönem kârı değil. Resmi Panorama ekranı DOĞRULANAMADI, görsel NOT_RUN. Şema 054 aynı; yeni test 343 beklenir, CI NOT_RUN. Main/canlı korunur, ara kurulum yok. 60/446 kısmi, kesin 0 yeniden sayılmadı. Kanıt audit/evidence/PANORAMA_B10_TEST.md.

Yeni regresyon: TL belge karşılığı, kayıtlı temsilci, satış/alış, iptal/dönem dışı hariç, eksik maliyet, rol, şirket ve filtreli CSV. Yeni sonuç henüz yok.
