import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { createCollection } from "@/lib/server-fns";
import { formatTRY } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { ReferenceSelect } from "@/components/EntityFormDialog";
import { collectionInvoicePage } from "@/lib/catalog-fns";

const customerField={entity:"Party",label:"Müşteri",required:true,accept:row=>row.is_active&&row.party_type!=="supplier"};

export default function ManualCollection({open,onOpenChange,onDone}) {
  const [party,setParty] = useState("");
  const [manual,setManual] = useState(false);
  const [page,setPage] = useState(0);
  const invoices=useQuery({queryKey:["collection-invoices",party,page],enabled:open&&manual&&Boolean(party),
    queryFn:()=>collectionInvoicePage({data:{party_id:party,offset:page*50}})});
  const [alloc,setAlloc] = useState({});
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const options=invoices.data?.rows??[];
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const allocations = Object.entries(alloc).filter(([,amount]) => Number(amount)>0).map(([invoice_id,amount])=>({invoice_id,amount:Number(amount)}));
    if (manual && !allocations.length) {setError("Dağıtılacak en az bir tutar girin.");return;}
    setBusy(true);
    setError("");
    try {
      await createCollection({data:{party_id:party,amount:Number(data.get("amount")),method:data.get("method"),allocations:manual ? allocations : undefined}});
      await onDone();
      setAlloc({});
      setParty("");
      onOpenChange(false);
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[85vh] overflow-y-auto">
    <DialogTitle>Tahsilat gir</DialogTitle><form onSubmit={submit} className="grid gap-3">
      <div><label htmlFor="collection-party">Müşteri</label><ReferenceSelect id="collection-party" field={customerField}
        value={party} onChange={value=>{setParty(value);setPage(0);setAlloc({});}}/></div>
      <label>Tutar<Input name="amount" required type="number" min="0.01" step="0.01" /></label>
      <label>Yöntem <select className="block rounded border bg-background p-2" name="method"><option value="cash">Nakit</option><option value="bank_transfer">Havale</option><option value="card">Kart</option></select></label>
      <label><input type="checkbox" checked={manual} onChange={e=>setManual(e.target.checked)} /> Faturalara manuel dağıt</label>
      {manual && options.map(i=><label key={i.id}>{i.doc_no} · {formatTRY(i.total_gross-(i.paid_amount ?? 0)-((i.returned_amount ?? 0)-(i.refunded_amount ?? 0)))} açık
        <Input type="number" min="0" step="0.01" value={alloc[i.id] ?? ""} onChange={e=>setAlloc(a=>({...a,[i.id]:e.target.value}))} />
      </label>)}
      {manual&&party&&<nav aria-label="Fatura sayfaları" className="flex items-center gap-2">
        <Button type="button" variant="outline" disabled={!page} onClick={()=>setPage(page-1)}>Önceki</Button>
        <span role="status">Sayfa {page+1}</span>
        <Button type="button" variant="outline" disabled={!invoices.data?.more} onClick={()=>setPage(page+1)}>Sonraki</Button>
      </nav>}
      {(error || invoices.error) && <p role="alert">{error || invoices.error?.message}</p>}
      <Button type="submit" disabled={busy}>Kaydet</Button>
    </form>
  </DialogContent></Dialog>;
}
