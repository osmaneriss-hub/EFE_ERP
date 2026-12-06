import {useState} from "react";
import {Link} from "@tanstack/react-router";
import {useAuth} from "@/lib/AuthContext";
import {saveMasterRecord} from "@/lib/catalog-fns";
import {productDefinitionKinds,productDefinitionParents} from "@/lib/product-definition-model";
import {RecordScreen} from "./RecordScreen";
import MasterGroupPanel from "./MasterGroupPanel";
import CardAuditPanel from "./CardAuditPanel";
const column=(key,label)=>({key,label});
const fieldsFor=kind=>[
 {name:"code",label:"Kod",type:"text",required:true},
 {name:"name",label:"Ad",type:"text",required:true},
 ...(productDefinitionParents[kind]?[{name:"parent_id",label:"Üst grup",type:"select",definitionKind:productDefinitionParents[kind],required:true}]:[]),
 {name:"is_active",label:"Durum",type:"boolean",options:[{value:"true",label:"Etkin"},{value:"false",label:"Pasif"}]}
];
function Details({row}){
 const [tab,setTab]=useState("members");
 return <section className="rounded border p-2 text-xs"><nav className="flex gap-1 mb-1">{[["members","Bağlı ürünler"],["audit","Denetim geçmişi"]].map(([k,l])=><button key={k} aria-pressed={tab===k} type="button" className={"h-8 rounded border px-2 "+(tab===k?"bg-primary text-primary-foreground":"")} onClick={()=>setTab(k)}>{l}</button>)}</nav>{tab==="members"?<RecordScreen key={row.id} title={"Bağlı ürünler · "+row.code} entity="Product" productDefinitionId={row.id} readonly columns={[column("code","Kod"),column("name","Ürün"),column("unit","Birim"),column("product_type","Tür"),column("is_active","Etkin")]}/>:<CardAuditPanel entity="CatalogDefinition" recordId={row.id}/>}</section>;
}
export function ProductDefinitionsWorkspace(){
 const {user}=useAuth(),[tab,setTab]=useState("category");
 if(user?.role!=="admin")return <p role="alert">Erişim yetkisi gerekli.</p>;
 const run=(row,data)=>saveMasterRecord({data:{entity:"CatalogDefinition",id:row?.id,data:{...data,kind:tab,parent_id:data.parent_id??""}}});
 const fields=fieldsFor(tab);
 return <section className="grid gap-2"><header className="flex items-center justify-between border-b pb-1"><div><h1 className="font-semibold">Ürün grupları ve ana veri tanımları</h1><p className="text-xs text-muted-foreground">Mevcut ürün kayıtlarıyla ortak tanımlar · ilişkili ürün listeleri</p></div><Link to="/urunler" className="text-xs underline">Ürün kartları</Link></header><nav className="flex flex-wrap gap-1">{[...Object.entries(productDefinitionKinds),["dynamic","Dinamik ürün grupları"]].map(([kind,label])=><button key={kind} type="button" aria-pressed={tab===kind} className={"h-8 border rounded px-2 text-xs "+(tab===kind?"bg-primary text-primary-foreground":"bg-card")} onClick={()=>setTab(kind)}>{label}</button>)}</nav>{tab==="dynamic"?<MasterGroupPanel key={JSON.stringify([user.company_id,user.id,tab])} fixedEntity="Product"/>:<RecordScreen key={JSON.stringify([user.company_id,user.id,tab])} title={productDefinitionKinds[tab]} entity="CatalogDefinition" definitionKind={tab} columns={[column("code","Kod"),column("name","Ad"),...(productDefinitionParents[tab]?[column("parent_name","Üst grup")]:[]),column("is_active","Etkin")]} create={{label:"Yeni tanım",fields,run}} actions={[{label:"Düzenle",fields,run,initial:r=>r}]} detailComponent={Details}/>}</section>;
}
