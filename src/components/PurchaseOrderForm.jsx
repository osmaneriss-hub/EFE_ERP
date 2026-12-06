import { CurrencyFields,currencyFormData } from "@/components/erp/CurrencyFields";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { createPurchaseOrder, getPurchaseBudgetCenters } from "@/lib/server-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import TradePicker from "@/components/TradePicker";
import PurchaseLineRow from "@/components/PurchaseLineRow";

const EMPTY = { product_id: "", qty: "", unit_cost: "" };

export default function PurchaseOrderForm({ open, onOpenChange, onDone }) {
  const fn = useServerFn(createPurchaseOrder);
  const centersFn = useServerFn(getPurchaseBudgetCenters);
  const { data: centers = [], isError: centersFailed } = useQuery({
    queryKey: ["purchase-budget-centers"], queryFn: () => centersFn(), enabled: open,
  });
  const [currency,setCurrency]=useState("TRY");
  const [promised,setPromised]=useState("");
  const [party,setParty]=useState(null);
  const partyId=party?.id??"";
  const [lines, setLines] = useState([EMPTY]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) { setParty(null); setPromised(""); setCurrency("TRY"); setLines([EMPTY]); setErr(""); }
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const res = await fn({
        data: {
          party_id: partyId,
          budget_center_id: currency === "TRY" ? new FormData(e.currentTarget).get("budget_center_id") || undefined : undefined,
          promised_date: promised||undefined,
          ...currencyFormData(e.currentTarget,currency),
          lines: lines.map((l) => ({ product_id: l.product_id, qty: Number(l.qty), unit_cost: Number(l.unit_cost) })),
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
        <DialogHeader><DialogTitle>Yeni tedarikçi siparişi</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Tedarikçi</Label>
            <TradePicker entity="Party" purchase value={partyId} selectedLabel={party?.label} onChange={setParty}/>
          </div>
          <div><Label htmlFor="purchase-promised">Tedarikçinin vaat ettiği teslim tarihi</Label><Input id="purchase-promised" type="date" min={new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"})} value={promised} onChange={e=>setPromised(e.target.value)}/><p className="text-xs text-muted-foreground">Teyit edilmediyse boş bırakın; teslim performansında termin yok olarak görünür.</p></div>
          <CurrencyFields currency={currency} onChange={setCurrency}/>
          {currency === "TRY" && <div>
            <Label htmlFor="purchase-budget">Stok alım bütçesi masraf merkezi</Label>
            <select id="purchase-budget" name="budget_center_id" className="block h-9 w-full rounded border bg-background px-2 text-sm" defaultValue="">
              <option value="">Bütçe kapsamı dışında</option>
              {centers.map(center => <option key={center.id} value={center.id}>{center.code} · {center.name}</option>)}
            </select>
            {centersFailed && <p className="text-sm text-destructive">Bütçe masraf merkezleri yüklenemedi.</p>}
          </div>}
          <div className="space-y-2">
            <Label className="block text-sm">Kalemler</Label>
            {lines.map((l, i) => (
              <PurchaseLineRow
                key={i} line={l} partyId={partyId}
                onChange={(n) => setLines((s) => s.map((x, j) => (j === i ? n : x)))}
                onRemove={() => setLines((s) => (s.length > 1 ? s.filter((_, j) => j !== i) : s))}
              />
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setLines((s) => [...s, EMPTY])}><Plus className="mr-1 h-3 w-3" /> Kalem ekle</Button>
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={busy}>{busy ? "Kaydediliyor..." : "Siparişi oluştur"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}