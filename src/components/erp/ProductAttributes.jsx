import {useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {useAuth} from "@/lib/AuthContext";
import {Button} from "@/components/ui/button";
import EntityFormDialog from "@/components/EntityFormDialog";
import {getAttributePage,putAttributeDefinition,putAttributeValue} from "@/lib/product-attributes-fns";
import {RecordScreen} from "./RecordScreen";
import CardAuditPanel from "./CardAuditPanel";
const types={text:"Metin",number:"Sayı",date:"Tarih",boolean:"Evet / hayır",choice:"Seçim listesi",reference:"Ürün referansı"};
const options=Object.entries(types).map(([value,label])=>({value,label}));
const active={name:"is_active",label:"Etkin",type:"boolean",defaultValue:true,options:[{value:"true",label:"Etkin"},{value:"false",label:"Pasif"}]};
const reason={name:"reason",label:"İşlem gerekçesi",type:"textarea",required:true};
const columns=entries=>entries.map(([key,label])=>({key,label}));
const definitions=[{name:"code",label:"Kod",required:true},{name:"name",label:"Özellik adı",required:true},{name:"value_type",label:"Veri tipi",type:"select",required:true,options},{name:"options_text",label:"Seçenekler (her satıra bir adet)",type:"textarea",clearable:true,wide:true},active,reason];
const save=(row,data)=>putAttributeDefinition({data:{id:row?.id,code:row?.code??data.code,value_type:row?.value_type??data.value_type,name:data.name,options_text:data.options_text??"",is_active:data.is_active,reason:data.reason}});
function DefinitionAudit({row}){return <CardAuditPanel entity="ProductAttributeDefinition" recordId={row.id}/>;}
export function ProductAttributeDefinitions(){return <RecordScreen title="Dinamik ürün özellik tanımları" entity="ProductAttributeDefinition" columns={columns([["code","Kod"],["name","Özellik"],["value_type","Tip"],["options_text","Seçenekler"],["is_active","Etkin"]])} create={{label:"Yeni özellik",fields:definitions,run:save}} actions={[{label:"Düzenle",fields:definitions.filter(f=>!["code","value_type"].includes(f.name)),run:save,initial:r=>({...r,reason:""})}]} detailComponent={DefinitionAudit}/>;}
export function ProductAttributeValues(){return <RecordScreen title="Şirket geneli ürün özellik değerleri" entity="ProductAttributeValue" columns={columns([["product_code","Ürün kodu"],["product_name","Ürün"],["attribute_code","Özellik kodu"],["attribute_name","Özellik"],["value_type","Tip"],["value_text","Değer"],["value_number","Sayısal değer"],["value_boolean","Evet / hayır"],["reference_name","Referans ürün"],["is_active","Etkin"],["reason","Gerekçe"]])} readonly/>;}
export function ProductAttributePanel({productId}){
 const {user}=useAuth(),cache=useQueryClient();
 const [search,setSearch]=useState(""),[offset,setOffset]=useState(0),[edit,setEdit]=useState(null);
 const key=["product-attributes",user?.company_id,user?.id,productId];
 const query=useQuery({queryKey:[...key,search,offset],queryFn:()=>getAttributePage({data:{product_id:productId,search,offset}}),enabled:Boolean(user)});
 const rows=query.data?.rows??[],at=query.data?.offset??offset;
 const type=edit?.row.value_type;
 const field=edit?{name:"value",label:edit.row.name,type:type==="choice"||type==="reference"?"select":type,required:true,...(type==="choice"?{options:edit.row.options_text.split("\n").filter(Boolean).map(value=>({value,label:value}))}:type==="reference"?{entity:"Product",accept:r=>r.id!==productId}:type==="boolean"?{options:[{value:"true",label:"Evet"},{value:"false",label:"Hayır"}]}:{})}:null;
 const old=edit?.row.current;
 const initial={value:type==="number"?old?.value_number:type==="boolean"?old?.value_boolean??false:type==="reference"?old?.value_reference_id:old?.value_text,reason:""};
 return <section className="grid gap-1 border rounded p-2 text-xs"><header className="flex flex-wrap gap-2 items-center"><strong>Dinamik ürün özellikleri</strong><input aria-label="Özellik ara" className="h-8 border rounded px-2 bg-card" maxLength={150} value={search} onChange={e=>{setSearch(e.target.value);setOffset(0);}}/><Button size="sm" variant="outline" onClick={()=>query.refetch()}>Yenile</Button></header>
 {query.error&&<p role="alert">{query.error.message}</p>}{query.isFetching&&<p>Yükleniyor…</p>}
 <div className="overflow-auto"><table className="w-full text-left whitespace-nowrap"><thead className="bg-muted"><tr>{["Kod","Özellik","Tip","Tanım durumu","Kayıtlı değer","Değer durumu","İşlem"].map(h=><th key={h} className="px-2 py-1">{h}</th>)}</tr></thead><tbody>{rows.map(r=><tr className="border-b" key={r.id}><td>{r.code}</td><td>{r.name}</td><td>{types[r.value_type]}</td><td>{r.is_active?"Etkin":"Pasif"}</td><td>{r.current?.value_text??"—"}</td><td>{r.current?r.current.is_active?"Etkin":"Pasif":"Tanımsız"}</td><td><Button size="sm" variant="outline" disabled={!r.is_active} onClick={()=>setEdit({row:r,disable:false})}>Değer gir / düzenle</Button>{r.current?.is_active&&<Button size="sm" variant="ghost" onClick={()=>setEdit({row:r,disable:true})}>Pasifleştir</Button>}</td></tr>)}</tbody></table></div>
 <nav className="flex gap-2 items-center"><Button size="sm" variant="outline" disabled={!at} onClick={()=>setOffset(at-50)}>Önceki</Button><span>{query.data?.total??0} tanım · {Math.floor(at/50)+1}. sayfa</span><Button size="sm" variant="outline" disabled={at+50>=(query.data?.total??0)} onClick={()=>setOffset(at+50)}>Sonraki</Button></nav>
 <p className="text-muted-foreground">İsteğe bağlı özellikler; fiziksel silme yapılmaz. Rapor ve CSV için şirket geneli özellik değerleri ekranını kullanın.</p>
 {edit&&<EntityFormDialog key={edit.row.id+String(edit.disable)} open title={edit.row.name} fields={edit.disable?[reason]:[field,reason]} initial={initial} onOpenChange={v=>{if(!v)setEdit(null);}} onSubmit={async data=>{await putAttributeValue({data:{product_id:productId,definition_id:edit.row.id,is_active:!edit.disable,value:data.value,reason:data.reason}});await cache.invalidateQueries({predicate:q=>["product-attributes","purchase-grid","card-audit"].includes(q.queryKey[0])});}}/>}
 </section>;
}
