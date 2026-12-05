import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2 } from "lucide-react";
import { createJournalEntry } from "@/lib/server-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {ReferenceSelect} from "@/components/EntityFormDialog";
import TradePicker from "@/components/TradePicker";
import { formatTRY } from "@/lib/format";

const EMPTY = { account_code: "", debit: "", credit: "" };

export default function JournalEntryForm({ open, onOpenChange, onDone }) {
  const fn = useServerFn(createJournalEntry);
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState([EMPTY, EMPTY]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setDate(new Date().toISOString().slice(0, 10));
      setDescription("");
      setLines([EMPTY, EMPTY]);
      setErr("");
    }
  }, [open]);

  const set = (i, patch) => setLines((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const totalDebit = lines.reduce((s, l) => s + Number(l.debit || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + Number(l.credit || 0), 0);
  const diff = Math.round((totalDebit - totalCredit) * 100) / 100;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await fn({
        data: {
          entry_date: date,
          description,
          lines: lines
            .filter((l) => l.account_code)
            .map((l) => ({ account_code: l.account_code, debit: Number(l.debit || 0), credit: Number(l.credit || 0), center_id:l.center_id||undefined })),
        },
      });
      onDone();
      onOpenChange(false);
    } catch (e2) {
      setErr(e2.message || "Fiş kaydedilemedi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>Yeni yevmiye fişi</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Tarih</Label>
              <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">Açıklama</Label>
              <Input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Örn. Kira ödemesi" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="block text-sm">Hesap hareketleri</Label>
            {lines.map((l, i) => (
              <div key={i} className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-12 sm:col-span-6">
                  <TradePicker entity="Account" value={l.account_code} selectedLabel={l.account_label}
                    onChange={row=>set(i,{account_code:row?.code??"",account_label:row?.label,center_id:"",is_expense:row?.account_type==="expense"})}/>
                </div>
                {l.is_expense&&<div className="col-span-12 sm:col-span-6">
                  <label htmlFor={`journal-center-${i}`}>Gider masraf merkezi</label>
                  <ReferenceSelect id={`journal-center-${i}`} field={{entity:"CostCenter",label:"Masraf merkezi"}}
                    value={l.center_id} onChange={value=>set(i,{center_id:value})}/>
                </div>}
                <Input className="col-span-4 sm:col-span-2" type="number" step="any" min="0" placeholder="Borç" value={l.debit} onChange={(e) => set(i, { debit: e.target.value, credit: "" })} />
                <Input className="col-span-4 sm:col-span-2" type="number" step="any" min="0" placeholder="Alacak" value={l.credit} onChange={(e) => set(i, { credit: e.target.value, debit: "" })} />
                <button type="button" onClick={() => setLines((s) => (s.length > 2 ? s.filter((_, j) => j !== i) : s))} className="col-span-2 text-muted-foreground hover:text-destructive sm:col-span-2"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setLines((s) => [...s, EMPTY])}><Plus className="mr-1 h-3 w-3" /> Satır ekle</Button>
          </div>
          <div className="flex flex-wrap gap-4 rounded-lg bg-muted/50 px-3 py-2 text-sm">
            <span>Borç: <b>{formatTRY(totalDebit)}</b></span>
            <span>Alacak: <b>{formatTRY(totalCredit)}</b></span>
            <span className={diff === 0 ? "text-emerald-700" : "text-destructive"}>Fark: <b>{formatTRY(diff)}</b></span>
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={busy || diff !== 0}>{busy ? "Kaydediliyor..." : "Fişi kaydet"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}