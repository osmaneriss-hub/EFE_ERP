import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { createReturn, refundAccounts, returnInvoices } from "@/lib/server-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import NativeSelect from "@/components/NativeSelect";
import { formatTRY, formatQty } from "@/lib/format";

export default function ReturnForm({ open, onOpenChange, onDone }) {
  const {user}=useAuth();
  const canRefund=permits(user,"sales:refund");
  const {data:accounts=[]}=useQuery({queryKey:["refund-accounts",user?.company_id,user?.id,user?.role],queryFn:()=>refundAccounts(),enabled:open&&canRefund});
  const [account,setAccount]=useState("");
  const fn = useServerFn(createReturn);
  const [invoice,setInvoice]=useState(null);
  const [number,setNumber]=useState("");
  const [offset,setOffset]=useState(0);
  const invoiceId=invoice?.id??"";
  const [qty, setQty] = useState({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const invoices=useQuery({queryKey:["return-invoices",user?.company_id,user?.id,user?.role,number,offset],
    queryFn:()=>returnInvoices({data:{number,offset}}),enabled:open});
  const page=invoices.data;
  const options=page?.rows??[];
  const visible=invoice&&!options.some(row=>row.id===invoiceId)?[invoice,...options]:options;
  const lines = (invoice?.lines || []).map((line,index)=>({...line,index})).filter((l) => l.product_id);

  useEffect(() => {
    if (open) { setInvoice(null); setNumber(""); setOffset(0); setQty({}); setErr(""); setAccount(""); }
  }, [open]);

  const preview = lines.reduce((s, l) => {
    const q = Number(qty[l.index] || 0);
    return s + q * (l.unit_price || 0) * (1 - (l.discount_rate || 0) / 100) * (1 + (l.vat_rate || 0) / 100);
  }, 0);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const form = new FormData(e.currentTarget);
      const picked = lines
        .map((l) => ({ product_id:l.product_id, invoice_line_index:l.index, qty: Number(qty[l.index] || 0), serials:form.get("serials-"+l.index)?.trim() ? form.get("serials-"+l.index).split(",") : undefined }))
        .filter((l) => l.qty > 0).map(line=>{
          const input=form.get("lots-"+line.invoice_line_index)?.trim();
          if(!input)return line;
          const lots=input.split("\n").map(row=>{
            const [lot,quantity,...extra]=row.split("|");
            const qty=Number(quantity?.trim().replace(",","."));
            if(!lot.trim()||!Number.isFinite(qty)||qty<=0||extra.length)throw new Error("Her kaynak lotu bir satıra lot | miktar biçiminde yazın.");
            return {lot:lot.trim(),qty};
          });
          return {...line,lots};
        });
      if (!picked.length) throw new Error("İade miktarı girin.");
      const ref=form.get("refund_ref");
      const res=await fn({data:{invoice_id:invoiceId,lines:picked,refund_account_id:account||undefined,refund_reference:account?ref:undefined}});
      onDone(res);
      onOpenChange(false);
    } catch (e2) {
      setErr(e2.message || "İade kaydedilemedi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Satış iadesi</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Fatura</Label>
            <Input aria-label="İade faturası numarası" placeholder="Tam fatura numarası" maxLength={100} value={number}
              onChange={event=>{setNumber(event.target.value);setOffset(0);}}/>
            <NativeSelect
              value={invoiceId} onChange={id=>{setInvoice(visible.find(row=>row.id===id)??null);setQty({});}} required
              options={visible.map((i) => ({ value: i.id, label: `${i.doc_no} - ${i.party_name} (${formatTRY(i.total_gross)})` }))}
            />
            {page&&<nav aria-label="İade faturası sayfaları" className="flex items-center gap-2">
              <Button type="button" variant="outline" disabled={!page.start} onClick={()=>setOffset(page.start-page.size)}>Önceki</Button>
              <span>{page.total?page.start+1:0}–{page.start+page.rows.length} / {page.total}</span>
              <Button type="button" variant="outline" disabled={page.start+page.size>=page.total} onClick={()=>setOffset(page.start+page.size)}>Sonraki</Button>
              <Button type="button" variant="outline" disabled={page.start+page.size>=page.total} onClick={()=>setOffset((Math.ceil(page.total/page.size)-1)*page.size)}>Son</Button>
            </nav>}
            {invoices.error&&<p role="alert">{invoices.error.message}</p>}
          </div>

          {invoice && (
            <div className="overflow-hidden rounded-md border border-border">
              <table className="w-full text-[13px]">
                <thead className="bg-secondary">
                  <tr>
                    <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Ürün</th>
                    <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Fatura (temel birim)</th>
                    <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">İade (temel birim)</th>
                    <th className="px-3 py-2 text-left">Seri numaraları ve kaynak lotlar</th>
                  </tr>
                </thead>
                <tbody key={invoiceId}>
                  {lines.map((l) => (
                    <tr key={l.index} className="border-t border-border">
                      <td className="px-3 py-1.5 font-medium">{l.index+1}. {l.product_name}{l.sales_unit_snapshot&&<p className="text-xs font-normal text-muted-foreground">Kaynak sipariş: {formatQty(l.sales_unit_snapshot.order_qty)} {l.sales_unit_snapshot.unit} · 1 {l.sales_unit_snapshot.unit} = {formatQty(l.sales_unit_snapshot.factor)} {l.sales_unit_snapshot.base_unit}</p>}</td>
                      <td className="px-3 py-1.5 text-right font-mono text-[12px]">{formatQty(l.qty)} {l.sales_unit_snapshot?.base_unit??""}</td>
                      <td className="px-3 py-1.5 text-right">
                        <Input
                          type="number" step="any" min="0" max={l.qty}
                          value={qty[l.index] ?? ""}
                          onChange={(e) => setQty((s) => ({ ...s, [l.index]: e.target.value }))}
                          className="ml-auto h-8 w-24 text-right text-[13px]"
                          placeholder="0"
                        />
                      </td>
                      <td className="px-3 py-1.5"><Input name={"serials-"+l.index}
                        aria-label={l.product_name+" iade seri numaraları"} placeholder="Virgülle ayırın"/>
                        <textarea name={"lots-"+l.index} className="mt-1 w-full rounded border p-1" rows={2}
                          aria-label={l.product_name+" kaynak lotları"} placeholder="Kaynak lot | miktar"/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {invoice && (
            <p className="text-right font-mono text-[13px]">
              Tahmini iade tutarı (KDV dahil; kesin tutar sunucuda hesaplanır): <b className="text-primary">{formatTRY(preview)}</b>
            </p>
          )}
          {invoice&&canRefund&&<fieldset className="grid gap-2 rounded border p-3">
            <legend>Gerçekleşmiş geri ödeme kaydı</legend>
            <NativeSelect value={account} onChange={setAccount}
              options={accounts.filter(a=>a.is_active).map(a=>({value:a.id,label:a.name}))}/>
            {account&&<label>Ödeme işlem referansı<Input name="refund_ref" required maxLength={80}/></label>}
          </fieldset>}
          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={busy || !invoice}>{busy ? "Kaydediliyor..." : "İadeyi kaydet"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}