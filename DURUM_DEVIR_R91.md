# R91 aday — banka dönem bakiyesi kontrolü

- R90 üzerine kullanıcı tarafından ekstre belgesinden girilen açılış/kapanış, belge referansı ve satır sayısı; ERP hareketleri ve ekstre satırları tarih, yön, tutar ve tekil bağ ile karşılaştırılır.
- Salt okunur TL banka raporu, dönem ve şirket kapsamı, tutar CSV ve sorun tablosu. Manuel ekstre girişinde mükerrer referans engeli.
- Belge doğruluğu veya resmi banka mutabakatı iddiası yok. ERP ilk açılış tarihi ispatlanmadığı için açılış hesaplaması kayıtlı varsayıma dayanır. Kayıt saklayan resmi dönem onayı ve döviz kapsamı yok.
- Bir yeni yerel test ve HTTP rol senaryosu; NOT_RUN. F PARTIAL, şema 043, canlı geçiş yok.
