import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import TradePicker from "@/components/TradePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assignWorkSlot,createCenter,getCapacity,saveShift,createDowntime,voidDowntime } from "@/lib/capacity-fns";

export const Route=createFileRoute("/_authed/kapasite")({component:Capacity});

const minute=(time)=>{const [h,m]=time.split(":").map(Number);return h*60+m;};
const time=(n)=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");

function Capacity(){
  const [date,setDate]=useState(()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"}));
  const query=useQuery({queryKey:["capacity",date],queryFn:()=>getCapacity({data:{date}}),enabled:Boolean(date)});
  const [order,setOrder]=useState(null);
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event,fn) {
    event.preventDefault();
    setBusy(true);setNotice("");
    try {await fn(new FormData(event.currentTarget));await query.refetch();setNotice("Kaydedildi.");}
    catch(error){setNotice(error.message);}
    finally{setBusy(false);}
  }
  const centers=(query.data?.centers??[]).map(c=><option key={c.id} value={c.id}>{c.code} · {c.name}</option>);
  return <section className="grid gap-6">
    <h1 className="text-2xl font-semibold">İş merkezi kapasitesi</h1>
    <label className="max-w-56">Plan günü<Input type="date" value={date} onChange={e=>setDate(e.target.value)} /></label>
    <div className="grid gap-4 xl:grid-cols-2">
      <form className="grid content-start gap-3 rounded border p-4" onSubmit={e=>submit(e,f=>createCenter({data:{code:f.get("code"),name:f.get("name")}}))}>
        <h2 className="font-semibold">İş merkezi ekle</h2>
        <label>Kod<Input name="code" required /></label><label>Ad<Input name="name" required /></label>
        <Button disabled={busy}>Kaydet</Button>
      </form>
      <form className="grid content-start gap-3 rounded border p-4" onSubmit={e=>submit(e,f=>saveShift({data:{date,center_id:f.get("center"),shift_no:Number(f.get("shift")),start_minute:minute(f.get("start")),end_minute:minute(f.get("end"))}}))}>
        <h2 className="font-semibold">Günlük vardiya</h2>
        <label>Vardiya numarası<Input type="number" name="shift" min="1" max="12" defaultValue="1" required /></label>
        <label>İş merkezi <select className="block w-full rounded border p-2" name="center" required><option value="">Seçin</option>{centers}</select></label>
        <label>Başlangıç<Input type="time" name="start" required /></label><label>Bitiş<Input type="time" name="end" required /></label>
        <Button disabled={busy||!date}>Vardiyayı kaydet</Button>
      </form>
      <form className="grid content-start gap-3 rounded border p-4" onSubmit={e=>submit(e,f=>assignWorkSlot({data:{date,order_id:order?.id,center_id:f.get("center"),start_minute:minute(f.get("start")),duration:Number(f.get("duration"))}}))}>
        <h2 className="font-semibold">İş emri yerleştir</h2>
        <TradePicker entity="WorkOrder" value={order?.id??""}
          selectedLabel={order&&[order.code,order.label].filter(Boolean).join(" · ")} onChange={setOrder}/>
        <label>İş merkezi <select name="center" required className="block w-full rounded border p-2"><option value="">Seçin</option>{centers}</select></label>
        <label>Başlangıç<Input type="time" name="start" required /></label>
        <label>Süre (dakika)<Input type="number" name="duration" min="1" max="1440" required /></label>
        <Button disabled={busy||!date}>İşi planla</Button>
      </form>
      <form className="grid content-start gap-3 rounded border p-4" onSubmit={e=>submit(e,f=>createDowntime({data:{date,center_id:f.get("center"),start_minute:minute(f.get("start")),end_minute:minute(f.get("end")),reason:f.get("reason")}}))}>
        <h2 className="font-semibold">Planlı duruş / bakım</h2>
        <label>İş merkezi<select className="block w-full rounded border p-2" name="center" required><option value="">Seçin</option>{centers}</select></label>
        <label>Başlangıç<Input type="time" name="start" required /></label><label>Bitiş<Input type="time" name="end" required /></label>
        <label>Gerekçe<Input name="reason" minLength={2} maxLength={200} required /></label>
        <Button disabled={busy||!date}>Duruşu kaydet</Button>
      </form>
    </div>
    {(notice||query.error)&&<p role="status">{notice||query.error.message}</p>}
    <div className="grid gap-4">
      {(query.data?.rows??[]).map(row=>{
        const total=row.end_minute-row.start_minute;
        return <article key={row.id} className="grid gap-2 rounded border p-4">
          <h2 className="font-semibold">{row.center_name} · Vardiya {row.shift_no} · {time(row.start_minute)}–{time(row.end_minute)} · {row.booked} dk iş · {row.blocked} dk duruş · {row.available} dk boş</h2>
          <div aria-hidden="true" className="relative h-8 overflow-hidden rounded bg-muted">
            {row.slots.map(slot=><div key={slot.id} className="absolute inset-y-0 border-r border-background bg-primary"
              style={{left:((slot.start_minute-row.start_minute)/total*100)+"%",width:(slot.duration/total*100)+"%"}}/>)}
            {row.downtime.map(stop=><div key={stop.id} className="absolute inset-y-0 border-r border-background bg-amber-500" style={{left:((stop.start_minute-row.start_minute)/total*100)+"%",width:((stop.end_minute-stop.start_minute)/total*100)+"%"}}/>)}
          </div>
          <ul className="grid gap-1 text-sm">{row.slots.map(slot=><li key={slot.id}>{time(slot.start_minute)}–{time(slot.end_minute)} · {slot.order_no}</li>)}</ul>
          {row.downtime.map(stop=><form key={stop.id} className="flex items-center justify-between gap-2" onSubmit={e=>submit(e,()=>voidDowntime({data:stop.id}))}><span>{time(stop.start_minute)}–{time(stop.end_minute)} · {stop.reason}</span><Button size="sm" variant="outline" disabled={busy}>Duruşu iptal et</Button></form>)}
        </article>;
      })}
    </div>
  </section>;
}
