import {useState} from 'react';
import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery,useQueries} from '@tanstack/react-query';
import {getAnnualBudgetReport} from '@/lib/budget-fns';
import {monthlyCashBridge} from '@/lib/cash-budget-bridge';
import {getCashPlan} from '@/lib/governance-fns';
import {useAuth} from '@/lib/AuthContext';
import {canOpen} from '@/lib/permissions';
import {filterGrid,gridCsv} from '@/lib/grid-tools';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
export const Route=createFileRoute('/_authed/nakit-planlama')({component:CashPlanBoard});
const tabs={rows:['Günlük plan',[['date','Tarih'],['incoming','Beklenen tahsilat'],['outgoing','Beklenen ödeme'],['net','Net akış'],['balance','Tahmini kapanış']]],details:['Vade detayları',[['doc','Belge'],['party','Cari'],['kind','Tür'],['due','Vade'],['date','Plan tarihi'],['overdue','Gecikmiş'],['open','Açık TL'],['planned','Plan TL']]],accounts:['Kasa / banka',[['code','Kod'],['name','Hesap'],['kind','Tür'],['balance','Bakiye TL'],['status','Kapsam']]],excluded:['Plan dışı belgeler',[['doc','Belge'],['party','Cari'],['kind','Tür'],['currency','Belge dövizi'],['due','Vade'],['open','Kayıtlı TL'],['reason','Dışlama nedeni']]],issues:['Veri kontrolü',[['doc','Belge'],['reason','Kontrol nedeni']]]};
function CashPlanBoard(){
  const {user}=useAuth();const [input,setInput]=useState({days:30,collectionPercent:100}),[plan,setPlan]=useState(input),[tab,setTab]=useState('rows'),[search,setSearch]=useState(''),[sort,setSort]=useState({sortKey:'date',descending:false}),[size,setSize]=useState(50),[page,setPage]=useState(0);
  const q=useQuery({queryKey:['cash-plan',user?.company_id,user?.id,user?.role,plan],queryFn:()=>getCashPlan({data:plan})});const d=q.data;
  const keys=tabs[tab][1].map(([key,label])=>({key,label})),rows=filterGrid(d?.[tab]??[],keys,{search,...sort}),last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(last,page);
  const amount=v=>v==null?'—':v.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
  function download(){const url=URL.createObjectURL(new Blob(['\uFEFF'+gridCsv(keys,rows)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`efe-nakit-plan-${tab}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <section className="grid gap-2 text-sm"><header className="flex flex-wrap justify-between items-center gap-2"><h1 className="text-lg font-semibold">Nakit akış planlama merkezi</h1><div className="flex flex-wrap gap-2 items-center">{canOpen(user,'/kasa')&&<Link to="/kasa" className="underline">Kasa / banka</Link>}{canOpen(user,'/alacak-risk')&&<Link to="/alacak-risk" className="underline">Alacak riski</Link>}{canOpen(user,'/tedarik-merkezi')&&<Link to="/tedarik-merkezi" className="underline">Tedarik borcu</Link>}<Button size="sm" variant="outline" onClick={()=>q.refetch()}>Yenile</Button><Button size="sm" variant="outline" disabled={!d} onClick={download}>CSV aktar</Button></div></header>
  <p className="text-xs text-muted-foreground">Kayıtlı TL kasa/banka bakiyeleri ve kesinleşmiş TL faturaların açık vadeleri. Gecikmiş belgeler bugüne, diğerleri vadesine alınır. Tahsilat oranı varsayımdır; ödeme %100. Döviz hareketli hesaplar, POS, pasif hesaplar, vadesiz ve dövizli belgeler dışarıda. Çek/senet, sipariş, vergi, bordro, diğer gelecekteki giderler ve banka mutabakatı dahil değildir; eksiksiz likidite tahmini değildir.</p>
  <form className="border rounded p-2 flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();setPlan(input);setPage(0);}}><label className="grid gap-1 text-xs">Plan gün sayısı<Input type="number" required min={7} max={90} step={1} value={input.days} className="h-8 w-32" onChange={e=>setInput(v=>({...v,days:e.target.valueAsNumber}))}/></label><label className="grid gap-1 text-xs">Tahsilat varsayımı %<Input type="number" required min={0} max={100} step={1} value={input.collectionPercent} className="h-8 w-32" onChange={e=>setInput(v=>({...v,collectionPercent:e.target.valueAsNumber}))}/></label><Button size="sm">Senaryoyu hesapla</Button><span className="text-xs">{d?`${d.today} – ${d.end} · %${d.collectionPercent}`:'—'}</span></form>
  {d&&!d.ready&&<p role="alert" className="text-destructive border p-2 rounded">Veri tutarsızlığı nedeniyle projeksiyon üretilmedi. Veri kontrolü sekmesini inceleyin.</p>}
  {d&&<div className="grid grid-cols-2 lg:grid-cols-6 gap-2">{[['Başlangıç TL',d.totals?.opening],['Tahsilat TL',d.totals?.incoming],['Ödeme TL',d.totals?.outgoing],['Kapanış TL',d.totals?.closing],['En düşük TL',d.totals?.minimum],['Tahmini açık TL',d.totals?.shortfall]].map(([label,v])=><div key={label} className="border rounded px-2 py-1"><span className="text-xs text-muted-foreground">{label}</span><div className={`font-semibold tabular-nums ${v<0||label==='Tahmini açık TL'&&v>0?'text-destructive':''}`}>{amount(v)}</div></div>)}</div>}
  {d?.ready&&canOpen(user,'/butce-kontrol')&&
      <CashBudgetBridge plan={d} user={user}/>}
    <nav className="flex flex-wrap gap-1 border-b pb-1">{Object.entries(tabs).map(([k,[label]])=><Button key={k} size="sm" variant={tab===k?'default':'outline'} onClick={()=>{setTab(k);setSearch('');setPage(0);setSort({sortKey:tabs[k][1][0][0],descending:false});}}>{label} ({d?.[k]?.length??0})</Button>)}</nav>
  <div className="flex flex-wrap gap-2 items-center"><Input className="h-8 max-w-64" placeholder="Tabloda ara" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/><label className="text-xs">Sayfa boyutu <select className="border rounded h-8 bg-background" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(0);}}>{[25,50,100,250].map(n=><option key={n}>{n}</option>)}</select></label><span className="text-xs">{rows.length} kayıt · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current===0} onClick={()=>setPage(current-1)}>Önceki</Button><Button size="sm" variant="outline" disabled={current===last} onClick={()=>setPage(current+1)}>Sonraki</Button></div>
  {q.isError&&<p role="alert" className="text-destructive">{q.error.message}</p>}{q.isPending&&<p>Yükleniyor…</p>}<div className="overflow-auto border rounded"><table className="w-full text-xs whitespace-nowrap"><thead className="bg-muted"><tr>{keys.map(({key,label})=><th key={key} className="text-left p-2"><button onClick={()=>{setSort(v=>({sortKey:key,descending:v.sortKey===key?!v.descending:false}));setPage(0);}}>{label} {sort.sortKey===key?(sort.descending?'↓':'↑'):'↕'}</button></th>)}</tr></thead><tbody>{rows.slice(current*size,(current+1)*size).map(r=><tr key={r.id} className="border-t hover:bg-muted/50">{keys.map(({key})=><td key={key} className={`px-2 py-1.5 tabular-nums ${key==='balance'&&r[key]<0?'text-destructive':''}`}>{typeof r[key]==='number'?amount(r[key]):r[key]??'—'}</td>)}</tr>)}</tbody></table>{!rows.length&&!q.isPending&&<p className="p-3">Kayıt yok.</p>}</div></section>;
}


const bridgeColumns=[
  ['month','Ay'],['from','Plan başlangıcı'],['to','Plan bitişi'],
  ['opening','Açılış TL'],['incoming','Beklenen tahsilat TL'],
  ['outgoing','Beklenen ödeme TL'],['net','Net nakit TL'],
  ['closing','Tahmini kapanış TL'],
  ['revenue_target','Aylık gelir hedefi TL'],
  ['revenue_actual','Kesinleşmiş gelir TL'],
  ['expense_budget','Aylık gider/stok alım bütçesi TL'],
  ['expense_actual','Gerçekleşen gider/stok alım TL'],
  ['cash_target_in','Onaylı nakit giriş hedefi TL'],
  ['cash_target_out','Onaylı nakit çıkış hedefi TL'],
  ['cash_actual_in','Aylık kayıtlı nakit giriş TL'],
  ['cash_actual_out','Aylık kayıtlı nakit çıkış TL'],
  ['cash_transfer_volume','Brüt iç virman ve geri dönüş TL']
].map(([key,label])=>({key,label}));

function CashBudgetBridge({plan,user}){
  const years=[...new Set((plan.rows??[]).map(
    row=>row.date.slice(0,4)))];

  const reports=useQueries({queries:years.map(year=>({
    queryKey:['cash-budget-bridge',user.company_id,user.id,user.role,year],
    queryFn:()=>getAnnualBudgetReport({data:year})
  }))});

  if(reports.some(q=>q.isPending))
    return <p>Aylık bütçe yükleniyor…</p>;

  if(reports.some(q=>q.isError))
    return <p role="alert">Bütçe karşılaştırması alınamadı.</p>;

  let rows;
  try{
    rows=monthlyCashBridge(plan,reports.map(q=>q.data));
  }catch(error){
    return <p role="alert">{error.message}</p>;
  }

  const format=value=>value==null?'—':
    typeof value==='number'?value.toLocaleString('tr-TR',{
      minimumFractionDigits:2,maximumFractionDigits:2
    }):value;

  function exportCsv(){
    const url=URL.createObjectURL(new Blob([
      '\uFEFF'+gridCsv(bridgeColumns,rows)
    ],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='efe-aylik-nakit-butce.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  return <section className="border rounded p-2 grid gap-2">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold">
        Aylık nakit projeksiyonu ve bütçe karşılaştırması
      </h2>
      <div className="flex gap-2 items-center">
        <Link to="/butce-kontrol" className="underline">
          Bütçe kontrolü
        </Link>
        <Button size="sm" variant="outline"
          disabled={!rows.length} onClick={exportCsv}>CSV aktar</Button>
      </div>
    </header>
    <p className="text-xs text-muted-foreground">
      Nakit sütunları seçilen plan aralığının projeksiyonudur.
      Gelir ve gider sütunları takvim ayının muhasebe bütçesidir.
      Günlük projeksiyon, onaylı aylık nakit hedefleri, dış akış ve doğrulanmış iç virmanlar ayrı sütunlardadır. Eski manuel virmanlar otomatik ayrıştırılmaz.
      Kısmi aylar tarih sütunlarında belirtilir.
    </p>
    <div className="overflow-auto">
      <table className="w-full whitespace-nowrap text-xs"
        aria-label="Aylık nakit ve bütçe karşılaştırması">
        <thead className="bg-muted"><tr>
          {bridgeColumns.map(c=><th key={c.key}
            className="p-2 text-left" scope="col">{c.label}</th>)}
        </tr></thead>
        <tbody>{rows.map(row=><tr key={row.month} className="border-t">
          {bridgeColumns.map(c=><td key={c.key}
            className="p-2 tabular-nums">{format(row[c.key])}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
