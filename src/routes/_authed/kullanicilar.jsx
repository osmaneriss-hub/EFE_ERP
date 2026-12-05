import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { roleProfiles } from "@/lib/permissions";
import { getAdminAccounts,updateAdminAccount } from "@/lib/accounts-admin-fns";

export const Route=createFileRoute("/_authed/kullanicilar")({component:Accounts});

function Accounts(){
  const q=useQuery({queryKey:["admin-accounts"],queryFn:()=>getAdminAccounts()});
  const [draft,setDraft]=useState(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function apply(e){
    e.preventDefault();
    if(!window.confirm("Erişim değişikliği kaydedildiğinde bu kullanıcının oturumları kapatılır. Devam edilsin mi?")) return;
    setBusy(true);setMessage("");
    try {await updateAdminAccount({data:{id:draft.id,locked:draft.locked,roles:draft.roles}});setDraft(null);await q.refetch();setMessage("Kaydedildi.");}
    catch(error){setMessage(error.message);}
    finally{setBusy(false);}
  }
  return <section className="grid gap-5">
    <h1 className="text-xl font-semibold">Kullanıcı ve rol yönetimi</h1>
    <div className="grid gap-2">
      {(q.data??[]).map(row=><div className="flex flex-wrap items-center justify-between gap-3 rounded border p-3" key={row.id}>
        <div><strong>{row.name}</strong><p>{row.email} · {row.locked?"Kilitli":"Etkin"}</p><small>{row.roles.map(role=>roleProfiles[role]?.label??role).join(", ")}</small></div>
        {!row.self&&<Button variant="outline" disabled={busy} onClick={()=>setDraft({...row})}>Erişimi düzenle</Button>}
      </div>)}
    </div>
    {draft&&<form className="grid gap-3 rounded border p-4" onSubmit={apply}>
      <h2 className="font-semibold">{draft.name}</h2>
      <label><input type="checkbox" checked={draft.locked} onChange={e=>setDraft(d=>({...d,locked:e.target.checked}))}/> Hesabı kilitle</label>
      <div className="grid gap-2 sm:grid-cols-3">{Object.entries(roleProfiles).map(([role,profile])=><label key={role}>
        <input type="checkbox" checked={draft.roles.includes(role)} onChange={e=>setDraft(d=>({...d,roles:e.target.checked?[...d.roles,role]:d.roles.filter(r=>r!==role)}))}/> {profile.label}
      </label>)}</div>
      <div className="flex gap-2"><Button disabled={busy||!draft.roles.length}>Erişimi kaydet</Button><Button type="button" variant="outline" disabled={busy} onClick={()=>setDraft(null)}>Vazgeç</Button></div>
    </form>}
    {(message||q.error)&&<p role="status">{message||q.error.message}</p>}
  </section>;
}
