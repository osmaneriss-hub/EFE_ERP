import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import VehicleLoadForm from "./VehicleLoadForm";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { getVehicleLoadManifests, confirmVehicleLoad, deliverOrder, recordVehicleReturn, reconcileVehicleReturn, getVehicleLoadOptions } from "@/lib/server-fns";

const PAGE_SIZE=50;
const statusLabels={draft:"Taslak",loaded:"Yüklendi",in_transit:"Dağıtımda",completed:"Tamamlandı",cancelled:"İptal"};
export default function VehicleLoadScreen(){
 const {user}=useAuth();
 const client=useQueryClient();
 const [page,setPage]=useState(0);
 const [vehicle,setVehicle]=useState("");
 const [driver,setDriver]=useState("");
 const [route,setRoute]=useState("");
 const [status,setStatus]=useState("");
 const [from,setFrom]=useState("");
 const [to,setTo]=useState("");
 const [selected,setSelected]=useState(null);
 const [busy,setBusy]=useState(false);
 const [creating,setCreating]=useState(false);
 const [returnForm,setReturnForm]=useState({odometer_km:"",fuel_added_liters:"",fuel_cost:"",fuel_cash_account_id:"",fuel_center_id:"",return_condition:"good",damage_note:""});
 const [reconcileReason,setReconcileReason]=useState("");
 const [physicalReturnConfirmed,setPhysicalReturnConfirmed]=useState(false);
 const canCreate=permits(user,"dispatch:write");
 const [actionError,setActionError]=useState("");
 const canConfirm=permits(user,"dispatch:write")&&permits(user,"warehouse:write");
 const canPostFuel=permits(user,"cash:write");
 const financeOptions=useQuery({queryKey:["vehicle-load-finance-options",user?.company_id],queryFn:()=>getVehicleLoadOptions(),enabled:Boolean(user&&canConfirm)});
 const query=useQuery({
  queryKey:["vehicle-load-manifests",user?.company_id,user?.id,user?.role,page,vehicle,driver,route,status,from,to],
  queryFn:()=>getVehicleLoadManifests({data:{offset:page*PAGE_SIZE,limit:PAGE_SIZE,...(vehicle?{vehicle_id:vehicle}:{}),...(driver?{driver_id:driver}:{}),...(route?{route_id:route}:{}),...(status?{status}:{}),...(from?{from}:{}),...(to?{to}:{})}}),
  enabled:Boolean(user&&permits(user,"dispatch:read")),
 });
 const rows=query.data?.items??[];
 const pages=Math.max(1,Math.ceil((query.data?.total??0)/PAGE_SIZE));
 const reload=()=>client.invalidateQueries({queryKey:["vehicle-load-manifests"]});
 async function dispatch(row){
  if(busy||!canConfirm||row.status!=="loaded"||!row.order_id)return;
  if(!window.confirm(row.doc_no+" manifestosundaki ürünler araç deposundan satış siparişine sevk edilsin mi?"))return;
  setBusy(true);setActionError("");
  try{await deliverOrder({data:{id:row.order_id,vehicle_load_id:row.id}});await reload();await client.invalidateQueries({queryKey:["record-list"]});await client.invalidateQueries({queryKey:["record-computed"]});}
  catch(e){setActionError(e.message);}finally{setBusy(false);}
 }
 async function confirm(row){
  if(busy||!canConfirm||row.status!=="draft")return;
  if(!window.confirm(row.doc_no+" belgesinin fiili depo transferi onaylansın mı? Lot tahsisi güncel stok üzerinden yeniden hesaplanacaktır."))return;
  setBusy(true);setActionError("");
  try{await confirmVehicleLoad({data:{id:row.id}});await reload();await client.invalidateQueries({queryKey:["record-list"]});await client.invalidateQueries({queryKey:["record-computed"]});}
  catch(e){setActionError(e.message);}finally{setBusy(false);}
 }
 const clear=()=>{setVehicle("");setDriver("");setRoute("");setStatus("");setFrom("");setTo("");setPage(0);setSelected(null);};
 return <main className="grid gap-3 p-3 text-sm">
  <header className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
   <div><h1 className="text-xl font-semibold">Araç yükleme listeleri</h1><p className="text-xs text-muted-foreground">LOJ-009 / LOJ-011 · Manifesto kayıtları ve FEFO ön tahsisleri</p></div>
   <div className="flex gap-2">{canCreate&&<Button size="sm" disabled={creating} onClick={()=>setCreating(true)}>Yeni</Button>}<Button size="sm" variant="outline" onClick={reload} disabled={query.isFetching}>Yenile</Button><Button size="sm" variant="outline" onClick={clear}>Filtre temizle</Button></div>
  </header>
  {(actionError||query.error)&&<p role="alert" className="text-destructive">{actionError||query.error.message}</p>}
  {creating&&canCreate&&<VehicleLoadForm user={user} onClose={()=>setCreating(false)} onSaved={async(saved,mode)=>{clear();await reload();setSelected(saved.id);if(mode!=="new")setCreating(false);}}/>}
  <section className="grid grid-cols-2 gap-2 rounded border bg-card p-2 md:grid-cols-3 xl:grid-cols-6" aria-label="Araç yükleme filtreleri">
   <Input aria-label="Araç kimliği" placeholder="Araç ID" value={vehicle} onChange={e=>{setVehicle(e.target.value);setPage(0);}}/>
   <Input aria-label="Şoför kimliği" placeholder="Şoför ID" value={driver} onChange={e=>{setDriver(e.target.value);setPage(0);}}/>
   <Input aria-label="Rota kimliği" placeholder="Rota ID" value={route} onChange={e=>{setRoute(e.target.value);setPage(0);}}/>
   <select aria-label="Durum" className="h-9 rounded-md border bg-background px-2" value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}}>
    <option value="">Tüm durumlar</option>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
   </select>
   <Input aria-label="Başlangıç tarihi" type="date" value={from} onChange={e=>{setFrom(e.target.value);setPage(0);}}/>
   <Input aria-label="Bitiş tarihi" type="date" value={to} onChange={e=>{setTo(e.target.value);setPage(0);}}/>
  </section>
  <section className="overflow-x-auto rounded border bg-card">
   <div className="flex items-center justify-between border-b bg-muted px-2 py-1.5 text-xs"><strong>Yükleme kayıtları</strong><span>{query.data?.total??0} kayıt · {query.isFetching?"Güncelleniyor":"Sayfa "+(page+1)+"/"+pages}</span></div>
   <Table><TableHeader><TableRow>{["Belge","Tarih","Araç","Şoför","Rota","Kaynak depo","Satır","Ağırlık kg","Hacim m³","Durum"].map(v=><TableHead key={v} className="whitespace-nowrap">{v}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{query.isPending?<TableRow><TableCell colSpan={10}>Kayıtlar yükleniyor…</TableCell></TableRow>:rows.length===0?<TableRow><TableCell colSpan={10}>Filtreye uygun yükleme kaydı bulunamadı.</TableCell></TableRow>:rows.map(row=><TableRow key={row.id} data-state={selected===row.id?"selected":undefined} className="cursor-pointer" onClick={()=>setSelected(selected===row.id?null:row.id)}>
     <TableCell className="font-medium">{row.doc_no}</TableCell><TableCell>{row.load_date}</TableCell><TableCell>{row.vehicle_plate_snapshot}</TableCell><TableCell>{row.driver_name_snapshot}</TableCell><TableCell>{row.route_name_snapshot??"—"}</TableCell><TableCell>{row.source_warehouse_name_snapshot}</TableCell><TableCell>{row.line_count}</TableCell><TableCell>{row.total_weight_kg}</TableCell><TableCell>{row.total_volume_m3}</TableCell><TableCell><StatusBadge status={row.status}/></TableCell>
    </TableRow>)}</TableBody></Table>
  </section>
  <footer className="flex items-center justify-between text-xs"><span>Gösterilen {rows.length} / {query.data?.total??0}</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page===0} onClick={()=>setPage(page-1)}>Önceki</Button><Button size="sm" variant="outline" disabled={page+1>=pages} onClick={()=>setPage(page+1)}>Sonraki</Button></div></footer>
  {selected&&rows.filter(r=>r.id===selected).map(row=><section key={row.id} className="grid gap-2 rounded border bg-card p-3">
   <header className="flex items-center justify-between"><strong>{row.doc_no} · Yükleme detayı</strong><div className="flex gap-2">{canConfirm&&row.status==="draft"&&<Button size="sm" disabled={busy||query.isFetching} onClick={()=>confirm(row)}>{busy?"İşleniyor…":"Yüklemeyi onayla"}</Button>}{canConfirm&&row.status==="loaded"&&row.order_id&&<Button size="sm" disabled={busy||query.isFetching} onClick={()=>dispatch(row)}>{busy?"İşleniyor…":"Araçtan sevk et"}</Button>}<Button size="sm" variant="outline" onClick={()=>setSelected(null)}>Kapat</Button></div></header>
   <div className="grid grid-cols-2 gap-2 md:grid-cols-4"><span>Araç: {row.vehicle_plate_snapshot}</span><span>Şoför: {row.driver_name_snapshot}</span><span>Kaynak: {row.source_warehouse_name_snapshot}</span><span>Araç deposu: {row.vehicle_warehouse_name_snapshot}</span><span>Ağırlık: {row.total_weight_kg} / {row.capacity_weight_kg} kg</span><span>Hacim: {row.total_volume_m3} / {row.capacity_volume_m3} m³</span><span>Durum: {statusLabels[row.status]??row.status}</span><span>Satır sayısı: {row.line_count}</span></div>
   <div className="overflow-x-auto"><Table><TableHeader><TableRow>{["Ürün kodu","Ürün","Miktar","Ağırlık g","Ölçüler mm","FEFO lot tahsisi"].map(v=><TableHead key={v}>{v}</TableHead>)}</TableRow></TableHeader><TableBody>{(row.lines??[]).map(line=><TableRow key={line.product_id}><TableCell>{line.product_code}</TableCell><TableCell>{line.product_name}</TableCell><TableCell>{line.qty} {line.unit}</TableCell><TableCell>{line.unit_weight_g}</TableCell><TableCell>{line.width_mm}×{line.length_mm}×{line.height_mm}</TableCell><TableCell>{(line.allocations??[]).map(a=>[a.lot_no,a.expiry_date,a.serial_no,a.qty].filter(Boolean).join(" / ")).join("; ")}</TableCell></TableRow>)}</TableBody></Table></div>

   {row.status==="completed"&&canConfirm&&!row.return_check&&<form className="grid grid-cols-2 gap-2 rounded border p-2 md:grid-cols-6" onSubmit={async e=>{e.preventDefault();if(busy)return;setBusy(true);setActionError("");try{await recordVehicleReturn({data:{manifest_id:row.id,odometer_km:Number(returnForm.odometer_km),...(returnForm.fuel_added_liters!==""?{fuel_added_liters:Number(returnForm.fuel_added_liters)}:{}),...(returnForm.fuel_cost!==""?{fuel_cost:Number(returnForm.fuel_cost)}:{}),...(Number(returnForm.fuel_cost)>0?{fuel_cash_account_id:returnForm.fuel_cash_account_id,...(returnForm.fuel_center_id?{fuel_center_id:returnForm.fuel_center_id}:{})}:{}),return_condition:returnForm.return_condition,damage_note:returnForm.damage_note}});setReturnForm({odometer_km:"",fuel_added_liters:"",fuel_cost:"",fuel_cash_account_id:"",fuel_center_id:"",return_condition:"good",damage_note:""});await reload();}catch(e){setActionError(e.message);}finally{setBusy(false);}}}>
    <strong className="col-span-full">LOJ-012 · Araç dönüş kontrolü</strong>
    <label className="grid gap-1 text-xs">Dönüş kilometresi<Input type="number" min={row.odometer_start_km??0} step="1" required value={returnForm.odometer_km} onChange={e=>setReturnForm(v=>({...v,odometer_km:e.target.value}))}/></label>
    <label className="grid gap-1 text-xs">Eklenen yakıt (L)<Input type="number" min="0" step=".01" value={returnForm.fuel_added_liters} onChange={e=>setReturnForm(v=>({...v,fuel_added_liters:e.target.value}))}/></label>
    <label className="grid gap-1 text-xs">Yakıt tutarı (TL)<Input type="number" min="0" step=".01" value={returnForm.fuel_cost} onChange={e=>setReturnForm(v=>({...v,fuel_cost:e.target.value}))}/></label>
    {Number(returnForm.fuel_cost)>0&&!canPostFuel&&<p className="col-span-full text-xs text-destructive">Yakıt giderini kaydetmek için kasa/banka yazma yetkiniz bulunmuyor.</p>}
    {Number(returnForm.fuel_cost)>0&&<label className="grid gap-1 text-xs">Yakıt giderinin ödendiği kasa / banka<select className="h-9 rounded border bg-background px-2" required value={returnForm.fuel_cash_account_id} onChange={e=>setReturnForm(v=>({...v,fuel_cash_account_id:e.target.value}))}><option value="">Hesap seçiniz</option>{(financeOptions.data?.cash_accounts??[]).map(account=><option key={account.id} value={account.id}>{account.code} · {account.name} ({account.kind==="bank"?"Banka":account.kind==="cash"?"Kasa":"POS"})</option>)}</select></label>}
    {Number(returnForm.fuel_cost)>0&&<label className="grid gap-1 text-xs">Masraf merkezi {(financeOptions.data?.expense_budget_enabled)?"(zorunlu)":"(isteğe bağlı)"}<select className="h-9 rounded border bg-background px-2" required={Boolean(financeOptions.data?.expense_budget_enabled)} value={returnForm.fuel_center_id} onChange={e=>setReturnForm(v=>({...v,fuel_center_id:e.target.value}))}><option value="">Masraf merkezi seçiniz</option>{(financeOptions.data?.cost_centers??[]).map(center=><option key={center.id} value={center.id}>{center.code} · {center.name}</option>)}</select></label>}
    <label className="grid gap-1 text-xs">Araç durumu<select className="h-9 rounded border bg-background px-2" value={returnForm.return_condition} onChange={e=>setReturnForm(v=>({...v,return_condition:e.target.value}))}><option value="good">Sorunsuz</option><option value="damaged">Hasarlı</option><option value="maintenance">Bakım gerekli</option></select></label>
    <label className="col-span-2 grid gap-1 text-xs md:col-span-2">Hasar / bakım açıklaması<Input maxLength={2000} value={returnForm.damage_note} onChange={e=>setReturnForm(v=>({...v,damage_note:e.target.value}))}/></label>
    <div className="col-span-full flex items-center justify-between"><span className="text-xs text-muted-foreground">Araç deposu fiili stokla karşılaştırılır. Yakıt tutarı girilirse seçilen kasa/bankadan gider ve yevmiye kaydı oluşturulur. Stok farkı varsa otomatik düzeltilmez; incelemeye alınır.</span><Button size="sm" disabled={busy||!returnForm.odometer_km||(Number(returnForm.fuel_cost)>0&&!canPostFuel)||(Number(returnForm.fuel_cost)>0&&!returnForm.fuel_cash_account_id)||(Number(returnForm.fuel_cost)>0&&financeOptions.data?.expense_budget_enabled&&!returnForm.fuel_center_id)}>Dönüş sayımını kaydet</Button></div>
   </form>}
   {row.return_check?.status==="review_required"&&canConfirm&&!row.return_check.stock_adjustment_posted&&<form className="grid gap-2 rounded border border-amber-500/40 p-2" onSubmit={async e=>{e.preventDefault();if(busy||!physicalReturnConfirmed)return;setBusy(true);setActionError("");try{await reconcileVehicleReturn({data:{check_id:row.return_check.id,reason:reconcileReason,physical_return_confirmed:true}});setReconcileReason("");setPhysicalReturnConfirmed(false);await reload();}catch(e){setActionError(e.message);}finally{setBusy(false);}}}>
    <strong className="text-sm">LOJ-013 · Araçta kalan stoğu ana depoya teslim al</strong>
    <p className="text-xs text-muted-foreground">Sistem, kayıtlı lot/seri bakiyesini yeniden kontrol eder. Yalnız sayım anıyla aynı, bloke edilmemiş pozitif stok transfer edilir; fark veya negatif bakiye varsa işlem durur.</p>
    <label className="grid gap-1 text-xs">Teslim alma / mutabakat gerekçesi<Input minLength={10} maxLength={500} required value={reconcileReason} onChange={e=>setReconcileReason(e.target.value)}/></label>
    <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={physicalReturnConfirmed} onChange={e=>setPhysicalReturnConfirmed(e.target.checked)}/> Araçtaki listelenen stokların fiziken ana depoya teslim edildiğini ve miktarlarını kontrol ettiğimi onaylıyorum.</label>
    <div><Button size="sm" disabled={busy||!physicalReturnConfirmed||reconcileReason.trim().length<10}>{busy?"Mutabakat yapılıyor…":"Stokları ana depoya aktar ve mutabakatı kapat"}</Button></div>
   </form>}
   {row.return_check&&<section className="rounded border p-2"><strong>LOJ-012 · Dönüş mutabakatı</strong><div className="grid grid-cols-2 gap-2 text-xs md:grid-cols-5"><span>Durum: {row.return_check.status==="matched"?(row.return_check.stock_adjustment_posted?"Stok ana depoya teslim alındı":"Stok eşleşti"):"İnceleme gerekli"}</span><span>Başlangıç km: {row.return_check.odometer_start_km}</span><span>Dönüş km: {row.return_check.odometer_return_km}</span><span>Mesafe: {row.return_check.distance_km} km</span><span>Yakıt: {row.return_check.fuel_added_liters??"—"} L</span><span>Yakıt tutarı: {row.return_check.fuel_cost??"—"} TL</span><span>Yakıt gider fişi: {row.return_check.fuel_expense_no??"—"}</span><span>Beklenmeyen stok satırı: {row.return_check.unexpected_stock_line_count}</span><span>Araç durumu: {row.return_check.return_condition}</span></div>{row.return_check.damage_note&&<p className="text-xs">Açıklama: {row.return_check.damage_note}</p>}{row.return_check.stock_adjustment_reason&&<p className="text-xs">Stok mutabakat gerekçesi: {row.return_check.stock_adjustment_reason}</p>}{row.return_check.stock_adjustment_transfers?.length>0&&<p className="text-xs">Ana depoya teslim transferleri: {row.return_check.stock_adjustment_transfers.map(item=>item.doc_no).join(", ")}</p>}{row.return_check.actual_stock_lines?.length>0&&<p className="text-xs text-destructive">Araç deposunda kalan stok bulundu; otomatik düzeltme yapılmadı. Depo mutabakatı ve yetkili onay gerekiyor.</p>}</section>}
   <p className="text-xs text-muted-foreground">{row.status==="draft"?"Taslak ön tahsistir. Onay sırasında stok ve kapasite yeniden kontrol edilir.":"Kesinleşmiş yükleme kaydı; transfer belgeleri aşağıdadır."}</p>
   {row.transfers?.length>0&&<div className="overflow-x-auto"><Table><TableHeader><TableRow>{["Transfer belgesi","Lot","Seri","Miktar"].map(label=><TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{row.transfers.map(tr=><TableRow key={tr.id}><TableCell>{tr.doc_no}</TableCell><TableCell>{tr.lot_no}</TableCell><TableCell>{tr.serial_no??"—"}</TableCell><TableCell>{tr.qty}</TableCell></TableRow>)}</TableBody></Table></div>}
  </section>)}
 </main>;
}
