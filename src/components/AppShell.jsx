import { useEffect, useState } from "react";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, ClipboardList, Users, Package, Boxes, ShoppingCart, FileText, Wallet, LogOut,
  Truck, ReceiptText, Landmark, ScrollText, Scale, BookOpen, ListTree, List,
  PanelLeft, Menu, ChevronRight, FileSignature, PackageCheck, RotateCcw, Receipt,
  FileCheck2, Settings2, Building2,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/AuthContext";
import { canOpen } from "@/lib/permissions";
import { cn } from "@/lib/utils";

const GROUPS = [
  { title: null, items: [{ to: "/", label: "Çalışma alanı", icon: LayoutDashboard },
    { to: "/raporlar", label: "Finansal raporlar", icon: Scale },
    { to: "/satis-analizi", label: "Satış analizi", icon: Scale },
    { to: "/temsilci-performans", label: "Temsilci hedef ve prim", icon: Users },
    { to: "/alacak-risk", label: "Alacak ve risk merkezi", icon: Wallet },
    { to: "/mutabakat", label: "Banka mutabakatı", icon: Landmark },
    { to: "/denetim", label: "Denetim kaydı", icon: List },
    { to: "/uretim", label: "Üretim", icon: Building2 },
    { to: "/uretim-maliyet", label: "Üretim maliyet merkezi", icon: Scale },
    { to: "/kapasite", label: "İş merkezi kapasitesi", icon: Building2 },
    { to: "/crm", label: "Satış fırsatları", icon: Users },
    { to: "/projeler", label: "Projeler ve hakediş", icon: ClipboardList },
    { to: "/bayi", label: "Bayi portalı", icon: ShoppingCart },
    { to: "/bayi-ayarlari", label: "Bayi ayarları", icon: Settings2 },
    { to: "/pos", label: "Tezgâh siparişi", icon: ShoppingCart },
    { to: "/calisma-alani", label: "Çalışma alanı tasarımı", icon: Settings2 },
    { to: "/ik", label: "İnsan kaynakları", icon: Users },
    { to: "/pazaryeri", label: "Pazaryeri aktarımı", icon: ShoppingCart },
    { to: "/yonetim", label: "Yönetim", icon: Settings2 },
    { to: "/kullanicilar", label: "Kullanıcı ve rol yönetimi", icon: Users },
    { to: "/profil", label: "Profil ve MFA", icon: Users },
  ] },
  {
    title: "Organizasyon",
    items: [{to:"/organizasyon",label:"Organizasyon kartları",icon:Building2}],
  },
  {
    title: "Satış",
    items: [
      { to: "/cariler", label: "Cariler", icon: Users },
      { to: "/urunler", label: "Ürünler", icon: Package },
      { to: "/urun-tanimlari", label: "Ürün grupları ve tanımlar", icon: ListTree },
      { to: "/tanimlar", label: "Ana veri tanımları", icon: ListTree },
      { to: "/stok", label: "Stok", icon: Boxes },
      { to: "/stok-planlama", label: "Stok ve ikmal planlama", icon: Boxes },
      { to: "/depo-barkod", label: "Depo barkod sorgusu", icon: Boxes },
      { to: "/stok-sayim", label: "Stok sayım ve fark onayı", icon: ClipboardList },
      { to: "/depolar", label: "Depolar", icon: Package },
      { to: "/raf-lokasyon", label: "Depo rafları", icon: Boxes },
      { to: "/toplama", label: "Toplama ve paketleme", icon: PackageCheck },
      { to: "/depo-transfer", label: "Lot transferleri", icon: PackageCheck },
      { to: "/teklifler", label: "Teklifler", icon: FileSignature },
      { to: "/siparisler", label: "Siparişler", icon: ShoppingCart },
      { to: "/irsaliye", label: "İrsaliyeler", icon: PackageCheck },
      { to: "/arac-yukleme", label: "Araç yükleme", icon: Truck },
      { to: "/araclar", label: "Araç kartları", icon: Truck },
      { to: "/suruculer", label: "Şoför kartları", icon: Users },
      { to: "/dagitim-rutlari", label: "Dağıtım rotaları", icon: Truck },
      { to: "/dagitim-rut-duraklari", label: "Rota durakları", icon: Truck },
      { to: "/faturalar", label: "Faturalar", icon: FileText },
      { to: "/iadeler", label: "Satış iadeleri", icon: RotateCcw },
      { to: "/depozito-iade", label: "Depozito İade", icon: RotateCcw },
      { to: "/tahsilatlar", label: "Tahsilatlar", icon: Wallet },
    ],
  },
  {
    title: "Satın alma",
    admin: true,
    items: [
      { to: "/satin-alma", label: "Alış siparişleri", icon: Truck },
      { to: "/tedarik-merkezi", label: "Tedarik ve borç merkezi", icon: Truck },
      { to: "/teslim-performansi", label: "Teslim performansı", icon: Truck },
      { to: "/tedarikci-teklifleri", label: "Tedarikçi teklifleri", icon: FileSignature },
      { to: "/satin-alma/faturalar", label: "Alış faturaları", icon: ReceiptText },
      { to: "/satin-alma/iadeler", label: "Alış iadeleri", icon: ReceiptText },
    ],
  },
  {
    title: "Finans",
    admin: true,
    items: [
      { to: "/butce-kontrol", label: "Bütçe ve mali kontrol", icon: Wallet },
      { to: "/nakit-planlama", label: "Nakit akış planlama", icon: Wallet },
      { to: "/kasa", label: "Kasa & Banka", icon: Landmark },
      { to: "/doviz", label: "Döviz hareketleri", icon: Landmark },
      { to: "/giderler", label: "Giderler", icon: Receipt },
      { to: "/cek-senet", label: "Çek & Senet", icon: ScrollText },
      { to: "/sabit-kiymet", label: "Sabit kıymetler", icon: Building2 },
      { to: "/amortisman-cetveli", label: "Amortisman cetveli", icon: Building2 },
    ],
  },
  {
    title: "Muhasebe",
    admin: true,
    items: [
      { to: "/muhasebe", label: "Mizan", icon: Scale },
      { to: "/muhasebe/yevmiye", label: "Yevmiye", icon: BookOpen },
      { to: "/muhasebe/hesap-plani", label: "Hesap planı", icon: ListTree },
      { to: "/muhasebe/muavin", label: "Muavin", icon: List },
      { to: "/muhasebe/doviz-degerleme", label: "Döviz değerleme", icon: List },
      { to: "/muhasebe/kdv-kapanisi", label: "KDV kapanışı", icon: List },
    ],
  },
  {
    title: "e-Dönüşüm",
    admin: true,
    items: [
      { to: "/e-donusum", label: "e-Belgeler", icon: FileCheck2 },
      { to: "/e-donusum/ayarlar", label: "e-Dönüşüm ayarları", icon: Settings2 },
    ],
  },
];

function Brand({ collapsed }) {
  return (
    <div className={cn("flex h-11 items-center gap-2 border-b border-sidebar-border px-3", collapsed && "justify-center px-0")}>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary font-mono text-[12px] font-semibold text-primary-foreground">E</span>
      {!collapsed && <span className="text-[15px] font-semibold tracking-tight text-foreground">EFE ERP</span>}
    </div>
  );
}

function NavList({ groups, collapsed, path, onNavigate }) {
  return (
    <nav className="flex-1 overflow-y-auto px-2 py-2">
      {groups.map((g) => (
        <div key={g.title || "main"} className={g.title ? "mt-4 first:mt-0" : ""}>
          {g.title && !collapsed && (
            <p className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{g.title}</p>
          )}
          {g.title && collapsed && <div className="mx-2 mb-1.5 border-t border-sidebar-border" />}
          <div className="space-y-0.5">
            {g.items.map((n) => {
              const active = path === n.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={onNavigate}
                  title={collapsed ? n.label : undefined}
                  className={cn(
                    "relative flex h-8 items-center gap-2.5 rounded px-2.5 text-[13px] transition-colors",
                    active
                      ? "border border-sidebar-border bg-card font-semibold text-primary"
                      : "border border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                    collapsed && "justify-center px-0"
                  )}
                >
                  {active && <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r bg-primary" />}
                  <n.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {!collapsed && <span className="truncate">{n.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function UserRow({ user, collapsed, onLogout }) {
  const initials = (user?.full_name || user?.email || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
  return (
    <div className="border-t border-sidebar-border p-2">
      {!collapsed && (
        <div className="flex items-center gap-2 px-1.5 py-1.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">{initials}</span>
          <span className="truncate text-[12px] text-muted-foreground">{user?.full_name || user?.email}</span>
        </div>
      )}
      <button
        onClick={() => onLogout()}
        title="Çıkış"
        className={cn(
          "flex h-8 w-full items-center gap-2.5 rounded px-2.5 text-[13px] text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
          collapsed && "justify-center px-0"
        )}
      >
        <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        {!collapsed && "Çıkış"}
      </button>
    </div>
  );
}

export default function AppShell({ children }) {
  const { logout, user } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("bayierp:sidebar") === "1");
    } catch {
      /* yoksay */
    }
  }, []);

  function toggle() {
    setCollapsed((c) => {
      try {
        localStorage.setItem("bayierp:sidebar", c ? "0" : "1");
      } catch {
        /* yoksay */
      }
      return !c;
    });
  }

  const density = user?.density ?? "comfortable";
  const groups = GROUPS.map(g => ({ ...g, items: g.items.filter(i => canOpen(user, i.to)) })).filter(g => g.items.length);
  const flat = groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const current = flat.find((i) => i.to === path) || flat.find((i) => i.to !== "/" && path.startsWith(i.to)) || { label: "", group: null };

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex",
          collapsed ? "w-14" : "w-56"
        )}
      >
        <Brand collapsed={collapsed} />
        <NavList groups={groups} collapsed={collapsed} path={path} />
        <UserRow user={user} collapsed={collapsed} onLogout={logout} />
      </aside>

      <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200", collapsed ? "md:pl-14" : "md:pl-56")}>
        <header className="sticky top-0 z-20 flex h-11 items-center gap-2 border-b border-border bg-card px-3">
          <button
            onClick={toggle}
            aria-label="Menüyü daralt"
            className="hidden h-7 w-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:flex"
          >
            <PanelLeft className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button aria-label="Menü" className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-accent md:hidden">
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-64 flex-col border-sidebar-border bg-sidebar p-0">
              <Brand collapsed={false} />
              <NavList groups={groups} path={path} onNavigate={() => setMobileOpen(false)} />
              <UserRow user={user} onLogout={logout} />
            </SheetContent>
          </Sheet>

          <div className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">
            {current.group && (
              <>
                <span className="hidden sm:inline">{current.group}</span>
                <ChevronRight className="hidden h-3 w-3 sm:inline" />
              </>
            )}
            <span className="truncate font-medium text-foreground">{current.label}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-[12px] text-muted-foreground sm:block">{user?.full_name || user?.email}</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              {(user?.full_name || user?.email || "?").trim().slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className={density === "compact" ? "flex-1 p-2 md:p-3" : "flex-1 p-3 md:p-6"} data-density={density}>{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}