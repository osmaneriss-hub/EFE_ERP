# EFE ERP ortak bileşen kataloğu

Kaynak dalı `development/r87-finance-security` · sabit commit `74af63f32fd770225e3213bbb28c665e8417c290` · R93 `30e03c4`. Tasarım dalı `design/panorama-ekran-katalogu`. Tarih 6 Aralık 2026.

| Bileşen | Sözleşme | Kabul koşulu |
| --- | --- | --- |
| AppShell | Şirket, şube, distribütör, dönem, açık sekmeler, sol menü, arama, bildirim | Geçişte açık ekran ve bağlam korunur. İşlem şirketi sunucuya doğrulatılır. |
| ERPToolbar | Eylem, sıralama, izin ve etkin durumlar | Kilitli dönem ve izin kontrolleri etkileşim öncesi görünür. |
| ERPDataGrid | Kolon kimliği, seçim, sabit kolon, sıralama, toplam ve sayfa | Aktarım ve liste filtre kapsamı uyuşur. |
| ERPFilterPanel | Kriter, operatör, değer, ilişki ve geçerli kapsam | Filtreler arası seçim durumu korunur. |
| ERPMasterForm | Gruplar, alanlar, zorunluluk, veri kaynağı | Kart kodları ve bağlı adlar kapsama göre doğrulanır. |
| ERPDocumentForm | Üç sütun başlık, ürün satırları, kaynak, sonuç | Sevk, fatura ve tahsilat ilişkileri izlenir. |
| ERPReferencePicker | Arama, izinli satır, filtre, çoklu seçim | Dönen kod ve açıklama açan alana bağlanır. |
| ERPDetailTabs | Sekme, parent kaydı, görünüm ve izin | Kayıt bağlamı sekmeler arasında korunur. |
| ERPApprovalPanel | Seviye, karar, açıklama, geçmiş | Yetki ve kayıt sürümü birlikte doğrulanır. |
| ERPAuditHistory | Kullanıcı, zaman, işlem, eski ve yeni değer, gerekçe | Görünürlük role ve şirket kapsamına göre sınırlanır. |
| ERPTotalsPanel | Matrah, vergiler, iskonto, kalan, mutabakat | Hesaplar sabit ondalık aritmetik ve sunucu teyidi ister. |
| ERPStatusBar | Kullanıcı, şirket, dönem, bağlantı, kayıt sayısı | Kayıt ve işlem sonucu görünür geri bildirim sağlar. |

[Ortak stil](18_ORTAK_BILESENLER/prototip.css) · [Durum denetleyicisi](18_ORTAK_BILESENLER/prototip.js) · [JSON şeması](20_TEKNIK_YERLESIMLER/yerlesim.schema.json)
