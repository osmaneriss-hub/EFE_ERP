import {useState} from 'react';
import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {useAuth} from '@/lib/AuthContext';
import {permits} from '@/lib/permissions';
import {getRFQs,createRFQ,recordRFQBid,resolveRFQ,createPurchaseRequest,decidePurchaseRequest,cancelPurchaseRequest,convertPurchaseRequest} from '@/lib/supplier-rfq-fns';
import {gridCsv} from '@/lib/grid-tools';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
export const Route=createFileRoute('/_authed/tedarikci-teklifleri')({component:RFQPage});
const labels={open:'Teklif toplama',contract_pending:'Sözleşme bekliyor',awarded:'Siparişe dönüştü',cancelled:'İptal'};
const money=v=>Number(v).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
const cell='px-2 py-1 text-left';
const dateClass='h-8 border rounded bg-background px-1';
function RFQPage(){const {user}=useAuth();return <RFQWorkspace key={`${user?.company_id}/${user?.id}/${user?.role}`} user={user}/>;}
function RFQWorkspace({user}){
  const [selected,setSelected]=useState(''),[search,setSearch]=useState(''),[status,setStatus]=useState(''),[creating,setCreating]=useState('');
  const client=useQueryClient(),key=['supplier-rfq',user?.company_id,user?.id,user?.role];
  const q=useQuery({queryKey:key,queryFn:()=>getRFQs()});const board=q.data,requests=board?.requests??[];
  const rows=requests.filter(r=>(!status||status===r.status)&&`${r.doc_no} ${r.title} ${r.note??''}`.toLocaleLowerCase('tr-TR').includes(search.toLocaleLowerCase('tr-TR'))),r=requests.find(v=>v.id===selected);
  const refresh=()=>client.invalidateQueries();
  return <section className="grid gap-2 text-sm"><header className="flex flex-wrap gap-2 items-center"><h1 className="text-lg font-semibold mr-auto">Tedarikçi teklif ve satın alma karar merkezi</h1><Link to="/tedarik-merkezi" className="underline text-xs">Tedarik merkezi</Link><Link to="/satin-alma" className="underline text-xs">Alış siparişleri</Link><Button size="sm" variant="outline" onClick={()=>q.refetch()}>Yenile</Button>{permits(user,'purchase:create')&&<>
      <Button size="sm" onClick={()=>setCreating(v=>v==='purchase'?'':'purchase')}>Yeni satın alma talebi</Button>
      <Button size="sm" variant="outline" onClick={()=>setCreating(v=>v==='rfq'?'':'rfq')}>Yeni teklif talebi</Button>
    </>}</header>
    <p className="text-xs text-muted-foreground">Manuel teklif toplama · aynı temel birimli ürün sepeti · TL / KDV hariç birim fiyat · termin karşılaştırması · seçilen tekliften tek taslak sipariş. Dış sistemlere gönderim yapılmaz.</p>
    <div className="grid grid-cols-3 gap-1">{Object.entries(labels).map(([k,v])=><button key={k} className={`border rounded px-2 py-1 text-left ${status===k?'bg-muted':''}`} onClick={()=>setStatus(status===k?'':k)}><span className="text-xs">{v}</span><strong className="block">{requests.filter(r=>r.status===k).length}</strong></button>)}</div>
    {q.error&&<p role="alert" className="text-red-600">{q.error.message}</p>}
    {creating&&board&&<NewRFQ key={creating} board={board} purchase={creating==='purchase'}
      onCreated={async row=>{if(creating==='rfq')setSelected(row.id);setCreating('');await refresh();}}/>}
    {board&&<PurchaseRequests rows={board.purchaseRequests??[]} user={user} refresh={refresh} selectRFQ={setSelected}/>}
    <div className="flex gap-2 items-center"><Input className="h-8 max-w-64" placeholder="Talep no / başlık ara" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Talep durumu" className={dateClass} value={status} onChange={e=>setStatus(e.target.value)}><option value="">Tüm durumlar</option>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><span className="text-xs">{rows.length} talep</span></div>
    <div className="border rounded overflow-auto max-h-52"><table className="w-full text-xs whitespace-nowrap"><thead className="sticky top-0 bg-muted"><tr>{['Talep no','Başlık','İhtiyaç tarihi','Durum','Ürün','Teklif','Masraf merkezi','Sipariş'].map(v=><th key={v} className={cell}>{v}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id} className={`border-t ${selected===r.id?'bg-muted':''}`}><td className={cell}><button className="underline" onClick={()=>setSelected(r.id)}>{r.doc_no}</button></td><td>{r.title}</td><td>{r.required_date}</td><td>{labels[r.status]}</td><td>{r.lines.length}</td><td>{r.bids.length}</td><td>{r.budget_center_code??'—'}</td><td>{r.order_no??'—'}</td></tr>)}{!rows.length&&<tr><td colSpan={8} className="p-2">{q.isLoading?'Yükleniyor…':'Kayıt yok.'}</td></tr>}</tbody></table></div>
    {r&&<RFQDetail key={`${r.id}/${r.revision}`} r={r} board={board} user={user} refresh={refresh}/>}
  </section>;
}
function NewRFQ({board,onCreated,purchase}){
  const [title,setTitle]=useState(''),[day,setDay]=useState(board.today),[note,setNote]=useState(''),[center,setCenter]=useState(''),[lines,setLines]=useState([{product_id:'',qty:''}]);
  const m=useMutation({mutationFn:()=>(purchase?createPurchaseRequest:createRFQ)({data:{title,required_date:day,note,budget_center_id:center||undefined,lines:lines.map(l=>({...l,qty:Number(l.qty)}))}}),onSuccess:onCreated});
  function change(i,patch){setLines(v=>v.map((l,j)=>i===j?{...l,...patch}:l));}
  return <form className="border rounded p-2 grid gap-2" onSubmit={e=>{e.preventDefault();m.mutate();}}><h2 className="font-semibold">{purchase?"Satın alma talebi":"Yeni teklif talebi"}</h2><div className="flex flex-wrap gap-2 items-center"><Input className="h-8 max-w-64" aria-label="Talep başlığı" placeholder="Talep başlığı" required minLength={2} maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/><label className="text-xs">İhtiyaç tarihi <input className={dateClass} type="date" required min={board.today} value={day} onChange={e=>setDay(e.target.value)}/></label><label className="text-xs">Stok alım bütçesi <select className={dateClass} value={center} onChange={e=>setCenter(e.target.value)}><option value="">Masraf merkezi seçilmedi</option>{board.centers.map(c=><option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></label><Input className="h-8 max-w-64" placeholder="Açıklama" maxLength={300} value={note} onChange={e=>setNote(e.target.value)}/></div>
    <div className="overflow-auto max-h-64"><table className="w-full text-xs"><thead className="bg-muted"><tr><th className={cell}>Ürün</th><th className={cell}>Temel birimde miktar</th><th className={cell}>İşlem</th></tr></thead><tbody>{lines.map((l,i)=><tr key={i} className="border-t"><td className={cell}><select className={dateClass+' w-full'} aria-label={`${i+1}. ürün`} required value={l.product_id} onChange={e=>change(i,{product_id:e.target.value})}><option value="">Ürün seçin</option>{board.products.map(p=><option key={p.id} value={p.id} disabled={lines.some((x,j)=>i!==j&&x.product_id===p.id)}>{p.code} · {p.name} ({p.unit??'—'})</option>)}</select></td><td className={cell}><Input className="h-8 max-w-36" type="number" aria-label={`${i+1}. miktar`} step="0.001" min="0.001" max="10000000" required value={l.qty} onChange={e=>change(i,{qty:e.target.value})}/></td><td className={cell}><Button size="sm" variant="outline" type="button" disabled={lines.length===1} onClick={()=>setLines(v=>v.filter((_,j)=>j!==i))}>Çıkar</Button></td></tr>)}</tbody></table></div><div className="flex gap-2"><Button size="sm" type="button" variant="outline" disabled={lines.length>=100} onClick={()=>setLines(v=>[...v,{product_id:'',qty:''}])}>Ürün satırı ekle</Button><Button size="sm" disabled={m.isPending}>Talebi kaydet</Button></div>{m.error&&<p role="alert" className="text-red-600">{m.error.message}</p>}</form>;
}
const purchaseStatus={pending:"Onay bekliyor",approved:"Onaylı",rejected:"Reddedildi",cancelled:"İptal",rfq_opened:"Teklife açıldı"};

function PurchaseRequests({rows,user,refresh,selectRFQ}) {
  const [selected,setSelected]=useState("");
  const [reason,setReason]=useState("");
  const row=rows.find(item=>item.id===selected);
  const mutation=useMutation({mutationFn:decision=>{
    const base={id:row.id,revision:row.revision};
    if (decision==="convert") return convertPurchaseRequest({data:base});
    if (decision==="cancel") return cancelPurchaseRequest({data:{...base,reason}});
    return decidePurchaseRequest({data:{...base,decision,reason}});
  },onSuccess:async(result,decision)=>{
    if (decision==="convert") selectRFQ(result.id);
    setReason("");
    await refresh();
  }});
  const own=row?.created_by===user?.id;
  return <details className="border rounded p-2">
    <summary className="cursor-pointer font-medium">Satın alma talepleri ({rows.length})</summary>
    <div className="overflow-auto max-h-48 mt-2"><table className="w-full whitespace-nowrap text-xs">
      <thead className="sticky top-0 bg-muted"><tr>{["Talep no","Başlık","İhtiyaç tarihi","Durum","Teklif talebi"].map(label=><th key={label} className={cell}>{label}</th>)}</tr></thead>
      <tbody>{rows.map(item=><tr key={item.id} className="border-t">
        <td className={cell}><button className="underline" onClick={()=>{setSelected(item.id);setReason("");mutation.reset();}}>{item.doc_no}</button></td>
        <td>{item.title}</td><td>{item.required_date}</td><td>{purchaseStatus[item.status]}</td>
        <td>{item.rfq_no&&<button className="underline" onClick={()=>selectRFQ(item.rfq_id)}>{item.rfq_no}</button>}</td>
      </tr>)}</tbody>
    </table></div>
    {row&&<div className="mt-2 grid gap-2 border-t pt-2">
      <p>{row.doc_no} · {row.lines.map(line=>`${line.code} · ${line.qty} ${line.unit}`).join(", ")}</p>
      {row.decision_reason&&<p>{row.decision_reason}</p>}
      {row.status==="pending"&&<div className="flex flex-wrap items-center gap-2">
        <Input className="h-8 max-w-80" aria-label="Satın alma talebi karar gerekçesi" value={reason}
          maxLength={300} onChange={e=>setReason(e.target.value)}/>
        {!own&&permits(user,"purchase:approve")&&<>
          <Button size="sm" disabled={mutation.isPending||reason.trim().length<5} onClick={()=>mutation.mutate("approve")}>Satın alma talebini onayla</Button>
          <Button size="sm" variant="outline" disabled={mutation.isPending||reason.trim().length<5} onClick={()=>mutation.mutate("reject")}>Satın alma talebini reddet</Button>
        </>}
        {own&&permits(user,"purchase:create")&&<Button size="sm" variant="outline"
          disabled={mutation.isPending||reason.trim().length<5} onClick={()=>mutation.mutate("cancel")}>Satın alma talebini iptal et</Button>}
      </div>}
      {row.status==="approved"&&permits(user,"purchase:create")&&<Button size="sm" className="justify-self-start"
        disabled={mutation.isPending} onClick={()=>mutation.mutate("convert")}>Onaylı talebi teklife aç</Button>}
    </div>}
    {mutation.error&&<p role="alert">{mutation.error.message}</p>}
  </details>;
}
function RFQDetail({r,board,user,refresh}){
  const [tab,setTab]=useState('bids'),[adding,setAdding]=useState(false),[bidNo,setBidNo]=useState(0),[reason,setReason]=useState(''),[direction,setDirection]=useState(false);
  const bids=[...r.bids].sort((a,b)=>direction?b.total_net-a.total_net:a.total_net-b.total_net||a.bid_no-b.bid_no),bid=r.bids.find(v=>v.bid_no===bidNo),review=permits(user,'purchase:approve')&&r.status==='open';
  const award=useMutation({mutationFn:action=>resolveRFQ({data:{id:r.id,revision:r.revision,action,bid_no:bidNo||undefined,reason}}),onSuccess:refresh});
  function exportBids(){const cols=[['party','Tedarikçi'],['reference','Referans'],['valid_until','Geçerlilik'],['promised_date','Termin'],['total_net','Net TL'],['total_vat','KDV TL'],['total_gross','Genel toplam TL']].map(([key,label])=>({key,label}));const u=URL.createObjectURL(new Blob(['\uFEFF'+gridCsv(cols,bids)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=r.doc_no+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
  return <div className="border rounded p-2 grid gap-2"><header className="flex flex-wrap gap-2 items-center"><h2 className="font-semibold mr-auto">{r.doc_no} · {r.title} · {labels[r.status]}</h2><span className="text-xs">{r.budget_center_code&&`Masraf merkezi: ${r.budget_center_code} · `}İhtiyaç: {r.required_date} · Rev. {r.revision}</span><Button size="sm" variant="outline" onClick={exportBids}>Teklif CSV</Button>{r.status==='open'&&permits(user,'purchase:create')&&<Button size="sm" onClick={()=>setAdding(v=>!v)}>{adding?'Formu kapat':'Tedarikçi teklifi gir'}</Button>}</header>
    {r.replenishment_snapshot&&<p className="text-xs">İkmal önerisi · {r.replenishment_snapshot.date} · {r.replenishment_snapshot.proposed_qty} temel birim</p>}{r.note&&<p className="text-xs">{r.note}</p>}{r.reason&&<p className="text-xs">Karar gerekçesi: {r.reason} {r.contract_no&&`· Sözleşme: ${r.contract_no}`} {r.order_no&&`· Alış siparişi: ${r.order_no}`}</p>}
    {adding&&<BidForm r={r} board={board} onSaved={refresh}/>}
    <nav className="flex gap-1 border-b pb-1">{[['bids','Teklif karşılaştırması'],['items','Talep ürünleri'],['detail','Seçili teklif kalemleri']].map(([k,l])=><Button key={k} size="sm" variant={tab===k?'default':'outline'} onClick={()=>setTab(k)}>{l}</Button>)}</nav>
    {tab==='bids'&&<div className="overflow-auto"><table className="w-full whitespace-nowrap text-xs"><thead className="bg-muted"><tr>{['Seç','Tedarikçi','Referans','Geçerlilik','Termin','Durum'].map(v=><th className={cell} key={v}>{v}</th>)}<th className={cell}><button onClick={()=>setDirection(v=>!v)}>Net TL {direction?'↓':'↑'}</button></th><th className={cell}>KDV TL</th><th className={cell}>Toplam TL</th></tr></thead><tbody>{bids.map(b=>{const expired=b.valid_until<board.today||b.promised_date<board.today;return <tr key={b.bid_no} className={`border-t ${bidNo===b.bid_no?'bg-muted':''}`}><td className={cell}><input type="radio" aria-label={`${b.party} teklifini seç`} checked={bidNo===b.bid_no} onChange={()=>setBidNo(b.bid_no)}/></td><td>{b.party}</td><td>{b.reference}</td><td>{b.valid_until}</td><td>{b.promised_date}</td><td>{r.selected_bid_no===b.bid_no?'Seçilen':expired?'Süresi geçti':b.promised_date>r.required_date?'Geç termin':'Uygun termin'}</td><td className="text-right px-2">{money(b.total_net)}</td><td className="text-right px-2">{money(b.total_vat)}</td><td className="text-right px-2">{money(b.total_gross)}</td></tr>;})}{!bids.length&&<tr><td colSpan={9} className="p-2">Teklif yok.</td></tr>}</tbody></table></div>}
    {tab!=='bids'&&<div className="overflow-auto max-h-64"><table className="w-full text-xs whitespace-nowrap"><thead className="bg-muted"><tr>{['Kod','Ürün','Birim','Miktar','KDV %',...(tab==='detail'?['Birim fiyat','Net','KDV','Toplam']:[])].map(v=><th key={v} className={cell}>{v}</th>)}</tr></thead><tbody>{(tab==='items'?r.lines:bid?.lines??[]).map(l=><tr key={l.product_id} className="border-t">{[l.code,l.product,l.unit,l.qty,l.vat_rate,...(tab==='detail'?[money(l.unit_cost),money(l.line_net),money(l.line_vat),money(l.line_gross)]:[])].map((v,i)=><td key={i} className={cell}>{v}</td>)}</tr>)}</tbody></table>{tab==='detail'&&!bid&&<p className="p-2">Önce karşılaştırma tablosundan bir teklif seçin.</p>}</div>}
    {review&&<div className="flex flex-wrap items-center gap-2"><Input className="h-8 max-w-80" placeholder="Karar / iptal gerekçesi (en az 5 karakter)" maxLength={300} value={reason} onChange={e=>setReason(e.target.value)}/><Button size="sm" disabled={award.isPending||reason.trim().length<5||!bid||bid.valid_until<board.today||bid.promised_date<board.today||r.created_by===user.id||r.purchase_requested_by===user.id||bid.entered_by===user.id} onClick={()=>{if(window.confirm('Seçilen tekliften taslak alış siparişi oluşturulsun mu?'))award.mutate('award');}}>Seçilen teklifi siparişe dönüştür</Button><Button size="sm" variant="outline" disabled={award.isPending||reason.trim().length<5||!bid||bid.valid_until<board.today||
      bid.promised_date<board.today||r.created_by===user.id||r.purchase_requested_by===user.id||bid.entered_by===user.id}
      onClick={()=>award.mutate('contract')}>Seçilen tekliften sözleşme aç</Button><Button size="sm" variant="outline" disabled={award.isPending||reason.trim().length<5} onClick={()=>award.mutate('cancel')}>Talebi iptal et</Button></div>}
    {review&&r.created_by===user.id&&<p className="text-xs text-muted-foreground">Talebi açan kullanıcı teklif seçimini onaylayamaz.</p>}{award.error&&<p role="alert" className="text-red-600">{award.error.message}</p>}
  </div>;
}
function BidForm({r,board,onSaved}){
  const [vendor,setVendor]=useState(''),[ref,setRef]=useState(''),[valid,setValid]=useState(board.today),[promised,setPromised]=useState(r.required_date>=board.today?r.required_date:board.today),[prices,setPrices]=useState({});
  const m=useMutation({mutationFn:()=>recordRFQBid({data:{id:r.id,revision:r.revision,party_id:vendor,reference:ref,valid_until:valid,promised_date:promised,prices:r.lines.map(l=>({product_id:l.product_id,unit_cost:Number(prices[l.product_id])}))}}),onSuccess:onSaved});
  return <form className="border rounded p-2 grid gap-2" onSubmit={e=>{e.preventDefault();m.mutate();}}><div className="flex flex-wrap gap-2 items-center"><select className={dateClass} aria-label="Tedarikçi" required value={vendor} onChange={e=>setVendor(e.target.value)}><option value="">Tedarikçi seçin</option>{board.vendors.map(v=><option key={v.id} value={v.id}>{v.code} · {v.name}</option>)}</select><Input className="h-8 max-w-48" placeholder="Teklif referansı" required maxLength={80} value={ref} onChange={e=>setRef(e.target.value)}/><label className="text-xs">Geçerlilik <input className={dateClass} type="date" required min={board.today} value={valid} onChange={e=>setValid(e.target.value)}/></label><label className="text-xs">Teslim termini <input className={dateClass} type="date" required min={board.today} value={promised} onChange={e=>setPromised(e.target.value)}/></label></div><div className="max-h-64 overflow-auto"><table className="w-full text-xs"><thead className="bg-muted"><tr>{['Kod','Ürün','Miktar','Birim','Net birim fiyat TL'].map(v=><th className={cell} key={v}>{v}</th>)}</tr></thead><tbody>{r.lines.map(l=><tr className="border-t" key={l.product_id}><td className={cell}>{l.code}</td><td>{l.product}</td><td>{l.qty}</td><td>{l.unit}</td><td className={cell}><Input className="h-7 max-w-36" aria-label={`${l.code} birim fiyatı`} type="number" required step=".01" min=".01" max="1000000000" value={prices[l.product_id]??''} onChange={e=>setPrices(v=>({...v,[l.product_id]:e.target.value}))}/></td></tr>)}</tbody></table></div><Button className="justify-self-start" size="sm" disabled={m.isPending}>Teklifi kaydet</Button>{m.error&&<p role="alert" className="text-red-600">{m.error.message}</p>}</form>;
}
