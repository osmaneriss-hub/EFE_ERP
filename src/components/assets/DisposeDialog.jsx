import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import NativeSelect from "@/components/NativeSelect";
import { formatTRY } from "@/lib/format";

const LBL = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground";
const COUNTER = [
  { value: "100", label: "100 Kasa" },
  { value: "102", label: "102 Bankalar" },
  { value: "120", label: "120 Alıcılar (vadeli)" },
];

export default function DisposeDialog({ asset, open, onOpenChange, onSubmit, submitting }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState("0");
  const [counter, setCounter] = useState("100");
  const book = asset ? Number(asset.acquisition_cost || 0) - Number(asset.accumulated_depreciation || 0) : 0;

  async function submit(e) {
    e.preventDefault();
    await onSubmit({ id: asset.id, disposal_date: date, disposal_amount: Number(amount || 0), counter_code: counter });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Elden çıkar / satış</DialogTitle></DialogHeader>
        <p className="text-[12px] text-muted-foreground">
          {asset?.code} · {asset?.name} — net defter değeri <span className="font-mono text-foreground">{formatTRY(book)}</span>
        </p>
        <form onSubmit={submit} className="grid gap-3">
          <div>
            <Label className={LBL}>İşlem tarihi</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div>
            <Label className={LBL}>Satış bedeli (KDV hariç)</Label>
            <Input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className="text-right font-mono" />
          </div>
          <div>
            <Label className={LBL}>Tahsil hesabı</Label>
            <NativeSelect value={counter} onChange={setCounter} options={COUNTER} />
          </div>
          <p className="rounded border border-border bg-secondary/40 p-2 text-[11px] text-muted-foreground">
            Kayıt: 257 borç, 255 alacak; satış bedeli tahsil hesabına borç yazılır. Fark 679 kâr veya 689 zarar hesabına gider.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" variant="destructive" disabled={submitting}>{submitting ? "İşleniyor…" : "Elden çıkar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}