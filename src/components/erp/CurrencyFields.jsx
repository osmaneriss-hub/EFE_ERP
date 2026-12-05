import { Input } from "@/components/ui/input";
import NativeSelect from "@/components/NativeSelect";

const currencies=["TRY","USD","EUR","GBP"].map(value=>({value,label:value}));

export function CurrencyFields({currency,onChange}) {
  return <fieldset className="grid gap-2 sm:grid-cols-2">
    <label>Kalemlerin para birimi
      <NativeSelect value={currency} onChange={onChange} required options={currencies}/>
    </label>
    {currency!=="TRY"&&<>
      <label>Bir birim için TL kuru<Input name="exchange_rate" type="number" min=".000001" max="1000000" step=".000001" required/></label>
      <label>Kur tarihi<Input name="exchange_rate_date" type="date" required/></label>
      <label>Kur kaynağı ve referansı<Input name="exchange_rate_reference" maxLength={100} required/></label>
    </>}
  </fieldset>;
}

export function currencyFormData(form,currency) {
  if (currency==="TRY") return {};
  const fields=new FormData(form);
  return {currency,exchange_rate:Number(fields.get("exchange_rate")),exchange_rate_date:fields.get("exchange_rate_date"),
    exchange_rate_reference:fields.get("exchange_rate_reference")};
}
