import {useState} from 'react';
import {createFileRoute} from '@tanstack/react-router';
import {useQuery,useMutation} from '@tanstack/react-query';
import {getRepresentativePerformance,putRepresentativePlan} from '@/lib/representative-fns';
import {formatTRY,formatQty} from '@/lib/format';
import {gridCsv} from '@/lib/grid-tools';
import {useAuth} from '@/lib/AuthContext';
import {permits} from '@/lib/permissions';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';

export const Route=createFileRoute('/_authed/temsilci-performans')({component:Performance});
const kinds={sales:'Fatura',returns:'İade',reversals:'İade ters kaydı',cancels:'Fatura iptali'};
const empty={representative_id:'',target_net:'',commission_rate:'',reference:'',expected_revision:0};
const cells=['Temsilci','Fatura net','İade','İade ters','İptal','Net gerçekleşen','Hedef','Başarı %','Prim %','Tahmini prim','Hareket'];
function download(rows,month){
  const fields=['name','sales','returns','reversals','cancels','net','target','achievement','rate','commission','count'];
  const csv=gridCsv(fields.map((key,i)=>({key,label:cells[i]})),rows.map(r=>({...r,target:r.plan?.target_net,rate:r.plan?.commission_rate})));
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=`temsilci-${month}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function Performance(){
  const {user}=useAuth();
  const [month,setMonth]=useState(()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}).slice(0,7));
  const [selected,setSelected]=useState('');const [search,setSearch]=useState('');const [form,setForm]=useState(empty);const [sort,setSort]=useState('net');
  const query=useQuery({queryKey:['rep-performance',user?.company_id,user?.id,user?.role,month],queryFn:()=>getRepresentativePerformance({data:month}),enabled:/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)});
  const save=useMutation({mutationFn:data=>putRepresentativePlan({data}),onSuccess:()=>{setForm(empty);query.refetch();}});
  const canWrite=permits(user,'orders:approve');
  const data=query.data;
  const rows=(data?.rows??[]).filter(r=>r.name.toLocaleLowerCase('tr-TR').includes(search.toLocaleLowerCase('tr-TR'))).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'tr'):sort==='achievement'?(b.achievement??-Infinity)-(a.achievement??-Infinity):b.net-a.net);
  const detail=(data?.movements??[]).filter(r=>!selected||r.representative_id===selected);
  const sum=key=>rows.reduce((s,r)=>s+(r[key]??0),0);
  function choose(id){
    setSelected(id);const plan=data?.rows.find(r=>r.id===id)?.plan;
    setForm({...empty,representative_id:id,target_net:plan?.target_net??'',commission_rate:plan?.commission_rate??'',expected_revision:plan?.revision??0});
    save.reset();
  }
  return <section className="grid gap-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-lg font-semibold">Temsilci hedef ve prim yönetimi</h1><div className="flex gap-2"><Button size="sm" variant="outline" onClick={()=>query.refetch()}>Yenile</Button><Button size="sm" variant="outline" disabled={!data} onClick={()=>download(rows,month)}>CSV aktar</Button></div></div>
    <p className="text-xs text-muted-foreground">Belge anındaki temsilciye göre KDV hariç TL satış gerçekleşmesi. İade/iptal kendi işlem döneminde düşülür. Prim, pozitif net tutar × plan oranıdır; bordro veya muhasebe kaydı oluşturmaz. Eski/atanmamış belgeler prim dışıdır.</p>
    <div className="flex flex-wrap items-end gap-2 border rounded p-2"><label className="grid gap-1">Dönem<Input className="h-8" type="month" disabled={save.isPending} value={month} onChange={e=>{setMonth(e.target.value);setSelected('');setForm(empty);save.reset();}}/></label><label className="grid gap-1">Temsilci ara<Input className="h-8" value={search} onChange={e=>setSearch(e.target.value)}/></label><label className="grid gap-1">Sırala<select className="h-8 rounded border bg-background px-2" value={sort} onChange={e=>setSort(e.target.value)}><option value="net">Net satış</option><option value="achievement">Hedef başarısı</option><option value="name">Temsilci</option></select></label><Button variant="outline" size="sm" onClick={()=>{setSearch('');setSelected('');}}>Filtreyi temizle</Button></div>
    {query.isLoading&&<p>Veriler yükleniyor...</p>}{query.error&&<p role="alert" className="text-red-600">{query.error.message}</p>}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{[['Net satış',formatTRY(sum('net'))],['İade / iptal',formatTRY(sum('returns')+sum('cancels')-sum('reversals'))],['Tahmini prim',formatTRY(sum('commission'))],['Belge hareketi',formatQty(sum('count'))]].map(([label,value])=><div className="border rounded px-3 py-2" key={label}><div className="text-xs text-muted-foreground">{label} · filtreli</div><strong className="tabular-nums">{value}</strong></div>)}</div>
    <div className="overflow-auto border rounded"><table className="w-full whitespace-nowrap text-xs"><thead className="bg-muted"><tr>{cells.map(c=><th key={c} className="px-2 py-2 text-right first:text-left">{c}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id} className={'border-t hover:bg-muted/60 '+(selected===r.id?'bg-muted':'')}><td className="px-2 py-1.5"><button className="text-left underline-offset-2 hover:underline" onClick={()=>choose(r.id)}>{r.name}</button></td>{['sales','returns','reversals','cancels','net'].map(k=><td key={k} className="text-right px-2 tabular-nums">{formatTRY(r[k])}</td>)}<td className="text-right px-2">{r.plan?formatTRY(r.plan.target_net):'—'}</td><td className="text-right px-2">{r.achievement==null?'—':formatQty(r.achievement)+'%'}</td><td className="text-right px-2">{r.plan?formatQty(r.plan.commission_rate)+'%':'—'}</td><td className="text-right px-2">{r.commission==null?'—':formatTRY(r.commission)}</td><td className="text-right px-2">{r.count}</td></tr>)}{!rows.length&&<tr><td className="p-3" colSpan={cells.length}>Kayıt yok.</td></tr>}</tbody></table></div>
    {canWrite&&data&&<form className="border rounded p-2 grid gap-2" onSubmit={e=>{e.preventDefault();save.mutate({...form,month,target_net:Number(form.target_net),commission_rate:Number(form.commission_rate)});}}><div className="font-medium">Aylık hedef / prim planı <span className="text-xs text-muted-foreground">· sürüm {form.expected_revision||'yeni'}</span></div><div className="flex flex-wrap gap-2 items-end"><label className="grid gap-1">Temsilci<select required className="h-8 border rounded bg-background px-2" value={form.representative_id} onChange={e=>choose(e.target.value)}><option value="">Seçiniz</option>{data.representatives.map(r=><option key={r.id} value={r.id}>{r.code} · {r.name}</option>)}</select></label><label className="grid gap-1">Net hedef (TL)<Input required className="h-8 w-36" type="number" min="0.01" max="1000000000" step="0.01" value={form.target_net} onChange={e=>setForm(f=>({...f,target_net:e.target.value}))}/></label><label className="grid gap-1">Prim oranı (%)<Input required className="h-8 w-28" type="number" min="0" max="100" step="0.0001" value={form.commission_rate} onChange={e=>setForm(f=>({...f,commission_rate:e.target.value}))}/></label><label className="grid gap-1 flex-1">Karar referansı / değişiklik gerekçesi<Input required className="h-8" minLength={3} maxLength={200} value={form.reference} onChange={e=>setForm(f=>({...f,reference:e.target.value}))}/></label><Button size="sm" type="submit" disabled={save.isPending||!data.representatives.some(r=>r.id===form.representative_id)}>Planı kaydet</Button></div>{save.error&&<p role="alert" className="text-red-600">{save.error.message}</p>}{save.isSuccess&&<p className="text-green-700">Plan kaydedildi.</p>}</form>}
    {!!data?.issues.length&&<div className="border rounded p-2 text-xs"><strong>İnceleme gereken kayıtlar ({data.issues.length})</strong>{data.issues.map((r,i)=><p key={i}>{r.doc_no} · {r.reason}</p>)}</div>}
    <div className="flex items-center justify-between"><h2 className="font-semibold">Belge hareketleri · {selected?data?.rows.find(r=>r.id===selected)?.name:'Tüm temsilciler'}</h2><Button variant="outline" size="sm" onClick={()=>setSelected('')}>Tümünü göster</Button></div>
    <div className="max-h-96 overflow-auto border rounded"><table className="w-full text-xs whitespace-nowrap"><thead className="sticky top-0 bg-muted"><tr>{['Tarih','Belge','İşlem','Cari','Belgedeki temsilci','Net (TL)'].map(c=><th className="text-left px-2 py-2" key={c}>{c}</th>)}</tr></thead><tbody>{detail.map(r=><tr key={r.id} className="border-t"><td className="px-2 py-1">{r.date}</td><td className="px-2">{r.doc_no}</td><td className="px-2">{kinds[r.kind]}</td><td className="px-2">{r.party_name}</td><td className="px-2">{r.representative_name}</td><td className="px-2 text-right tabular-nums">{formatTRY(r.net)}</td></tr>)}{!detail.length&&<tr><td colSpan={6} className="p-3">Hareket yok.</td></tr>}</tbody></table></div>
  </section>;
}
