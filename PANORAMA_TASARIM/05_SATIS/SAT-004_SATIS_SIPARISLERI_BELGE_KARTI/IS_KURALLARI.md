# SAT-004 · Satış siparişleri belge kartı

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
- **şube** · Girilen tahsilatın tipine göre şube değeri girilmiş ise şube bilgisini gösterir.
- **satış temsilcisi** · Siparişin hangi satış temsilcisi tarafından girildiğini gösteren alandır. Yukarıda seçilen müşteri bir temsilcisinin rutuna bağlı ise müşteri seçiminden sonra Satış Temsilcisi otomatik olarak gelir. Zorunlu bir alandır.
- **işlem saati** · Siparişin kaydedildiği saat bilgisini gösterir. Bu alan pasiftir değiştirilemez.
- **vade günü** · Belgenin vade günü değerinin girildiği alandır. Zorunlu bir alandır.
- **vade tarihi** · Girilen tahsilatın Vade tarihi değerini gösterir.
- **sevk tarihi** · Siparişteki ürünlerin sevk edileceği tarih bilgisi girilir.
- **satış tipi** · Toptan Satış mı Parakende satış mı bilgisinin tutulduğu alandır.
- **Döviz kuru** · Seçilen Döviz Tipine ait döviz kuru seçilir.
- **Özel kod** · Listelenen ürünlerin Özel Kod değerini gösterir.
- **banka** · Girilen tahsilatın tipine göre banka değeri girilmiş ise banka bilgisini gösterir.
- **ödeme planı** · Eğer sabit vade kullanılmıyor ise Ödeme Planında seçmiş olduğumuz değer Vade Günü alanına atılır.
