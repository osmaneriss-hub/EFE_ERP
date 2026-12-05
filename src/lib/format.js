const tl = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
const qtyFmt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 3 });

export const formatTRY = (n) => tl.format(Number(n || 0));
export const formatQty = (n) => qtyFmt.format(Number(n || 0));
export const formatDate = (d) => (d ? d.slice(0, 10).split("-").reverse().join(".") : "-");

export const STATUS_LABEL = {
  fulfilled:"Tamamlandı", reversed: "Ters kaydedildi", awaiting_quality:"Kalite onayı bekliyor",
  pending_approval: "Onay bekliyor", approved: "Onaylı", delivered: "Sevk edildi", partially_delivered:"Kısmen sevk edildi", partially_received:"Kısmen teslim alındı", closed:"Kapatıldı", invoiced: "Faturalandı",
  task_open: "Açık", task_completed: "Tamamlandı",
  visit_planned: "Planlandı", visit_completed: "Gerçekleşti",
  cancelled: "İptal", rejected: "Reddedildi", posted: "Kesinleşti", draft: "Taslak", received: "Mal kabul edildi",
  portfolio: "Portföyde", collected: "Tahsil edildi", endorsed: "Ciro edildi", endorsement_reversed: "Ciro ters kaydı", paid: "Ödendi",
  bounced: "Karşılıksız", sent: "Gönderildi", accepted: "Kabul edildi", converted: "Siparişe dönüştü",
  queued: "Kuyrukta", e_fatura: "e-Fatura", e_arsiv: "e-Arşiv", e_irsaliye: "e-İrsaliye",
};
export const STATUS_STYLE = {
  pending_approval: "bg-amber-100 text-amber-800", approved: "bg-blue-100 text-blue-800",
  delivered: "bg-violet-100 text-violet-800", invoiced: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-zinc-100 text-zinc-600", rejected: "bg-red-100 text-red-700", posted: "bg-emerald-100 text-emerald-800",
  draft: "bg-zinc-100 text-zinc-600", received: "bg-violet-100 text-violet-800",
  portfolio: "bg-amber-100 text-amber-800", collected: "bg-emerald-100 text-emerald-800",
  endorsed: "bg-blue-100 text-blue-800", paid: "bg-emerald-100 text-emerald-800",
  bounced: "bg-red-100 text-red-700", sent: "bg-blue-100 text-blue-800",
  accepted: "bg-emerald-100 text-emerald-800", converted: "bg-purple-100 text-purple-800",
  queued: "bg-amber-100 text-amber-800", e_fatura: "bg-blue-100 text-blue-800",
  e_arsiv: "bg-purple-100 text-purple-800", e_irsaliye: "bg-emerald-100 text-emerald-800",
};
export const SOURCE_LABEL = {
  sales_invoice: "Satış faturası", sales_return: "Satış iadesi", collection: "Tahsilat",
  purchase_invoice: "Alış faturası", purchase_payment: "Tedarikçi ödemesi", cheque: "Çek/senet",
  cash: "Kasa", expense: "Gider", manual: "Manuel", opening: "Açılış",
};
export const ACCOUNT_TYPE_LABEL = {
  asset: "Varlık", liability: "Borç / Kaynak", equity: "Özkaynak", revenue: "Gelir", expense: "Gider",
};
export const MOVEMENT_LABEL = {
  goods_receipt: "Mal kabul", sale_issue: "Satış çıkışı", customer_return_in: "Müşteri iadesi", count_gain: "Sayım fazlası",
  count_loss: "Sayım noksanı", scrap: "İskarta", expiry_destroy: "SKT imha",
};
export const METHOD_LABEL = { cash: "Nakit", bank_transfer: "Havale/EFT", card: "Kredi kartı", cheque: "Çek", note: "Senet" };
export const PARTY_TYPE_LABEL = { customer: "Müşteri", supplier: "Tedarikçi", both: "Müşteri + Tedarikçi" };
export const EXPENSE_CATEGORY_LABEL = {
  rent: "Kira", salary: "Personel", utility: "Elektrik / su / doğalgaz", transport: "Nakliye",
  office: "Ofis", marketing: "Pazarlama", tax: "Vergi / harç", other: "Diğer",
};