import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import { formatTRY } from "@/lib/format";
import { permits } from "@/lib/permissions";
import { finishPosSession, postPosRefund, startPosSession } from "@/lib/commercial-fns";

export default function PosRegister({desk,refresh,findInvoice}) {
  const {user}=useAuth();
  const [status,setStatus]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [saleId,setSaleId]=useState("");
  const [method,setMethod]=useState("cash");
  const [receipt,setReceipt]=useState("");
  const [cancel,setCancel]=useState(false);
  const sale=desk?.sales.find(row=>row.id===saleId);
  const session=desk?.own;
  const mayCheckout=permits(user,"pos:checkout");
  async function submit(event,fn) {
    event.preventDefault();
    setBusy(true);setError("");setStatus("");
    try {
      const result=await fn(new FormData(event.currentTarget));
      setStatus(result.doc_no+" kaydedildi.");
      await refresh();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <section className="grid gap-3 rounded border p-3 text-sm">
    <h2 className="font-semibold">Kasa oturumu</h2>
    {mayCheckout&&!session&&<form className="flex flex-wrap items-end gap-2" onSubmit={event=>submit(event,data=>
      startPosSession({data:{cash_account_id:data.get("account"),opening_cash:Number(data.get("opening"))}}))}>
      <label>Kasa hesabı<select name="account" className="block h-9 rounded border bg-background px-2" required>
        <option value="">Seçiniz</option>{(desk?.accounts??[]).map(row=><option key={row.id} value={row.id}>{row.code} · {row.name}</option>)}
      </select></label>
      <label>Açılış nakdi<Input name="opening" type="number" step=".01" min="0" defaultValue="0" required/></label>
      <Button disabled={busy||!desk}>Kasayı aç</Button>
    </form>}
    {session&&<form className="grid gap-2" key={session.id} onSubmit={event=>submit(event,data=>
      finishPosSession({data:{session_id:session.id,counted_cash:Number(data.get("counted")),reason:data.get("reason")}}))}>
      <p>{session.doc_no} · {session.cash_name} · Açılış {formatTRY(session.opening_cash)} · Beklenen {formatTRY(session.opening_cash+session.cash_sales-session.cash_refunds)}</p>
      <p>Nakit satış {formatTRY(session.cash_sales)} · Nakit iade {formatTRY(session.cash_refunds)} · Kart satış {formatTRY(session.card_sales)} · Kart iade {formatTRY(session.card_refunds)}</p>
      <div className="flex flex-wrap items-end gap-2">
        <label>Sayılan kasa<Input name="counted" type="number" step=".01" min="0" required/></label>
        <label>Kasa farkı gerekçesi<Input name="reason" maxLength={160}/></label>
        <Button disabled={busy}>Kasayı kapat</Button>
      </div>
    </form>}
    {desk?.lastClosed&&<p>Son kapanış {desk.lastClosed.doc_no} · Beklenen {formatTRY(desk.lastClosed.expected_cash)} ·
      Sayılan {formatTRY(desk.lastClosed.counted_cash)} · Fark {formatTRY(desk.lastClosed.cash_variance)}</p>}
    {permits(user,"pos:refund")&&desk?.sessions.length>0&&<form className="flex flex-wrap items-end gap-2" onSubmit={event=>{
      event.preventDefault();setSaleId("");findInvoice(receipt.trim());
    }}>
      <label>Fatura numarası<Input value={receipt} onChange={event=>setReceipt(event.target.value)} maxLength={80}/></label>
      <Button type="submit" variant="outline">POS belgesi ara</Button>
    </form>}
    {permits(user,"pos:refund")&&desk?.sales.length>0&&<form className="grid gap-2" onSubmit={event=>submit(event,data=>{
      const base={session_id:data.get("refund_session"),sale_id:sale.id,reason:data.get("refund_reason"),
        serials:data.get("refund_serials")?.split(",").map(value=>value.trim()).filter(Boolean)};
      return postPosRefund({data:cancel?{...base,cancel:true}:{...base,cancel:false,invoice_line_index:Number(data.get("line")),
        qty:Number(data.get("quantity")),method,cash:method==="mixed"?Number(data.get("refund_cash")):undefined,
        card:method==="mixed"?Number(data.get("refund_card")):undefined}});
    })}>
      <h3 className="font-medium">POS satış iadesi</h3>
      <label>Satış belgesi <select value={saleId} onChange={event=>{
        const value=event.target.value;
        setSaleId(value);setCancel(false);setMethod(desk.sales.find(row=>row.id===value)?.tenders[0]?.method??"cash");
      }} className="rounded border bg-background p-1" required>
        <option value="">Seçiniz</option>{desk.sales.map(row=><option value={row.id} key={row.id} disabled={row.cancelled}>{row.invoice_no} · {formatTRY(row.total)}{row.cancelled?" · İptal":""}</option>)}
      </select></label>
      {sale&&!sale.cancelled&&<div className="flex flex-wrap items-end gap-2" key={sale.id}>
        <label>İade kasası<select name="refund_session" defaultValue={desk.sessions.find(row=>row.id===sale.session_id)?.id??""}
          className="block h-9 rounded border bg-background px-2" required>
          <option value="">Seçiniz</option>{desk.sessions.map(row=><option key={row.id} value={row.id}>{row.doc_no} · {row.cash_name}</option>)}
        </select></label>
        <label className="self-center"><input type="checkbox" checked={cancel} onChange={event=>setCancel(event.target.checked)}/> Kalan satışı iptal et</label>
        {!cancel&&<>
          <label>Fatura satırı<select name="line" className="block h-9 rounded border bg-background px-2" required>
            {sale.lines.map((line,index)=><option key={index} value={index}>{line.product_name} · {line.qty}</option>)}
          </select></label>
          <label>İade miktarı<Input name="quantity" type="number" min=".001" step=".001" required/></label>
          <label>İade yöntemi<select name="method" value={method} onChange={event=>setMethod(event.target.value)}
            className="block h-9 rounded border bg-background px-2" required>
            {sale.tenders.map(row=><option key={row.method} value={row.method}>{row.method==="cash"?"Nakit":"Kart"}</option>)}
            {sale.tenders.length===2&&<option value="mixed">Nakit ve kart</option>}
          </select></label>
          {method==="mixed"&&<>
            <label>Nakit iade<Input name="refund_cash" type="number" min="0" step=".01" defaultValue="0" required/></label>
            <label>Kart iade<Input name="refund_card" type="number" min="0" step=".01" defaultValue="0" required/></label>
          </>}
        </>}
        <label>İade serileri (virgülle ayırın)<Input name="refund_serials"/></label>
        <label>İade gerekçesi<Input name="refund_reason" minLength={2} maxLength={160} required/></label>
        <Button disabled={busy}>{cancel?"POS satışını iptal et":"İadeyi kaydet"}</Button>
      </div>}
    </form>}
    {status&&<p role="status">{status}</p>}
    {error&&<p role="alert">{error}</p>}
  </section>;
}
