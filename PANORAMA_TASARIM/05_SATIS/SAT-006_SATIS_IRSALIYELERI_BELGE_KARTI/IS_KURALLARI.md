# SAT-006 · Satış irsaliyeleri belge kartı

- Müşteri seçildiğinde temsilci, fiyat listesi, ödeme tipi, vade, iskonto ve varsayılan adres kurallara göre otomatik doldurulacak.
- Tarih ve vade günü birbirini güncelleyecek.
- Ürün seçildiğinde birim, fiyat, vergi ve stok bilgileri otomatik gelecek.
- Peşin satışta doğrulanmış ödeme ile bağlantılı tahsilat kaydı oluşturulacak. Sadece peşin seçildiği için gerçekleşmemiş tahsilat oluşmayacak.
- Sipariş, irsaliye ve fatura arasında miktar bağlantısı korunacak.
- Kısmi sevk, kısmi faturalama ve kısmi tahsilat desteklenecek.
- Mükerrer stok ve cari hareketi oluşmayacak.
- Mali kayda dönüşmüş belgeler kontrolsüz şekilde silinmeyecek.
- Sipariş, sevkiyat, fatura ve tahsilat arasındaki miktar ve kaynak belge bağlantıları korunur.

## Referans alan açıklamaları

- **Belge kodu** · Belge kaydedildiğinde Panorama tarafından verilen otomatik artışlı numaradır.
- **satış temsilcisi** · İrsaliyenin hangi satış temsilcisi tarafından girildiğini gösteren alandır. Yukarıda seçilen müşteri bir temsilcisinin rutuna bağlı ise müşteri seçiminden sonra Satış Temsilcisi otomatik olarak gelir. Zorunlu bir alandır.
- **Döviz kuru** · Bakiye dövizi alanından farklı bir para birimi seçilmesi durumunda, ilgili para birimi için ilgili işlem tarihine ait Döviz Kuru tanımı var ise otomatik olarak kur değeri gelir, Elle de değer girilebilir.
- **ödeme planı** · Eğer sabit vade kullanılmıyor ise Ödeme Planında seçmiş olduğumuz değer Vade Günü alanına atılır.
