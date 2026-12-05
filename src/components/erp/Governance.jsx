import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAuditLog, getCompanyAdministration, closePeriod, localAiHealth, testLocalAi } from "@/lib/governance-fns";
import { ResultTable } from "./FinanceReports";

export function Audit() {
  const [history, setHistory] = useState([]);
  const before = history.at(-1);
  const data = useQuery({queryKey:["audit", before],queryFn:()=>getAuditLog({data:{before}})});
  const next = data.data?.next;
  return <section className="grid gap-4">
    <h1 className="text-xl font-semibold">Denetim izi</h1>
    {data.error && <p role="alert">{data.error.message}</p>}
    <ResultTable columns={[["created_date","Zaman"],["actor_id","Kullanıcı"],["entity","Kaynak"],["record_id","Kayıt"],["action","İşlem"]]} rows={data.data?.rows ?? []} />
    <nav aria-label="Denetim izi sayfaları" className="flex items-center gap-2">
      <Button size="sm" variant="outline" disabled={!history.length}
        onClick={()=>setHistory(history.slice(0,-1))}>Daha yeni</Button>
      <span role="status" className="text-sm">Sayfa {history.length+1}{data.isPending && " · Yükleniyor"}</span>
      <Button size="sm" variant="outline" disabled={!next}
        onClick={()=>setHistory([...history,next])}>Daha eski</Button>
    </nav>
  </section>;
}

const aiLabels={disabled:"Kapalı",configured:"Yapılandırıldı",invalid_model:"Model adı geçersiz",
  ready:"Hazır",model_missing:"Yerel model bulunamadı",unavailable:"Yerel servis erişilemiyor"};

function LocalAiPanel({config}) {
  const [health,setHealth]=useState(null),[sample,setSample]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  async function run(test) {
    setBusy(true);setError("");setSample(null);
    try {
      if(test)setSample(await testLocalAi());
      else setHealth(await localAiHealth());
    } catch (failure) {setError(failure.message);}
    finally {setBusy(false);}
  }
  const state=health??config;
  return <section className="grid gap-2 rounded border p-2 text-sm">
    <h2 className="font-semibold">Yerel yapay zekâ</h2>
    <p role="status">{aiLabels[state.state]}{state.model&&` · ${state.model}`}</p>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={busy} onClick={()=>run(false)}>Sağlığı kontrol et</Button>
      <Button size="sm" disabled={busy||state.state!=="ready"} onClick={()=>run(true)}>Sentetik çıkarımı dene</Button>
    </div>
    {sample&&<p>{sample.result} <span className="text-muted-foreground">· {sample.elapsed_ms} ms</span></p>}
    {error&&<p role="alert" className="text-destructive">{error}</p>}
  </section>;
}

export function Administration() {
  const query = useQuery({queryKey:["administration"],queryFn:()=>getCompanyAdministration()});
  const [feedback,setFeedback] = useState("");
  const [busy,setBusy] = useState(false);
  return <section className="grid gap-5">
    <h1 className="text-xl font-semibold">EFE ERP yönetimi</h1>
    {query.data && <h2 className="font-semibold">{query.data.company.name}</h2>}
    <ResultTable columns={[["full_name","Ad"],["email","E-posta"],["role","Temel hesap tipi"],["mfa_enabled","MFA"]]} rows={query.data?.users ?? []} />
    <form className="flex flex-wrap items-end gap-3 border-t pt-3" onSubmit={async e=>{
      e.preventDefault();
      if (!window.confirm("Bu döneme yeni finansal kayıt girişi kapatılacak. Devam edilsin mi?")) return;
      const form = new FormData(e.currentTarget);
      setBusy(true);
      try { await closePeriod({data:{from:form.get("from"),to:form.get("to")}}); setFeedback("Dönem kapatıldı."); await query.refetch(); }
      catch (error) { setFeedback(error.message); }
      finally { setBusy(false); }
    }}>
      <label>Başlangıç<Input type="date" name="from" required /></label>
      <label>Bitiş<Input type="date" name="to" required /></label>
      <Button type="submit" disabled={busy}>Dönemi kapat</Button>
    </form>
    {(feedback || query.error) && <p role="status">{feedback || query.error.message}</p>}
    {query.data?.ai&&<LocalAiPanel config={query.data.ai}/>}
    <ResultTable columns={[["from_date","Başlangıç"],["to_date","Bitiş"],["created_date","Kapanış kaydı"]]} rows={query.data?.closed ?? []} />
  </section>;
}
