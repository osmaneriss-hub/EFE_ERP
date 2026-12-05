const scenarioControl = document.querySelector('#scenario');
const given = new URL(location.href).searchParams.get('durum');
const available = Array.from(scenarioControl.options, option => option.value);
const notices = {
  'Boş liste': 'Filtrelere uyan kayıt bulunamadı.',
  'Yeni kayıt': 'Yeni kayıt. Alanları doldurun.',
  'Salt okunur': 'Kayıt inceleme modunda.',
  'Onay bekliyor': 'Kayıt bağımsız onay bekliyor.',
  'Onaylandı': 'Onay kararı kayıt geçmişine işlendi.',
  'Reddedildi': 'Kayıt revizyon için geri gönderildi.',
  'İptal edildi': 'Kayıt ve iptal bağlantıları salt okunur.',
  'Kilitli dönem': 'Kilitli dönemde yazma işlemleri kapalı.',
  'Yetkisiz': 'Bu işlem için gerekli yetki bulunmuyor.',
  'Doğrulama hatası': 'Kaydetmeden önce işaretli alanı kontrol edin.',
  'Yükleniyor': 'Kayıtlar yükleniyor…',
  'Büyük veri': 'Sayfalı sonuç. Filtreler ve dışa aktarma kapsamı korunur.',
  'Kısmi sevk': '12 birim sipariş · 8 sevk · 4 açık.',
  'Kısmi tahsilat': '2.400,00 TL belge · 1.000,00 TL tahsil · 1.400,00 TL açık.',
  'İade': 'İade satırları orijinal fatura ve kalan iade miktarıyla bağlı.',
  'Promosyon': 'Promosyon satırı kampanya kodu ve gerekçe ile gösterilir.',
  'Çevrimdışı': 'Çevrimdışı · kayıt yerel gönderim kuyruğunda.',
  'Senkron bekliyor': 'Kayıt gönderimi bağlantı bekliyor.',
  'Senkron tamamlandı': 'Örnek senkron durumu · kayıt ilişkilendirildi.',
  'Senkron çakışması': 'Sunucudaki kayıt değişti. Çakışmayı inceleyin.'
};
if (available.includes(given)) scenarioControl.value = given;

function applyState() {
  const state = scenarioControl.value;
  const banner = document.querySelector('#message');
  const empty = ['Boş liste', 'Yükleniyor', 'Yeni kayıt'].includes(state);
  const locked = ['Salt okunur', 'Onaylandı', 'Reddedildi', 'İptal edildi', 'Kilitli dönem', 'Yetkisiz'].includes(state);
  banner.hidden = !notices[state];
  banner.textContent = notices[state] || '';
  document.querySelectorAll('tbody tr').forEach(row => row.hidden = empty);
  document.querySelectorAll('[data-states]').forEach(button => {
    const enabled = JSON.parse(button.dataset.states);
    const effective = ['Normal satış', 'Kısmi sevk', 'Kısmi tahsilat', 'İade', 'Promosyon', 'Doğrulama hatası', 'Çevrimdışı'].includes(state) ? 'Düzenleme' : state;
    button.disabled = !enabled.includes(effective);
  });
  document.querySelectorAll('.fields input, .fields select').forEach(field => {
    field.disabled = locked;
    field.setAttribute('aria-invalid', 'false');
  });
  if (state === 'Doğrulama hatası') document.querySelector('.fields input')?.setAttribute('aria-invalid', 'true');
  document.querySelector('#records').textContent = empty ? '0 örnek kayıt' : state === 'Büyük veri' ? 'Örnek sayfa 1 · toplam 100.000' : 'Sentetik kayıtlar';
}
scenarioControl.addEventListener('change', applyState);
applyState();
