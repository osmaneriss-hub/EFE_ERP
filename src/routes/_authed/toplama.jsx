import { useState } from "react";
import { useQuery,useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { closePick,pickingData,scanPick,startPick } from "@/lib/picking-fns";

export const Route=createFileRoute("/_authed/toplama")({component:Picking});
function Picking(){
  const {user}=useAuth();
  const canWrite=permits(user,"dispatch:write");
  const [orders,setOrders]=useState({offset:0,number:""});
  const [batches,setBatches]=useState({offset:0,number:""});
  const scope=[user.company_id,user.id];
  const options=useQuery({queryKey:["picking",...scope,"orders",orders],enabled:canWrite,
    queryFn:()=>pickingData({data:{kind:"orders",...orders}})});
  const result=useQuery({queryKey:["picking",...scope,"batches",batches],
    queryFn:()=>pickingData({data:{kind:"batches",...batches}})});
  const cache=useQueryClient();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function action(fn){
    setBusy(true);setError("");
    try {await fn();await cache.invalidateQueries({predicate:q=>q.queryKey[0]!=="auth"});}
    catch(e){setError(e.message);}
    finally{setBusy(false);}
  }
  return <section className="grid gap-5">
    <h1 className="text-2xl font-semibold">Toplama ve paketleme</h1>
    {canWrite&&<PickingPager title="Toplanacak siparişler" filter={orders} change={setOrders} page={options.data}/>}
    {canWrite&&<form className="flex flex-wrap items-end gap-3" onSubmit={e=>{
      e.preventDefault();
      const id=new FormData(e.currentTarget).get("order");
      void action(()=>startPick({data:id}));
    }}><label>Sipariş<select className="block rounded border p-2" name="order" required>
      <option value="">Seçin</option>{(options.data?.rows??[]).map(o=><option key={o.id} value={o.id}>{o.doc_no} · {o.party_name}</option>)}
    </select></label><Button disabled={busy}>Toplama emri aç</Button></form>}
    {(error||result.error||options.error)&&<p role="alert">{error||(result.error??options.error).message}</p>}
    <PickingPager title="Toplama emirleri" filter={batches} change={setBatches} page={result.data}/>
    {(result.data?.rows??[]).map(batch=><article className="grid gap-4 rounded border p-4" key={batch.id}>
      <h2 className="font-semibold">{batch.order_no} · {batch.party_name} · {({picking:"Toplanıyor",packed:"Paketlendi",dispatched:"Sevk edildi",cancelled:"İptal"})[batch.status]}</h2>
      {batch.lines.map((line,i)=><div className="border-b pb-3" key={i}>
        <p>{line.product_name} · {line.product_code} · {line.warehouse_name} · {line.location_code??"Rafsız"} · lot {line.lot_no} · {line.qty}</p>
        {line.picked&&<p>Doğrulandı</p>}
        {canWrite&&batch.status==="picking"&&!line.picked&&<form className="grid items-end gap-2 sm:grid-cols-5" onSubmit={e=>{
          e.preventDefault();
          const f=new FormData(e.currentTarget);
          void action(()=>scanPick({data:{id:batch.id,line_index:i,product_code:f.get("product_code"),lot_no:f.get("lot_no"),
            location_code:f.get("location_code")||undefined,qty:Number(f.get("qty"))}}));
        }}><label>Ürün kodu<Input name="product_code" required /></label><label>Lot<Input name="lot_no" required /></label>
          <label>Raf<Input name="location_code" required={Boolean(line.location_code)} /></label><label>Miktar<Input name="qty" type="number" min="0.001" step="0.001" required /></label>
          <Button disabled={busy}>Doğrula</Button></form>}
      </div>)}
      {canWrite&&["picking","packed"].includes(batch.status)&&<div className="flex flex-wrap gap-2">
        {batch.status==="picking"&&<Button disabled={busy||batch.lines.some(l=>!l.picked)} onClick={()=>action(()=>closePick({data:{id:batch.id,action:"pack"}}))}>Paketle</Button>}
        {batch.status==="packed"&&<Button disabled={busy} onClick={()=>action(()=>closePick({data:{id:batch.id,action:"dispatch"}}))}>Sevk et</Button>}
        <Button variant="outline" disabled={busy} onClick={()=>action(()=>closePick({data:{id:batch.id,action:"cancel"}}))}>Emri iptal et</Button>
      </div>}
    </article>)}
  </section>;
}

function PickingPager({title,filter,change,page}){
  return <div className="grid gap-2">
    <h2 className="font-semibold">{title}</h2>
    <Input aria-label={title+" · sipariş numarası"} placeholder="Tam sipariş numarası" value={filter.number} maxLength={100}
      onChange={event=>change({number:event.target.value,offset:0})}/>
    {page&&<nav aria-label={title+" sayfaları"} className="flex items-center gap-2">
      <Button variant="outline" disabled={!page.start} onClick={()=>change({...filter,offset:page.start-page.size})}>Önceki</Button>
      <span>{page.total?page.start+1:0}–{page.start+page.rows.length} / {page.total}</span>
      <Button variant="outline" disabled={page.start+page.size>=page.total} onClick={()=>change({...filter,offset:page.start+page.size})}>Sonraki</Button>
      <Button variant="outline" disabled={page.start+page.size>=page.total} onClick={()=>change({...filter,offset:(Math.ceil(page.total/page.size)-1)*page.size})}>Son</Button>
    </nav>}
  </div>;
}
