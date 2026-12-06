import {useState} from "react";
import EntityFormDialog from "@/components/EntityFormDialog";
import {assignmentKinds} from "@/lib/catalog-groups";
import {bulkListClassification} from "@/lib/catalog-groups-fns";
const labels={brand_id:"Marka",manufacturer_id:"Üretici",extra_product_group_id:"Ek ürün grubu",responsible_id:"Sorumlu",representative_id:"Temsilci",party_group_id:"Cari grubu",segment_id:"Segment",chain_id:"Zincir",region_id:"Bölge"};
export default function MasterListBulk({entity,snapshot,onClose,onDone}){
 const kinds=assignmentKinds[entity];
 const [field,setField]=useState(Object.keys(kinds)[0]);
 const [form,setForm]=useState(false);
 return form?<EntityFormDialog key={field} open title={snapshot.selection.length+" kart · "+labels[field]} submitLabel="Sınıflandırmayı uygula" fields={[{name:"definition_id",label:labels[field],type:"select",definitionKind:kinds[field],required:true},{name:"reason",label:"İşlem gerekçesi",type:"textarea",required:true}]} onOpenChange={v=>{if(!v)onClose();}} onSubmit={async data=>{
  const result=await bulkListClassification({data:{criteria:snapshot.criteria,selection:snapshot.selection.map(({id,updated_date})=>({id,updated_date})),field,...data}});
  await onDone(result);
 }}/>:<section className="rounded border bg-card p-2 grid gap-2 text-xs" aria-label="Toplu sınıflandırma ön inceleme">
  <header className="flex justify-between"><strong>{snapshot.selection.length} kart · toplu sınıflandırma</strong><button type="button" onClick={onClose}>Kapat</button></header>
  <div className="max-h-40 overflow-auto"><table className="w-full text-left"><thead><tr><th>Kod</th><th>Ad / unvan</th></tr></thead><tbody>{snapshot.selection.map(row=><tr key={row.id} className="border-t"><td>{row.code}</td><td>{row.name}</td></tr>)}</tbody></table></div>
  <label>Güncellenecek alan <select className="h-8 rounded border bg-card px-2" value={field} onChange={e=>setField(e.target.value)}>{Object.keys(kinds).map(k=><option key={k} value={k}>{labels[k]}</option>)}</select></label>
  <p>Yalnız yukarıdaki kayıtlar değiştirilir. Kart sürümü, filtre kapsamı, tanım türü ve yetki sunucuda yeniden doğrulanır.</p>
  <button type="button" className="rounded border px-2 py-1 justify-self-start" onClick={()=>setForm(true)}>Tanım ve gerekçe seç</button>
 </section>;
}
