import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { getSalesPricePreview } from "@/lib/server-fns";
import {getSalesUnitOptions} from "@/lib/product-trade-fns";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import TradePicker from "@/components/TradePicker";

export default function OrderLineRow({ line, onChange, onRemove, partyId, currency, defaultDiscount, allowAlternateUnits=false }) {
  const set = (patch) => onChange({ ...line, price_rule_id:undefined, ...patch });
  const {user}=useAuth();
  const qty=Number(line.qty);
  const enabled=Boolean(allowAlternateUnits&&currency==="TRY"&&user&&line.product_id);
  const units=useQuery({queryKey:["sales-unit-options",user?.company_id,user?.id,user?.role,line.product_id],enabled,queryFn:()=>getSalesUnitOptions({data:{product_id:line.product_id}})});
  const chosen=units.data?.units.find(u=>u.id===line.unit_id);
  const preview=useQuery({queryKey:["sales-price",user?.company_id,user?.id,user?.role,partyId,line.product_id,currency,qty,line.unit_id],queryFn:()=>getSalesPricePreview({data:{party_id:partyId,product_id:line.product_id,currency,qty,unit_id:line.unit_id||undefined}}),enabled:Boolean(user&&partyId&&line.product_id&&qty>=.001&&qty<=1000000),staleTime:0});
  const price=preview.data;
  return (
    <div className="grid grid-cols-12 items-center gap-2">
      <div className="col-span-12 sm:col-span-5">
        <TradePicker entity="Product" value={line.product_id} selectedLabel={line.product_label}
          onChange={row=>set({product_id:row?.id??"",product_label:row?.label,unit_id:"",unit_factor:undefined,...(line.unit_id?{qty:""}:{}),
            unit_price:currency==="TRY"?(row?.price??0):"",discount_rate:defaultDiscount??line.discount_rate})}/>
      </div>
      <Input className="col-span-4 sm:col-span-2" type="number" step="any" min="0" placeholder="Miktar" required value={line.qty} onChange={(e) => set({ qty: e.target.value })} />
      <Input className="col-span-4 sm:col-span-2" type="number" step="any" min="0" placeholder="Fiyat" required value={line.unit_price} onChange={(e) => set({ unit_price: e.target.value })} />
      <Input className="col-span-3 sm:col-span-2" type="number" step="any" min="0" max="100" placeholder="İsk. %" value={line.discount_rate} onChange={(e) => set({ discount_rate: e.target.value })} />
      <button type="button" onClick={onRemove} className="col-span-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
      {enabled&&<div className="col-span-12 flex flex-wrap items-center gap-2 text-xs"><label>Satış birimi <select className="h-8 rounded border bg-background px-2" value={line.unit_id||""} disabled={units.isFetching||Boolean(units.error)} onChange={e=>set({unit_id:e.target.value,unit_factor:units.data?.units.find(u=>u.id===e.target.value)?.factor,qty:"",unit_price:""})}><option value="">{units.data?.base_unit??"Temel birim"}</option>{(units.data?.units??[]).map(u=><option key={u.id} value={u.id}>{u.unit} = {u.factor} {units.data.base_unit}</option>)}</select></label>{chosen&&line.unit_factor!==chosen.factor&&<span role="alert" className="text-destructive">Birim katsayısı değişti; temel birimi ve ardından satış birimini yeniden seçin.</span>}{chosen&&<span>Girilen fiyat {chosen.unit} başınadır. Temel miktar (ön izleme): {qty*chosen.factor} {units.data.base_unit}</span>}{units.error&&<span role="alert" className="text-destructive">{units.error.message}</span>}</div>}
      <div className="col-span-12 flex flex-wrap items-center gap-2 border-b pb-1 text-xs">
        {preview.isFetching ? <span>Fiyat listesi kontrol ediliyor…</span> : preview.error ? <span className="text-destructive">{preview.error.message}</span> : price ? <>
          <span>{price.name} · {price.unit_price} {currency} · İskonto %{price.discount_rate}</span>
          <button type="button" className="rounded border px-2 py-1 font-medium" onClick={()=>set({unit_price:price.unit_price,discount_rate:price.discount_rate,price_rule_id:price.id})}>Liste fiyatını uygula</button>
        </> : <span className="text-muted-foreground">Uygun liste fiyatı yok veya müşteri/miktar seçilmedi.</span>}
        <span className="text-muted-foreground">{line.price_rule_id ? "Liste fiyatı seçildi; kayıt sırasında doğrulanır." : "Manuel fiyat"}</span>
      </div>
    </div>
  );
}