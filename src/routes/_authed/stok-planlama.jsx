import StockAiPanel from '@/components/erp/StockAiPanel';
import StockHoldPanel from '@/components/erp/StockHoldPanel';
import LotRecall from '@/components/erp/LotRecall';
import {useState} from 'react';
import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {createReplenishmentRFQ} from '@/lib/supplier-rfq-fns';
import {getPurchaseBudgetCenters} from '@/lib/server-fns';
import EntityFormDialog from '@/components/EntityFormDialog';
import {getReplenishmentOverview,getStockAge} from '@/lib/governance-fns';
import {useAuth} from '@/lib/AuthContext';
import {permits} from '@/lib/permissions';
import {filterGrid,gridCsv} from '@/lib/grid-tools';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
export const Route=createFileRoute('/_authed/stok-planlama')({component:Planning});
const tabs={
  rows:{label:'İkmal ihtiyaçları',cols:[['code','Kod'],['product','Ürün'],['category','Kategori'],['brand','Marka'],['unit','Birim'],['state','Durum'],['usable','Kullanılabilir',1],['held','Bloke / karantina',1],['reserved','Rezervasyon',1],['free','Serbest',1],['minimum','Asgari',1],['safety','Emniyet',1],['maximum','Azami',1],['surplus','Azami üstü',1],['inbound','Açık alış',1],['projected','Tahmini serbest',1],['needNow','Bugünkü ihtiyaç',1],['needAfter','Alış sonrası ihtiyaç',1],['expired','SKT geçmiş',1],['soon','SKT yaklaşan',1],['excluded','Diğer depo',1],['negative','Negatif lot',1]]},
  age:{label:'Stok yaşlandırma',cols:[['code','Kod'],['product','Ürün'],['warehouse','Depo'],['location','Raf'],['lot','Lot'],['unit','Birim'],['qty','Bakiye',1],['unknown_qty','Kökeni belirsiz',1],['age','Ort. yaş (gün)',1],['oldest_age','En eski (gün)',1],['last_sale','Son satış çıkışı'],['idle_label','Satış hareketi'],['state','Mutabakat']]},
  lotRows:{label:'Depo / raf / lot',cols:[['code','Kod'],['product','Ürün'],['warehouse','Depo'],['location','Raf'],['lot','Lot'],['expiry','SKT'],['qty','Miktar',1],['state','Durum']]},
  reservations:{label:'Satış rezervasyonları',cols:[['doc','Sipariş'],['date','Sipariş tarihi'],['status','Belge durumu'],['code','Kod'],['product','Ürün'],['unit','Birim'],['qty','Sipariş',1],['delivered','Sevk edilen',1],['remaining','Rezerve',1]]},
  incoming:{label:'Açık alış satırları',cols:[['doc','Sipariş'],['date','Sipariş tarihi'],['code','Kod'],['product','Ürün'],['unit','Birim'],['qty','Sipariş',1],['received','Alınan',1],['remaining','Kalan',1]]},
  issues:{label:'Veri uyarıları',cols:[['code','Kod'],['product','Ürün'],['doc','Belge / lot'],['reason','İnceleme nedeni']]},
};
function Planning(){
  const {user}=useAuth(),[days,setDays]=useState(30),[tab,setTab]=useState('rows'),[search,setSearch]=useState(''),[product,setProduct]=useState(''),[state,setState]=useState(''),[sort,setSort]=useState({sortKey:'needAfter',descending:true}),[size,setSize]=useState(50),[page,setPage]=useState(0);
  const [ageFilter,setAgeFilter]=useState(null);
  const [proposal,setProposal]=useState(null),[created,setCreated]=useState(null);
  const canRequest=permits(user,'purchase:create');
  const centers=useQuery({queryKey:['replenishment-centers',user?.company_id,user?.id,user?.role],
    enabled:canRequest&&Boolean(proposal),queryFn:()=>getPurchaseBudgetCenters()});
  const q=useQuery({queryKey:['replenishment',user?.company_id,user?.id,user?.role,days],queryFn:()=>getReplenishmentOverview({data:{days}})});
  const d=q.data;
  const ageCriteria=ageFilter??{as_of:d?.today,idle_days:90};
  const ageQuery=useQuery({queryKey:['stock-age',user?.company_id,user?.id,user?.role,ageCriteria],
    enabled:tab==='age'&&Boolean(ageCriteria.as_of),queryFn:()=>getStockAge({data:ageCriteria})});
  const columns=tabs[tab].cols,keys=columns.map(([key,label])=>({key,label}));
  const source=tab==='age'?(ageQuery.data?.rows??[]).map(row=>({...row,
    idle_label:row.idle==null?'Belirsiz':row.idle?'Hareketsiz':'Hareketsizlik eşiğine ulaşmadı'})):d?.[tab]??[];
  const base=source.filter(r=>(!product||(tab==='rows'?r.id:r.product_id)===product)&&(!state||r.state===state));
  const rows=filterGrid(base,keys,{search,...sort}),last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(page,last);
  const chosen=(d?.rows??[]).filter(r=>!product||r.id===product);
  const count=fn=>chosen.filter(fn).length;
  function choose(t){setTab(t);setState('');setPage(0);setSearch('');setSort({sortKey:t==='rows'?'needAfter':'code',descending:t==='rows'});}
  function download(){const url=URL.createObjectURL(new Blob(['\uFEFF'+gridCsv(keys,rows)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`efe-ikmal-${tab}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <section className="grid gap-2 text-sm"><header className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-lg font-semibold">Stok ve ikmal planlama merkezi</h1><div className="flex flex-wrap items-center gap-2">{permits(user,'warehouse:read')&&<Link to="/stok" className="underline">Stok hareketleri</Link>}{permits(user,'purchase:read')&&<Link to="/tedarik-merkezi" className="underline">Tedarik merkezi</Link>}<Button size="sm" variant="outline" onClick={()=>tab==="age"?ageQuery.refetch():q.refetch()}>Yenile</Button><Button size="sm" variant="outline" disabled={tab==='age'?!ageQuery.data:!d} onClick={download}>CSV aktar</Button></div></header>
    <p className="text-xs text-muted-foreground">Güncel kayıtlar · {d?.today??'—'}. Serbest = aktif ana depo SKT uygun stok − açık satış rezervasyonu. Tahmini = serbest + henüz teslim alınmamış onaylı alış. Termin bilinmediğinden gelecekteki teslim garanti değildir. Öneriler sipariş oluşturmaz; üretim ihtiyacı ve gelecekteki SKT kaybı dahil değildir.</p>
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">{[['Bugünkü ihtiyaç',count(r=>r.needNow>0)],['Alış sonrası ihtiyaç',count(r=>r.needAfter>0)],['SKT geçmiş',count(r=>r.expired>0)],['SKT yaklaşan',count(r=>r.soon>0)],['İnceleme gereken',count(r=>r.state==='İnceleme')]].map(([l,n])=><div key={l} className="border rounded px-2 py-1.5"><div className="text-xs text-muted-foreground">{l} · ürün</div><strong className="tabular-nums">{n}</strong></div>)}</div>
    <nav className="flex flex-wrap gap-1 border-b pb-1">{Object.entries(tabs).map(([k,v])=><Button key={k} size="sm" variant={tab===k?'default':'outline'} onClick={()=>choose(k)}>{v.label} {k==='age'&&!ageQuery.data?'':`(${k==='age'?ageQuery.data.rows.length:d?.[k]?.length??0})`}</Button>)}</nav>
    {tab==='age'&&<form className="flex flex-wrap items-end gap-2 rounded border p-2" onSubmit={event=>{
      event.preventDefault();
      const values=new FormData(event.currentTarget);
      setAgeFilter({as_of:String(values.get('as_of')),idle_days:Number(values.get('idle_days'))});
      setPage(0);
    }}>
      <label className="grid gap-1 text-xs">Bakiye tarihi<Input type="date" name="as_of" className="h-8" required max={d?.today} defaultValue={ageCriteria.as_of}/></label>
      <label className="grid gap-1 text-xs">Satışsız gün eşiği<Input type="number" name="idle_days" className="h-8 w-24" required min={1} max={3650} defaultValue={ageCriteria.idle_days}/></label>
      <Button size="sm">Yaşlandırmayı uygula</Button>
      <span className="text-xs text-muted-foreground">Lot bakiyesi FIFO varsayımıyla yaşlandırılır. Kaynak tarihi izlenemeyen girişler ayrı gösterilir.</span>
    </form>}
    <div className="flex flex-wrap items-center gap-2"><Input className="h-8 max-w-56" placeholder="Tabloda ara..." value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/><select aria-label="Ürün" className="h-8 border rounded bg-background max-w-56" value={product} onChange={e=>{setProduct(e.target.value);setPage(0);}}><option value="">Tüm ürünler</option>{(d?.rows??[]).map(r=><option key={r.id} value={r.id}>{r.code} · {r.product}</option>)}</select>{['rows','lotRows'].includes(tab)&&<select aria-label="Durum" className="h-8 border rounded bg-background" value={state} onChange={e=>{setState(e.target.value);setPage(0);}}><option value="">Tüm durumlar</option>{[...new Set((d?.[tab]??[]).map(r=>r.state))].map(v=><option key={v}>{v}</option>)}</select>}<label className="text-xs">SKT uyarısı <select className="h-8 border rounded bg-background" value={days} onChange={e=>{setDays(Number(e.target.value));setPage(0);}}>{[0,7,15,30,60,90,180,365].map(v=><option key={v} value={v}>{v} gün</option>)}</select></label><label className="text-xs">Sayfa <select className="h-8 border rounded bg-background" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(0);}}>{[25,50,100,250].map(v=><option key={v}>{v}</option>)}</select></label><span className="text-xs">{rows.length} kayıt · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={!current} onClick={()=>setPage(current-1)}>Önceki</Button><Button size="sm" variant="outline" disabled={current>=last} onClick={()=>setPage(current+1)}>Sonraki</Button></div>
    <StockAiPanel/>
    <StockHoldPanel products={d?.rows??[]}/>
    <LotRecall products={d?.rows??[]}/>
    {created&&<p role="status"><Link className="underline" to="/tedarikci-teklifleri">{created.doc_no} teklif talebi açıldı</Link></p>}
    {proposal&&<EntityFormDialog open onOpenChange={open=>{if(!open)setProposal(null);}} title={`İkmal talebi · ${proposal.code} · ${proposal.needAfter} ${proposal.unit}`}
      initial={{required_date:d?.today}} submitLabel="Teklif talebini aç"
      fields={[{name:'required_date',label:'İhtiyaç tarihi',type:'date',required:true},
        {name:'budget_center_id',label:'Stok bütçesi masraf merkezi',type:'select',
          options:(centers.data??[]).map(center=>({value:center.id,label:`${center.code} · ${center.name}`}))}]}
      onSubmit={async fields=>{
        if(centers.error)throw centers.error;
        const request=await createReplenishmentRFQ({data:{product_id:proposal.id,expected_qty:proposal.needAfter,...fields}});
        setCreated(request);await q.refetch();
      }}/>}
    {tab==="age"&&ageQuery.error&&<p role="alert" className="text-destructive">{ageQuery.error.message}</p>}
    {tab==="age"&&ageQuery.isFetching&&<p>Yaşlandırma hesaplanıyor…</p>}
    {q.error&&<p role="alert" className="text-red-600">{q.error.message}</p>}{q.isLoading&&<p>Yükleniyor...</p>}
    <div className="border rounded overflow-auto max-h-[65vh]"><table className="w-full whitespace-nowrap text-xs"><thead className="sticky top-0 bg-muted"><tr>{columns.map(([k,l,n])=><th key={k} className={'px-2 py-2 '+(n?'text-right':'text-left')}><button onClick={()=>{setSort(s=>({sortKey:k,descending:s.sortKey===k?!s.descending:!!n}));setPage(0);}}>{l}{sort.sortKey===k?(sort.descending?' ↓':' ↑'):' ↕'}</button></th>)}{tab==="rows"&&canRequest&&<th className="px-2 py-2 text-left">İşlem</th>}</tr></thead><tbody>{rows.slice(current*size,(current+1)*size).map((r,i)=><tr key={r.id??i} className="border-t hover:bg-muted/60">{columns.map(([k,,n])=><td key={k} className={'px-2 py-1.5 '+(n?'text-right tabular-nums':'')}>{k==='product'&&tab==='rows'?<button className="underline" onClick={()=>{setProduct(r.id);choose('lotRows');}}>{r[k]}</button>:n&&r[k]!=null?Number(r[k]).toLocaleString('tr-TR',{maximumFractionDigits:3}):r[k]??'—'}</td>)}{tab==="rows"&&canRequest&&<td className="px-2">{r.needAfter>0&&<Button size="sm" variant="outline" onClick={()=>setProposal(r)}>İkmal talebi</Button>}</td>}</tr>)}{!rows.length&&<tr><td colSpan={columns.length+(tab==="rows"&&canRequest?1:0)} className="p-3">Kayıt yok.</td></tr>}</tbody></table></div></section>;
}
