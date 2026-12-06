import { CurrencyFields,currencyFormData } from "@/components/erp/CurrencyFields";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { createOrder } from "@/lib/server-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import TradePicker from "@/components/TradePicker";
import OrderLineRow from "@/components/OrderLineRow";
import {customerPreferences} from "@/lib/customer-preferences";
import {useQuery} from "@tanstack/react-query";
import {useAuth} from "@/lib/AuthContext";
import {getDeliveryOptions} from "@/lib/customer-directory-fns";

const EMPTY = { product_id: "", qty: "", unit_price: "", discount_rate: "" };

export default function OrderForm({ open, onOpenChange, onDone }) {
  const fn = useServerFn(createOrder);
  const [currency,setCurrency]=useState("TRY");
  const [party,setParty]=useState(null);
  const partyId=party?.id??"";
  const {user}=useAuth();
  const [addressId,setAddressId]=useState("");
  const addresses=useQuery({queryKey:["delivery-options",user?.company_id,user?.id,user?.role,partyId],enabled:Boolean(open&&user&&partyId),queryFn:()=>getDeliveryOptions({data:{party_id:partyId}})});
  const chosen=addressId||addresses.data?.find(a=>a.is_default)?.id||"";
  const preferences=customerPreferences(party);
  function changeParty(next){
    if(next?.id===party?.id)return;
    const defaults=customerPreferences(next);
    setParty(next);setAddressId("");setCurrency(defaults.currency);
    setLines(rows=>rows.map(row=>({...row,...(defaults.currency!=="TRY"&&row.unit_id?{unit_id:"",qty:""}:{}),unit_price:"",discount_rate:defaults.discount,price_rule_id:undefined})));
  }
  const [lines, setLines] = useState([EMPTY]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) { setParty(null); setAddressId(""); setCurrency("TRY"); setLines([EMPTY]); setErr(""); }
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fn({
        data: {
          party_id: partyId,delivery_address_id:chosen||undefined,
          ...currencyFormData(e.currentTarget,currency),
          lines: lines.map((l) => ({ product_id: l.product_id, unit_id:l.unit_id||undefined,unit_factor:l.unit_id?l.unit_factor:undefined, qty: Number(l.qty), unit_price: Number(l.unit_price), discount_rate: Number(l.discount_rate || 0), price_rule_id:l.price_rule_id || undefined })),
        },
      });
      onDone(res);
      onOpenChange(false);
    } catch (e2) {
      setErr(e2.message || "Sipariş kaydedilemedi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>Yeni satış siparişi</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Müşteri</Label>
            <TradePicker entity="Party" value={partyId} selectedLabel={party?.label} onChange={changeParty}/>
          </div>
          {partyId&&<label className="grid gap-1 text-xs">Teslimat adresi<select className="h-8 rounded border bg-background px-2" value={chosen} onChange={e=>setAddressId(e.target.value)} disabled={addresses.isFetching}><option value="">Varsayılan / fatura adresi</option>{(addresses.data??[]).map(a=><option key={a.id} value={a.id}>{[a.label,a.address,a.neighborhood,a.district,a.city].filter(Boolean).join(' · ')}</option>)}</select>{addresses.error&&<span role="alert">{addresses.error.message}</span>}</label>}
          <CurrencyFields currency={currency} onChange={next=>{setCurrency(next);setLines(rows=>rows.map(row=>({...row,...(next!=="TRY"&&row.unit_id?{unit_id:"",qty:""}:{}),unit_price:"",discount_rate:preferences.discount,price_rule_id:undefined})));}}/>
          <div className="space-y-2">
            <Label className="block text-sm">Kalemler</Label>
            {lines.map((l, i) => (
              <OrderLineRow
                key={i} line={l} partyId={partyId} currency={currency} defaultDiscount={preferences.discount} allowAlternateUnits
                onChange={(n) => setLines((s) => s.map((x, j) => (j === i ? n : x)))}
                onRemove={() => setLines((s) => (s.length > 1 ? s.filter((_, j) => j !== i) : s))}
              />
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setLines((s) => [...s, {...EMPTY,discount_rate:preferences.discount}])}><Plus className="mr-1 h-3 w-3" /> Kalem ekle</Button>
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={busy||!partyId||addresses.isFetching||Boolean(addresses.error)}>{busy ? "Kaydediliyor..." : "Siparişi oluştur"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}