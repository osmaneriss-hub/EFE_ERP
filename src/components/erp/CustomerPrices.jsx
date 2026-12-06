import {useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {useAuth} from "@/lib/AuthContext";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import EntityFormDialog,{ReferenceSelect} from "@/components/EntityFormDialog";
import {getCustomerPrices,getCustomerPriceUnits,putCustomerPrice} from "@/lib/product-trade-fns";
const columns=[["code","Ürün kodu"],["product_name","Ürün"],["name","Liste"],["unit","Birim"],["currency","Döviz"],["valid_from","Başlangıç"],["valid_to","Bitiş"],["min_qty","Alt miktar"],["unit_price","Birim fiyat"],["discount_rate","İskonto %"],["is_active","Etkin"]];
const options=values=>values.map(value=>({value,label:value}));
const field=(name,label,type="text",extra={})=>({name,label,type,required:true,...extra});
const format=value=>value==null?"—":typeof value==="boolean"?(value?"Evet":"Hayır"):typeof value==="number"?value.toLocaleString("tr-TR",{maximumFractionDigits:4}):String(value);
export default function CustomerPrices({row}){
 const {user}=useAuth(),cache=useQueryClient();
 const [search,setSearch]=useState(""),[offset,setOffset]=useState(0),[selecting,setSelecting]=useState(false),[productId,setProductId]=useState(""),[edit,setEdit]=useState(null);
 const key=["customer-prices",user.company_id,user.id,user.role,row.id];
 const list=useQuery({queryKey:[...key,search,offset],queryFn:()=>getCustomerPrices({data:{party_id:row.id,search,offset}})});
 const units=useQuery({queryKey:["customer-price-units",user.company_id,user.id,user.role,edit?.product_id],queryFn:()=>getCustomerPriceUnits({data:{product_id:edit.product_id}}),enabled:Boolean(edit?.product_id)});
 const fields=units.data&&edit?[field("name","Fiyat listesi"),field("unit_id","Birim (boş = temel)","select",{options:units.data.units.filter(u=>u.is_active||u.id===edit.unit_id).map(u=>({value:u.id,label:u.unit+" × "+u.factor})),required:false,clearable:true}),field("currency","Döviz","select",{options:options(["TRY","USD","EUR","GBP"])}),field("valid_from","Başlangıç","date"),field("valid_to","Bitiş","date"),field("min_qty","Asgari miktar","number"),field("unit_price","Birim fiyat","number"),field("discount_rate","İskonto (%)","number"),field("is_active","Durum","boolean",{options:[{value:"true",label:"Etkin"},{value:"false",label:"Pasif"}]})]:[];
 const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});
 const page=list.data;
 return <section className="rounded border bg-card text-xs">
 <header className="flex flex-wrap items-center gap-2 bg-secondary border-b p-1.5"><strong>Müşteriye özel fiyatlar · {row.code}</strong><Input className="h-8 max-w-56" aria-label="Özel fiyat ara" placeholder="Ürün kodu, ad, fiyat listesi" maxLength={150} value={search} onChange={e=>{setSearch(e.target.value);setOffset(0);}}/><Button size="sm" variant="outline" onClick={()=>list.refetch()}>Yenile</Button><Button size="sm" variant="outline" disabled={row.is_active===false||row.party_type==="supplier"} onClick={()=>{setProductId("");setSelecting(true);}}>Yeni fiyat</Button></header>
 {selecting&&<div className="flex flex-wrap items-center gap-2 p-2 border-b"><div className="min-w-64"><ReferenceSelect field={{entity:"Product",label:"Ürün",required:true}} value={productId} onChange={setProductId}/></div><Button size="sm" disabled={!productId} onClick={()=>{setEdit({product_id:productId,currency:"TRY",unit_id:"",valid_from:today,valid_to:"2099-12-31",min_qty:1,discount_rate:0,is_active:true});setSelecting(false);}}>Devam</Button><Button size="sm" variant="ghost" onClick={()=>setSelecting(false)}>Kapat</Button></div>}
 {list.isFetching&&<p className="p-2">Yükleniyor…</p>}{list.error&&<p role="alert" className="text-destructive p-2">{list.error.message}</p>}
 <div className="overflow-auto max-h-96"><table className="w-full whitespace-nowrap text-left"><thead className="sticky top-0 bg-muted"><tr>{columns.map(([key,label])=><th className="px-2 py-1" key={key}>{label}</th>)}<th>İşlem</th></tr></thead><tbody>{(page?.rows??[]).map(r=><tr className="border-b odd:bg-secondary/20" key={r.id}>{columns.map(([key])=><td className="px-2 py-1" key={key}>{format(r[key])}</td>)}<td><Button size="sm" variant="ghost" onClick={()=>{setSelecting(false);setEdit(r);}}>Düzenle</Button></td></tr>)}</tbody></table></div>
 {page&&!page.rows.length&&<p className="p-2">Özel fiyat kaydı yok.</p>}
 {page&&<nav className="flex gap-2 p-1 items-center"><Button size="sm" variant="outline" disabled={!page.offset} onClick={()=>setOffset(page.offset-page.size)}>Önceki</Button><span>{page.total} kayıt</span><Button size="sm" variant="outline" disabled={page.offset+page.size>=page.total} onClick={()=>setOffset(page.offset+page.size)}>Sonraki</Button></nav>}
 {edit&&units.isFetching&&<p className="p-2">Ürün birimleri yükleniyor… <Button size="sm" variant="ghost" onClick={()=>setEdit(null)}>Kapat</Button></p>}{edit&&units.error&&<p role="alert" className="p-2">{units.error.message}<Button size="sm" onClick={()=>setEdit(null)}>Kapat</Button></p>}
 {edit&&units.data&&<EntityFormDialog open title={"Özel fiyat · "+units.data.code+" · "+units.data.name+" · Temel: "+units.data.base_unit} fields={fields} initial={edit} onOpenChange={v=>{if(!v)setEdit(null);}} onSubmit={async data=>{await putCustomerPrice({data:{party_id:row.id,product_id:edit.product_id,id:edit.id,data}});await cache.invalidateQueries({predicate:q=>["customer-prices","product-trade","sales-price","card-audit"].includes(q.queryKey[0])});}}/>}
 <p className="px-2 py-1 text-muted-foreground">Ürün kartıyla aynı fiyat kayıtları ve aynı çakışma/öncelik kuralları kullanılır. Ayrı fiyat kopyası oluşturulmaz.</p>
 </section>;
}
