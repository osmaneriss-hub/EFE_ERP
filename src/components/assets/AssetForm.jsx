import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import NativeSelect from "@/components/NativeSelect";
import { ASSET_CATEGORY_LABEL } from "@/lib/assets";

const LBL = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground";
const SOURCE = [
  { value: "100", label: "100 Kasa" },
  { value: "102", label: "102 Bankalar" },
  { value: "320", label: "320 Satıcılar (vadeli)" },
];

const EMPTY = {
  name: "", category: "machinery", acquisition_date: new Date().toISOString().slice(0, 10),
  acquisition_cost: "", vat_rate: "20", salvage_value: "0", useful_life_years: "5",
  party_id: "", counter_code: "100", note: "",
};

export default function AssetForm({ open, onOpenChange, onSubmit, submitting, parties }) {
  const [form, setForm] = useState(EMPTY);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    await onSubmit({
      name: form.name.trim(),
      category: form.category,
      acquisition_date: form.acquisition_date,
      acquisition_cost: Number(form.acquisition_cost),
      vat_rate: Number(form.vat_rate),
      salvage_value: Number(form.salvage_value || 0),
      useful_life_years: Number(form.useful_life_years),
      party_id: form.party_id || undefined,
      counter_code: form.counter_code,
      note: form.note.trim() || undefined,
    });
    setForm(EMPTY);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>Yeni sabit kıymet</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className={LBL}>Kıymet adı</Label>
            <Input value={form.name} onChange={set("name")} required minLength={2} maxLength={160} placeholder="Örn. CNC Torna Tezgâhı" />
          </div>
          <div>
            <Label className={LBL}>Tür</Label>
            <NativeSelect
              value={form.category}
              onChange={(v) => setForm((f) => ({ ...f, category: v }))}
              options={Object.entries(ASSET_CATEGORY_LABEL).map(([value, label]) => ({ value, label }))}
            />
          </div>
          <div>
            <Label className={LBL}>Edinme tarihi</Label>
            <Input type="date" value={form.acquisition_date} onChange={set("acquisition_date")} required />
          </div>
          <div>
            <Label className={LBL}>Maliyet (KDV hariç)</Label>
            <Input type="number" step="0.01" min="0.01" value={form.acquisition_cost} onChange={set("acquisition_cost")} required className="text-right font-mono" />
          </div>
          <div>
            <Label className={LBL}>KDV oranı (%)</Label>
            <Input type="number" step="0.01" min="0" max="100" value={form.vat_rate} onChange={set("vat_rate")} className="text-right font-mono" />
          </div>
          <div>
            <Label className={LBL}>Hurda değeri</Label>
            <Input type="number" step="0.01" min="0" value={form.salvage_value} onChange={set("salvage_value")} className="text-right font-mono" />
          </div>
          <div>
            <Label className={LBL}>Faydalı ömür (yıl)</Label>
            <Input type="number" step="1" min="1" max="50" value={form.useful_life_years} onChange={set("useful_life_years")} required className="text-right font-mono" />
          </div>
          <div>
            <Label className={LBL}>Tedarikçi (opsiyonel)</Label>
            <NativeSelect
              value={form.party_id}
              onChange={(v) => setForm((f) => ({ ...f, party_id: v }))}
              options={(parties || []).map((p) => ({ value: p.id, label: `${p.code} · ${p.legal_name}` }))}
              placeholder="Seçilmedi"
            />
          </div>
          <div>
            <Label className={LBL}>Kaynak hesap</Label>
            <NativeSelect
              value={form.counter_code}
              onChange={(v) => setForm((f) => ({ ...f, counter_code: v }))}
              options={SOURCE}
            />
          </div>
          <div className="sm:col-span-2">
            <Label className={LBL}>Not</Label>
            <Input value={form.note} onChange={set("note")} maxLength={300} placeholder="Seri no, konum, zimmetli personel…" />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={submitting}>{submitting ? "Kaydediliyor…" : "Kıymeti kaydet"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}