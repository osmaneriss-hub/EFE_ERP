import {useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {useAuth} from "@/lib/AuthContext";
import {getCustomerDirectory,putCustomerDirectory} from "@/lib/customer-directory-fns";
const types={delivery:"Teslimat",billing:"Fatura",other:"Diğer"};
const definitions={address:[["label","Adres adı"],["address_type","Adres türü"],["address","Açık adres"],["country","Ülke"],["city","İl"],["district","İlçe"],["neighborhood","Mahalle"],["postal_code","Posta kodu"]],contact:[["full_name","Ad soyad"],["title","Görev"],["phone","Telefon"],["email","E-posta"]]};
export default function CustomerDirectory({row}){
  const {user}=useAuth(),cache=useQueryClient();
  const [kind,setKind]=useState("address"),[edit,setEdit]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const primary=kind==="address"?"is_default":"is_primary";
  const query=useQuery({queryKey:["customer-directory",user.company_id,user.id,user.role,row.id,kind],queryFn:()=>getCustomerDirectory({data:{party_id:row.id,kind}})});
  const fields=definitions[kind];
  const [page,setPage]=useState(0);
  const rows=query.data??[],last=Math.max(0,Math.ceil(rows.length/50)-1),current=Math.min(page,last);
  async function submit(e){
    e.preventDefault();setBusy(true);setError("");
    try{
      const data=Object.fromEntries(fields.map(([key])=>[key,key==="address_type"?(edit[key]??"delivery"):edit[key]??""]));
      data[primary]=Boolean(edit[primary]);data.is_active=edit.is_active!==false;
      await putCustomerDirectory({data:{party_id:row.id,kind,id:edit.id||undefined,data}});
      await cache.invalidateQueries({predicate:q=>["customer-directory","delivery-options"].includes(q.queryKey[0])});setEdit(null);
    }catch(err){setError(err.message);}finally{setBusy(false);}
  }
  return <section className="rounded border bg-card text-xs" aria-label="Müşteri adres ve kişiler">
    <header className="flex justify-between items-center gap-2 border-b bg-secondary px-2 py-1.5"><strong>Adresler ve yetkili kişiler · {row.code}</strong><Button size="sm" variant="outline" onClick={()=>query.refetch()}>Yenile</Button></header>
    <div className="flex flex-wrap gap-1 p-1 border-b" role="tablist">{[["address","Adresler"],["contact","Yetkili kişiler"]].map(([key,label])=><Button key={key} size="sm" role="tab" aria-selected={kind===key} variant={kind===key?"default":"ghost"} disabled={busy} onClick={()=>{setKind(key);setEdit(null);setError("");setPage(0);}}>{label}</Button>)}<Button size="sm" variant="outline" disabled={busy} onClick={()=>{setEdit({is_active:true,[primary]:false});setError("");}}>Yeni</Button></div>
    {query.isPending&&<p className="p-2">Yükleniyor…</p>}{(error||query.error)&&<p className="p-2 text-destructive" role="alert">{error||query.error.message}</p>}
    <div className="overflow-x-auto"><table className="w-full text-left whitespace-nowrap"><thead className="bg-muted"><tr>{fields.map(([key,label])=><th className="px-2 py-1" key={key}>{label}</th>)}<th>{kind==="address"?"Varsayılan":"Birincil"}</th><th>Durum</th><th>İşlem</th></tr></thead><tbody>{rows.slice(current*50,current*50+50).map(r=><tr className="border-b" key={r.id}>{fields.map(([key])=><td className="px-2 py-1" key={key}>{key==="address_type"?types[r[key]??"delivery"]:r[key]||"—"}</td>)}<td>{r[primary]?"Evet":"Hayır"}</td><td>{r.is_active?"Etkin":"Pasif"}</td><td><Button size="sm" variant="ghost" disabled={busy} onClick={()=>{setEdit({...r});setError("");}}>Düzenle / İzle</Button></td></tr>)}</tbody></table></div>
    {!query.isPending&&!rows.length&&<p className="p-2">Kayıt bulunamadı.</p>}
    <nav className="flex items-center gap-2 p-1"><Button size="sm" variant="outline" disabled={!current||busy} onClick={()=>setPage(current-1)}>Önceki</Button><span>{rows.length} kayıt · {current+1}/{last+1}</span><Button size="sm" variant="outline" disabled={current>=last||busy} onClick={()=>setPage(current+1)}>Sonraki</Button></nav>
    {edit&&<form onSubmit={submit} className="border-t p-2 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{fields.map(([key,label],i)=><label className="grid gap-1" key={key}>{label}{key==="address_type"?<select className="h-8 rounded border bg-background" value={edit[key]??"delivery"} onChange={e=>setEdit(v=>({...v,address_type:e.target.value,...(e.target.value!=="delivery"?{is_default:false}:{})}))}>{Object.entries(types).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>:<Input className="h-8" required={i===0||(kind==="address"&&key==="address")} maxLength={key==="address"?500:key==="email"?254:key==="phone"?50:key==="postal_code"?20:key==="label"?80:key==="full_name"?160:200} type={key==="email"?"email":"text"} value={edit[key]??""} onChange={e=>setEdit(v=>({...v,[key]:e.target.value}))}/>}</label>)}
    <label className="flex items-center gap-2"><input type="checkbox" checked={edit.is_active!==false} onChange={e=>setEdit(v=>({...v,is_active:e.target.checked,...(!e.target.checked?{[primary]:false}:{})}))}/>Etkin</label><label className="flex items-center gap-2"><input type="checkbox" disabled={edit.is_active===false||(kind==="address"&&(edit.address_type??"delivery")!=="delivery")} checked={Boolean(edit[primary])} onChange={e=>setEdit(v=>({...v,[primary]:e.target.checked}))}/>{kind==="address"?"Varsayılan teslimat adresi":"Birincil kişi"}</label><div className="flex gap-1"><Button size="sm" type="submit" disabled={busy}>Kaydet</Button><Button size="sm" variant="outline" type="button" disabled={busy} onClick={()=>setEdit(null)}>Kapat</Button></div></form>}
  </section>;
}
