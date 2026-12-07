# B11.30 — araç dönüş stok mutabakatı

Güncel kaynak SHA: 70d4a1231d962627af6426513149abf070e75dd0

Araç dönüşünde fiziki teslim teyidi sunucu tarafında zorunludur. Dönüş sayımıyla canlı stok lot/seri/SKT/raf/miktar bazında eşleştirilir; değişmiş, bloke veya negatif bakiyeli stok aktarılmaz. Pozitif bakiye ana depoya standart transferle alınır; gerekçe, kullanıcı ve transfer belgeleri kaydedilir. Mükerrer mutabakat engellenir.

CI logunda önceki kaynakta Node modül ayracının önündeki literal `\\n` tespit edildi; kaynakta gerçek satır sonuyla düzeltildi. JSX satır sonu ve test importu da düzeltildi. Negatif bakiye için regresyon testi eklendi. Son SHA için yeni Actions run görünmüyor; son doğrulanabilir run 47903710880 eski SHA ee8042634b810fc642c43a08f7af8f606cb56e01 üzerinde FAIL. Son SHA test/lint/build NOT_RUN; PASS değildir. Panorama görsel kabulü NOT_RUN. Main/canlı/deploy korunur.
