import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { transferLot, transferHistory,recordLotRepack,recordSerialRegroup,lotRepackHistory, saveLocation, saveBom, productionResources, releaseWork, productionJobs, changeWork, postProductionBatch, recordBatchRework, reviewQuality, getMaterialPlan, getDatedMaterialPlan, previewRequirements } from "@/lib/operations-fns";
import { RecordScreen, useRecords } from "./RecordScreen";
import { ResultTable } from "./FinanceReports";

const choice = (name,label,entity) => ({name,label,entity,type:"select",required:true});
export function TransferScreen() {
  const create = { label:"Lot transferi",permission:"warehouse:write",
    fields:[choice("product_id","Ürün","Product"),choice("from_id","Kaynak depo","Warehouse"),choice("to_id","Hedef depo","Warehouse"),
      {...choice("from_location_id","Kaynak raf","WarehouseLocation"),required:false},{...choice("to_location_id","Hedef raf","WarehouseLocation"),required:false},
      {name:"reference",label:"Transfer referansı",required:true},{name:"lot_no",label:"Lot",required:true},
      {name:"expiry_date",label:"Son kullanma",type:"date"},{name:"release_reason",label:"İade deposundan çıkış kontrol gerekçesi"},{name:"qty",label:"Miktar",type:"number",required:true}],
    run:(_,data)=>transferLot({data}),
  };
  const columns = [["doc_no","Belge"],["reference","Referans"],["product_name","Ürün"],["from_name","Kaynak"],["from_location_code","Kaynak raf"],["to_name","Hedef"],["to_location_code","Hedef raf"],["lot_no","Lot"],["qty","Miktar"],["return_release_reason","İade kontrol gerekçesi"]]
    .map(([key,label])=>({key,label}));
  const repack={label:"Lot böl veya birleştir",fields:[choice("product_id","Ürün","Product"),choice("warehouse_id","Depo","Warehouse"),
    {...choice("location_id","Raf","WarehouseLocation"),required:false},
    ...[["sources","Kaynak lot | miktar (her satıra bir lot)"],["targets","Hedef lot | miktar (her satıra bir lot)"]]
      .map(([name,label])=>({name,label,type:"textarea",required:true,wide:true})),
    {name:"reason",label:"İşlem gerekçesi",required:true}],
    run:(_,data)=>{
      const lines=text=>text.split("\n").map(line=>line.trim()).filter(Boolean).map(line=>{
        const [lot,qty,...extra]=line.split("|");
        if(!qty?.trim()||extra.length)throw new Error("Her satıra lot | miktar yazın.");
        return {lot:lot.trim(),qty:Number(qty.trim().replace(",","."))};
      });
      return recordLotRepack({data:{...data,sources:lines(data.sources),targets:lines(data.targets)}});
    }};
  const serialRegroup={label:"Serileri yeni lotta grupla",fields:[choice("product_id","Ürün","Product"),
    choice("warehouse_id","Depo","Warehouse"),{name:"target",label:"Yeni grup lotu",required:true},
    {name:"serials",label:"Seri numaraları (her satıra bir seri)",type:"textarea",required:true,wide:true},
    {name:"reason",label:"İşlem gerekçesi",required:true}],
    run:(_,data)=>recordSerialRegroup({data:{...data,serials:data.serials.split("\n").map(line=>line.trim()).filter(Boolean)}})};
  const repackColumns=[["doc_no","Belge"],["product_name","Ürün"],["warehouse_name","Depo"],["source_summary","Kaynak lotlar"],
    ["target_summary","Hedef lotlar"],["qty","Miktar"],["reason","Gerekçe"]].map(([key,label])=>({key,label}));
  const summary=rows=>rows.map(row=>`${row.lot} (${row.qty})`).join(", ");
  return <div className="grid gap-4">
    <RecordScreen title="Depolar arası lot transferi" read={transferHistory} columns={columns} create={create}/>
    <RecordScreen title="Seri lot grupları" writePermission="warehouse:write" create={serialRegroup} columns={repackColumns}
      read={async()=>(await lotRepackHistory()).filter(row=>row.serials).map(row=>({...row,source_summary:summary(row.sources),target_summary:summary(row.targets)}))}/>
    <RecordScreen title="Lot bölme ve birleştirme" writePermission="warehouse:write" create={repack} columns={repackColumns}
      read={async()=>(await lotRepackHistory()).filter(row=>!row.serials).map(row=>({...row,source_summary:summary(row.sources),target_summary:summary(row.targets)}))}/>
  </div>;
}

function Options({name,label,rows}) {
  return <label className="grid gap-1">{label}<select required name={name} className="rounded border bg-background p-2">
    <option value="">Seçin</option>{rows.map(({id,text})=><option value={id} key={id}>{text}</option>)}
  </select></label>;
}
const productOptions=rows=>rows.map(row=>({id:row.id,text:row.name}));

export function ProductionScreen() {
  const {user}=useAuth();
  const planner=permits(user,"production:plan");
  const operator=permits(user,"production:work") && !planner;
  const [requirements,setRequirements]=useState([]);
  const [jobPage,setJobPage]=useState(0);
  const [mrpTo,setMrpTo]=useState(()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"}));
  const [lines,setLines]=useState([0]);
  const [nextLine,setNextLine]=useState(1);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const client=useQueryClient();
  const jobs=useQuery({queryKey:["production","jobs",user?.company_id,user?.id,user?.role],queryFn:()=>productionJobs()});
  const resources=useQuery({queryKey:["production","resources"],queryFn:()=>productionResources(),enabled:planner});
  const plan=useQuery({queryKey:["production","materials"],queryFn:()=>getMaterialPlan(),enabled:planner});
  const mrp=useQuery({queryKey:["production","dated-materials",mrpTo],queryFn:()=>getDatedMaterialPlan({data:{to:mrpTo}}),enabled:planner&&Boolean(mrpTo)});
  const products=useRecords(planner?"Product":null,0,500);
  const warehouses=useRecords(planner?"Warehouse":null,0,500);
  async function act(fn) {
    setError("");
    setBusy(true);
    try { await fn(); await client.invalidateQueries({queryKey:["production"]}); await client.invalidateQueries({queryKey:["record-computed","Stok ve lotlar"]}); }
    catch(e) { setError(e.message); }
    finally { setBusy(false); }
  }
  const pageCount=Math.max(1,Math.ceil((jobs.data?.length??0)/50));
  const page=Math.min(jobPage,pageCount-1);
  const shownJobs=(jobs.data??[]).slice(page*50,page*50+50);
  const productList=productOptions((products.data??[]).filter(p=>p.is_active));
  return <section className="grid gap-6">
    <h1 className={operator?"text-3xl font-bold":"text-xl font-semibold"}>{operator?"Üretim iş emirlerim":"Üretim planlama ve iş emirleri"}</h1>
    {(error||jobs.error||resources.error||plan.error) && <p role="alert">{error||jobs.error?.message||resources.error?.message||plan.error?.message}</p>}
    {pageCount>1&&<nav className="flex items-center gap-2 text-sm" aria-label="İş emri sayfaları">
      <Button size="sm" variant="outline" disabled={!page} onClick={()=>setJobPage(page-1)}>Önceki</Button>
      <span>Sayfa {page+1} / {pageCount} · {jobs.data.length} iş emri</span>
      <Button size="sm" variant="outline" disabled={page+1===pageCount} onClick={()=>setJobPage(page+1)}>Sonraki</Button>
    </nav>}
    {operator ? <div className="grid gap-5 sm:grid-cols-2">{shownJobs.map(job=><article className="grid gap-3 rounded border bg-card p-5" key={job.id}>
      <h2 className="text-xl font-bold">{job.product_name}</h2>
      <p>{job.doc_no} · {job.warehouse_name} · {job.qty}</p>
      <p>Termin {job.due_date}</p>
      <p>{({released:"Başlamaya hazır",in_progress:"Çalışıyor",paused:"Duraklatıldı",awaiting_quality:"Kalite onayı bekliyor",completed:"Tamamlandı"})[job.status]}</p>
      {["released","paused"].includes(job.status) && <Button className="min-h-16 text-lg" disabled={busy} onClick={()=>act(()=>changeWork({data:{id:job.id,action:"start"}}))}>Başlat</Button>}
      {job.rework&&<form className="grid gap-2" onSubmit={event=>{
        event.preventDefault();const form=new FormData(event.currentTarget);
        void act(()=>recordBatchRework({data:{id:job.id,submission_id:job.rework.id,recovered_qty:Number(form.get("recovered")),
          reason:form.get("result"),serials:String(form.get("serials")||"").split(",").map(v=>v.trim()).filter(Boolean)}}));
      }}>
        <p>Yeniden işlenecek miktar {job.rework.amount} · {job.rework.instruction}</p>
        <label>Kurtarılan miktar<Input name="recovered" type="number" min="0" max={job.rework.amount} step=".001" required/></label>
        <label>Yapılan işlem<Input name="result" minLength={2} maxLength={200} required/></label>
        <label>Kurtarılan mamul seri numaraları<Input name="serials"/></label>
        <Button disabled={busy}>Yeniden işleme sonucunu gönder</Button>
      </form>}
      {job.status==="in_progress" && <div className="grid gap-3">
        <Button className="min-h-16 text-lg" variant="outline" disabled={busy} onClick={()=>act(()=>changeWork({data:{id:job.id,action:"pause"}}))}>Duraklat</Button>
        <form className="grid gap-2" onSubmit={e=>{
          e.preventDefault();const f=new FormData(e.currentTarget);
          const serials=f.get("serials").trim();
          if (job.staged_material) {
            void act(()=>postProductionBatch({data:{id:job.id,qty:Number(f.get("batch_qty")),expected_completed:Number(((job.accepted_qty??0)+(job.rejected_qty??0)).toFixed(3)),
              rejected_qty:job.quality_required?Number(f.get("rejected")):undefined,quality_note:f.get("note")||undefined,
              serials:serials?serials.split(","):undefined}}));
            return;
          }
          if (!job.quality_required && !window.confirm("Reçetedeki malzemeler stoktan düşecek ve mamul girişi yapılacak. Onaylıyor musunuz?")) return;
          void act(()=>changeWork({data:{id:job.id,action:"complete",serials:serials?serials.split(","):undefined,
            ...(job.quality_required?{accepted_qty:Number(f.get("accepted")),rejected_qty:Number(f.get("rejected")),
              quality_note:f.get("note")||undefined}:{})}}));
        }}>
          {job.quality_review?.decision==="return"&&<p role="status">Düzeltme gerekçesi: {job.quality_review.reason}</p>}
          {job.quality_required&&<>
          {!job.staged_material&&<label>Kabul edilen miktar<Input name="accepted" type="number" min="0" step=".001" defaultValue={job.qty} required/></label>}
          <label>Fire miktarı<Input name="rejected" type="number" min="0" step=".001" defaultValue="0" required/></label>
          <label>Fire gerekçesi<Input name="note" maxLength={200}/></label>
          </>}
          {job.staged_material&&<>
            <p>Kabul {job.accepted_qty??0} · Kalan {job.remaining_qty??job.qty}</p>
            <label>Bu partinin mamul miktarı<Input name="batch_qty" type="number" min={job.quality_required?0:.001} max={job.remaining_qty??job.qty}
              step=".001" required key={job.remaining_qty??job.qty} defaultValue={job.remaining_qty??job.qty}/></label>
          </>}
          <label>Mamul seri numaraları (virgülle ayırın)<Input name="serials"/></label>
          <Button className="min-h-16 text-lg" disabled={busy}>{job.quality_required?"Kalite onayına gönder":job.staged_material?"Mamul partisini kaydet":"Üretimi tamamla"}</Button>
        </form>
      </div>}
    </article>)}
    {!jobs.isPending && !jobs.data?.length && <p>Atanmış iş emri bulunamadı.</p>}</div> :
    <ResultTable columns={[["doc_no","Emir"],["product_name","Mamul"],["warehouse_name","Depo"],["qty","Miktar"],["remaining_qty","Kalan miktar"],["remaining_wip","Kalan 151 TL",true],["due_date","Termin"],["status","Durum"],["total_material_cost","Sarf maliyeti",true],["accepted_qty","Kabul"],["rejected_qty","Fire"],["scrap_cost","Fire gideri",true]]} rows={shownJobs} />}
    {permits(user,"production:quality")&&(jobs.data??[]).filter(job=>job.status==="awaiting_quality").map(job=>
      <form key={job.id} className="grid max-w-lg gap-2 rounded border p-4" onSubmit={e=>{
        e.preventDefault();const f=new FormData(e.currentTarget);
        void act(()=>reviewQuality({data:{id:job.id,decision:e.nativeEvent.submitter?.value??"approve",
          expected_submission_id:job.quality_submission?.id,loss_type:f.get("loss")||undefined,expense_code:f.get("expense")||undefined,reason:f.get("reason")||undefined}}));
      }}>
        <h2 className="font-semibold">Kalite incelemesi · {job.doc_no}</h2>
        <p>{job.product_name} · Kabul {job.quality_submission.accepted_qty} · Fire {job.quality_submission.rejected_qty}</p>
        {job.quality_submission.note&&<p>{job.quality_submission.note}</p>}
        {job.quality_submission.rejected_qty>0&&<>
          <label>Fire türü<select name="loss" className="block rounded border bg-background p-2">
            <option value="">Seçin</option><option value="normal">Normal fire</option><option value="abnormal">Anormal fire</option>
          </select></label>
          <label>Anormal fire gider hesabı<Input name="expense" maxLength={40}/></label>
        </>}
        {job.quality_submission.rework_request&&<p>Yeniden işleme sonucu bekleniyor · {job.quality_submission.rework_request.instruction}</p>}
        {job.quality_submission.rework_history?.map(row=><p key={row.submission_id}>Yeniden işleme · {row.recovered_qty} kurtarıldı · {row.result}</p>)}
        <label>Düzeltme gerekçesi<Input name="reason" maxLength={200}/></label>
        <div className="flex gap-2"><Button disabled={busy||Boolean(job.quality_submission.rework_request)} value="approve">Onayla ve stoğa işle</Button>
          {job.quality_submission.rejected_qty>0&&!job.quality_submission.rework_request&&<Button disabled={busy} value="rework" variant="outline">Yeniden işlemeye gönder</Button>}
          <Button disabled={busy||Boolean(job.quality_submission.rework_request)} value="return" variant="outline">Operatöre iade et</Button></div>
      </form>)}
    {planner && <div className="grid gap-6 lg:grid-cols-2">
      <form className="grid content-start gap-3 rounded border p-4" onSubmit={e=>{
        e.preventDefault(); const f=new FormData(e.currentTarget);
        void act(()=>saveBom({data:{product_id:f.get("finished"),revision:f.get("revision"),output_qty:Number(f.get("output_qty")),
          lines:lines.map(i=>({product_id:f.get("material"+i),qty:Number(f.get("qty"+i)),component_bom_id:f.get("child"+i)||undefined}))}}));
      }}>
        <h2 className="font-semibold">Üretim reçetesi ve alt reçeteler</h2>
        <Options name="finished" label="Mamul" rows={productList} />
        <label>Revizyon<Input name="revision" required maxLength={24} /></label>
        <label>Reçete çıktısı<Input name="output_qty" type="number" min="0.001" step="0.001" required /></label>
        {lines.map((id,i)=><div key={id} className="flex items-end gap-2">
          <Options name={"material"+id} label={"Bileşen "+(i+1)} rows={productList} />
          <label>Miktar<Input name={"qty"+id} type="number" min="0.001" step="0.001" required /></label>
          <label>Alt reçete
            <select className="block rounded border p-2" name={"child"+id}>
              <option value="">Yok</option>{(resources.data?.boms??[]).map(b=><option key={b.id} value={b.id}>{b.product_name} · {b.revision}</option>)}
            </select>
          </label>
          {lines.length>1 && <Button type="button" variant="outline" onClick={()=>setLines(prev=>prev.filter(n=>n!==id))}>Kaldır</Button>}
        </div>)}
        <Button type="button" variant="outline" onClick={()=>{setLines(prev=>[...prev,nextLine]);setNextLine(n=>n+1);}}>Bileşen ekle</Button>
        <Button type="submit" disabled={busy}>Reçeteyi kaydet</Button>
      </form>
      <form className="grid content-start gap-3 rounded border p-4" onSubmit={e=>{
        e.preventDefault(); const f=new FormData(e.currentTarget);
        void act(()=>releaseWork({data:{bom_id:f.get("bom"),warehouse_id:f.get("warehouse"),qty:Number(f.get("qty")),operator_id:f.get("operator"),due_date:f.get("due"),quality_required:f.get("quality")==="on"}}));
      }}>
        <h2 className="font-semibold">İş emri oluştur</h2>
        <Options name="bom" label="Reçete" rows={(resources.data?.boms??[]).map(b=>({id:b.id,text:b.product_name+" · "+b.revision}))} />
        <Options name="warehouse" label="Depo" rows={productOptions((warehouses.data??[]).filter(w=>w.is_active&&w.kind==="main"))} />
        <Options name="operator" label="Atanan operatör" rows={(resources.data?.operators??[]).map(x=>({id:x.id,text:x.full_name}))} />
        <label>Miktar<Input name="qty" type="number" min="0.001" step="0.001" required /></label>
        <label>Termin<Input name="due" type="date" required /></label>
        <label className="flex gap-2"><input type="checkbox" name="quality" defaultChecked/> Ayrı kalite onayı iste</label>
        <Button type="submit" disabled={busy}>Emri yayınla</Button>
      </form>
    </div>}
    {planner&&<div className="grid gap-3">
      <h2 className="font-semibold">Çok seviyeli malzeme ihtiyacı</h2>
      <form className="flex flex-wrap items-end gap-3" onSubmit={e=>{
        e.preventDefault();
        const f=new FormData(e.currentTarget);
        void act(async()=>setRequirements(await previewRequirements({data:{bom_id:f.get("previewBom"),warehouse_id:f.get("previewWarehouse"),qty:Number(f.get("previewQty")),mode:f.get("mode")}})));
      }}>
        <Options name="previewBom" label="Reçete" rows={(resources.data?.boms??[]).map(b=>({id:b.id,text:b.product_name+" · "+b.revision}))}/>
        <Options name="previewWarehouse" label="Depo" rows={productOptions((warehouses.data??[]).filter(w=>w.is_active&&w.kind==="main"))}/>
        <label>Miktar<Input name="previewQty" type="number" min="0.001" step="0.001" required/></label>
        <label>Hesaplama <select name="mode" className="block rounded border p-2"><option value="gross">Brüt</option><option value="net">Stok düşülmüş</option></select></label>
        <Button disabled={busy}>İhtiyacı hesapla</Button>
      </form>
      <p>Stok düşülmüş hesap, seçili deponun SKT’si geçmemiş miktarını kullanır. Ayırma, satın alma veya iş emri oluşturmaz.</p>
      <ResultTable columns={[["level","Seviye"],["name","Bileşen"],["warehouse","Depo"],["required","Brüt ihtiyaç"],["allocated","Eldeki stoktan"],["short","Kalan ihtiyaç"]]} rows={requirements}/>
    </div>}
    {planner&&<div className="grid gap-3"><h2 className="font-semibold">Termin bazlı net malzeme planı</h2>
      <label className="max-w-xs">Plan bitiş tarihi<Input type="date" value={mrpTo} onChange={e=>setMrpTo(e.target.value)}/></label>
      <p>Termin sırasıyla eldeki SKT uygun stok bir kez kullanılır. Gecikmiş ve tarihsiz işler bugüne alınır; alt reçete yalnız eksik miktar kadar açılır. Gelecek girişler ve rezervasyonlar dahil değildir; bu bir önizlemedir.</p>
      {mrp.error&&<p role="alert">{mrp.error.message}</p>}
      {mrp.data&&<p>{mrp.data.orderCount} emir · {mrp.data.overdue} gecikmiş · {mrp.data.undated} tarihsiz</p>}
      <ResultTable columns={[["date","İhtiyaç tarihi"],["warehouse","Depo"],["name","Bileşen"],["type","Tür"],["required","Brüt"],["allocated","Stoktan"],["short","Eksik"]]} rows={mrp.data?.rows??[]}/>
    </div>}
    {planner && <div><h2 className="mb-3 font-semibold">Açık emirlerin malzeme ihtiyacı</h2>
      <ResultTable columns={[["name","Malzeme"],["warehouse","Depo"],["required","Gereken"],["available","Eldeki"],["short","Eksik"]]} rows={plan.data??[]} />
    </div>}
  </section>;
}

export function LocationScreen(){
  const columns=[["warehouse_name","Depo"],["code","Raf kodu"],["name","Raf adı"]].map(([key,label])=>({key,label}));
  const create={label:"Raf ekle",fields:[choice("warehouse_id","Depo","Warehouse"),
    {name:"code",label:"Raf kodu",required:true},{name:"name",label:"Raf adı",required:true}],run:(_,data)=>saveLocation({data})};
  return <RecordScreen title="Depo rafları" entity="WarehouseLocation" columns={columns} create={create} writePermission="warehouse:write" />;
}
