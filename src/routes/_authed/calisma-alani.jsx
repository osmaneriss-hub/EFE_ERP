import {useState} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {roleProfiles} from "@/lib/permissions";
import {activateWorkspace,addWorkspaceVersion,getWorkspaceVersions} from "@/lib/workspace-fns";

export const Route=createFileRoute("/_authed/calisma-alani")({component:Designer});

function Designer() {
  const [role,setRole]=useState("sales");
  const [paths,setPaths]=useState([]);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [offset,setOffset]=useState(0);
  const [search,setSearch]=useState("");
  const [version,setVersion]=useState(undefined);
  const result=useQuery({queryKey:["workspace-versions",role,offset,version],
    queryFn:()=>getWorkspaceVersions({data:{role,offset,version}})});
  const page=result.data;
  async function action(fn) {
    setBusy(true);setMessage("");
    try {const r=await fn();setMessage("Sürüm "+r.version);await result.refetch();}
    catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }
  function move(i,d) {
    setPaths(items=>{const next=[...items]; [next[i],next[i+d]]=[next[i+d],next[i]];return next;});
  }
  return <section className="grid max-w-3xl gap-5">
    <h1 className="text-xl font-semibold">Çalışma alanı tasarımcısı</h1>
    <label>Rol <select value={role} onChange={e=>{setRole(e.target.value);setOffset(0);setVersion(undefined);setSearch("");setPaths([]);setMessage("");}} className="rounded border p-2">
      {Object.entries(roleProfiles).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}
    </select></label>
    <div className="grid gap-2"><h2 className="font-semibold">Kısayollar</h2>
      {(result.data?.allowed??[]).map(path=><label key={path}><input type="checkbox" checked={paths.includes(path)} onChange={e=>setPaths(old=>e.target.checked?[...old,path]:old.filter(p=>p!==path))}/> {path}</label>)}
    </div>
    <div><h2 className="font-semibold">Önizleme ve sıra</h2>{paths.map((path,i)=><div key={path} className="flex items-center gap-2 border-b py-1">
      <span className="flex-1">{path}</span><Button size="sm" variant="outline" disabled={!i} onClick={()=>move(i,-1)}>Yukarı</Button>
      <Button size="sm" variant="outline" disabled={i===paths.length-1} onClick={()=>move(i,1)}>Aşağı</Button></div>)}</div>
    <Button className="justify-self-start" disabled={busy||result.isPending} onClick={()=>action(()=>addWorkspaceVersion({data:{role,paths}}))}>Sürüm kaydet</Button>
    <div><h2 className="font-semibold">Sürümler</h2>
      <form className="flex gap-2 my-2" onSubmit={event=>{event.preventDefault();setOffset(0);setVersion(search?Number(search):undefined);}}>
        <input aria-label="Sürüm numarası" placeholder="Sürüm numarası" className="border rounded px-2" type="number" min="1" step="1" value={search} onChange={event=>setSearch(event.target.value)}/>
        <Button size="sm">Ara</Button>
        {version&&<Button type="button" size="sm" variant="outline" onClick={()=>{setOffset(0);setSearch("");setVersion(undefined);}}>Tüm sürümler</Button>}
      </form>{(result.data?.versions??[]).map(v=><div className="flex flex-wrap items-center gap-2 border-b py-2" key={v.version}>
      <span className="flex-1">#{v.version} · {v.paths.length} kısayol {v.published?"· Yayında":""}</span>
      <Button size="sm" variant="outline" onClick={()=>setPaths(v.paths)}>Önizle</Button>
      <Button size="sm" disabled={busy||v.published} onClick={()=>action(()=>activateWorkspace({data:{role,version:v.version}}))}>Bu sürümü yayınla</Button>
    </div>)}
      {page&&<nav aria-label="Sürüm sayfaları" className="flex items-center gap-2 mt-2">
        <Button size="sm" variant="outline" disabled={!page.offset} onClick={()=>setOffset(0)}>İlk</Button>
        <Button size="sm" variant="outline" disabled={!page.offset} onClick={()=>setOffset(page.offset-page.pageSize)}>Önceki</Button>
        <span>{page.total?page.offset+1:0}–{page.offset+page.versions.length} / {page.total}</span>
        <Button size="sm" variant="outline" disabled={page.offset+page.pageSize>=page.total} onClick={()=>setOffset(page.offset+page.pageSize)}>Sonraki</Button>
        <Button size="sm" variant="outline" disabled={page.offset+page.pageSize>=page.total} onClick={()=>setOffset((Math.ceil(page.total/page.pageSize)-1)*page.pageSize)}>Son</Button>
      </nav>}</div>
    {(message||result.error)&&<p role="status">{message||result.error.message}</p>}
  </section>;
}
