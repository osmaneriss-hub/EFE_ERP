import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { filterGrid, gridCsv } from "@/lib/grid-tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { changeExpenseBudgetPolicy, changePurchaseBudgetPolicy, assignBudgetLine, changeBudgetPeriod, createBudgetDimension, decideBudget, getAnnualBudgetReport, getBudgetReport, explainBudgetWithAi, proposeBudget, getRevenueBudget, proposeRevenueBudget } from "@/lib/budget-fns";

import {getCashBudget,proposeCashBudget} from "@/lib/budget-fns";

export const Route = createFileRoute("/_authed/butce-kontrol")({ component: BudgetControl });

const tabs = {
  rows: ["Bütçe ve sapma", [
    ["department", "Departman"], ["center", "Masraf merkezi"], ["account", "Bütçe hesabı"],
    ["approved", "Onaylı rev."], ["budget", "Bütçe TL", true], ["actual", "Gerçekleşen TL", true],
    ["reserved", "Rezerve TL", true], ["available", "Kullanılabilir TL", true], ["utilization", "Kullanım %", true], ["status", "Durum"],
  ]],
  reservations: ["Açık rezervasyonlar", [
    ["document", "Belge"], ["date", "Belge tarihi"], ["department", "Departman"],
    ["center", "Masraf merkezi"], ["account", "Bütçe hesabı"], ["state", "Durum"], ["amount", "Rezerve TL", true],
  ]],
  policy: ["Harcama politikası", [
    ["version", "Sürüm"], ["state", "Durum"], ["reason", "Gerekçe"], ["created_date", "İşlem zamanı"],
  ]],
  details: ["Yevmiye kalemleri", [
    ["date", "Tarih"], ["document", "Fiş"], ["line", "Satır"], ["account", "Gider hesabı"],
    ["department", "Departman"], ["center", "Masraf merkezi"], ["amount", "Net TL", true],
    ["assignment_reason", "Atama gerekçesi"],
  ]],
  revisions: ["Revizyonlar", [
    ["department", "Departman"], ["center", "Masraf merkezi"], ["account", "Gider hesabı"],
    ["revision", "Rev."], ["amount", "Bütçe TL", true], ["state", "Durum"],
    ["reason", "Teklif gerekçesi"], ["review_reason", "Karar gerekçesi"], ["reviewed_at", "Karar zamanı"],
  ]],
  period: ["Dönem işlem geçmişi", [
    ["version", "Sürüm"], ["state", "Durum"], ["reason", "Gerekçe"], ["created_date", "İşlem zamanı"], ["actor_id", "İşlemi yapan"],
  ]],
  dimensions: ["Departman / masraf merkezi", [
    ["kind", "Tür"], ["code", "Kod"], ["name", "Ad"], ["department", "Departman"],
  ]],
};
const statuses = { pending: "Onay bekliyor", approved: "Onaylandı", rejected: "Reddedildi" };
const money = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const selectStyle = "h-8 min-w-40 rounded border bg-background px-2 text-sm";
const totals = [
  ["budget", "Onaylı bütçe TL"], ["actual", "Toplam gerçekleşen TL"],
  ["covered", "Bütçeli gerçekleşen TL"], ["outside", "Bütçesiz gerçekleşen TL"],
  ["unassigned", "Atanmamış TL"], ["reserved", "Rezerve TL"], ["available", "Kullanılabilir TL"],
];

function BudgetAi({month}) {
  const query=useMutation({mutationFn:()=>explainBudgetWithAi({data:month})});
  const result=query.data;
  const labels={onayli_butce_tl:"Onaylı bütçe TL",butceli_gerceklesen_tl:"Bütçeli gerçekleşen TL",
    butcesiz_gerceklesen_tl:"Bütçesiz gerçekleşen TL",rezervasyon_tl:"Rezervasyon TL",
    kullanilabilir_tl:"Kullanılabilir TL",asimi_olan_satir:"Aşımı olan satır"};
  return <details className="rounded border p-2">
    <summary className="cursor-pointer font-medium">Yerel model ile bütçe yorumu</summary>
    <Button className="my-2" size="sm" variant="outline" disabled={query.isPending} onClick={()=>query.mutate()}>Dönemi yorumla</Button>
    {query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
    {result&&<>
      <h3 className="font-medium">ERP ölçüleri · {result.month}</h3>
      <dl className="grid gap-x-3 sm:grid-cols-2">{Object.entries(result.facts).map(([key,value])=>
        <div key={key} className="flex justify-between border-b py-1"><dt>{labels[key]}</dt><dd>{key.endsWith("_tl")?money.format(value):value}</dd></div>)}</dl>
      <h3 className="mt-2 font-medium">Yerel model yorumu</h3><p>{result.comment?.result??result.status}</p>
      {result.comment&&<p className="text-xs text-muted-foreground">{result.comment.model} · {result.comment.elapsed_ms} ms · Çıktı belirteci {result.comment.output_tokens??"—"}</p>}
    </>}
  </details>;
}

function BudgetControl() {
  const { user } = useAuth();
  const [month, setMonth] = useState(() => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date()).slice(0, 7));
  const [tab, setTab] = useState("rows");
  const q = useQuery({
    queryKey: ["budget-control", user?.company_id, user?.id, user?.role, month],
    queryFn: () => getBudgetReport({ data: month }),
    enabled: Boolean(user) && /^20\d{2}-(0[1-9]|1[0-2])$/.test(month),
  });
  return <section className="grid min-w-0 gap-2 text-sm">
    <header className="flex flex-wrap items-end justify-between gap-2">
      <h1 className="text-lg font-semibold">Bütçe ve mali kontrol</h1>
      <div className="flex items-end gap-2">
        <label className="grid gap-1 text-xs">Dönem<Input className="h-8" type="month" min="2000-01" max="2099-12"
          value={month} onChange={event => setMonth(event.target.value)}/></label>
        <Button size="sm" variant="outline" disabled={!q.isEnabled || q.isFetching} onClick={() => q.refetch()}>Yenile</Button>
      </div>
    </header>
    <p className="text-xs text-muted-foreground">Kullanılabilir TL, onaylı bütçeden kesinleşmiş net gider ve açık rezervasyon düşülerek hesaplanır. Stok alım bütçesi KDV hariç sipariş tutarını izler.</p>
    {q.isError && <p role="alert" className="text-destructive">{q.error.message}</p>}
    {q.isLoading && <p>Yükleniyor…</p>}
    {q.data && <>
      <BudgetAi key={`${user?.company_id}:${user?.id}:${user?.role}:${month}`} month={month}/>
      <div className="flex flex-wrap items-center gap-2 rounded border px-2 py-1">
        <strong>{q.data.policy.enabled ? "Şirket gider blokajı etkin" : "Şirket gider blokajı kapalı"}</strong>
        <strong>{q.data.purchasePolicy.enabled ? "TL stok alım blokajı etkin" : "TL stok alım blokajı kapalı"}</strong>
        <strong>{q.data.period.locked ? "Bütçe yönetim dönemi kilitli" : "Bütçe yönetim dönemi açık"}</strong>
        <span className="text-xs text-muted-foreground">Sürüm {q.data.period.version} · Muhasebe kayıtlarını durdurmaz; gerçekleşen değişebilir.</span>
      </div>
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-6">
        {totals.map(([key, label]) => <div key={key} className="rounded border px-2 py-1">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-semibold tabular-nums">{money.format(q.data.totals[key])}</dd>
        </div>)}
      </dl>
      <nav aria-label="Bütçe görünümleri" className="flex flex-wrap gap-1 border-b pb-1">
        {Object.entries(tabs).map(([key, [label]]) => <Button key={key} size="sm"
          variant={key === tab ? "default" : "outline"} aria-pressed={key === tab} onClick={() => setTab(key)}>{label}</Button>)}
        <Button size="sm" variant={tab==="cash"?"default":"outline"}
      onClick={()=>setTab("cash")}>Nakit bütçesi</Button>
    <Button size="sm" variant={tab==="revenue"?"default":"outline"} onClick={()=>setTab("revenue")}>Gelir bütçesi</Button>
        <Button size="sm" variant={tab === "annual" ? "default" : "outline"} aria-pressed={tab === "annual"} onClick={() => setTab("annual")}>Yıllık bütçe özeti</Button>
      </nav>
      {tab==="cash"?<CashBudget key={`${user.id}:${month}`} month={month} user={user} refresh={q.refetch}/>:
      tab==="revenue"?<RevenueBudget key={month} month={month} user={user}/>:tab === "annual" ? <AnnualBudget year={month.slice(0, 4)} user={user}/> :
        <BudgetTab key={`${month}:${tab}`} report={q.data} tab={tab} month={month} user={user} refresh={q.refetch}/>}
    </>}
  </section>;
}

function BudgetTab({ report, tab, month, user, refresh }) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [sort, setSort] = useState({ sortKey: "", descending: false });
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [label, definitions] = tabs[tab];
  const columns = definitions.map(([key, title, decimal]) => ({ key, label: title, decimal }));
  const codes = new Map(report.departments.map(row => [row.id, row.code]));
  const source = {
    rows: report.rows,
    reservations: report.reservations.map(row => ({ ...row, state: row.account_code === "153" ? "Satın alma taahhüdü" : row.status === "approved" ? "Onaylandı" : "Onay bekliyor" })),
    policy: [
      ...report.policy.events.map(row => ({ ...row, state: row.enabled ? "Gider · Etkin" : "Gider · Kapalı" })),
      ...report.purchasePolicy.events.map(row => ({ ...row, state: row.enabled ? "Stok alımı · Etkin" : "Stok alımı · Kapalı" })),
    ],
    details: report.details.map(row => ({ ...row, line: row.line_index + 1 })),
    revisions: report.revisions.map(row => ({ ...row, state: statuses[row.status] })),
    period: report.period.history.map(row => ({ ...row, state: row.locked ? "Kilitlendi" : "Açıldı" })),
    dimensions: [
      ...report.departments.map(row => ({ ...row, kind: "Departman", department: row.code })),
      ...report.centers.map(row => ({ ...row, kind: "Masraf merkezi", department: codes.get(row.department_id) })),
    ],
  }[tab];
  const rows = filterGrid(source, columns, { search, filterKey: "department", filterValue: department, ...sort });
  const last = Math.max(0, Math.ceil(rows.length / 50) - 1);
  const current = Math.min(last, page);
  const selected = rows.find(row => row.id === selectedId);
  const write = permits(user, "budget:write");
  const classify = !report.period.locked && tab === "details" && selected && !selected.expense_id && permits(user, "budget:classify");
  const review = !report.period.locked && tab === "revisions" && selected?.status === "pending" &&
    selected.author_id !== user.id && permits(user, "budget:approve");

  function download() {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + gridCsv(columns, rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `efe-butce-${month}-${tab}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <>
    <div className="flex flex-wrap items-center gap-2">
      <Input className="h-8 max-w-60" aria-label="Tabloda ara" placeholder="Tabloda ara" value={search}
        onChange={event => { setSearch(event.target.value); setPage(0); }}/>
      {!["period","policy"].includes(tab) && <select className={selectStyle} aria-label="Departmana göre filtrele" value={department}
        onChange={event => { setDepartment(event.target.value); setPage(0); }}>
        <option value="">Tüm departmanlar</option>
        <option value="—">Departmansız</option>
        {report.departments.map(row => <option key={row.id} value={row.code}>{row.code} · {row.name}</option>)}
      </select>}
      <Button size="sm" variant="outline" disabled={!rows.length} onClick={download}>CSV aktar</Button>
      <span className="text-xs">{rows.length} kayıt · {current + 1}/{last + 1}</span>
      <Button size="sm" variant="outline" disabled={!current} onClick={() => setPage(current - 1)}>Önceki</Button>
      <Button size="sm" variant="outline" disabled={current === last} onClick={() => setPage(current + 1)}>Sonraki</Button>
    </div>
    <div className="overflow-auto rounded border">
      <table aria-label={label} className="w-full whitespace-nowrap text-xs">
        <thead className="bg-muted"><tr><th className="px-2 text-left">Seçim</th>
          {columns.map(column => <th key={column.key} scope="col" className="p-2 text-left">
            <button type="button" onClick={() => {
              setSort({ sortKey: column.key, descending: sort.sortKey === column.key && !sort.descending });
              setPage(0);
            }}>{column.label} {sort.sortKey === column.key ? (sort.descending ? "↓" : "↑") : "↕"}</button>
          </th>)}
        </tr></thead>
        <tbody>{rows.slice(current * 50, (current + 1) * 50).map(row => <tr key={row.id}
          className={`border-t ${row.id === selectedId ? "bg-muted" : ""}`}>
          <td className="px-2 py-1"><Button size="sm" variant="ghost" className="h-6 px-1"
            aria-pressed={row.id === selectedId} onClick={() => setSelectedId(row.id === selectedId ? null : row.id)}>Seç</Button></td>
          {columns.map(({ key, decimal }) => <td key={key} className={`px-2 py-1 tabular-nums ${key === "available" && row[key] < 0 ? "text-destructive" : ""}`}>
            {decimal && row[key] != null ? money.format(row[key]) : row[key] ?? "—"}
          </td>)}
        </tr>)}</tbody>
      </table>
      {!rows.length && <p className="p-2 text-xs">Kayıt yok.</p>}
    </div>
    {tab === "rows" && write && !report.period.locked && <Proposal key={selected?.id ?? ""} report={report} selected={selected} month={month} refresh={refresh}/>}
    {tab === "dimensions" && write && <Dimensions report={report} refresh={refresh}/>}
    {tab === "policy" && permits(user, "budget:approve") && <ActionForm key={report.policy.version} refresh={refresh}
      run={fields => changeExpenseBudgetPolicy({ data: { enabled: !report.policy.enabled, base_version: report.policy.version, reason: fields.reason } })}>
      <strong>{report.policy.enabled ? "Şirket gider blokajını kapat" : "Şirket gider blokajını etkinleştir"}</strong>
      <Reason label="Politika değişikliği gerekçesi"/>
      <Button size="sm">{report.policy.enabled ? "Blokajı kapat" : "Blokajı etkinleştir"}</Button>
    </ActionForm>}
    {tab === "policy" && permits(user, "budget:approve") && <ActionForm key={`purchase-${report.purchasePolicy.version}`} refresh={refresh}
      run={fields => changePurchaseBudgetPolicy({ data: {
        enabled: !report.purchasePolicy.enabled, base_version: report.purchasePolicy.version, reason: fields.reason,
      } })}>
      <strong>TL stok alım bütçesi · Sürüm {report.purchasePolicy.version}</strong>
      <Reason label="Satın alma politikası değişiklik gerekçesi"/>
      <Button size="sm">{report.purchasePolicy.enabled ? "Stok alım blokajını kapat" : "Stok alım blokajını etkinleştir"}</Button>
    </ActionForm>}
    {tab === "period" && permits(user, "budget:approve") && <ActionForm key={report.period.version} refresh={refresh}
      run={fields => changeBudgetPeriod({ data: { month, locked: !report.period.locked, base_version: report.period.version, reason: fields.reason } })}>
      <strong>{report.period.locked ? "Bütçe yönetim dönemini yeniden aç" : "Bütçe yönetim dönemini kilitle"}</strong>
      <Reason label="İşlem gerekçesi"/><Button size="sm" disabled={!report.period.locked && report.pendingRevisionCount>0}>{report.period.locked ? "Yeniden aç" : "Kilitle"}</Button>
      {!report.period.locked && report.pendingRevisionCount>0 && <span className="text-xs">Önce bekleyen revizyonları değerlendirin.</span>}
    </ActionForm>}
    {classify && <ActionForm key={selected.id + selected.center_id} refresh={refresh}
      run={fields => assignBudgetLine({ data: {
        journal_id: selected.journal_id, line_index: selected.line_index, previous_center_id: selected.center_id,
        center_id: fields.center_id || null, reason: fields.reason,
      } })}>
      <strong>{selected.document} · Satır {selected.line}</strong>
      <CenterSelect centers={report.centers} initial={selected.center_id ?? ""} empty="Atanmamış"/>
      <Reason label="Atama gerekçesi"/><Button size="sm">Atamayı kaydet</Button>
    </ActionForm>}
    {review && <ActionForm key={selected.id} refresh={refresh}
      run={fields => decideBudget({ data: { id: selected.id, approve: fields.decision === "approve", reason: fields.reason } })}>
      <strong>{selected.center} · Revizyon {selected.revision}</strong>
      <label className="grid gap-1 text-xs">Karar<select className={selectStyle} name="decision" defaultValue="" required>
        <option value="" disabled>Karar seçin</option><option value="approve">Onayla</option><option value="reject">Reddet</option>
      </select></label>
      <Reason label="Karar gerekçesi"/><Button size="sm">Kararı kaydet</Button>
    </ActionForm>}
  </>;
}

function ActionForm({ refresh, run, children }) {
  const mutation = useMutation({ mutationFn: run, onSuccess: () => refresh() });
  return <form className="flex flex-wrap items-end gap-2 rounded border p-2" onSubmit={event => {
    event.preventDefault();
    const form = event.currentTarget;
    mutation.mutate(Object.fromEntries(new FormData(form)), { onSuccess: () => form.reset() });
  }}>
    <fieldset disabled={mutation.isPending} className="flex min-w-0 flex-wrap items-end gap-2">{children}</fieldset>
    {mutation.isError && <p role="alert" className="w-full text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && <p role="status" className="w-full text-xs">İşlem kaydedildi.</p>}
  </form>;
}

function CenterSelect({ centers, initial = "", empty }) {
  return <label className="grid gap-1 text-xs">Masraf merkezi
    <select className={selectStyle} name="center_id" defaultValue={initial} required={!empty}>
      <option value="">{empty ?? "Masraf merkezi seçin"}</option>
      {centers.map(row => <option key={row.id} value={row.id}>{row.code} · {row.name}</option>)}
    </select>
  </label>;
}

function Reason({ label }) {
  return <label className="grid gap-1 text-xs">{label}
    <Input className="h-8" name="reason" required minLength={3} maxLength={400}/>
  </label>;
}

function Proposal({ report, selected, month, refresh }) {
  return <ActionForm refresh={refresh} run={fields => {
    const existing = report.rows.find(row => row.center_id === fields.center_id && row.account_code === fields.account_code);
    return proposeBudget({ data: { ...fields, amount: fields.amount.replace(",", "."), month, base_revision: existing?.latest ?? 0 } });
  }}>
    <CenterSelect centers={report.centers} initial={selected?.center_id ?? ""}/>
    <label className="grid gap-1 text-xs">Gider hesabı
      <select className={selectStyle} name="account_code" required defaultValue={selected?.account_code ?? ""}>
        <option value="">Gider hesabı seçin</option>
        {report.accounts.filter(row => row.is_active !== false).map(row => <option key={row.id} value={row.code}>{row.code} · {row.name}</option>)}
      </select>
    </label>
    <label className="grid gap-1 text-xs">Yeni bütçe TL<Input className="h-8 w-32" name="amount"
      required inputMode="decimal" pattern="[0-9]{1,10}([.,][0-9]{1,2})?"/></label>
    <Reason label="Revizyon gerekçesi"/><Button size="sm" disabled={!report.centers.length}>Onaya gönder</Button>
  </ActionForm>;
}

function Dimensions({ report, refresh }) {
  const [kind, setKind] = useState("department");
  return <ActionForm refresh={refresh} run={fields => createBudgetDimension({ data: { ...fields, kind } })}>
    <label className="grid gap-1 text-xs">Tür<select className={selectStyle} value={kind} onChange={event => setKind(event.target.value)}>
      <option value="department">Departman</option><option value="center">Masraf merkezi</option>
    </select></label>
    {kind === "center" && <label className="grid gap-1 text-xs">Bağlı departman
      <select className={selectStyle} name="department_id" required defaultValue="">
        <option value="">Departman seçin</option>
        {report.departments.map(row => <option key={row.id} value={row.id}>{row.code} · {row.name}</option>)}
      </select>
    </label>}
    <label className="grid gap-1 text-xs">Kod<Input className="h-8 w-28" name="code" required maxLength={25} pattern={"[A-Za-z0-9_\\-]+"}/></label>
    <label className="grid gap-1 text-xs">Ad<Input className="h-8" name="name" required minLength={2} maxLength={120}/></label>
    <Button size="sm">Tanım ekle</Button>
  </ActionForm>;
}

function AnnualBudget({ year, user }) {
  const q = useQuery({ queryKey: ["annual-budget", user?.company_id, user?.id, user?.role, year],
    queryFn: () => getAnnualBudgetReport({ data: year }), staleTime: 0 });
  const columns = [{ key: "month", label: "Dönem" }, ...totals.map(([key, label]) => ({ key, label, decimal: true })),
    {key:"revenue_target",label:"Onaylı gelir hedefi TL",decimal:true},
    {key:"revenue_actual",label:"Net gelir TL",decimal:true},
    {key:"revenue_variance",label:"Gelir sapması TL",decimal:true},
    {key:"cash_target_in",label:"Nakit giriş hedefi",decimal:true},
    {key:"cash_target_out",label:"Nakit çıkış hedefi",decimal:true},
    {key:"cash_actual_in",label:"Kayıtlı nakit giriş",decimal:true},
    {key:"cash_actual_out",label:"Kayıtlı nakit çıkış",decimal:true},
    {key:"cash_actual_net",label:"Net nakit akışı",decimal:true},
    {key:"cash_transfer_volume",label:"Brüt iç virman ve geri dönüş TL",decimal:true},
    {key:"cash_variance_in",label:"Giriş sapması",decimal:true},
    {key:"cash_variance_out",label:"Çıkış sapması",decimal:true},
    {key:"cash_variance_net",label:"Net nakit sapması",decimal:true},
    { key: "approved_cells", label: "Onaylı gider kapsamı" }, { key: "pending_revisions", label: "Bekleyen revizyon" }, { key: "state", label: "Bütçe kilidi" }];
  const rows = (q.data?.rows ?? []).map(row => ({ ...row, state: row.locked ? "Kilitli" : "Açık" }));
  function download() {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + gridCsv(columns, rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `efe-butce-yillik-${year}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="grid gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <strong>{year} · Gelir, gider ve nakit bütçeleri</strong>
      <Button size="sm" variant="outline" onClick={() => q.refetch()} disabled={q.isFetching}>Yenile</Button>
      <Button size="sm" variant="outline" onClick={download} disabled={!q.data}>CSV aktar</Button>
    </div>
    <p className="text-xs text-muted-foreground">Yıllık görünüm, aylık onaylı bütçeleri, gerçekleşen giderleri, açık rezervasyonları ve kullanılabilir tutarları toplar. Gelir sapması, net gelirden onaylı hedef düşülerek hesaplanır.</p>
    {q.isError && <p role="alert" className="text-destructive">{q.error.message}</p>}
    {q.isLoading && <p>Yükleniyor…</p>}
    {q.data&&<p className="text-xs text-muted-foreground">
      Nakit hedefi onaylı aylar: giriş {q.data.cashCoverage.cash_target_in}/12,
      çıkış {q.data.cashCoverage.cash_target_out}/12.
      {q.data.cashActualsVisible?<>Gerçekleşme tarihi: {q.data.cashAsOf}.
      Dışlanan hareket: {q.data.cashExcluded}.</>:<>Nakit gerçekleşmeleri için kasa okuma yetkisi gerekir.</>}
      Yıllık nakit sapması tam yıl ve onaylı kapsam olmadan gösterilmez.
    </p>}
    {q.data?.cashIssues>0&&<p role="alert" className="text-destructive">
      Nakit hareketlerinde veri sorunu var; gerçekleşmeler hesaplanmadı.
    </p>}
    {q.data && <div className="overflow-auto rounded border"><table className="w-full whitespace-nowrap text-xs" aria-label="Yıllık bütçe özeti">
      <thead className="bg-muted"><tr>{columns.map(col => <th key={col.key} className="p-2 text-left" scope="col">{col.label}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.month} className="border-t">{columns.map(col => <td key={col.key} className={`px-2 py-1 tabular-nums ${col.key === "available" && row.available < 0 ? "text-destructive" : ""}`}>{col.decimal ? (row[col.key]==null?"—":money.format(row[col.key])) : row[col.key]}</td>)}</tr>)}</tbody>
      <tfoot className="border-t bg-muted font-semibold"><tr>{columns.map(col => <td key={col.key} className="px-2 py-1">{col.key === "month" ? "Yıllık toplam" : col.decimal ? (()=>{
      const v=(col.key.startsWith("cash_")?q.data.cashTotals:
        col.key.startsWith("revenue_")?q.data.revenueTotals:q.data.totals)[col.key];
      return v==null?"—":money.format(v);
    })() : "—"}</td>)}</tr></tfoot>
    </table></div>}
  </section>;
}

function RevenueBudget({month,user}){
  const [account,setAccount]=useState("");
  const query=useQuery({queryKey:["revenue-budget",user.company_id,user.id,month],
    queryFn:()=>getRevenueBudget({data:month})});
  const change=useMutation({mutationFn:({review,...data})=>review?decideBudget({data}):proposeRevenueBudget({data}),
    onSuccess:()=>query.refetch()});
  const report=query.data;
  const selected=report?.rows.find(row=>row.code===account);
  const number=value=>value==null?"—":money.format(value);
  if(!report)return <p role="status">{query.error?.message??"Gelir bütçesi yükleniyor…"}</p>;
  return <section className="grid gap-2">
    <h2 className="font-semibold">Gelir bütçesi · {month}</h2>
    <p>Onaylı hedef {number(report.target)} · Net gelir {number(report.actual)} · Sapma {number(report.variance)}</p>
    {permits(user,"budget:write")&&<form className="flex flex-wrap items-end gap-2" onSubmit={event=>{
      event.preventDefault();const values=new FormData(event.currentTarget);
      change.mutate({month,account_code:account,amount:values.get("amount"),reason:values.get("reason"),base_revision:selected.latest});
    }}>
      <label>Gelir hesabı<select className="block border rounded p-1" required value={account} onChange={event=>setAccount(event.target.value)}>
        <option value="">Seçin</option>{report.rows.filter(row=>row.active).map(row=><option key={row.code} value={row.code}>{row.code} · {row.name}</option>)}
      </select></label>
      <label>Gelir hedefi TL<Input required name="amount" type="number" min="0" step=".01"/></label>
      <label>Gerekçe<Input required name="reason" minLength={3} maxLength={400}/></label>
      <Button size="sm" disabled={!selected||selected.pending||report.period.locked||change.isPending}>Gelir hedefini onaya gönder</Button>
    </form>}
    {change.error&&<p role="alert">{change.error.message}</p>}
    <table className="w-full text-left"><thead><tr>{["Hesap","Onaylı hedef","Net gelir","Sapma"].map(label=><th key={label}>{label}</th>)}</tr></thead>
      <tbody>{report.rows.map(row=><tr className="border-t" key={row.code}><td>{row.code} · {row.name}</td>
        <td>{number(row.target)}</td><td>{number(row.actual)}</td><td>{number(row.variance)}</td></tr>)}</tbody></table>
    <h3 className="font-semibold">Gelir hedefi revizyonları</h3>
    {report.revisions.map(row=><div key={row.id} className="border-t py-1">
      <p>{row.account_code} · Revizyon {row.revision} · {number(row.amount)} · {({pending:"Onay bekliyor",approved:"Onaylandı",rejected:"Reddedildi"})[row.status]} · {row.reason}</p>
      {row.review_reason&&<p>{row.review_reason}</p>}
      {row.status==="pending"&&row.author_id!==user.id&&permits(user,"budget:approve")&&
        <form className="flex items-end gap-2" onSubmit={event=>{
          event.preventDefault();change.mutate({review:true,id:row.id,approve:event.nativeEvent.submitter.value==="approve",
            reason:new FormData(event.currentTarget).get("reason")});
        }}><label>Karar gerekçesi<Input name="reason" required minLength={3} maxLength={400}/></label>
          <Button size="sm" value="approve" disabled={change.isPending||report.period.locked}>Gelir hedefini onayla</Button>
          <Button size="sm" value="reject" variant="outline" disabled={change.isPending||report.period.locked}>Reddet</Button>
        </form>}
    </div>)}
  </section>;
}

function CashBudget({month,user,refresh}){
  const client=useQueryClient();
  const [search,setSearch]=useState("");
  const q=useQuery({
    queryKey:["cash-budget",user.company_id,user.id,user.role,month],
    queryFn:()=>getCashBudget({data:month})
  });

  async function reload(){
    await Promise.all([
      q.refetch(),refresh(),
      client.invalidateQueries({queryKey:["annual-budget"]}),
      client.invalidateQueries({queryKey:["cash-budget-bridge"]})
    ]);
  }

  if(q.isError)return <p role="alert">{q.error.message}</p>;
  if(!q.data)return <p>Nakit bütçesi yükleniyor…</p>;

  const report=q.data;
  const number=v=>v==null?"—":money.format(v);
  const columns=[
    {key:"name",label:"Bütçe türü"},
    {key:"target",label:"Onaylı hedef TL"},
    {key:"actual",label:"Gerçekleşen TL"},
    {key:"variance",label:"Olumlu sapma TL"}
  ];

  const history=report.revisions.filter(row=>
    [row.account_code,row.reason,row.review_reason,row.status]
      .join(" ").toLocaleLowerCase("tr")
      .includes(search.toLocaleLowerCase("tr"))
  ).sort((a,b)=>b.revision-a.revision);

  function download(){
    const url=URL.createObjectURL(new Blob([
      "\uFEFF"+gridCsv(columns,[...report.rows,{name:"Brüt iç virman ve geri dönüş hacmi",target:null,actual:report.net.cash_transfer_volume,variance:null}])
    ],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");
    a.href=url;
    a.download=`efe-nakit-butcesi-${month}.csv`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  return <section className="grid gap-2 text-sm">
    <header className="flex flex-wrap gap-2 items-center justify-between">
      <strong>{month} · Nakit bütçesi</strong>
      <div className="flex gap-2 items-center">
        <Button size="sm" variant="outline" onClick={reload}>Yenile</Button>
        <Button size="sm" variant="outline" onClick={download}>CSV aktar</Button>
      </div>
    </header>

    <p className="text-xs text-muted-foreground">
      Aktif TL kasa/banka hesaplarındaki giriş ve çıkışlar; doğrulanmış yeni virmanlar hariçtir.
      Eski manuel virmanlar otomatik ayrıştırılmaz.
      Banka ekstresi mutabakatı veya tahakkuk raporu değildir.
      {report.actualsVisible?<>Gerçekleşme tarihi: {report.asOf}.
      Dışlanan yıllık hareket: {report.excluded}.</>:<>Nakit gerçekleşmeleri için kasa okuma yetkisi gerekir.</>}
    </p>

    {report.issues>0&&<p role="alert" className="text-destructive">
      Nakit kayıtlarında tutarsızlık bulundu. Gerçekleşme gösterilmiyor.
    </p>}

    <div className="overflow-auto rounded border">
      <table className="w-full text-xs whitespace-nowrap" aria-label="Nakit bütçesi">
        <thead className="bg-muted"><tr>
          {columns.map(c=><th key={c.key} scope="col"
            className="p-2 text-left">{c.label}</th>)}
        </tr></thead>
        <tbody>{report.rows.map(row=><tr key={row.code} className="border-t">
          <td className="p-2">{row.name}</td>
          <td className="p-2">{number(row.target)}</td>
          <td className="p-2">{number(row.actual)}</td>
          <td className="p-2">{number(row.variance)}</td>
        </tr>)}</tbody>
        <tfoot className="border-t font-semibold">
          <tr><td className="p-2">Net nakit</td>
            <td className="p-2">{number(report.net.cash_target_net)}</td>
            <td className="p-2">{number(report.net.cash_actual_net)}</td>
            <td className="p-2">{number(report.net.cash_variance_net)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
    {report.actualsVisible&&<p className="text-xs">Brüt iç virman ve geri dönüş hacmi: {number(report.net.cash_transfer_volume)} TL</p>}

    {permits(user,"budget:write")&&!report.period.locked&&
      report.rows.map(row=><ActionForm key={`${row.code}:${row.latest}`}
        refresh={reload} run={fields=>proposeCashBudget({data:{
          month,account_code:row.code,
          amount:fields.amount.replace(",","."),
          reason:fields.reason,base_revision:row.latest
        }})}>
        <strong>{row.name}</strong>
        <label className="grid gap-1 text-xs">Hedef TL
          <Input name="amount" required inputMode="decimal"
            pattern="[0-9]{1,10}([.,][0-9]{1,2})?" className="h-8 w-32"/>
        </label>
        <Reason label="Revizyon gerekçesi"/>
        <Button size="sm" disabled={row.pending}>Onaya gönder</Button>
      </ActionForm>)}

    <div className="flex gap-2 items-center">
      <strong>Revizyon geçmişi</strong>
      <Input className="h-8 max-w-64" placeholder="Revizyonda ara"
        value={search} onChange={e=>setSearch(e.target.value)}/>
      <span>{history.length} kayıt</span>
    </div>

    {history.map(row=><div key={row.id} className="border rounded p-2">
      <div className="flex flex-wrap gap-3">
        <strong>{row.account_code==="cash_in"?"Nakit giriş":"Nakit çıkış"}</strong>
        <span>Revizyon {row.revision}</span>
        <span>{number(row.amount)} TL</span>
        <span>{statuses[row.status]}</span>
        <span>{row.reason}</span>
        <span>{row.review_reason}</span>
      </div>
      {row.status==="pending"&&row.author_id!==user.id&&
        permits(user,"budget:approve")&&!report.period.locked&&
        <ActionForm refresh={reload} run={fields=>decideBudget({data:{
          id:row.id,approve:fields.decision==="approve",reason:fields.reason
        }})}>
          <select name="decision" required className={selectStyle} defaultValue="">
            <option value="" disabled>Karar seçin</option>
            <option value="approve">Onayla</option>
            <option value="reject">Reddet</option>
          </select>
          <Reason label="Karar gerekçesi"/>
          <Button size="sm">Kararı kaydet</Button>
        </ActionForm>}
    </div>)}
  </section>;
}
