import {createFileRoute} from "@tanstack/react-router";
import {RecordScreen} from "@/components/erp/RecordScreen";
import ProductTrade from "@/components/erp/ProductTrade";
import ProductInventoryPanel from "@/components/erp/ProductInventoryPanel";
import ProductLinksPanel from "@/components/erp/ProductLinksPanel";
import ProductCompositionPanel from "@/components/erp/ProductCompositionPanel";
import {ProductProfile} from "@/components/erp/ProductProfile";
import {recordScreens} from "@/components/erp/record-screens";
export const Route=createFileRoute("/_authed/urunler")({component:Screen});
function panels(row){return [
 {id:"general",label:"Genel bilgiler",content:<ProductProfile row={row}/>},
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
function Screen(){return <RecordScreen {...recordScreens.urunler} detailPanels={panels}/>;}
