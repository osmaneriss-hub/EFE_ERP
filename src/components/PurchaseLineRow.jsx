import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import TradePicker from "@/components/TradePicker";

export default function PurchaseLineRow({ line, onChange, onRemove }) {
  const set = (patch) => onChange({ ...line, ...patch });
  return (
    <div className="grid grid-cols-12 items-center gap-2">
      <div className="col-span-12 sm:col-span-6">
        <TradePicker entity="Product" purchase value={line.product_id} selectedLabel={line.product_label}
          onChange={row=>set({product_id:row?.id??"",product_label:row?.label,
            unit_cost:row?.price??0})}/>
      </div>
      <Input className="col-span-5 sm:col-span-2" type="number" step="any" min="0" placeholder="Miktar" required value={line.qty} onChange={(e) => set({ qty: e.target.value })} />
      <Input className="col-span-5 sm:col-span-3" type="number" step="any" min="0" placeholder="Birim maliyet" required value={line.unit_cost} onChange={(e) => set({ unit_cost: e.target.value })} />
      <button type="button" onClick={onRemove} className="col-span-2 text-muted-foreground hover:text-destructive sm:col-span-1"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}