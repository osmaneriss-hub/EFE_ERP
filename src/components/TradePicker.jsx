import {useId,useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {salesPicker,purchasePicker,ledgerAccountPicker} from "@/lib/catalog-fns";
import {useAuth} from "@/lib/AuthContext";
import {capacityOrderPicker} from "@/lib/capacity-fns";
import NativeSelect from "@/components/NativeSelect";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

export default function TradePicker({entity,purchase=false,value,selectedLabel,onChange,reader}) {
  const {user}=useAuth();
  const id=useId();
  const [search,setSearch]=useState("");
  const [exactCode,setExactCode]=useState(false);
  const [offset,setOffset]=useState(0);
  const account=entity==="Account";
  const read=reader??(entity==="WorkOrder"?capacityOrderPicker:account?ledgerAccountPicker:purchase?purchasePicker:salesPicker);
  const label=entity==="WorkOrder"?"İş emri":account?"Hesap":entity==="Product"?"Ürün":purchase?"Tedarikçi":"Müşteri";
  const query=useQuery({queryKey:["trade-picker",user.company_id,user.id,user.role,Boolean(reader),purchase,entity,search,exactCode,offset],
    queryFn:()=>read({data:{entity,search,offset,exactCode}})});
  const page=query.data;
  const options=(page?.rows??[]).map(row=>({value:account?row.code:row.id,label:[row.code,row.label].filter(Boolean).join(" · ")}));
  if(value&&!options.some(row=>row.value===value)) options.unshift({value,label:selectedLabel||value});
  return <div className="grid gap-1">
    <Input aria-label={label+" ara"} placeholder={label+" adı veya kodu"} maxLength={150} value={search}
      onChange={event=>{setSearch(event.target.value);setOffset(0);}}/>
    <label className="text-xs"><input type="checkbox" checked={exactCode} onChange={event=>{setExactCode(event.target.checked);setOffset(0);}}/> Tam kod</label>
    <label className="sr-only" htmlFor={id}>{label} seçin</label>
    <NativeSelect id={id} value={value} required options={options} placeholder={label+" seçin"}
      onChange={next=>onChange(page?.rows.find(row=>(account?row.code:row.id)===next)??null)}/>
    {page&&<div className="flex items-center gap-2 text-xs" role="group" aria-label={label+" sayfaları"}>
      <Button size="sm" variant="outline" type="button" disabled={!page.start} onClick={()=>setOffset(page.start-page.size)}>Önceki</Button>
      <span>{page.total?page.start+1:0}–{page.start+page.rows.length} / {page.total}</span>
      <Button size="sm" variant="outline" type="button" disabled={page.start+page.size>=page.total} onClick={()=>setOffset(page.start+page.size)}>Sonraki</Button>
    </div>}
    {query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
  </div>;
}
