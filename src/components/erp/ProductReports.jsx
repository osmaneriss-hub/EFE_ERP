import {useState} from "react";
import {Button} from "@/components/ui/button";
import {RecordScreen} from "./RecordScreen";
import ProductInventoryPanel from "./ProductInventoryPanel";
import ProductTrade from "./ProductTrade";
const columns=entries=>entries.map(([key,label])=>({key,label}));
const stockColumns=columns([["code","Ürün kodu"],["name","Ürün adı"],["unit","Temel birim"],["product_type","Ürün tipi"],["category_name","Kategori"],["brand_name","Marka"],["physical_qty","Fiziksel bakiye"],["min_stock","Minimum"],["safety_stock","Emniyet"],["max_stock","Maksimum"],["stock_status","Stok durumu"],["movement_count","Hareket adedi"],["last_movement_date","Son hareket"],["is_active","Etkin"]]);
const movementColumns=columns([["movement_date","Tarih"],["product_code","Ürün kodu"],["product_name","Belge ürün adı"],["current_product_name","Güncel ürün adı"],["current_unit","Güncel temel birim"],["warehouse_name","Depo"],["location_code","Raf"],["movement_type","Hareket türü"],["doc_type","Belge türü"],["doc_no","Belge no"],["lot_no","Lot"],["serial_no","Seri"],["expiry_date","SKT"],["qty","İşaretli miktar"],["unit_cost","Birim maliyet"],["total_cost","Kayıtlı toplam maliyet"]]);
function StockDetails({row}){return <ProductInventoryPanel productId={row.id} sections={["stock","trace","cost"]}/>;}
function MovementDetails({row}){return row.current_product_name?<ProductTrade row={{id:row.product_id}} sections={["movement"]} standalone/>:<p>Ürün kartı bulunamadı; hareket kaydı korunuyor.</p>;}
export default function ProductReports(){
 const [mode,setMode]=useState("stock"),[from,setFrom]=useState(""),[to,setTo]=useState(""),[range,setRange]=useState({from:"",to:""}),[error,setError]=useState("");
 return <section className="grid gap-2"><nav className="flex flex-wrap items-center gap-1"><Button size="sm" variant={mode==="stock"?"default":"outline"} onClick={()=>setMode("stock")}>Ürün stok denge raporu</Button><Button size="sm" variant={mode==="movement"?"default":"outline"} onClick={()=>setMode("movement")}>Şirket geneli hareket defteri</Button></nav>
 {mode==="stock"?<><p className="text-xs text-muted-foreground">Tüm kayıtlı hareketler, tüm depolar ve geçmiş/pasif kartlar dahildir. Fiziksel defter bakiyesi satışa uygun stok değildir; rezervasyon, karantina ve SKT ayrımı Detay ekranındadır. Farklı temel birimler birbirine toplanmaz. Minimum/maksimum uyarıları fiziksel miktara göredir.</p><RecordScreen title="Ürün stok denge raporu" entity="ProductStockReport" columns={stockColumns} readonly detailComponent={StockDetails}/></>:<>
 <form className="flex flex-wrap items-end gap-2 border rounded p-2 text-xs" onSubmit={e=>{e.preventDefault();if(from&&to&&from>to){setError("Başlangıç tarihi bitişten sonra olamaz.");return;}setError("");setRange({from,to});}}>
 <label className="grid gap-1">Başlangıç <input className="border rounded bg-card h-8 px-2" type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label className="grid gap-1">Bitiş <input className="border rounded bg-card h-8 px-2" type="date" value={to} onChange={e=>setTo(e.target.value)}/></label><Button type="submit" size="sm">Tarih uygula</Button><Button type="button" size="sm" variant="outline" onClick={()=>{setFrom("");setTo("");setRange({from:"",to:""});setError("");}}>Tüm tarihler</Button><span>Uygulanan: {range.from||"İlk kayıt"} — {range.to||"Son kayıt"}</span></form>
 {error&&<p role="alert" className="text-destructive text-xs">{error}</p>}<p className="text-xs text-muted-foreground">Tarih sınırları dahildir; transfer, iade, sayım, ters kayıt ve diğer tüm hareket türleri korunur. Maliyetler deftere kaydedilmiş tutarlardır; boş kayıt yeniden hesaplanmaz. Güncel kart adı/birimi tarihsel değer olarak yorumlanmamalıdır.</p>
 <RecordScreen key={JSON.stringify(range)} title="Ürün hareket defteri" entity="ProductMovementReport" columns={movementColumns} readonly reportFrom={range.from} reportTo={range.to} detailComponent={MovementDetails}/></>}
 </section>;
}
