import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { createCollection } from "@/lib/server-fns";
import { formatTRY } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { ReferenceSelect } from "@/components/EntityFormDialog";
import { collectionInvoicePage, getCollectionPreference } from "@/lib/catalog-fns";
import { useAuth } from "@/lib/AuthContext";

const customerField={entity:"Party",label:"Müşteri",required:true,accept:row=>row.is_active&&row.party_type!=="supplier"};

export default function ManualCollection(props) {
  const {user}=useAuth();
  if(!props.open||!user)return null;
  return <CollectionEditor key={JSON.stringify([user.company_id,user.id,user.role])} {...props} user={user}/>;
}
function CollectionEditor({open,onOpenChange,onDone,user}) {
  const [party,setParty] = useState("");
  const [chosenMethod,setChosenMethod]=useState(null);
  const preference=useQuery({queryKey:["collection-preference",user.company_id,user.id,user.role,party],enabled:Boolean(party),queryFn:()=>getCollectionPreference({data:{party_id:party}})});
  const allowed=preference.data?.allowed??[];
  const method=allowed.includes(chosenMethod)?chosenMethod:preference.data?.method??"";
  const methodLabels={cash:"Nakit",bank_transfer:"Havale",card:"Kart"};
  const [manual,setManual] = useState(false);
  const [page,setPage] = useState(0);
  const invoices=useQuery({queryKey:["collection-invoices",user.company_id,user.id,user.role,party,page],enabled:open&&manual&&Boolean(party),
    queryFn:()=>collectionInvoicePage({data:{party_id:party,offset:page*50}})});
  const [alloc,setAlloc] = useState({});
  const [amount,setAmount] = useState("");
  const allocatedCents=Object.values(alloc).reduce((sum,v)=>sum+Math.round(Number(v||0)*100),0);
  const amountCents=Math.round(Number(amount||0)*100);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const options=invoices.data?.rows??[];
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const allocations = Object.entries(alloc).filter(([,amount]) => Number(amount)>0).map(([invoice_id,amount])=>({invoice_id,amount:Number(amount)}));
    if(!allowed.includes(method)){setError("İzinli tahsilat yöntemi seçilmelidir.");return;}
    if (manual && !allocations.length) {setError("Dağıtılacak en az bir tutar girin.");return;}
    if(manual&&allocatedCents>amountCents){setError("Dağıtılan tutar tahsilat tutarını aşıyor.");return;}
    setBusy(true);
    setError("");
    try {
      await createCollection({data:{party_id:party,amount:Number(data.get("amount")),method,collection_date:data.get("collection_date"),allocations:manual ? allocations : undefined}});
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
        value={party} onChange={value=>{setParty(value);setPage(0);setAlloc({});setChosenMethod(null);}}/></div>
      <label>Tahsilat tarihi<Input name="collection_date" required type="date" defaultValue={new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"})}/></label>
      <label>Tutar<Input name="amount" required type="number" min="0.01" max="1000000000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <label>Yöntem <select className="block rounded border bg-background p-2" name="method" value={method} disabled={!allowed.length||preference.isFetching} onChange={e=>setChosenMethod(e.target.value)}>{!allowed.length&&<option value="">İzinli yöntem yok</option>}{allowed.map(key=><option key={key} value={key}>{methodLabels[key]}</option>)}</select></label>
      {party&&preference.isFetching&&<p className="text-xs">Müşteri ödeme tercihi yükleniyor…</p>}
      {party&&preference.data&&!allowed.length&&<p role="alert" className="text-destructive">Bu müşteri için TL tahsilat yöntemlerinin tümü kapalı.</p>}
      {preference.error&&<p role="alert" className="text-destructive">{preference.error.message}</p>}
      <label><input type="checkbox" checked={manual} onChange={e=>setManual(e.target.checked)} /> Faturalara manuel dağıt</label>
      {manual && options.map(i=><label key={i.id}>{i.doc_no} · {formatTRY(i.total_gross-(i.paid_amount ?? 0)-((i.returned_amount ?? 0)-(i.refunded_amount ?? 0)))} açık
        <Input type="number" min="0" step="0.01" value={alloc[i.id] ?? ""} onChange={e=>setAlloc(a=>({...a,[i.id]:e.target.value}))} />
      </label>)}
      {manual&&party&&<nav aria-label="Fatura sayfaları" className="flex items-center gap-2">
        <Button type="button" variant="outline" disabled={!page} onClick={()=>setPage(page-1)}>Önceki</Button>
        <span role="status">Sayfa {page+1}</span>
        <Button type="button" variant="outline" disabled={!invoices.data?.more} onClick={()=>setPage(page+1)}>Sonraki</Button>
      </nav>}
      {manual&&<div className="grid grid-cols-2 gap-1 rounded border p-2 text-xs"><span>Dağıtılan (tüm seçili sayfalar)</span><strong>{formatTRY(allocatedCents/100)}</strong><span>Dağıtılmamış</span><strong>{formatTRY((amountCents-allocatedCents)/100)}</strong></div>}
      {(error || invoices.error) && <p role="alert">{error || invoices.error?.message}</p>}
      <Button type="submit" disabled={busy||!party||!allowed.includes(method)||preference.isFetching||Boolean(preference.error)||(manual&&allocatedCents>amountCents)}>Kaydet</Button>
    </form>
  </DialogContent></Dialog>;
}
