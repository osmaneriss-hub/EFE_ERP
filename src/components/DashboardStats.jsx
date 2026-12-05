import {useState} from "react";
import {Button} from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { getDashboard } from "@/lib/server-fns";
import { formatTRY, formatQty, formatDate } from "@/lib/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const TILES = [
  { key: "cash_total", label: "Kasa toplamı", to: "/kasa", accent: "border-t-primary", money: true, hint: (d) => `${d.cash_accounts} kasa/banka hesabı` },
  {
    key: "open_invoice_amount", label: "Bekleyen faturalar", to: "/faturalar", accent: "border-t-chart-2", money: true,
    hint: (d) => (d.open_invoice_count ? `${d.open_invoice_count} fatura${d.overdue_invoice_count ? `, ${d.overdue_invoice_count} vadesi geçmiş` : ""}` : "Açık fatura yok"),
  },
  {
    key: "month_expense", label: "Aylık gider", to: "/giderler", accent: "border-t-chart-3", money: true, danger: true,
    hint: (d) => (d.month_expense_count ? `Bu ay ${d.month_expense_count} kayıt` : "Bu ay gider yok"),
  },
  { key: "month_sales", label: "Bu ay satış", to: "/faturalar", accent: "border-t-chart-4", money: true, hint: () => "KDV hariç" },
  { key: "open_orders", label: "Açık sipariş", to: "/siparisler", accent: "border-t-chart-1", hint: (d) => (d.pending_approvals ? `${d.pending_approvals} onay bekliyor` : "Onay ve fatura bekleyen") },
  { key: "critical_count", label: "Kritik stok", to: "/stok", accent: "border-t-destructive", danger: true, hint: () => "Minimum altındaki ürün" },
];

function daysLeft(date) {
  if (!date) return null;
  const today = new Date().toISOString().slice(0, 10);
  return Math.round((new Date(date).getTime() - new Date(today).getTime()) / 86400000);
}

function Panel({ title, count, page, size, onPage, children }) {
  return (
    <section className="overflow-hidden rounded-md border border-border bg-card">
      <div className="flex h-9 items-center justify-between border-b border-border bg-secondary/60 px-3">
        <h2 className="text-[13px] font-semibold">{title}</h2>
        <span className="font-mono text-[12px] text-muted-foreground">{count} kayıt</span>
      </div>
      {children}
      {count>size&&<nav aria-label={title+" sayfaları"} className="flex items-center gap-2 px-3 py-2">
        <Button size="sm" variant="outline" disabled={!page} onClick={()=>onPage(page-1)}>Önceki</Button>
        <span>{page+1} / {Math.ceil(count/size)}</span>
        <Button size="sm" variant="outline" disabled={(page+1)*size>=count} onClick={()=>onPage(page+1)}>Sonraki</Button>
        <Button size="sm" variant="outline" disabled={(page+1)*size>=count} onClick={()=>onPage(Math.ceil(count/size)-1)}>Son</Button>
      </nav>}
    </section>
  );
}

function Empty({ text }) {
  return (
    <div className="flex items-center justify-center gap-2 px-3 py-12 text-[13px] text-muted-foreground">
      <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
      {text}
    </div>
  );
}

export default function DashboardStats() {
  const [criticalPage,setCritical]=useState(0);
  const [expiryPage,setExpiry]=useState(0);
  const fn = useServerFn(getDashboard);
  const { data, isLoading, error } = useQuery({ queryKey: ["dashboard",criticalPage,expiryPage], queryFn: () => fn({data:{criticalPage,expiryPage}}) });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-[86px] animate-pulse rounded-md border border-border bg-secondary/60" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-md border border-border bg-secondary/60" />
      </div>
    );
  }
  if (error) return <p className="text-[13px] text-destructive">{error.message}</p>;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TILES.map((t) => {
          const value = data[t.key] ?? 0;
          const hint = typeof t.hint === "function" ? t.hint(data) : t.hint;
          return (
            <Link
              key={t.key}
              to={t.to}
              className={`rounded-md border border-border border-t-2 ${t.accent} bg-card p-4 transition-colors hover:bg-accent/40`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">{t.label}</p>
              <p className={`mt-1.5 font-mono text-2xl font-medium tabular-nums ${t.danger && value > 0 ? "text-destructive" : "text-foreground"}`}>
                {t.money ? formatTRY(value) : value}
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Panel title="Minimum stok altındakiler" count={data.critical_count} page={data.critical_page} size={data.page_size} onPage={setCritical}>
            {data.critical.length === 0 ? (
              <Empty text="Kritik seviyede ürün yok." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ürün</TableHead>
                    <TableHead className="text-right">Mevcut</TableHead>
                    <TableHead className="text-right">Minimum</TableHead>
                    <TableHead className="text-right">Eksik</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.critical.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-right">{formatQty(p.on_hand)}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{formatQty(p.min_stock)}</TableCell>
                      <TableCell className="text-right text-destructive">{formatQty(Math.max(0, p.min_stock - p.on_hand))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Panel>
        </div>

        <div className="xl:col-span-5">
          <Panel title="30 gün içinde SKT dolacak lotlar" count={data.expiring_count} page={data.expiry_page} size={data.page_size} onPage={setExpiry}>
            {data.expiring.length === 0 ? (
              <Empty text="Yaklaşan son kullanma tarihi yok." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ürün</TableHead>
                    <TableHead>Lot</TableHead>
                    <TableHead>SKT</TableHead>
                    <TableHead className="text-right">Kalan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.expiring.map((l, i) => {
                    const left = daysLeft(l.expiry_date);
                    return (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{l.product_name}</TableCell>
                        <TableCell className="text-muted-foreground">{l.lot_no}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1.5">
                            {formatDate(l.expiry_date)}
                            <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold ${left != null && left <= 7 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>
                              <AlertTriangle className="h-2.5 w-2.5" />
                              {left != null ? `${left} gün` : "-"}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="text-right">{formatQty(l.qty)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}