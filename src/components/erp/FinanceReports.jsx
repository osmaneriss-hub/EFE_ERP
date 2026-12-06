import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatCard from "@/components/StatCard";
import EDocTable from "@/components/etransform/EDocTable";
import { ReferenceSelect } from "@/components/EntityFormDialog";
import { RecordScreen } from "./RecordScreen";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { getPosChannelTotals } from "@/lib/commercial-fns";
import { formatTRY } from "@/lib/format";
import {gridCsv} from "@/lib/grid-tools";
import TradePicker from "@/components/TradePicker";
import { getLedger, getMizan, getPartyStatement, listEDocPage, queuePendingEDocs } from "@/lib/server-fns";
import { addBankLine, getFinanceReports, matchBankLine, matchBankReference, matchBankAccount, importBankFile, getCashLedgerReconciliation, getBankPeriodReconciliation } from "@/lib/governance-fns";

export function ResultTable({ columns, rows }) {
  return <Table>
    <TableHeader><TableRow>{columns.map(([key,label]) => <TableHead key={key}>{label}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((row,i) => <TableRow key={i}>{columns.map(([key,,money]) => <TableCell key={key}>
      {money ? formatTRY(row[key] ?? 0) : String(row[key] ?? "—")}
    </TableCell>)}</TableRow>)}</TableBody>
  </Table>;
}

function Period({ title, run, extra, extraInput, children }) {
  const today = new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});
  const first = today.slice(0,8) + "01";
  const [period,setPeriod] = useState({from:first,to:today});
  const valid = Boolean(period.from && period.to && period.from <= period.to);
  const {user}=useAuth();
  const result = useQuery({ queryKey:["period",user?.company_id,user?.id,user?.role,title,period,extra], queryFn:()=>run({data:{...period,...extra}}), enabled:valid && (!extra || Object.values(extra).every(Boolean)) });
  return <section className="grid gap-4">
    <h1 className="text-xl font-semibold">{title}</h1>
    <div className="flex flex-wrap items-end gap-3">
      <label>Başlangıç<Input type="date" value={period.from} onChange={e=>setPeriod(p=>({...p,from:e.target.value}))} /></label>
      <label>Bitiş<Input type="date" value={period.to} onChange={e=>setPeriod(p=>({...p,to:e.target.value}))} /></label>
      {extraInput}
    </div>
    {!valid && <p role="alert">Geçerli bir tarih aralığı seçin.</p>}
    {result.error && <p role="alert">{result.error.message}</p>}
    {result.isFetching && <p>Yükleniyor…</p>}
    {result.data && children(result.data)}
  </section>;
}

export function TrialBalance() {
  return <Period title="Mizan" run={getMizan}>{data=><>
    <div className="grid gap-3 sm:grid-cols-2"><StatCard label="Borç" value={formatTRY(data.total_debit)} /><StatCard label="Alacak" value={formatTRY(data.total_credit)} /></div>
    <ResultTable columns={[["code","Kod"],["name","Hesap"],["debit","Borç",true],["credit","Alacak",true],["balance","Bakiye",true]]} rows={data.rows} />
  </>}</Period>;
}

export function Ledger() {
  const [account,setAccount]=useState(null);
  return <Period title="Muavin defter" run={getLedger} extra={{code:account?.code??""}}
    extraInput={<TradePicker entity="Account" value={account?.code??""} selectedLabel={account?.label} onChange={setAccount}/>}>
    {data=><ResultTable columns={[["date","Tarih"],["doc_no","Belge"],["description","Açıklama"],["debit","Borç",true],["credit","Alacak",true],["balance","Bakiye",true]]} rows={data.rows} />}
  </Period>;
}

export function PartyStatement() {
  const {partyId} = useParams({strict:false});
  return <Period title="Cari ekstre" run={getPartyStatement} extra={{party_id:partyId}}>{data=><>
    <h2 className="font-semibold">{data.party.legal_name}</h2>
    <div className="grid gap-3 sm:grid-cols-3"><StatCard label="Devir" value={formatTRY(data.opening)} /><StatCard label="Kapanış" value={formatTRY(data.closing)} /><StatCard label="Açık alacak" value={formatTRY(data.aging.total)} /></div>
    {data.risk&&<section className="rounded border p-2 space-y-1">
      <h3 className="text-sm font-semibold">Güncel satış riski · {data.risk.date}</h3>
      <ResultTable columns={[["invoice_open","Açık fatura",true],["order_open","Açık sipariş",true],["total","Toplam risk",true],["limit","Kredi limiti",true]]} rows={[data.risk]}/>
      <p className="text-xs">{data.risk.available===null?"Limit tanımlanmamış":`Kalan limit: ${formatTRY(data.risk.available)}`} · {data.risk.overdue?"30 günü aşan gecikme var":"30 günü aşan gecikme yok"}. Satış riski, seçilen ekstre döneminden bağımsız güncel durumdur.</p>
    </section>}
    {!!(data.paymentWarnings?.legacy||data.paymentWarnings?.unresolved)&&<p role="status" className="rounded border p-2 text-xs">Tüm kayıt geçmişi: {data.paymentWarnings.legacy} eski tekil referanslı ödeme dahil (kimlik doğrulanmadı); {data.paymentWarnings.unresolved} çelişkili/belirsiz ödeme hariç. Mutabakat gerekli.</p>}
    <ResultTable columns={[["date","Tarih"],["doc_no","Belge"],["kind","İşlem"],["payment_link_label","Ödeme bağı"],["debit","Borç",true],["credit","Alacak",true],["balance","Bakiye",true]]} rows={data.lines.map(r=>({...r,payment_link_label:r.link_status==="exact"?"Kimlik doğrulandı":r.link_status==="legacy_reference"?"Eski referans · incele":"—"}))} />
    <ResultTable columns={[["not_due","Vadesi gelmemiş",true],["d30","1–30",true],["d60","31–60",true],["d90","61–90",true],["d90p","91+",true],["unknown","Vade belirsiz",true]]} rows={[data.aging]} />
  </>}</Period>;
}

export function FinancialReports() {
  return <div className="grid gap-8"><Period title="Satış kârlılığı ve KDV hesap özeti" run={getFinanceReports}>{data=><>
    <div className="grid gap-3 sm:grid-cols-3"><StatCard label="391 Hesaplanan KDV" value={formatTRY(data.vat.calculated)} />
    <StatCard label="191 İndirilecek KDV" value={formatTRY(data.vat.deductible)} /><StatCard label="Dönem farkı" value={formatTRY(data.vat.payable)} /></div>
    <p className="text-sm text-muted-foreground">Hesap özeti, beyanname hazırlığında kaynak kayıtlarla karşılaştırmak içindir.</p>
    <ResultTable columns={[["name","Ürün"],["net","Net satış",true],["cost","Maliyet",true],["margin","Brüt kâr",true]]} rows={data.rows} />
  </>}</Period>
  <Period title="POS kanal kârlılığı" run={getPosChannelTotals}>{data=><ResultTable columns={[
    ["invoices","Satış belgesi"],["returns","İade belgesi"],["sales_net","Satış net",true],["returned_net","İade net",true],
    ["net_revenue","Net satış",true],["net_cost","Satış maliyeti",true],["margin","Brüt kâr",true],
  ]} rows={[data]}/>}</Period></div>;
}

export function ElectronicDocuments() {
  const [offset,setOffset]=useState(0);
  const [input,setInput]=useState("");
  const [search,setSearch]=useState("");
  const docs=useQuery({queryKey:["record-list","EDocument",search,offset],
    queryFn:()=>listEDocPage({data:{search,offset}})});
  const page=docs.data;
  const cache = useQueryClient();
  const {user} = useAuth();
  const [status,setStatus] = useState("");
  return <section className="grid gap-4">
    <h1 className="text-xl font-semibold">e-Belge XML taslakları</h1>
    <p>Yerel XML taslakları. GİB şema doğrulaması ve gönderim devre dışı.</p>
    {permits(user,"edoc:write") && <Button className="justify-self-start" onClick={async()=>{
      try { const r=await queuePendingEDocs(); setStatus(r.created + " taslak oluşturuldu."); await cache.invalidateQueries({queryKey:["record-list","EDocument"]}); }
      catch(e){setStatus(e.message);}
    }}>Bekleyen belgeleri hazırla</Button>}
    {(status || docs.error) && <p role="status">{status || docs.error.message}</p>}
    <form className="flex gap-2" onSubmit={event=>{event.preventDefault();setOffset(0);setSearch(input.trim());}}>
      <Input className="max-w-sm" aria-label="Kaynak belge numarası veya ETTN" placeholder="Tam kaynak belge numarası veya ETTN" maxLength={150} value={input} onChange={event=>setInput(event.target.value)}/>
      <Button type="submit">Ara</Button>
      {search&&<Button type="button" variant="outline" onClick={()=>{setInput("");setSearch("");setOffset(0);}}>Tüm belgeler</Button>}
    </form>
    {page&&<><EDocTable docs={page.rows}/>
      <nav aria-label="e-Belge sayfaları" className="flex items-center gap-2">
        <Button variant="outline" disabled={!page.offset} onClick={()=>setOffset(0)}>İlk</Button>
        <Button variant="outline" disabled={!page.offset} onClick={()=>setOffset(Math.max(0,page.offset-page.page_size))}>Önceki</Button>
        <span>{page.total?page.offset+1:0}–{page.offset+page.rows.length} / {page.total}</span>
        <Button variant="outline" disabled={page.offset+page.rows.length>=page.total} onClick={()=>setOffset(page.offset+page.page_size)}>Sonraki</Button>
        <Button variant="outline" disabled={page.offset+page.rows.length>=page.total} onClick={()=>setOffset((Math.ceil(page.total/page.page_size)-1)*page.page_size)}>Son</Button>
      </nav></>}
  </section>;
}

const select = entries => Object.entries(entries).map(([value,label])=>({value,label}));
function BankImport() {
  const [account,setAccount]=useState("");
  const cache=useQueryClient();
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(e) {
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const file=data.get("file");
    if(!file?.size || file.size>200000) {setStatus("200 KB veya daha küçük bir dosya seçin.");return;}
    setBusy(true);
    try {
      const result=await importBankFile({data:{account_id:data.get("account"),contents:await file.text()}});
      setStatus(result.inserted+" satır aktarıldı, "+result.skipped+" tekrar atlandı.");
      await cache.invalidateQueries({queryKey:["record-list","BankStatementLine"]});
    } catch(error){setStatus(error.message);}
    finally{setBusy(false);}
  }
  async function matchAccount(event) {
    const account_id=new FormData(event.currentTarget.form).get("account");
    if (!account_id) { setStatus("Banka hesabı seçin."); return; }
    setBusy(true);
    try {
      const result=await matchBankAccount({data:{account_id}});
      setStatus(`${result.matched} satır eşleşti. ${result.review} satır inceleme bekliyor.`);
      await cache.invalidateQueries({queryKey:["record-list","BankStatementLine"]});
    } catch (error) { setStatus(error.message); }
    finally { setBusy(false); }
  }
  return <form className="mt-6 grid max-w-xl gap-3 rounded border p-4" onSubmit={submit}>
    <h2 className="font-semibold">Banka ekstresi aktar</h2>
    <p>UTF-8 CSV · referans;tarih;yön;tutar;açıklama · yön alanı in veya out · dövizli satırlar için son sütun: döviz</p>
    <div><label htmlFor="bank-import-account">Banka hesabı</label>
      <ReferenceSelect id="bank-import-account" name="account" value={account} onChange={setAccount}
        field={{entity:"CashAccount",label:"Banka hesabı",required:true,accept:row=>row.kind==="bank"&&row.is_active}}/></div>
    <Input type="file" name="file" accept=".csv,text/csv" required />
    <Button className="justify-self-start" disabled={busy}>Ekstreyi içe aktar</Button>
    <Button type="button" variant="outline" className="justify-self-start" disabled={busy} onClick={matchAccount}>Aktarılan satırları toplu eşleştir</Button>
    {status&&<p role="status">{status}</p>}
  </form>;
}

export function BankReconciliation() {
  const {user} = useAuth();
  const write = permits(user,"cash:write");
  const columns = Object.entries({account_name:"Hesap",date:"Tarih",external_key:"Ekstre referansı",direction:"Yön",amount:"Tutar",currency:"Para birimi",movement_no:"Eşleşen hareket"})
    .map(([key,label])=>({key,label}));
  const actions=[{label:"Referansla eşleştir",when:row=>!row.movement_id,confirm:true,
    run:row=>matchBankReference({data:{id:row.id}})},{label:"Hareket eşleştir",when:row=>!row.movement_id,fields:[{name:"movement_id",label:"Banka hareketi",type:"select",entity:"CashMovement",required:true}],
    run:(row,data)=>matchBankLine({data:{...data,id:row.id}})}];
  const create={ label:"Ekstre satırı gir", fields:[
    {name:"account_id",label:"Banka hesabı",type:"select",entity:"CashAccount",required:true},
    {name:"external_key",label:"Ekstre referansı",required:true},{name:"date",label:"Tarih",type:"date",required:true},
    {name:"direction",label:"Yön",type:"select",options:select({in:"Giriş",out:"Çıkış"}),required:true},
    {name:"currency",label:"Para birimi",type:"select",options:select({TRY:"TRY",USD:"USD",EUR:"EUR",GBP:"GBP"}),required:false},
    {name:"amount",label:"Tutar",type:"number",required:true},{name:"description",label:"Açıklama"},
  ],run:(_,data)=>addBankLine({data}), permission:"cash:write"};
  return <><RecordScreen title="Banka mutabakatı" entity="BankStatementLine" columns={columns} actions={actions} create={create} readonly={!write} writePermission="cash:write" />{write&&<BankImport/>}{permits(user,"cash:read")&&<BankPeriodPanel key={user.id+"-period"}/>}{permits(user,"cash:read")&&permits(user,"ledger:read")&&<CashLedgerPanel key={user.id} user={user}/>}</>;
}


function CashLedgerPanel({user}){
  const q=useQuery({queryKey:["cash-ledger-reconciliation",user.company_id,user.id,user.role],
    queryFn:()=>getCashLedgerReconciliation(),enabled:false});
  const report=q.data;
  const groups=[["code","Muhasebe kodu"],["name","Hesap"],["accounts","Alt hesap sayısı"],
    ["opening","Kayıtlı açılış TL",true],["cashBalance","Alt kayıt bakiye TL",true],["ledgerBalance","Yevmiye bakiye TL",true],
    ["difference","Alt kayıt - yevmiye TL",true],["issues","Veri sorunu"],["status","Karşılaştırma"]];
  const bank=[["code","Banka"],["name","Hesap"],["rows","Ekstre satırı"],["matched","Geçerli eşleşme"],
    ["pending","Bekleyen"],["invalid","Hatalı bağlantı"],["dateDifference","Tarih farklı"],["unmatchedMovements","Eşleşmemiş hareket"]];
  function download(columns,rows,name){
    const url=URL.createObjectURL(new Blob(["\uFEFF"+gridCsv(columns.map(([key,label])=>({key,label})),rows)],
      {type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function table(columns,rows){
    return <div className="overflow-auto border rounded"><table className="w-full text-xs whitespace-nowrap">
      <thead className="bg-muted"><tr>{columns.map(([key,label])=><th key={key} scope="col" className="text-left p-2">{label}</th>)}</tr></thead>
      <tbody>{rows.map(row=><tr key={row.id??row.code} className="border-t">
        {columns.map(([key,,money])=><td key={key} className={"p-2 tabular-nums "+(key==="difference"&&row[key]!==null&&row[key]!==0?"text-destructive":"")}>
          {row[key]==null?"—":money?formatTRY(row[key]):String(row[key])}</td>)}
      </tr>)}</tbody></table></div>;
  }
  return <section className="grid gap-2 border rounded p-2 text-sm">
    <header className="flex flex-wrap items-center gap-2 justify-between">
      <strong>Kasa / banka alt kayıt – mizan fark incelemesi</strong>
      <Button variant="outline" size="sm" onClick={()=>q.refetch()} disabled={q.isFetching}>{q.isFetching?"Hesaplanıyor…":"Hesapla / yenile"}</Button>
    </header>
    <p className="text-xs text-muted-foreground">Bugünkü kayıtlı açılış ve hareket bakiyesi, muhasebe kodu bazında kesinleşmiş yevmiye ile karşılaştırılır. Açılış kaydının tarihi doğrulanmaz. Döviz/değerleme gruplarında fark hesaplanmaz. Ekstre satırı eşleşmesi banka kapanış bakiyesi kanıtı değildir. Bu ekran hiçbir fişi değiştirmez. Her değişiklikten sonra yeniden hesaplayın.</p>
    {q.error&&<p role="alert">{q.error.message}</p>}
    {report&&<>
      <div className="flex flex-wrap gap-2 text-xs">
        <span>Rapor: {report.asOf}</span><span>Sahipsiz hareket: {report.orphanMovements}</span>
        <span>Eşlemesiz hesap: {report.unmappedAccounts}</span><span>Geçersiz fiş: {report.invalidJournals}</span>
        <span>Sahipsiz ekstre: {report.orphanStatements}</span>
      </div>
      <div className="flex justify-between items-center"><strong>Muhasebe kodu toplamları</strong>
        <Button size="sm" variant="outline" onClick={()=>download(groups,report.rows,"efe-kasa-mizan-fark.csv")}>CSV aktar</Button></div>
      {table(groups,report.rows)}
      <div className="flex justify-between items-center"><strong>Banka ekstre bağlantı denetimi</strong>
        <Button size="sm" variant="outline" onClick={()=>download(bank,report.bankRows,"efe-ekstre-baglanti.csv")}>CSV aktar</Button></div>
      {table(bank,report.bankRows)}
    </>}
  </section>;
}


function BankPeriodPanel(){
  const [account,setAccount]=useState("");
  const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});
  const mutation=useMutation({mutationFn:data=>getBankPeriodReconciliation({data})});
  const report=mutation.data;
  function submit(e){
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.currentTarget));
    mutation.mutate({...data,account_id:account,opening:Number(String(data.opening).replace(",",".")),
      closing:Number(String(data.closing).replace(",",".")),expected_count:Number(data.expected_count)});
  }
  const amounts=[["statementOpening","Ekstre açılış"],["statementNet","Ekstre net hareket"],["calculatedClosing","Hesaplanan ekstre kapanış"],
    ["statementClosing","Girilen ekstre kapanış"],["cashOpening","ERP açılış"],["cashNet","ERP net hareket"],["cashClosing","ERP kapanış"],
    ["openingDifference","Açılış farkı"],["statementDifference","Ekstre kendi iç farkı"],["closingDifference","ERP - ekstre kapanış farkı"]];
  function download(){
    const rows=amounts.map(([key,label])=>({label,value:report[key]}));
    const csv=gridCsv([{key:"label",label:"Ölçü"},{key:"value",label:"TL"}],rows);
    const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="efe-banka-donem-fark.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="border rounded p-2 grid gap-2 text-sm">
    <strong>Banka dönem bakiyesi karşılaştırması · TL</strong>
    <p className="text-xs text-muted-foreground">Ekstre belgesindeki açılış, kapanış ve satır sayısını girin. Bu bir salt okunur sayısal karşılaştırmadır; belge doğruluğu, kayıtlı ERP açılışının tarihi ve banka tarafından onaylanmış mutabakat anlamına gelmez.</p>
    <form onSubmit={submit} className="flex flex-wrap gap-2 items-end">
      <div><label htmlFor="bank-period-account" className="text-xs">Banka hesabı</label>
        <ReferenceSelect id="bank-period-account" name="account_id" value={account} onChange={setAccount}
          field={{entity:"CashAccount",label:"Banka hesabı",required:true,accept:r=>r.kind==="bank"&&r.is_active}}/></div>
      <label className="grid gap-1 text-xs">Başlangıç<Input name="from" type="date" defaultValue={today.slice(0,8)+"01"} max={today} required className="h-8"/></label>
      <label className="grid gap-1 text-xs">Bitiş<Input name="to" type="date" defaultValue={today} max={today} required className="h-8"/></label>
      <label className="grid gap-1 text-xs">Ekstre belge ref.<Input name="reference" required minLength={2} maxLength={100} className="h-8 w-36"/></label>
      {["opening","closing"].map((key,i)=><label key={key} className="grid gap-1 text-xs">{i?"Ekstre kapanış TL":"Ekstre açılış TL"}
        <Input name={key} inputMode="decimal" pattern="-?[0-9]{1,12}([.,][0-9]{1,2})?" required className="h-8 w-32"/></label>)}
      <label className="grid gap-1 text-xs">Belgedeki satır sayısı<Input name="expected_count" type="number" min={0} step={1} required className="h-8 w-24"/></label>
      <Button size="sm" disabled={!account||mutation.isPending}>{mutation.isPending?"Hesaplanıyor…":"Karşılaştır"}</Button>
    </form>
    {mutation.error&&<p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {report&&<>
      <p className="font-medium">{report.account} · {report.reference} · {report.from} – {report.to}</p>
      <p>Ekstre {report.statementCount}/{report.expected_count} satır · ERP {report.movementCount} hareket · Tam eşleşme {report.matched}</p>
      <p role="status" className={report.numericallyEqual?"font-medium":"font-medium text-destructive"}>{report.numericallyEqual?"Girilen kapsam sayısal olarak eşit; belge doğrulaması yapılmadı.":"Fark veya kayıt sorunu var; inceleme gerekli."}</p>
      <div className="overflow-auto"><table className="w-full text-xs whitespace-nowrap"><tbody>
        {amounts.map(([key,label])=><tr key={key} className="border-t"><th scope="row" className="text-left p-1">{label}</th><td className="p-1 text-right tabular-nums">{formatTRY(report[key])}</td></tr>)}
      </tbody></table></div>
      <Button size="sm" variant="outline" className="justify-self-start" onClick={download}>Tutar karşılaştırmasını CSV aktar</Button>
      {!!report.issues.length&&<div className="overflow-auto max-h-80"><table className="w-full text-xs"><thead><tr><th className="text-left">Kontrol</th><th className="text-left">Referans</th></tr></thead><tbody>
        {report.issues.map((row,i)=><tr key={i} className="border-t"><td className="p-1">{row.kind}</td><td className="p-1">{row.reference}</td></tr>)}
      </tbody></table></div>}
    </>}
  </section>;
}
