import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RecordScreen } from "@/components/erp/RecordScreen";
import { Button } from "@/components/ui/button";
import { ResultTable } from "@/components/erp/FinanceReports";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { valueForeignBatch } from "@/lib/server-fns";
import { useQueryClient } from "@tanstack/react-query";

export const Route=createFileRoute("/_authed/muhasebe/doviz-degerleme")({component:Screen});

const columns=[
  {key:"valuation_date",label:"Değerleme tarihi"},{key:"currency",label:"Para birimi"},{key:"exchange_rate",label:"Kur"},
  {key:"reference",label:"Kur kaynağı"},{key:"journal_no",label:"Yevmiye"},{key:"reversal_journal_no",label:"Ters yevmiye"},
];

function Screen() {
  const {user}=useAuth();
  const cache=useQueryClient();
  const [message,setMessage]=useState("");
  const [selection,setSelection]=useState(null);
  const [busy,setBusy]=useState(false);
  async function submit(event) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    if (!window.confirm("Seçilen tarihin döviz bakiyelerini değerleyip ters yevmiye kaydını oluşturmak istiyor musunuz?")) return;
    setBusy(true);
    setMessage("");
    try {
      const result=await valueForeignBatch({data:{currency:form.get("currency"),exchange_rate:Number(form.get("rate")),
        reference:form.get("reference"),valuation_date:form.get("valuation_date")||undefined}});
      setMessage(`${result.positions} bakiye incelendi. ${result.changed} bakiye değerleme farkı oluşturdu.`);
      await cache.invalidateQueries();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return <>
    <RecordScreen title="Döviz değerleme" entity="ForeignValuationBatch" columns={columns}
      actions={[{label:"Bakiye ayrıntıları",permission:"ledger:read",run:row=>setSelection(row)}]}/>
    {selection&&<section className="mt-5 grid gap-2">
      <div className="flex items-center gap-4"><h2 className="font-semibold">{selection.valuation_date} · {selection.currency}</h2>
        <Button variant="outline" onClick={()=>setSelection(null)}>Kapat</Button>
      </div>
      <ResultTable rows={selection.positions} columns={[
        ["label","Belge veya banka hesabı"],["foreign_amount","Döviz bakiyesi"],["book_amount","Defter değeri",true],
        ["valued_amount","Değerleme sonrası",true],["difference","Fark",true],
      ]}/>
    </section>}
    {permits(user,"ledger:write")&&<form className="mt-5 grid max-w-lg gap-3" onSubmit={submit}>
      <label>Para birimi <select name="currency" required className="block rounded border p-2">
        <option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option>
      </select></label>
      <label>Değerleme tarihi (boşsa bugün)<Input name="valuation_date" type="date"/></label>
      <label>Değerleme kuru<Input name="rate" type="number" min=".000001" max="1000000" step=".000001" required/></label>
      <label>Kur kaynağı ve referansı<Input name="reference" minLength={2} maxLength={100} required/></label>
      <Button className="justify-self-start" disabled={busy}>Açık faturaları ve banka bakiyelerini değerle</Button>
      {message&&<p role="status">{message}</p>}
    </form>}
  </>;
}
