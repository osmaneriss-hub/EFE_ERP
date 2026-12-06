import {useState} from "react";
import {useAuth} from "@/lib/AuthContext";
import {Button} from "@/components/ui/button";
import {createFileRoute} from "@tanstack/react-router";
import {RecordScreen} from "@/components/erp/RecordScreen";
import ProductTrade from "@/components/erp/ProductTrade";
import ProductInventoryPanel from "@/components/erp/ProductInventoryPanel";
import ProductLinksPanel from "@/components/erp/ProductLinksPanel";
import ProductCompositionPanel from "@/components/erp/ProductCompositionPanel";
import {ProductAttributePanel,ProductAttributeDefinitions,ProductAttributeValues} from "@/components/erp/ProductAttributes";
import ProductReports from "@/components/erp/ProductReports";
import {ProductProfile} from "@/components/erp/ProductProfile";
import {recordScreens} from "@/components/erp/record-screens";
export const Route=createFileRoute("/_authed/urunler")({component:Screen});
function panels(row){return [
 {id:"general",label:"Genel bilgiler",content:<ProductProfile row={row}/>},
 {id:"attributes",label:"Dinamik özellikler",content:<ProductAttributePanel productId={row.id}/>},
 {id:"units",label:"Birimler ve barkodlar",content:<ProductTrade row={row} sections={["unit","barcode"]} standalone/>},
 {id:"prices",label:"Fiyatlar",content:<ProductTrade row={row} sections={["price"]} standalone/>},
 {id:"tax",label:"Vergiler",content:<ProductProfile row={row} tax/>},
 {id:"stock",label:"Depo bazlı stoklar",content:<ProductInventoryPanel productId={row.id} sections={["stock"]}/>},
 {id:"movements",label:"Stok hareketleri (maliyetli)",content:<ProductTrade row={row} sections={["movement"]} standalone/>},
 {id:"trace",label:"Seri ve lot hareketleri",content:<ProductInventoryPanel productId={row.id} sections={["trace"]}/>},
 {id:"alternatives",label:"Muadil ürünler",content:<ProductLinksPanel productId={row.id} sections={["alternatives"]}/>},
 {id:"boms",label:"Reçete",content:<ProductLinksPanel productId={row.id} sections={["boms"]}/>},
 {id:"composition",label:"Depozito / paket ilişkileri",content:<ProductCompositionPanel productId={row.id}/>},
 {id:"suppliers",label:"Tedarikçiler",content:<ProductLinksPanel productId={row.id} sections={["suppliers","supplierMaster","supplierContracts"]}/>},
 {id:"cost",label:"Maliyet geçmişi",content:<ProductInventoryPanel productId={row.id} sections={["cost"]}/>},
];}
const workspaces=[
 {key:"cards",title:"Ürün kartları"},
 {key:"barcode",title:"Barkodlar"},
 {key:"unit",title:"Ambalajlar ve birimler"},
 {key:"deposit",title:"Depozito tanımları",type:"Depozito"},
 {key:"bundle",title:"Karma koli tanımları",type:"Karma Koli"},
 {key:"package",title:"Paket ürünler",type:"Paket Ürün"},
 {key:"service",title:"Hizmet ürünleri",type:"Hizmet"},
 {key:"asset",title:"Demirbaş ürünleri",type:"Demirbaş"},
 {key:"competitor",title:"Rakip ürünler",type:"Rakip Ürün"},
 {key:"features",title:"Ürün özellikleri"},
 {key:"alternatives",title:"Ürün eşdeğerleri"},
 {key:"price",title:"Ürün fiyatları"},
 {key:"movement",title:"Ürün hareketleri"},
 {key:"bulk",title:"Toplu sınıflandırma"},
 {key:"stock",title:"Ürün stok inceleme"},
 {key:"reports",title:"Ürün raporları"}
];
function selectedPanels(key,row){
 const all=panels(row);
 if(["deposit","bundle","package"].includes(key))return [{id:"composition",label:"Bileşim ilişkileri",content:<ProductCompositionPanel productId={row.id} initialKind={key==="deposit"?"deposit":"bundle"}/>},...all.filter(p=>["general","units","stock"].includes(p.id))];
 if(["barcode","unit","price","movement"].includes(key))return [{id:key,label:{barcode:"Alternatif barkodlar",unit:"Ambalaj ve dönüşüm",price:"Fiyat listeleri / simülasyon",movement:"Stok hareketleri"}[key],content:<ProductTrade row={row} sections={[key]} standalone/>},...all.filter(p=>p.id==="general")];
 if(key==="stock")return all.filter(p=>["stock","trace","cost"].includes(p.id));
 if(key==="alternatives")return all.filter(p=>p.id==="alternatives");
 if(key==="features")return [...all.filter(p=>p.id==="attributes"),...all.filter(p=>["general","units","tax"].includes(p.id))];
 return all;
}
const relationLists={
 barcode:{entity:"ProductBarcode",title:"Alternatif barkod kayıtları",columns:[["barcode","Barkod"],["unit_name","Birim"]]},
 unit:{entity:"ProductUnit",title:"Ambalaj ve alternatif birim kayıtları",columns:[["unit","Birim"],["factor","Temel katsayı"],["contained_name","İç birim"],["contained_count","İç adet"],["packaging_type","Ambalaj"],["width_mm","En mm"],["length_mm","Boy mm"],["height_mm","Yükseklik mm"],["gross_weight_g","Brüt g"],["net_weight_g","Net g"],["content_ml","İçerik ml"]]},
 price:{entity:"ProductPrice",title:"Fiyat kayıtları",columns:[["name","Liste"],["party_name","Müşteri"],["unit_name","Birim"],["currency","Döviz"],["valid_from","Başlangıç"],["valid_to","Bitiş"],["min_qty","Alt miktar"],["unit_price","Fiyat"],["discount_rate","İskonto %"]]},
 alternatives:{entity:"ProductAlternative",title:"Eşdeğer kayıtları",columns:[["alternative_code","Muadil kod"],["alternative_name","Muadil ürün"],["alternative_unit","Muadil birim"],["note","Not"]]},
 composition:{entity:"ProductComposition",title:"Tüm depozito ve paket bileşimleri",columns:[["kind","Tür"],["component_code","Bileşen kodu"],["component_name","Bileşen"],["qty","Miktar"],["component_unit","Birim"],["reason","Gerekçe"]]}
};
function ProductRelationList({mode}){
 const config=relationLists[mode];
 const Details=({row})=>!row.product_name?<p role="alert">Ana ürün bulunamadı; kayıt yalnız inceleme içindir.</p>:<section className="grid gap-1"><strong className="text-xs">İlgili ürün işlem alanı · {row.product_code} — {row.product_name}</strong>{mode==="composition"?<ProductCompositionPanel productId={row.product_id} initialKind={row.kind==="bundle"?"bundle":"deposit"}/>:mode==="alternatives"?<ProductLinksPanel productId={row.product_id} sections={["alternatives"]}/>:<ProductTrade row={{id:row.product_id}} sections={[mode]} standalone/>}</section>;
 const columns=[["product_code","Ürün kodu"],["product_name","Ürün adı"],...config.columns,["is_active","Etkin"]].map(([key,label])=>({key,label}));
 return <RecordScreen title={config.title} entity={config.entity} columns={columns} readonly detailComponent={Details}/>;
}
function Screen(){
 const {user}=useAuth(),[active,setActive]=useState("cards"),[recordMode,setRecordMode]=useState(false),[featureMode,setFeatureMode]=useState("products");
 if(user?.role!=="admin")return <RecordScreen {...recordScreens.urunler} detailPanels={panels}/>;
 const current=workspaces.find(w=>w.key===active)??workspaces[0],base=recordScreens.urunler;
 const listMode=["deposit","bundle","package"].includes(current.key)?"composition":Object.hasOwn(relationLists,current.key)?current.key:null;
 const typed=Boolean(current.type),editable=typed||["cards","features","bulk"].includes(current.key);
 const lockType=operation=>({...operation,fields:operation.fields.filter(f=>f.name!=="product_type"),run:(row,data)=>operation.run(row,{...data,product_type:current.type})});
 const columns=["cards","bulk"].includes(current.key)?base.columns:base.columns.filter(c=>["code","name","short_name","product_type","unit","barcode","brand_name","category_name","manufacturer_name","selling_price","vat_rate","is_active","serial_required","min_stock","safety_stock","max_stock"].includes(c.key));
 return <section className="grid gap-2"><nav aria-label="Ürün işlem alanları" className="flex flex-wrap gap-1 border rounded bg-card p-1">{workspaces.map(w=><Button key={w.key} size="sm" aria-pressed={current.key===w.key} variant={current.key===w.key?"default":"outline"} onClick={()=>{setActive(w.key);setRecordMode(false);setFeatureMode("products");}}>{w.title}</Button>)}</nav>
 {current.key!=="cards"&&current.key!=="reports"&&<p className="text-xs text-muted-foreground">{typed?"Ürün türü liste kapsamını belirler; yeni kayıt seçili türe açılır.":current.key==="bulk"?"Seçili ürünleri gerekçeli toplu sınıflandırın.":current.key==="features"?"Ürün özellik tanımları, kart değerleri ve şirket geneli özellik kayıtları.":"Ürün seçip Detay ile ilgili işlem veya inceleme panelini açın; liste ve CSV ürün kartlarını kapsar."}</p>}
 {listMode&&<div className="flex items-center gap-1"><Button size="sm" variant={!recordMode?"default":"outline"} onClick={()=>setRecordMode(false)}>Ürün üzerinden işlem</Button><Button size="sm" variant={recordMode?"default":"outline"} onClick={()=>setRecordMode(true)}>Şirket geneli tanım kayıtları</Button><span className="text-xs text-muted-foreground">Yeni kayıt için ürün üzerinden işlem; tanım listesinde Detay ile ilgili ürünün düzenleme paneli.</span></div>}
 {current.key==="features"&&<nav className="flex flex-wrap gap-1">{[["products","Ürün kartları"],["definitions","Özellik tanımları"],["values","Özellik değer listesi"]].map(([k,l])=><Button key={k} size="sm" variant={featureMode===k?"default":"outline"} onClick={()=>setFeatureMode(k)}>{l}</Button>)}</nav>}
 {current.key==="reports"?<ProductReports/>:current.key==="features"&&featureMode==="definitions"?<ProductAttributeDefinitions/>:current.key==="features"&&featureMode==="values"?<ProductAttributeValues/>:listMode&&recordMode?<ProductRelationList key={listMode} mode={listMode}/>:<RecordScreen key={JSON.stringify([user.company_id,user.id,current.key])} {...base} title={current.title} columns={columns} productTypeScope={current.type} readonly={!editable} disableBulk={!["cards","bulk"].includes(current.key)} create={typed?lockType(base.create):base.create} actions={typed?base.actions.map(lockType):base.actions} detailPanels={row=>selectedPanels(current.key,row)}/>}
 </section>;
}
