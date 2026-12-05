import {createFileRoute} from "@tanstack/react-router";
import {useState} from "react";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import {formatTRY} from "@/lib/format";
import {getVatMonth,postVatClose,reopenVatClose} from "@/lib/governance-fns";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

export const Route=createFileRoute("/_authed/muhasebe/kdv-kapanisi")({component:VatClosing});

function VatClosing() {
  const {user}=useAuth();
  const [month,setMonth]=useState("");
  const [row,setRow]=useState(null);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function execute(event,action) {
    event.preventDefault();
    const values=new FormData(event.currentTarget);
    if (action!=="preview"&&!window.confirm(month+(action==="close"?" dönemine KDV mahsup fişi kaydedilsin mi?":" dönemi için mahsup terslensin mi?"))) return;
    setBusy(true);
    setMessage("");
    try {
      const reference=values.get("reference");
      if (action==="reopen") {
        const result=await reopenVatClose({data:{month,reference,reason:values.get("reason")}});
        setRow(result);
        setMessage(result.reversal_journal_no?"Ters fiş: "+result.reversal_journal_no:"Dönem yeniden açıldı.");
      } else setRow(action==="close"?await postVatClose({data:{month,reference}}):await getVatMonth({data:month}));
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <section className="grid max-w-2xl gap-4">
    <h1 className="text-xl font-semibold">KDV hesap kapanışı</h1>
    <form className="flex items-end gap-3" onSubmit={event=>execute(event,"preview")}>
      <label>Dönem<Input type="month" required value={month} onChange={event=>{setMonth(event.target.value);setRow(null);}} /></label>
      <Button disabled={busy}>Hesap özetini getir</Button>
    </form>
    {row&&<><dl className="grid grid-cols-2 gap-2">
      {Object.entries({opening:"Önceki dönem devri",calculated:"Hesaplanan KDV",deductible:"İndirilecek KDV",payable:"Ödenecek KDV",carry:"Sonraki döneme devir"}).map(([key,label])=>
        <div key={key}><dt>{label}</dt><dd className="font-semibold">{formatTRY(row[key])}</dd></div>)}
    </dl>
    {row.closed?<><p>Dönem kapatıldı. {row.journal_no}</p>
      {row.can_reopen&&permits(user,"ledger:write")&&<form className="grid gap-2" onSubmit={event=>execute(event,"reopen")}>
        <label>Düzeltme referansı<Input name="reference" required minLength={2} maxLength={100}/></label>
        <label>Düzeltme gerekçesi<Input name="reason" required minLength={5} maxLength={200}/></label>
        <Button disabled={busy} className="justify-self-start" variant="outline">Mahsubu ters kaydet</Button>
      </form>}</>:row.eligible&&permits(user,"ledger:write")?<form className="grid gap-2" onSubmit={event=>execute(event,"close")}>
      <label>Mutabakat referansı<Input name="reference" required minLength={2} maxLength={100}/></label>
      <Button disabled={busy} className="justify-self-start">Mahsup fişi kaydet</Button>
    </form>:<p>Fiş durumu için dönem tarihi, yetki ve hesap mutabakatını kontrol edin.</p>}</>}
    {message&&<p role="alert">{message}</p>}
  </section>;
}
