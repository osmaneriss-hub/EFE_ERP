import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createVehicleLoadManifest,getVehicleLoadOptions } from "@/lib/server-fns";
const blank=()=>({vehicle_id:"",driver_id:"",route_id:"",source_warehouse_id:"",order_id:"",load_date:new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"})});
const line=()=>({key:crypto.randomUUID(),product_id:"",qty:""});
function Select({label,value,onChange,rows,display,required=true}){
 const [search,setSearch]=useState("");
 const filtered=useMemo(()=>{const q=search.trim().toLocaleLowerCase("tr-TR");return q?rows.filter(row=>display(row).toLocaleLowerCase("tr-TR").includes(q)):rows;},[rows,search,display]);
 return <label className="grid gap-1 text-xs">{label}<Input aria-label={label+" ara"} placeholder="Kod veya ad ara…" value={search} onChange={e=>setSearch(e.target.value)}/><select className="h-9 rounded border bg-background px-2" value={value} onChange={e=>{onChange(e.target.value);setSearch("");}} required={required}><option value="">Seçiniz ({filtered.length})</option>{filtered.map(row=><option key={row.id} value={row.id}>{display(row)}</option>)}</select>{search&&filtered.length===0&&<span className="text-muted-foreground">Eşleşen kayıt yok.</span>}</label>;
}
export default function VehicleLoadForm({user,onClose,onSaved}){
 const [data,setData]=useState(blank);const [lines,setLines]=useState(()=>[line()]);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const options=useQuery({queryKey:["vehicle-load-options",user?.company_id,user?.id,user?.role],queryFn:()=>getVehicleLoadOptions()});
 const set=(key,value)=>setData(old=>({...old,[key]:value}));
 function chooseOrder(id){const order=options.data?.orders.find(row=>row.id===id);setData(old=>({...old,order_id:id}));if(order)setLines(order.lines.map(line=>({key:crypto.randomUUID(),product_id:line.product_id,qty:line.qty,order_line_index:line.order_line_index})));}
 const patch=(key,field,value)=>setLines(old=>old.map(row=>row.key===key?{...row,[field]:value}:row));
 async function save(e){e.preventDefault();if(busy)return;const mode=e.nativeEvent.submitter?.value;setBusy(true);setError("");
  try{const saved=await createVehicleLoadManifest({data:{...data,route_id:data.route_id||undefined,lines:lines.map(({product_id,qty})=>({product_id,qty:Number(qty)}))}});await onSaved(saved,mode);if(mode==="new"){setData(blank());setLines([line()]);}}
  catch(err){setError(err.message);}finally{setBusy(false);}
 }
 const o=options.data;const vehicle=o?.vehicles.find(row=>row.id===data.vehicle_id);
 return <section className="rounded border bg-card p-3 grid gap-3"><header className="flex justify-between"><strong>LOJ-010 · Yeni araç yükleme kartı</strong><Button size="sm" variant="outline" disabled={busy} onClick={()=>{if(window.confirm("Kart kapatılsın mı? Kaydedilmemiş bilgiler silinir."))onClose();}}>Kapat</Button></header>
 {(error||options.error)&&<p role="alert" className="text-destructive">{error||options.error.message}</p>}
 {!o?<p>Ana veriler yükleniyor…</p>:<form onSubmit={save} className="grid gap-3"><fieldset disabled={busy} className="grid gap-3"><div className="grid grid-cols-2 gap-2 xl:grid-cols-6">
 <Select label="Satış siparişi (isteğe bağlı)" rows={o.orders} value={data.order_id} onChange={chooseOrder} display={row=>row.doc_no+" · "+row.party_name} required={false}/>
 <Select label="Araç" rows={o.vehicles} value={data.vehicle_id} onChange={id=>{const selected=o.vehicles.find(row=>row.id===id);setData(old=>({...old,vehicle_id:id,driver_id:o.drivers.some(row=>row.id===selected?.default_driver_id)?selected.default_driver_id:""}));}} display={row=>row.code+" · "+row.plate}/>
 <Select label="Şoför" rows={o.drivers} value={data.driver_id} onChange={v=>set("driver_id",v)} display={row=>row.code+" · "+row.full_name}/>
 <Select label="Rut" rows={o.routes} value={data.route_id} onChange={v=>set("route_id",v)} display={row=>row.code+" · "+row.name} required={false}/>
 <Select label="Kaynak depo" rows={o.warehouses} value={data.source_warehouse_id} onChange={v=>set("source_warehouse_id",v)} display={row=>row.code+" · "+row.name}/>
 <label className="grid gap-1 text-xs">Yükleme tarihi<Input type="date" required value={data.load_date} onChange={e=>set("load_date",e.target.value)}/></label></div>
 {vehicle&&<p className="text-xs">Araç kapasitesi: {vehicle.capacity_kg} kg · {vehicle.capacity_m3} m³</p>}
 <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th className="text-left">Ürün</th><th>Miktar</th><th>Birim</th><th>İşlem</th></tr></thead><tbody>{lines.map(row=><tr key={row.key} className="border-t"><td className="p-1"><Select label="Ürün seçimi" rows={o.products} value={row.product_id} onChange={v=>patch(row.key,"product_id",v)} display={p=>p.code+" · "+p.name}/></td><td className="p-1"><Input aria-label="Yükleme miktarı" type="number" min=".001" max="10000000" step=".001" required value={row.qty} onChange={e=>patch(row.key,"qty",e.target.value)}/></td><td>{o.products.find(p=>p.id===row.product_id)?.unit??"—"}</td><td><Button type="button" variant="outline" size="sm" disabled={lines.length===1} onClick={()=>setLines(old=>old.filter(l=>l.key!==row.key))}>Çıkar</Button></td></tr>)}</tbody></table></div>
 <Button type="button" variant="outline" size="sm" disabled={lines.length>=200} onClick={()=>setLines(old=>[...old,line()])}>Ürün satırı ekle</Button>
 <div className="flex gap-2"><Button type="submit" value="stay" size="sm">Kaydet</Button><Button type="submit" value="new" size="sm" variant="outline">Kaydet ve Yeni</Button><Button type="submit" value="close" size="sm" variant="outline">Kaydet ve Kapat</Button></div></fieldset></form>}
 <p className="text-xs text-muted-foreground">Taslak kaydı stok hareketi oluşturmaz. Kapasite ve FEFO tahsisi sunucuda doğrulanır.</p></section>;
}
