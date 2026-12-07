export const roleProfiles = {
  admin: { label:"Sistem yönetimi", layout:"admin", permissions:["*"] },
  employee: { label:"Satış", layout:"sales", permissions:["catalog:read","orders:own","orders:create","crm:read","crm:write","pos:order","pos:checkout"] },
  executive: { label:"Üst yönetim", layout:"executive", permissions:["budget:read","budget:approve","finance:plan:read","production:cost:read","dashboard:read","reports:read","orders:read","invoices:read","ledger:read","cash:read","catalog:read"] },
  accounting: { label:"Muhasebe", layout:"accounting", permissions:["budget:read","budget:classify","production:cost:read","catalog:read","ledger:read","ledger:write","invoices:read","invoices:post","dispatch:read","sales:refund","pos:refund","projects:read","reports:read","edoc:read","edoc:write","assets:read","assets:write"] },
  finance: { label:"Finans", layout:"finance", permissions:["budget:read","budget:write","budget:classify","finance:plan:read","production:cost:read","catalog:read","invoices:read","cash:read","cash:write","reports:read","collections:read","collections:write","purchase:pay","purchase:read","projects:read","projects:approve"] },
  operator: { label:"Üretim operatörü", layout:"touch", permissions:["production:own","production:work"] },
  planning: { label:"Üretim planlama", layout:"planning", permissions:["production:cost:read","production:read","production:plan","production:quality","catalog:read","warehouse:read","inventory:plan:read"] },
  warehouse: { label:"Depo", layout:"touch", permissions:["warehouse:read","warehouse:write","inventory:count:read","inventory:count:write","dispatch:read","dispatch:write","catalog:read"] },
  sales: { label:"Satış temsilcisi", layout:"sales", permissions:["catalog:read","orders:own","orders:create","crm:read","crm:write","pos:order","pos:checkout"] },
  sales_manager: { label:"Satış yönetimi", layout:"sales-management", permissions:["catalog:read","orders:read","orders:create","orders:approve","quotes:read","quotes:write","invoices:read","reports:read","crm:read","crm:write","marketplace:read","marketplace:import","projects:read","projects:write"] },
  procurement: { label:"Satın alma", layout:"procurement", permissions:["catalog:read","purchase:read","purchase:create","inventory:plan:read"] },
  hr: { label:"İnsan kaynakları", layout:"hr", permissions:["hr:read","hr:write","hr:approve","hr:payroll"] },
  dealer: { label:"Bayi", layout:"dealer", permissions:["dealer:order"] },
  service: { label:"Teknik servis", layout:"service", permissions:[] },
  audit: { label:"Denetim", layout:"audit", permissions:["budget:read","finance:plan:read","production:cost:read","ledger:read","reports:read","audit:read","invoices:read","cash:read"] },
};

export function permits(user, ...permissions) {
  const allowed = roleProfiles[user?.role]?.permissions ?? [];
  return allowed.includes("*") || permissions.some(permission => allowed.includes(permission));
}

export const routePermissions = {
  "/urun-tanimlari":"system:admin", "/organizasyon":"system:admin", "/tanimlar":"system:admin", "/cariler":"catalog:read", "/urunler":["catalog:read","products:read"], "/stok":"warehouse:read", "/depo-barkod":"warehouse:read", "/stok-sayim":"inventory:count:read", "/stok-planlama":"inventory:plan:read",
  "/depolar":"warehouse:read", "/araclar":"system:admin", "/suruculer":"system:admin", "/dagitim-rutlari":"system:admin", "/dagitim-rut-duraklari":"system:admin", "/siparisler":["orders:read","orders:own"], "/teklifler":"quotes:read",
  "/irsaliye":"dispatch:read", "/arac-yukleme":"dispatch:read", "/faturalar":"invoices:read", "/iadeler":"invoices:read", "/depozito-iade":"system:admin",
  "/tahsilatlar":"collections:read", "/satin-alma":"purchase:read", "/tedarik-merkezi":"purchase:read", "/teslim-performansi":"purchase:read", "/tedarikci-teklifleri":"purchase:read", "/satin-alma/faturalar":"purchase:read", "/satin-alma/iadeler":"purchase:read",
  "/butce-kontrol":"budget:read", "/nakit-planlama":"finance:plan:read", "/kasa":"cash:read", "/doviz":"cash:read", "/giderler":"cash:read", "/cek-senet":"cash:read", "/sabit-kiymet":"assets:read", "/amortisman-cetveli":"assets:read",
  "/muhasebe":"ledger:read", "/muhasebe/yevmiye":"ledger:read", "/muhasebe/doviz-degerleme":"ledger:read", "/muhasebe/kdv-kapanisi":"ledger:read", "/muhasebe/muavin":"ledger:read",
  "/muhasebe/hesap-plani":"ledger:read", "/e-donusum":"edoc:read", "/e-donusum/ayarlar":"edoc:read",
  "/raporlar":"reports:read", "/denetim":"audit:read", "/mutabakat":"cash:read",
  "/uretim-maliyet":"production:cost:read", "/uretim":["production:read","production:own"], "/depo-transfer":"warehouse:read",
  "/crm":"crm:read", "/projeler":"projects:read", "/bayi":"dealer:order",
  "/bayi-ayarlari":"system:admin", "/pos":["pos:order","pos:refund"],
  "/raf-lokasyon":"warehouse:read",
  "/kapasite":"production:plan", "/kullanicilar":"system:admin", "/toplama":"dispatch:read", "/ik":"hr:read", "/pazaryeri":"marketplace:read",
  "/yonetim":"system:admin", "/calisma-alani":"system:admin", "/satis-analizi":"reports:read", "/temsilci-performans":"reports:read", "/alacak-risk":"reports:read",
};

export const recordPermissions = {
  OrganizationUnit:"system:admin", CatalogDefinition:"system:admin", Vehicle:["system:admin","dispatch:read"], VehicleReturnCheck:"dispatch:read", Driver:["system:admin","dispatch:read","hr:read"], DistributionRoute:["system:admin","dispatch:read"], DistributionRouteStop:"system:admin", PartyAddress:"system:admin", ProductBarcode:"system:admin", ProductUnit:"system:admin", ProductPrice:"system:admin", ProductAlternative:"system:admin", ProductComposition:"system:admin", ProductAttributeDefinition:"system:admin", ProductAttributeValue:"system:admin", ProductStockReport:"system:admin", ProductMovementReport:"system:admin", ProductPeriodReport:"system:admin", ProductInvoiceSummaryReport:"system:admin", ProductInvoiceLineReport:"system:admin", ProductPartyPerformanceReport:"system:admin", ProductRepresentativePerformanceReport:"system:admin", ProductSalesPeriodReport:"system:admin", Party:"catalog:read", Product:["catalog:read","products:read"],
  Warehouse:"warehouse:read", StockMovement:"warehouse:read", DeliveryNote:"dispatch:read", Personnel:"hr:read",
  SalesOrder:["orders:read","orders:own"], Quote:"quotes:read",
  SalesInvoice:"invoices:read", SalesReturn:"invoices:read", Collection:"collections:read",
  PurchaseOrder:"purchase:read", PurchaseInvoice:"purchase:read", PurchaseReturn:"purchase:read", Account:"ledger:read",
  JournalEntry:"ledger:read", CashAccount:"cash:read", CashMovement:"cash:read", ForeignMovement:"cash:read", ForeignValuationBatch:"ledger:read", Cheque:"cash:read",
  CostCenter:["budget:read","cash:write"], Expense:"cash:read", FixedAsset:"assets:read", AssetSchedule:"assets:read", EDocument:"edoc:read", ETransformSettings:"edoc:read",
  Project:"projects:read", WarehouseLocation:"warehouse:read", BankStatementLine:"cash:read",
};

export function canOpen(user, path) {
  if (path === "/" || path === "/profil") return Boolean(user);
  const rule = routePermissions[path] ?? (path.startsWith("/cariler/") ? "ledger:read" : null);
  return rule ? permits(user, ...[rule].flat()) : false;
}
