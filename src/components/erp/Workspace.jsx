import {useQuery} from "@tanstack/react-query";
import {getWorkspace} from "@/lib/workspace-fns";
import { Link } from "@tanstack/react-router";
import { ClipboardList, LayoutDashboard, Package, Settings, ShieldCheck, ShoppingCart } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { canOpen, roleProfiles } from "@/lib/permissions";
import DashboardStats from "@/components/DashboardStats";

const work = {
  admin: ["/yonetim","/denetim","/muhasebe","/siparisler"],
  executive: ["/raporlar","/faturalar","/muhasebe","/kasa"],
  accounting: ["/muhasebe/yevmiye","/muhasebe","/muhasebe/muavin","/faturalar","/irsaliye","/sabit-kiymet"],
  finance: ["/kasa","/doviz","/tahsilatlar","/mutabakat","/cek-senet","/raporlar"],
  operator: ["/uretim"],
  planning: ["/uretim","/stok"],
  warehouse: ["/stok","/irsaliye","/depolar","/depo-transfer"],
  sales: ["/siparisler","/crm","/urunler","/cariler","/pos"],
  employee: ["/siparisler","/urunler","/cariler"],
  sales_manager: ["/siparisler","/teklifler","/raporlar","/faturalar"],
  procurement: ["/satin-alma","/satin-alma/faturalar","/urunler"],
  hr: ["/ik"],
  dealer: ["/bayi"],
  service: [],
  audit: ["/denetim","/muhasebe","/muhasebe/yevmiye","/raporlar"],
};
const shortcuts = {
  "/ik":["Personel, puantaj ve izin",ClipboardList],
  "/bayi":["Bayi sipariş portalı",ShoppingCart],"/crm":["Satış fırsatları",ClipboardList],"/pos":["Tezgâh siparişi",ShoppingCart],
  "/uretim":["Üretim iş emirleri",ClipboardList],"/depo-transfer":["Lot transferleri",Package],
  "/stok":["Lot ve stok hareketleri",Package],"/irsaliye":["İrsaliyeler",ClipboardList],"/depolar":["Depolar",Package],
  "/siparisler":["Siparişler",ShoppingCart],"/urunler":["Ürün kataloğu",Package],"/cariler":["Cariler",ClipboardList],
  "/raporlar":["Finansal raporlar",LayoutDashboard],"/faturalar":["Satış faturaları",ClipboardList],
  "/muhasebe":["Mizan",LayoutDashboard],"/muhasebe/yevmiye":["Yevmiye ve fiş girişi",ClipboardList],
  "/muhasebe/muavin":["Muavin",ClipboardList],"/kasa":["Kasa ve banka",LayoutDashboard],"/doviz":["Döviz hareketleri",LayoutDashboard],
  "/tahsilatlar":["Tahsilatlar",ClipboardList],"/mutabakat":["Banka mutabakatı",ShieldCheck],
  "/cek-senet":["Çek ve senet",ClipboardList],"/teklifler":["Teklifler",ClipboardList],
  "/satin-alma":["Alış siparişleri",ShoppingCart],"/satin-alma/faturalar":["Alış faturaları",ClipboardList],
  "/yonetim":["Sistem yönetimi",Settings],"/denetim":["Denetim kaydı",ShieldCheck],"/sabit-kiymet":["Sabit kıymetler",ClipboardList],
};

export default function Workspace() {
  const { user } = useAuth();
  const workspace=useQuery({queryKey:["workspace",user?.id,user?.role],queryFn:()=>getWorkspace(),enabled:Boolean(user)});
  if (!user) return null;
  const profile = roleProfiles[user.role];
  const paths = (workspace.data ?? work[user.role]).filter(path => canOpen(user,path));
  const touch = profile.layout === "touch";
  const accounting = profile.layout === "accounting" || profile.layout === "audit";
  const tiles = touch ? "grid gap-4 sm:grid-cols-2" : accounting ? "grid gap-2" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-4";
  return <section className="space-y-6" data-workspace={profile.layout}>
    <h1 className={touch ? "text-3xl font-bold" : "text-2xl font-semibold"}>{profile.label} çalışma alanı</h1>
    {(user.role === "executive" || user.role === "admin") && <DashboardStats />}
    {paths.length === 0 && <p>Bu role bağlı iş akışı henüz kullanıma açık değil.</p>}
    <nav aria-label={profile.label} className={tiles}>{paths.map(path => {
      const [label,Icon] = shortcuts[path] ?? [path.slice(1).replaceAll("-"," "),ClipboardList];
      return <Link className={touch
        ? "flex min-h-24 items-center gap-4 rounded bg-primary p-5 text-lg font-bold text-primary-foreground"
        : "flex items-center gap-3 rounded border bg-card p-3 hover:bg-accent focus-visible:outline-primary"} key={path} to={path}>
        <Icon size={touch ? 28 : 18} aria-hidden="true" />{label}
      </Link>;
    })}</nav>
  </section>;
}
