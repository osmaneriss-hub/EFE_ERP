import {useState} from 'react';
import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery,useMutation} from '@tanstack/react-query';
import {getProductionCosts,getProductionCostScenario,prepareProductionExpenseAccounts,saveProductionAllocation,withdrawProductionAllocation,postProductionCarry,stageProductionMaterials,reverseProductionBatch,reverseProductionMaterial} from '@/lib/governance-fns';
import {useAuth} from '@/lib/AuthContext';
import {canOpen,permits} from '@/lib/permissions';
import {filterGrid,gridCsv} from '@/lib/grid-tools';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
export const Route=createFileRoute('/_authed/uretim-maliyet')({component:ProductionCostBoard});
const tabs={materialStages:['Kısmi malzeme sarfları',[
  ['order_no','İş emri'],['number','Sarf sıra no'],['date','Tarih'],['qty','Karşılanan mamul miktarı'],['amount','Sarf TL'],
  ['staged_qty','Birikimli sarf miktarı'],['journal_no','151 fişi'],['reason','Gerekçe'],['reversal_date','Ters kayıt tarihi'],['reversal_doc_no','Ters fiş']
]],batches:['151 parti mutabakatı',[['order_no','İş emri'],['number','Parti'],['date','Tarih'],['lot','Lot'],
  ['accepted','Kabul'],['rejected','Fire miktarı'],['opening','Başlangıç 151 TL'],['released','Çözülen 151 TL'],
  ['inventory','Mamul TL'],['waste','Fire TL'],['closing','Kalan 151 TL'],['journal_no','Yevmiye'],['status','Mutabakat']]],wip:['151 yarı mamul bakiyesi',[['order_no','İş emri'],['expense_no','Kaynak gider'],['carry_date','Devir tarihi'],['carry_doc_no','Devir fişi'],['amount','151 bakiye TL'],['status','Mutabakat']]],sourcePool:['Cari ay gider havuzu',[['expense_no','Gider belgesi'],['date','Tarih'],['account_code','Hesap'],['total','Kaynak TL'],['pending','Bekleyen TL'],['posted','Kesinleşen TL'],['remaining','Dağıtılabilir TL'],['status','Mutabakat']]],allocations:['Fiili gider yüklemeleri',[
  ['order_no','İş emri'],['expense_no','Kaynak gider'],['kind_label','Gider türü'],['account_code','Hesap'],
  ['source_amount','Kaynak TL'],['amount','Yüklenen TL'],['state','Durum'],['carry_doc_no','151 fişi'],['carry_date','Devir tarihi'],['posting_doc_no','Aktarım fişi'],['posting_date','Kayıt tarihi'],['reason','Gerekçe'],['cancel_reason','İptal gerekçesi'],
]],rows:['İş emirleri',[['doc_no','İş emri'],['product','Mamul'],['warehouse','Depo'],['date','Tamamlanma'],['planned','Planlanan'],['accepted','Kabul'],['rejected','Ret'],['yield_rate','Kabul oranı %'],['material','Sarf TL'],['additional','Fiili ek gider TL'],['inventory','Mamul TL'],['waste','Anormal fire TL'],['unit_cost','Birim maliyet TL'],['status','Mutabakat']]],products:['Mamul özeti',[['product','Mamul'],['orders','İş emri'],['accepted','Kabul'],['rejected','Ret'],['material','Sarf TL'],['additional','Fiili ek gider TL'],['inventory','Mamul TL'],['waste','Anormal fire TL'],['unit_cost','Ağırlıklı maliyet TL']]],details:['Stok hareketleri',[['doc_no','İş emri'],['product','Ürün'],['warehouse','Depo'],['location','Raf'],['lot','Lot'],['date','Tarih'],['type','Hareket'],['qty','Miktar'],['cost','Tutar TL']]],issues:['Mutabakat uyarıları',[['doc_no','İş emri'],['product','Mamul'],['reason','İnceleme nedeni']]]};
const allocationKinds={labor:'İşçilik',machine:'Makine',overhead:'Genel üretim gideri'};
const allocationStates={pending:'Bekliyor',posted:'Kesinleşti',cancelled:'İptal'};
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
function ProductionCostBoard(){
  const {user}=useAuth();const [range,setRange]=useState(()=>({from:today().slice(0,7)+'-01',to:today()})),[draft,setDraft]=useState(range),[tab,setTab]=useState('rows'),[search,setSearch]=useState(''),[sort,setSort]=useState({sortKey:'doc_no',descending:false}),[page,setPage]=useState(0),[size,setSize]=useState(50);
  const q=useQuery({queryKey:['production-cost',user?.company_id,user?.id,user?.role,range],queryFn:()=>getProductionCosts({data:range})});const d=q.data,keys=tabs[tab][1].map(([key,label])=>({key,label}));
  const source = tab==='allocations' ? (d?.allocations??[]).map(row=>({...row,
    state:row.status==="pending"&&row.carry_journal_id?"151 yarı mamulde":allocationStates[row.status],kind_label:allocationKinds[row.kind]})) : d?.[tab]??[];
  const rows=filterGrid(source,keys,{search,...sort}),last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(page,last);
  const amount=v=>v==null?'—':v.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
  function download(){const url=URL.createObjectURL(new Blob(['\uFEFF'+gridCsv(keys,rows)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`efe-uretim-maliyet-${tab}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <section className="grid gap-2 text-sm"><header className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-lg font-semibold">Üretim maliyet merkezi</h1><div className="flex gap-2 items-center">{canOpen(user,'/uretim')&&<Link to="/uretim" className="underline">İş emirleri</Link>}{canOpen(user,'/muhasebe')&&<Link to="/muhasebe" className="underline">Mizan</Link>}<Button size="sm" variant="outline" onClick={()=>q.refetch()}>Yenile</Button><Button size="sm" variant="outline" disabled={!d} onClick={download}>CSV aktar</Button></div></header><p className="text-xs text-muted-foreground">Sarf, mamul girişi, anormal fire ve kesinleşen fiili gider yüklemeleri iş emri bazında mutabıklaştırılır. Toplamlar mutabık kayıtları içerir.</p>
  <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">{[['İş emri',d?.totals.orders],['Mutabık',d?.totals.verified],['İnceleme',d?.totals.review],['Sarf TL',amount(d?.totals.material)],['Fiili ek gider TL',amount(d?.totals.additional)],['Mamul TL',amount(d?.totals.inventory)],['Anormal fire TL',amount(d?.totals.waste)]].map(([label,v])=><div key={label} className="border rounded px-2 py-1"><span className="text-xs text-muted-foreground">{label}</span><div className="font-semibold tabular-nums">{v??'—'}</div></div>)}</div>
  <form className="flex flex-wrap items-end gap-2 border rounded p-2" onSubmit={e=>{e.preventDefault();setRange(draft);setPage(0);}}><label className="grid gap-1 text-xs">Başlangıç<Input type="date" required max={today()} className="h-8" value={draft.from} onChange={e=>setDraft(v=>({...v,from:e.target.value}))}/></label><label className="grid gap-1 text-xs">Bitiş<Input type="date" required min={draft.from} max={today()} className="h-8" value={draft.to} onChange={e=>setDraft(v=>({...v,to:e.target.value}))}/></label><Button size="sm">Dönemi uygula</Button></form>
  {permits(user,'ledger:write')&&<AllocationForm key={user.id} allocations={d?.allocations??[]} refresh={q.refetch}/>}
  <CostScenario key={`${user?.company_id}:${user?.id}:${user?.role}:${range.from}:${range.to}`} rows={d?.rows??[]} range={range}/>
  <nav className="flex flex-wrap gap-1 border-b pb-1">{Object.entries(tabs).filter(([k])=>!['sourcePool','wip','batches','materialStages'].includes(k)||permits(user,'ledger:read','cash:read')).map(([k,[label]])=><Button key={k} size="sm" variant={tab===k?'default':'outline'} onClick={()=>{setTab(k);setSearch('');setPage(0);setSort({sortKey:tabs[k][1][0][0],descending:false});}}>{label} ({d?.[k]?.length??0})</Button>)}</nav>
  <div className="flex flex-wrap gap-2 items-center"><Input className="h-8 max-w-64" placeholder="Tabloda ara" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/><label className="text-xs">Sayfa boyutu <select className="border rounded h-8 bg-background" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(0);}}>{[25,50,100,250].map(n=><option key={n}>{n}</option>)}</select></label><span className="text-xs">{rows.length} kayıt · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current===0} onClick={()=>setPage(current-1)}>Önceki</Button><Button size="sm" variant="outline" disabled={current===last} onClick={()=>setPage(current+1)}>Sonraki</Button></div>
  {q.isError&&<p role="alert" className="text-destructive">{q.error.message}</p>}{q.isPending&&<p>Yükleniyor…</p>}<div className="overflow-auto border rounded"><table className="w-full text-xs whitespace-nowrap"><thead className="bg-muted"><tr>{keys.map(({key,label})=><th key={key} className="text-left p-2"><button onClick={()=>{setSort(v=>({sortKey:key,descending:v.sortKey===key?!v.descending:false}));setPage(0);}}>{label} {sort.sortKey===key?(sort.descending?'↓':'↑'):'↕'}</button></th>)}</tr></thead><tbody>{rows.slice(current*size,(current+1)*size).map(r=><tr key={r.id} className="border-t hover:bg-muted/50">{keys.map(({key})=><td key={key} className="px-2 py-1.5 tabular-nums">{typeof r[key]==='number'?r[key].toLocaleString('tr-TR',{maximumFractionDigits:6}):r[key]??'—'}</td>)}</tr>)}</tbody></table>{!rows.length&&!q.isPending&&<p className="p-3">Kayıt yok.</p>}</div></section>;
}

function CostScenario({rows,range}){
  const [form,setForm]=useState({id:'',labor:0,machine:0,overhead:0});
  const mutation=useMutation({mutationFn:data=>getProductionCostScenario({data})});
  const eligible=rows.filter(r=>r.status==='Mutabık'&&r.accepted>0);
  const result=mutation.data;
  function change(key,value){mutation.reset();setForm(v=>({...v,[key]:value}));}
  return <details className="border rounded p-2"><summary className="cursor-pointer font-medium">İşçilik / makine / genel gider senaryosu</summary><p className="text-xs text-muted-foreground mt-2">Yalnız seçilen iş emrinin kabul edilen mamulüne yüklenmesi varsayılan ek giderler. Muhasebe fişi, stok maliyeti veya iş emri değişmez. Fireye düşen ek giderler ve gider dağıtımı dahil değildir.</p><form className="flex flex-wrap items-end gap-2 mt-2" onSubmit={e=>{e.preventDefault();mutation.mutate({...range,...form});}}><label className="grid gap-1 text-xs">Mutabık iş emri<select className="h-8 border rounded bg-background max-w-64" required value={form.id} onChange={e=>change('id',e.target.value)}><option value="">Seçiniz</option>{eligible.map(r=><option key={r.id} value={r.id}>{r.doc_no} · {r.product}</option>)}</select></label>{[['labor','İşçilik TL'],['machine','Makine TL'],['overhead','Genel gider TL']].map(([key,label])=><label key={key} className="grid gap-1 text-xs">{label}<Input className="h-8 w-32" type="number" min={0} max={1000000000} step="0.01" required value={form[key]} onChange={e=>change(key,e.target.valueAsNumber)}/></label>)}<Button size="sm" disabled={!eligible.some(r=>r.id===form.id)||mutation.isPending}>Maliyet önizle</Button></form>{mutation.isError&&<p role="alert" className="text-destructive mt-2">{mutation.error.message}</p>}{result&&<div className="overflow-auto mt-2"><table className="w-full text-xs"><thead className="bg-muted"><tr>{['İş emri','Mamul miktarı','Kayıtlı mamul TL','Ek maliyet TL','Senaryo toplam TL','Senaryo birim TL'].map(h=><th key={h} className="text-left p-2">{h}</th>)}</tr></thead><tbody><tr>{[result.doc_no,result.accepted,result.material,result.additional,result.total,result.unit_cost].map((v,i)=><td key={i} className="p-2 tabular-nums">{typeof v==='number'?v.toLocaleString('tr-TR',{maximumFractionDigits:6}):v}</td>)}</tr></tbody></table></div>}</details>;
}

function AllocationForm({allocations,refresh}){
  const [mode,setMode]=useState('allocate');
  const mutation=useMutation({mutationFn:({operation,data})=>{
    if(operation==='reverseMaterial')return reverseProductionMaterial({data});
    if(operation==='reverse')return reverseProductionBatch({data});
    if(operation==='material')return stageProductionMaterials({data});
    if(operation==='carry')return postProductionCarry({data});
    if(operation==='cancel')return withdrawProductionAllocation({data});
    if(operation==='accounts')return prepareProductionExpenseAccounts();
    return saveProductionAllocation({data});
  },onSuccess:()=>refresh()});
  function submit(event){
    event.preventDefault();
    const data=Object.fromEntries(new FormData(event.currentTarget));
    if(data.number!==undefined) data.number=Number(data.number);
    if(data.amount==='')delete data.amount;
    if(data.qty==='')delete data.qty;
    else if(data.qty!==undefined) data.qty=Number(data.qty);
    if (data.expected_staged!==undefined) {
      if (data.qty===undefined) delete data.expected_staged;
      else data.expected_staged=Number(data.expected_staged);
    }
    if(data.carry_date==='')delete data.carry_date;
    mutation.mutate({operation:mode,data});
  }
  return <details className="rounded border p-2">
    <summary className="cursor-pointer font-medium">Fiili gider yüklemesi</summary>
    <p className="my-2 text-xs text-muted-foreground">720/730 gideri açık iş emrine bağlayın. Dönemler arası aktarım için kaynak ayda açık bir fiş tarihi seçin. 151 fişi oluştuktan sonra yükleme tamamlamada mamul veya fireye aktarılır. 151 sekmesi rapor bitiş tarihindeki bakiyeyi gösterir.</p>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={()=>{mutation.reset();setMode('allocate');}}>Kaynak gider bağla</Button>
      <Button size="sm" variant="outline" onClick={()=>{mutation.reset();setMode('material');}}>Malzemeyi 151’e sarf et</Button>
      <Button size="sm" variant="outline" onClick={()=>{mutation.reset();setMode('reverse');}}>Son mamul partisini ters kaydet</Button>
      <Button size="sm" variant="outline" onClick={()=>{mutation.reset();setMode('reverseMaterial');}}>Son malzeme sarfını ters kaydet</Button>
      <Button size="sm" variant="outline" onClick={()=>{mutation.reset();setMode('carry');}}>151 yarı mamule aktar</Button>
      <Button size="sm" variant="outline" onClick={()=>{mutation.reset();setMode('cancel');}}>Bekleyen yüklemeyi iptal et</Button>
      <Button size="sm" variant="outline" disabled={mutation.isPending}
        onClick={()=>mutation.mutate({operation:'accounts'})}>Eksik 720/730 hesaplarını aç</Button>
    </div>
    <form key={mode} className="mt-2 flex flex-wrap items-end gap-2" onSubmit={submit}>
      {mode==='allocate'?<>
        <label className="grid gap-1 text-xs">İş emri no<Input name="order_no" className="h-8" required maxLength={40}/></label>
        <label className="grid gap-1 text-xs">Gider belge no<Input name="expense_no" className="h-8" required maxLength={40}/></label>
        <label className="grid gap-1 text-xs">Yüklenecek TL<Input name="amount" type="number" min="0.01" max="9999999999.99" step="0.01" className="h-8 w-36" placeholder="Tam tutar"/></label>
        <label className="grid gap-1 text-xs">151 fiş tarihi (isteğe bağlı)<Input type="date" name="carry_date" max={today()} className="h-8"/></label>
        <label className="grid gap-1 text-xs">Gider türü<select name="kind" className="h-8 rounded border bg-background" required>
          {Object.entries(allocationKinds).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select></label>
      </>:mode==='reverse'||mode==='reverseMaterial'?<>
        <label className="grid gap-1 text-xs">İş emri no<Input name="order_no" className="h-8" required maxLength={40}/></label>
        <label className="grid gap-1 text-xs">{mode==="reverseMaterial"?"Ters kaydedilecek sarf sıra no":"Ters kaydedilecek parti no"}<Input name="number" type="number" min="1" step="1" className="h-8" required/></label>
      </>:mode==='material'?<>
        <label className="grid gap-1 text-xs">İş emri no<Input name="order_no" className="h-8" required maxLength={40}/></label>
        <label className="grid gap-1 text-xs">Sarfın karşıladığı mamul miktarı<Input name="qty" type="number" min=".001" max="10000000" step=".001" className="h-8" placeholder="Boşsa tam reçete"/></label>
        <label className="grid gap-1 text-xs">Önceki birikimli sarf (mamul miktarı)<Input name="expected_staged" type="number" min="0" max="10000000" step=".001" defaultValue="0" className="h-8" /></label>
      </>:<label className="grid gap-1 text-xs">Bekleyen yükleme<select name="id" className="h-8 rounded border bg-background" required>
        <option value="">Seçiniz</option>
        {allocations.filter(row=>row.status==='pending'&&!row.carry_journal_id).map(row=><option key={row.id} value={row.id}>{row.order_no} · {row.expense_no}</option>)}
      </select></label>}
      {mode==="carry"&&<label className="grid gap-1 text-xs">151 fiş tarihi<Input type="date" name="date" max={today()} required className="h-8"/></label>}
      <label className="grid gap-1 text-xs">Gerekçe<Input name="reason" className="h-8" required minLength={5} maxLength={300}/></label>
      <Button size="sm" disabled={mutation.isPending}>{mode==='allocate'?'Bağla':mode==='carry'?'151 fişini kaydet':mode==='material'?'Sarf fişini kaydet':(mode==='reverse'||mode==='reverseMaterial')?'Ters fişi kaydet':'İptali kaydet'}</Button>
    </form>
    {mutation.isError&&<p role="alert" className="mt-2 text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess&&<p role="status" className="mt-2">İşlem kaydedildi.</p>}
  </details>;
}
