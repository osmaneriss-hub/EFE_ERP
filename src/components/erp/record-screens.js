import {applicationAreas} from "@/lib/product-identity";
import {productTypes} from "@/lib/product-types";
import OrderForm from "@/components/OrderForm";
import QuoteForm from "@/components/QuoteForm";
import PurchaseOrderForm from "@/components/PurchaseOrderForm";
import ReturnForm from "@/components/ReturnForm";
import JournalEntryForm from "@/components/JournalEntryForm";
import ManualCollection from "@/components/erp/ManualCollection";
import { listCategoryDefinitions, saveMasterRecord } from "@/lib/catalog-fns";
import * as rpc from "@/lib/server-fns";

const col = (key, label, money = false) => ({ key, label, money });
const doc = col("doc_no", "Belge");
const status = col("status", "Durum");
const party = col("party_name", "Cari");
const total = col("total_gross", "Brüt", true);
const amount = col("amount", "Tutar", true);
const field = (name, label, type = "text", required = true) => ({ name, label, type, required });
const choice = (name, label, values, required = true) => ({
  ...field(name, label, "select", required), options: Object.entries(values).map(([value, text]) => ({ value, label: text })),
});
const reference = (name, label, entity, required = true) => ({ ...field(name, label, "select", required), entity });
const transportFields=[
  {...reference("vehicle_id","Sevk aracı","Vehicle",false),accept:r=>r.is_active&&r.status==="active"},
  {...reference("driver_id","Şoför","Driver",false),accept:r=>r.is_active},
  {...reference("route_id","Dağıtım rutı","DistributionRoute",false),accept:r=>r.is_active},
];
const definition=(name,label,kind,group)=>({ ...field(name,label,"select",false),clearable:true,group,dependsOn:kind==="subcategory"?"category_id":kind==="product_group"?"subcategory_id":kind==="product_level2"?"product_level1_id":undefined,
  definitionKind:kind });
const categoryParent={...field("parent_id","Üst kategori","select",false),clearable:true,dependsOn:"kind",
  loadOptions:async()=> (await listCategoryDefinitions()).filter(row=>["category","subcategory","product_level1"].includes(row.kind))
    .map(row=>({value:row.id,parentId:row.kind==="category"?"subcategory":row.kind==="subcategory"?"product_group":"product_level2",
      active:row.is_active,label:`${row.code} · ${row.name}`}))};
const groupFields=(group,fields)=>fields.map(f=>({...f,group}));
const serialField={...choice("serial_required","Seri takibi",{true:"Zorunlu",false:"İsteğe bağlı"}),type:"boolean",defaultValue:false};
const activeField={...choice("is_active","Durum",{true:"Etkin",false:"Pasif"}),type:"boolean"};
const cmd = (label, fn, when, data = {}) => ({
  label, when, confirm: true, run: row => fn({ data: { id: row.id, ...data } }),
});
const action = (label, fn, fields, when) => ({
  label, fields, when, run: (row, data) => fn({ data: { ...(row ? { id: row.id } : {}), ...data } }),
});
const passengerFields=(required)=>[
  choice("passenger_acquisition_type","Binek: edinim türü",{new:"İlk edinim",used:"İkinci el"},required),
  choice("passenger_tax_treatment","Binek: ÖTV ve KDV birlikte maliyete katıldı mı?",{excluded:"İkisi de maliyette yok",capitalized:"İkisi de maliyette"},required),
  field("passenger_tax_reference","Binek: iktisap ve vergi belge referansı","text",required),
];
const documents = [doc, party, status, total,col("currency","Döviz"),col("foreign_gross","Döviz brüt")];
const master = (entity, fields) => {
  const run = (row, data) => saveMasterRecord({ data: { entity, data, id: row?.id } });
  return {
    create: { label: "Yeni kayıt", fields, run },
    actions: [{ label: "Düzenle", fields, run, initial: row => row }],
  };
};
const open = (...states) => row => states.includes(row.status);
const date = (name, label) => field(name, label, "date", false);
const money = (name, label, required = true) => field(name, label, "number", required);
const invoiceRateFields=row=>row.currency?[
  money("exchange_rate","Vergiyi doğuran olayın TL kuru"),
  field("exchange_rate_date","Kur tarihi","date"),
  field("exchange_rate_reference","Kur kaynağı ve referansı"),
]:[];
const bookInvoice=(label,fn,when,extra={})=>({
  label,when,fields:invoiceRateFields,run:(row,data)=>fn({data:{id:row.id,...extra,...data}}),
});
const fxSettlement=(kind,permission)=>({
  label:kind==="sale"?"Döviz tahsilatı":"Döviz ödemesi",permission,
  when:row=>row.status==="posted"&&Boolean(row.currency)&&row.foreign_gross>(row.foreign_paid??0),
  fields:[reference("account_id","Banka hesabı","CashAccount"),money("foreign_amount","Döviz tutarı"),
    money("exchange_rate","Gerçekleşen işlem kuru"),field("reference","Banka referansı"),
    field("difference_reference","Varsa kur farkı fatura numarası","text",false),money("difference_net","Kur farkı matrahı (TL)",false),
    money("difference_vat","Kur farkı KDV (TL)",false)],
  run:(row,data)=>rpc.settleInvoiceCurrency({data:{id:row.id,kind,...data}}),
});
const fxValuation=kind=>({
  label:"Bugünkü döviz değerlemesini kaydet",permission:"ledger:write",
  when:row=>row.status==="posted"&&Boolean(row.currency)&&row.foreign_gross>(row.foreign_paid??0),
  fields:[money("exchange_rate","Değerleme kuru"),field("reference","Kur kaynağı ve referansı")],
  run:(row,data)=>rpc.valueForeignInvoice({data:{id:row.id,kind,...data}}),
});
const cashRef = reference("cash_account_id","Kasa / banka hesabı","CashAccount");

export const recordScreens = {
  tanimlar:{title:"Ana veri tanımları",entity:"CatalogDefinition",columns:[col("kind","Tanım türü"),col("code","Kod"),col("name","Ad"),col("parent_name","Üst kategori"),col("is_active","Etkin")],
    ...master("CatalogDefinition",[choice("kind","Tür",{category:"Ürün kategorisi",subcategory:"Alt kategori",product_group:"Ürün grubu",brand:"Marka",responsible:"Ürün sorumlusu",representative:"Satış temsilcisi",region:"Bölge",party_group:"Cari grubu",manufacturer:"Üretici",extra_product_group:"Ek ürün grubu",segment:"Müşteri segmenti",chain:"Zincir müşteri grubu",deposit_return_movement:"Depozito iade hareket tipi",bank_definition:"Banka",product_level1:"Seviyeli ürün grubu 1",product_level2:"Seviyeli ürün grubu 2"}),field("code","Kod"),field("name","Tanım adı"),categoryParent,activeField])},
  cariler: { title:"Cari kartları", entity:"Party", columns:[col("code","Kod"), { ...col("legal_name","Unvan"), link:"/cariler/$partyId" }, col("short_name","Kısa ad"), col("party_type","Tür"),col("party_group_name","Grup"),col("segment_name","Segment"),col("chain_name","Zincir"),col("representative_name","Temsilci"),col("region_name","Bölge"),col("payment_term_days","Vade"),col("credit_limit","Kredi limiti",true), col("is_active","Etkin")],
    ...master("Party",[...groupFields("Genel",[field("code","Kod"),field("legal_name","Unvan"),{...field("short_name","Kısa ad","text",false),clearable:true},choice("party_type","Tür",{customer:"Müşteri",supplier:"Tedarikçi",both:"Müşteri ve tedarikçi"}),activeField]),...groupFields("Ticari",[definition("representative_id","Satış temsilcisi","representative"),definition("region_id","Bölge","region"),definition("party_group_id","Cari grubu","party_group"),definition("segment_id","Segment","segment"),definition("chain_id","Zincir","chain"),money("credit_limit","Kredi limiti",false),money("payment_term_days","Vade günü",false)]),...groupFields("Ödeme ve iskonto",[{...choice("default_currency","Varsayılan satış dövizi",{TRY:"TRY",USD:"USD",EUR:"EUR",GBP:"GBP"},false),clearable:true},{...choice("default_payment_method","Varsayılan TL tahsilat yöntemi",{cash:"Nakit",bank_transfer:"Havale",card:"Kart"},false),clearable:true},money("default_discount_rate","Standart iskonto % (0–30)",false)]),...groupFields("TL tahsilat izinleri",[...Object.entries({allow_tl_cash:"Nakit tahsilat",allow_tl_bank_transfer:"Havale tahsilatı",allow_tl_card:"Kart tahsilatı"}).map(([key,label])=>({...choice(key,label,{true:"İzinli",false:"Yasak"}),type:"boolean",defaultValue:true}))]),...groupFields("Vergi ve iletişim",[field("tax_number","Vergi/T.C. numarası","text",false),field("tax_office","Vergi dairesi","text",false),field("billing_address","Fatura adresi","text",false),field("email","E-posta","email",false),field("phone","Telefon","tel",false)])]) },
  urunler: { title:"Ürün kartları", entity:"Product", columns:[col("tracking_no","Takip kodu"),col("distributor_name","Distribütör"),col("center_code","Merkez kod"),col("special_code","Özel kod"),col("application_area","Uygulama yeri"),col("gtip","GTİP"),col("code","Kod"),col("name","Ürün"),col("short_name","Kısa ad"),col("category_name","Kategori"),col("subcategory_name","Alt kategori"),col("product_group_name","Ürün grubu"),col("brand_name","Marka"),col("manufacturer_name","Üretici"),col("extra_product_group_name","Ek grup"),col("product_level1_name","Seviyeli grup 1"),col("product_level2_name","Seviyeli grup 2"),col("responsible_name","Sorumlu"),col("representative_name","Ürün temsilcisi"),col("barcode","Barkod"),col("product_type","Ürün tipi"),col("unit","Birim"),col("purchase_price","Alış fiyatı",true),col("selling_price","Satış fiyatı",true),col("vat_rate","KDV %"),col("min_stock","Asgari stok"),col("safety_stock","Emniyet stoğu"),col("max_stock","Azami stok"),col("shelf_life_days","Raf ömrü"),col("serial_required","Seri zorunlu"),col("is_active","Etkin")],
    ...master("Product",[...groupFields("Genel",[field("code","Kod"),field("name","Ürün"),{...field("short_name","Kısa ad","text",false),clearable:true},{...field("barcode","Barkod","text",false),clearable:true},{...field("manufacturer_code","Üretici kodu","text",false),clearable:true},{...reference("distributor_id","Distribütör","OrganizationUnit",false),clearable:true,accept:r=>r.kind==="distributor"},...["oem_code:OEM kodu","external_code:Dış sistem kodu","center_code:Merkez kod","special_code:Özel kod","gtip:GTİP (12 rakam)"].map(v=>{const [key,label]=v.split(":");return {...field(key,label,"text",false),clearable:true};}),{...choice("application_area","Uygulama yeri",applicationAreas,false),clearable:true},activeField]),...groupFields("Sınıflandırma",[{...choice("product_type","Ürün tipi",Object.fromEntries(productTypes.map(type=>[type,type])),false),clearable:true},definition("category_id","Kategori","category"),definition("subcategory_id","Alt kategori","subcategory"),definition("product_group_id","Ürün grubu","product_group"),definition("brand_id","Marka","brand"),definition("manufacturer_id","Üretici","manufacturer"),definition("extra_product_group_id","Ek ürün grubu","extra_product_group"),definition("product_level1_id","Seviyeli grup 1","product_level1"),definition("product_level2_id","Seviyeli grup 2","product_level2"),definition("responsible_id","Ürün sorumlusu","responsible"),definition("representative_id","Ürün temsilcisi","representative")]),...groupFields("Fiziksel özellikler",[...["width_mm:En (mm)","length_mm:Boy (mm)","height_mm:Yükseklik (mm)","gross_weight_g:Brüt ağırlık (g)","net_weight_g:Net ağırlık (g)","content_ml:Net içerik (ml)"].map(entry=>{const [key,label]=entry.split(":");return {...money(key,label,false),clearable:true};}),{...field("packaging_type","Ambalaj tipi","text",false),clearable:true}]),...groupFields("Fiyat ve vergi",[money("selling_price","Satış fiyatı"),money("purchase_price","Alış fiyatı"),money("vat_rate","KDV %")]),...groupFields("Stok",[serialField,choice("unit","Birim",{adet:"Adet",kg:"kg",lt:"Litre",koli:"Koli",paket:"Paket"}),money("min_stock","Asgari stok",false),{...money("safety_stock","Emniyet stoğu",false),clearable:true},{...money("max_stock","Azami stok",false),clearable:true},money("shelf_life_days","Raf ömrü",false),{...field("description","Açıklama","text",false),clearable:true}])]) },
  depolar: { title:"Depolar",entity:"Warehouse",columns:[col("code","Kod"),col("name","Depo"),col("kind","Tür"),col("is_active","Etkin")],
    ...master("Warehouse",[field("code","Kod"),field("name","Depo"),choice("kind","Tür",{main:"Ana",returns:"İade"})]) },
  araclar:{title:"Araç kartları",entity:"Vehicle",columns:[col("code","Araç kodu"),col("plate","Plaka"),col("vehicle_type","Araç tipi"),col("brand","Marka"),col("model","Model"),col("capacity_kg","Taşıma kapasitesi kg"),col("capacity_m3","Hacim m³"),col("distributor_name","Distribütör"),col("default_driver_name","Varsayılan şoför"),col("warehouse_name","Araç deposu"),col("odometer_km","Kilometre"),col("status","Çalışma durumu"),col("is_active","Etkin")],
    ...master("Vehicle",[field("code","Araç kodu"),field("plate","Plaka"),choice("vehicle_type","Araç tipi",{truck:"Kamyon",van:"Panelvan",pickup:"Kamyonet",motorcycle:"Motosiklet",other:"Diğer"}),field("brand","Marka","text",false),field("model","Model","text",false),money("model_year","Model yılı",false),money("capacity_kg","Taşıma kapasitesi kg",false),money("capacity_m3","Hacim kapasitesi m³",false),{...reference("distributor_id","Bağlı distribütör","OrganizationUnit",false),accept:r=>r.kind==="distributor"},{...reference("default_driver_id","Varsayılan şoför","Driver",false)},{...reference("warehouse_id","Araç deposu","Warehouse",false)},money("odometer_km","Kilometre",false),choice("status","Çalışma durumu",{active:"Kullanımda",maintenance:"Bakımda",out_of_service:"Hizmet dışı"}),activeField])},
  suruculer:{title:"Şoför kartları",entity:"Driver",columns:[col("code","Şoför kodu"),col("full_name","Ad soyad"),col("phone","Telefon"),col("license_class","Ehliyet sınıfı"),col("license_expiry","Ehliyet geçerlilik"),col("distributor_name","Distribütör"),col("is_active","Etkin")],
    ...master("Driver",[field("code","Şoför kodu"),field("full_name","Ad soyad"),{...reference("personnel_id","Personel bağlantısı","Personnel",false)},field("phone","Telefon","text",false),field("license_class","Ehliyet sınıfı","text",false),date("license_expiry","Ehliyet geçerlilik tarihi"),{...reference("distributor_id","Bağlı distribütör","OrganizationUnit",false),accept:r=>r.kind==="distributor"},activeField])},
  dagitimRutlari:{title:"Dağıtım rotaları",entity:"DistributionRoute",columns:[col("code","Rut kodu"),col("name","Rut adı"),col("distributor_name","Distribütör"),col("region_name","Bölge"),col("default_vehicle_plate","Varsayılan araç"),col("default_driver_name","Varsayılan şoför"),col("weekdays_text","Çalışma günleri"),col("planned_distance_km","Planlanan km"),col("planned_duration_minutes","Planlanan süre dk"),col("stop_count","Durak sayısı"),col("is_active","Etkin")],
    ...master("DistributionRoute",[field("code","Rut kodu"),field("name","Rut adı"),{...reference("distributor_id","Distribütör","OrganizationUnit",false),accept:r=>r.kind==="distributor"},definition("region_id","Satış bölgesi","region","Organizasyon"),{...reference("default_vehicle_id","Varsayılan araç","Vehicle",false)},{...reference("default_driver_id","Varsayılan şoför","Driver",false)},money("planned_distance_km","Planlanan mesafe km",false),money("planned_duration_minutes","Planlanan süre dakika",false),{...field("weekdays","Çalışma günleri (1=Pzt…7=Paz, virgülle; boş=her gün)","text",false),clearable:true},{...date("valid_from","Geçerlilik başlangıcı"),clearable:true},{...date("valid_to","Geçerlilik bitişi"),clearable:true},activeField])},
  dagitimRutDuraklari:{title:"Dağıtım rut durakları",entity:"DistributionRouteStop",columns:[col("route_code","Rut kodu"),col("route_name","Rut adı"),col("sequence","Durak sırası"),col("party_code","Cari kodu"),col("party_name","Cari unvan"),col("address_label","Teslimat adresi"),col("address_city","İl"),col("address_district","İlçe"),col("planned_arrival","Planlanan varış"),col("service_minutes","Hizmet dk"),col("visit_frequency_days","Ziyaret sıklığı gün"),col("visit_anchor_date","İlk ziyaret"),col("last_visit_date","Son ziyaret"),col("note","Durak notu"),col("is_active","Etkin")],
    ...master("DistributionRouteStop",[{...reference("route_id","Dağıtım rutı","DistributionRoute")},money("sequence","Durak sırası"),{...reference("party_id","Müşteri","Party"),accept:r=>["customer","both"].includes(r.party_type)&&r.is_active},{...reference("address_id","Teslimat adresi","PartyAddress",false),accept:r=>r.is_active},field("planned_arrival","Planlanan varış saati","text",false),money("service_minutes","Hizmet süresi dakika",false),{...money("visit_frequency_days","Ziyaret sıklığı (gün)",false),clearable:true},{...date("visit_anchor_date","İlk ziyaret / sıklık başlangıcı"),clearable:true},field("note","Durak notu","textarea",false),activeField])},
  stok: { title:"Stok ve lotlar",read:rpc.getStockLots,columns:[col("product_name","Ürün"),col("warehouse_name","Depo"),col("location_code","Raf"),col("lot_no","Lot"),col("serial_no","Seri"),col("expiry_date","SKT"),col("qty","Miktar")],
    create:action("Stok hareketi",rpc.postStock,[choice("movement_type","Hareket",{goods_receipt:"Mal girişi",count_gain:"Sayım fazlası",count_loss:"Sayım eksiği",scrap:"Fire",expiry_destroy:"SKT imha"}),reference("product_id","Ürün","Product"),reference("warehouse_id","Depo","Warehouse"),reference("location_id","Raf","WarehouseLocation",false),field("lot_no","Lot"),field("serial_no","Seri numarası (1 adet giriş)","text",false),date("expiry_date","SKT"),money("qty","Miktar"),money("unit_cost","Birim maliyet",false),date("movement_date","Hareket tarihi")]) },
  teklifler: { title:"Teklifler",entity:"Quote",columns:documents,custom:QuoteForm,actions:[
    cmd("Gönder",rpc.quoteAction,open("draft"),{action:"send"}),cmd("Kabul",rpc.quoteAction,open("sent"),{action:"accept"}),
    cmd("Reddet",rpc.quoteAction,open("sent"),{action:"reject"}),cmd("Siparişe dönüştür",rpc.quoteAction,open("accepted"),{action:"convert"})] },
  siparisler: { title:"Siparişler",entity:"SalesOrder",columns:[...documents,col("order_date","Sipariş tarihi"),col("promised_date","Termin"),col("delivery_no","Son irsaliye"),col("invoice_no","Fatura")],custom:OrderForm,create:{label:"Yeni sipariş",employee:true},actions:[
    cmd("Onayla",rpc.orderAction,open("pending_approval"),{action:"approve"}),cmd("Reddet",rpc.orderAction,open("pending_approval"),{action:"reject"}),
    {label:"Kalanı sevk et",when:open("approved","partially_delivered"),permission:"dispatch:write",fields:transportFields,run:(row,data)=>rpc.deliverOrder({data:{id:row.id,vehicle_id:data.vehicle_id||undefined,driver_id:data.driver_id||undefined,route_id:data.route_id||undefined}})},
    {label:"Kısmi sevk",when:open("approved","partially_delivered"),permission:"dispatch:write",fields:row=>[
      {...field("line_index","Sipariş kalemi","select"),options:(row.lines??[]).map((line,i)=>({line,i}))
        .filter(({line})=>line.qty>(line.delivered_qty??0)).map(({line,i})=>({value:String(i),label:line.product_name+" · kalan "+(line.qty-(line.delivered_qty??0))}))},
      money("qty","Sevk miktarı"),...transportFields,
    ],run:(row,data)=>rpc.deliverOrder({data:{id:row.id,lines:[{line_index:Number(data.line_index),qty:data.qty}],vehicle_id:data.vehicle_id||undefined,driver_id:data.driver_id||undefined,route_id:data.route_id||undefined}})},bookInvoice("Faturala",rpc.orderAction,row=>open("approved","delivered")(row)&&row.invoice_mode!=="per_dispatch",{action:"invoice"}),
    cmd("İptal",rpc.orderAction,open("pending_approval","approved"),{action:"cancel"})] },
  irsaliye: { title:"İrsaliyeler",entity:"DeliveryNote",columns:[doc,party,col("delivery_date","Tarih"),col("order_no","Sipariş"),col("shipment_sequence","Sevk sırası"),col("total_qty","Miktar"),col("vehicle_plate_snapshot","Araç plakası"),col("driver_name_snapshot","Şoför"),col("route_code_snapshot","Dağıtım rutı"),col("route_stop_sequence_snapshot","Durak sırası"),col("planned_arrival_snapshot","Planlanan varış"),col("delivery_address_label_snapshot","Teslimat adresi"),col("delivery_city_snapshot","Teslimat ili"),col("delivery_district_snapshot","Teslimat ilçesi"),col("delivery_result","Teslimat sonucu"),col("delivery_recipient","Teslim alan"),col("delivery_confirmed_at","Teslim teyit zamanı"),status,col("invoice_no","Fatura")],
    actions:[
      {label:"Teslim edildi",when:row=>row.loading_id?!row.delivery_confirmed_at:row.delivery_result!=="delivered",permission:"dispatch:write",fields:[field("recipient_name","Teslim alan kişi"),field("note","Teslimat notu","textarea",false)],run:(row,data)=>rpc.confirmDelivery({data:{id:row.id,result:"delivered",recipient_name:data.recipient_name,note:data.note}})},
      {label:"Kısmi teslimat",when:row=>row.loading_id?!row.delivery_confirmed_at:row.delivery_result!=="delivered",permission:"dispatch:write",fields:[field("recipient_name","Teslim alan kişi"),field("reason","Eksik teslimat açıklaması"),field("delivered_quantities_json","Satır sırasıyla teslim edilen miktarlar (JSON dizi; örn. [4.5,2])","textarea")],run:(row,data)=>{const quantities=JSON.parse(data.delivered_quantities_json||"[]");if(!Array.isArray(quantities)||quantities.length!==(row.lines??[]).length||quantities.some(v=>!Number.isFinite(Number(v))||Number(v)<0))throw new Error("Her irsaliye satırı için geçerli teslim miktarı girin.");return rpc.confirmDelivery({data:{id:row.id,result:"partial",recipient_name:data.recipient_name,reason:data.reason,delivered_lines:quantities.map((qty,line_index)=>({line_index,qty:Number(qty)}))}})}},
      {label:"Teslim edilemedi",when:row=>row.loading_id?!row.delivery_confirmed_at:row.delivery_result!=="delivered",permission:"dispatch:write",fields:[field("reason","Teslim edilememe nedeni")],run:(row,data)=>rpc.confirmDelivery({data:{id:row.id,result:"failed",reason:data.reason}})},
      {...bookInvoice("İrsaliyeyi faturala",rpc.invoiceDispatch,open("delivered")),when:row=>row.status==="delivered"&&row.delivery_result!=="failed"&&(row.lines??[]).some(line=>Number(line.qty)>0),permission:"invoices:post"},
      { label:"e-İrsaliye taslağı",when:row=>open("delivered","invoiced")(row)&&row.delivery_result!=="failed",run:row=>rpc.createEDoc({data:{delivery_note_id:row.id}}) }
    ] },
  faturalar: { title:"Satış faturaları",entity:"SalesInvoice",columns:[...documents,col("invoice_date","Fatura tarihi"),col("due_date","Vade"),col("paid_amount","Tahsil",true),col("returned_amount","İade",true)],
    actions:[fxSettlement("sale","collections:write"),fxValuation("sale"),action("İptal",rpc.cancelInvoice,[field("reason","İptal nedeni")],open("posted")),
      {label:"e-Belge taslağı",when:row=>!row.currency&&row.status==="posted",run:row=>rpc.createEDoc({data:{invoice_id:row.id}})}] },
  iadeler: { title:"Satış iadeleri",entity:"SalesReturn",columns:[...documents,col("invoice_no","Fatura")],custom:ReturnForm,
    actions:[{label:"Eski iade satırını eşleştir",permission:"ledger:write",when:r=>r.lines?.some(l=>l.invoice_line_index==null),
      fields:[money("return_line","İade satır numarası"),money("invoice_line","Fatura satır numarası"),field("reference","Mutabakat referansı")],
      run:(row,data)=>rpc.matchLegacyReturn({data:{id:row.id,return_line_index:data.return_line-1,invoice_line_index:data.invoice_line-1,reference:data.reference}})},
      {...action("Düzeltme için ters kaydet",rpc.correctSalesReturn,row=>[field("reference","Düzeltme belge referansı"),field("reason","Düzeltme gerekçesi"),
        ...(row.refunded_amount>0?[{...field("recovery_account_id","Geri alınan paranın hesabı","select"),loadOptions:async()=>
          (await rpc.refundAccounts()).map(account=>({value:account.id,label:account.name}))},field("recovery_reference","Geri alınan paranın referansı")]:[])],open("posted")),permission:"ledger:write"}] },
  tahsilatlar: { title:"Tahsilatlar",entity:"Collection",columns:[doc,party,col("collection_date","Tarih"),col("method","Yöntem"),amount,col("unallocated","Dağıtılmamış",true),status],
    create:action("Tahsilat gir",rpc.createCollection,[reference("party_id","Müşteri","Party"),money("amount","Tutar"),choice("method","Yöntem",{cash:"Nakit",bank_transfer:"Havale",card:"Kart"}),date("collection_date","Tarih")]) },
  satinAlma: { title:"Alış siparişleri",entity:"PurchaseOrder",columns:[...documents,col("order_date","Sipariş tarihi"),col("promised_date","Vaat edilen termin"),col("contract_no","Sözleşme"),col("budget_center_code","Masraf merkezi"),col("budget_billed_net","Bütçeye faturalanan net",true)],custom:PurchaseOrderForm,actions:[
    {label:"Stok bütçesine bağla",permission:"purchase:approve",
      when:row=>!row.currency&&!row.budget_center_id&&!row.invoice_no&&["draft","approved","partially_received","received"].includes(row.status),
      fields:[reference("center_id","Masraf merkezi","CostCenter"),field("reason","Atama gerekçesi")],
      run:(row,data)=>rpc.assignPurchaseBudget({data:{id:row.id,...data}})},
    cmd("Onayla",rpc.purchaseAction,open("draft","pending_approval"),{action:"approve"}),
    cmd("Kalanı teslim al",rpc.purchaseAction,row=>!row.remainder_cancelled&&["approved","partially_received"].includes(row.status),{action:"receive"}),
    {label:"Kısmi mal kabul",when:row=>!row.remainder_cancelled&&["approved","partially_received"].includes(row.status),fields:row=>[
      {...field("line_index","Sipariş kalemi","select"),options:(row.lines??[]).map((line,i)=>({line,i}))
        .filter(({line})=>line.qty>(line.received_qty??0)).map(({line,i})=>({value:String(i),label:line.product_name+" · kalan "+(line.qty-(line.received_qty??0))}))},
      money("qty","Teslim miktarı"),choice("quality_required","Kalite kontrolü",{required:"Kalite beklemeli kabul"},false),field("serials","Seri numaraları (virgülle ayırın)","text",false),
    ],run:(row,data)=>rpc.receivePurchasePart({data:{id:row.id,lines:[{line_index:Number(data.line_index),qty:data.qty,quality_required:data.quality_required==="required",serials:data.serials?.split(",").map(value=>value.trim()).filter(Boolean)}]}})},
    {label:"Mal kabulü faturala", fields:invoiceRateFields,
      when:row=>row.status==="received"||(row.budget_center_id&&row.status==="partially_received"&&
        row.lines?.some(line=>Number(line.received_qty??0)>Number(line.invoiced_qty??0))),
      run:(row,data)=>rpc.purchaseAction({data:{id:row.id,action:"invoice",receipt_batch:row.receipt_count,...data}})},
    cmd("Teslim alınmayan kalanı iptal et",rpc.purchaseAction,row=>row.budget_center_id&&row.status==="partially_received"&&!row.remainder_cancelled,{action:"cancel"}),
    cmd("İptal",rpc.purchaseAction,open("draft","pending_approval","approved"),{action:"cancel"})] },
  alisFaturalari: { title:"Alış faturaları",entity:"PurchaseInvoice",columns:[...documents,col("paid_amount","Ödenen",true),col("returned_amount","İade",true)],
    actions:[fxSettlement("purchase","purchase:pay"),fxValuation("purchase"),action("Ödeme işle",rpc.payPurchaseInvoice,[cashRef,money("amount","Tutar")],row=>!row.currency&&row.status==="posted"),
      {label:"Alış iadesi",permission:"purchase:pay",when:row=>!row.currency&&row.status==="posted",fields:row=>[
          {...field("line_index","Fatura kalemi","select"),options:(row.lines??[]).map((line,index)=>({value:String(index),label:line.product_name+" · "+line.qty}))},
          money("qty","Miktar"),field("quality_lot_no","Kalite ret lotu","text",false),field("serials","İade serileri (virgülle ayırın)","text",false),field("reference","İade belgesi referansı"),
          reference("refund_account_id","Gerçekleşmiş geri ödeme hesabı","CashAccount",false),field("refund_reference","Geri ödeme referansı","text",false)],
        run:(row,data)=>rpc.returnPurchaseInvoice({data:{id:row.id,line_index:Number(data.line_index),qty:data.qty,serials:data.serials?.split(","),reference:data.reference,quality_lot_no:data.quality_lot_no,refund_account_id:data.refund_account_id,refund_reference:data.refund_reference}})}] },
  alisIadeleri:{title:"Alış iadeleri",entity:"PurchaseReturn",columns:[...documents,col("invoice_no","Alış faturası"),col("return_date","Tarih"),col("reference","İade referansı"),col("qty","Miktar"),col("stock_cost","Lot maliyeti",true),col("cost_variance","Lot ve defter farkı",true),col("refund_due_amount","Geri ödeme tutarı",true),col("refunded_amount","Alınan geri ödeme",true)],
    actions:[{...action("Geri ödemeyi işle",rpc.settlePurchaseReturn,[reference("refund_account_id","Kasa / banka hesabı","CashAccount"),
      field("refund_reference","Geri ödeme referansı"),money("amount","Kısmi tutar (boşsa kalan tutar)",false)],row=>row.status==="posted"&&row.refund_due_amount>(row.refunded_amount??0)),permission:"purchase:pay"}]},
  kasa: { title:"Kasa ve banka hareketleri",entity:"CashMovement",columns:[doc,col("account_name","Hesap"),col("movement_date","Tarih"),col("direction","Yön"),amount,col("description","Açıklama")],
    create:action("Kasa / banka hareketi",rpc.postCash,[reference("account_id","Hesap","CashAccount"),choice("direction","Yön",{in:"Giriş",out:"Çıkış"}),money("amount","Tutar"),field("counter_code","Karşı hesap kodu"),reference("center_id","Gider masraf merkezi","CostCenter",false),field("description","Açıklama"),date("movement_date","Tarih")]) },
  doviz:{title:"Döviz banka hareketleri",entity:"ForeignMovement",
    columns:[doc,col("account_name","Banka"),col("movement_date","Tarih"),col("currency","Döviz"),col("direction","Yön"),col("foreign_amount","Döviz tutarı"),col("exchange_rate","Kur"),amount,col("reference","Banka referansı")],
    create:action("Döviz hareketi",rpc.postForeignCash,[reference("account_id","Banka hesabı","CashAccount"),
      choice("currency","Para birimi",{USD:"USD",EUR:"EUR",GBP:"GBP"}),choice("direction","Yön",{in:"Giriş",out:"Çıkış"}),
      money("foreign_amount","Döviz tutarı"),money("exchange_rate","1 birim dövizin TL karşılığı"),field("movement_date","İşlem tarihi","date"),
      field("reference","Banka referansı"),field("counter_code","Karşı hesap kodu"),field("description","Açıklama")]) },
  giderler: { title:"Giderler",entity:"Expense",columns:[doc,col("expense_date","Tarih"),col("description","Açıklama"),col("project_name","Proje"),col("center_code","Masraf merkezi"),col("counter_code","Hesap"),amount,col("posted_amount","Giderleşen tutar",true),col("request_no","Kaynak talep"),status],
    create:action("Gider / harcama talebi",rpc.createExpense,[choice("approval_mode","İşlem",{request:"Onaya gönder",direct:"Doğrudan kaydet"}),cashRef,reference("center_id","Masraf merkezi","CostCenter",false),field("counter_code","Gider hesabı (varsayılan 770)","text",false),reference("project_id","Proje","Project",false),choice("category","Kategori",{rent:"Kira",salary:"Maaş",utility:"Faturalar",transport:"Ulaşım",office:"Ofis",marketing:"Pazarlama",tax:"Vergi",other:"Diğer"}),money("amount","Tutar"),field("description","Açıklama"),date("expense_date","Tarih")]),
    actions:[
      ...[["approve","Harcama talebini onayla"],["reject","Harcama talebini reddet"]].map(([decision,label])=>({
        ...action(label,rpc.decideExpense,[field("reason","Karar gerekçesi")],open("pending_approval")),
        permission:"budget:approve",
        run:(row,data)=>rpc.decideExpense({data:{id:row.id,action:decision,reason:data.reason}}),
      })),
      action("Talebi iptal et",rpc.cancelExpense,[field("reason","İptal gerekçesi")],open("pending_approval","approved")),
      {...action("Talebi giderleştir",rpc.postApprovedExpense,[money("amount","Kısmi tutar (boşsa kalan tutar)",false)],open("approved")),
        run:(row,data)=>rpc.postApprovedExpense({data:{id:row.id,amount:data.amount,
          expected_remaining:Math.round((row.amount-(row.posted_amount??0))*100)/100}})},
      action("Gider iadesini kaydet",rpc.reversePostedExpense,[field("date","Geri ödeme tarihi","date"),
        field("reference","Gerçekleşen geri ödeme referansı"),field("reason","Ters kayıt gerekçesi")],open("posted")),
    ] },
  cek: { title:"Çek ve senet",entity:"Cheque",columns:[doc,party,col("direction","Yön"),col("due_date","Vade"),amount,status],
    create:action("Çek / senet kaydet",rpc.createCheque,[reference("party_id","Cari","Party"),choice("direction","Yön",{received:"Alınan",given:"Verilen"}),choice("kind","Tür",{cheque:"Çek",note:"Senet"}),money("amount","Tutar"),field("due_date","Vade","date")]),
    actions:[{...action("Tahsil et",rpc.chequeAction,[cashRef],row => row.direction==="received" && open("portfolio","endorsement_reversed")(row)),run:(row,data)=>rpc.chequeAction({data:{...data,id:row.id,action:"collect"}})},
      {...action("Öde",rpc.chequeAction,[cashRef],row => row.direction==="given" && open("portfolio","endorsement_reversed")(row)),run:(row,data)=>rpc.chequeAction({data:{...data,id:row.id,action:"pay"}})},
      {label:"Ciro işlemini kaydet",permission:"cash:write",when:row=>row.kind==="cheque"&&row.direction==="received"&&open("portfolio","endorsement_reversed")(row),
        fields:[reference("invoice_id","Alış faturası","PurchaseInvoice"),field("endorsement_ref","Ciro belge referansı")],
        run:(row,data)=>rpc.chequeAction({data:{...data,id:row.id,action:"endorse"}})},
      {label:"Ciroyu ters kaydet",when:open("endorsed"),fields:[field("reversal_ref","Çek iade belgesi referansı")],
        run:(row,data)=>rpc.chequeAction({data:{id:row.id,action:"reverse_endorsement",...data}})},
      cmd("Karşılıksız",rpc.chequeAction,row => row.direction==="received" && open("portfolio","endorsement_reversed")(row),{action:"bounce"})] },
  varlik: { title:"Sabit kıymetler",entity:"FixedAsset",columns:[col("code","Kod"),col("name","Varlık"),col("acquisition_cost","Alış",true),col("depreciation_method","Yöntem"),col("accumulated_depreciation","Amortisman",true),status],
    create:action("Sabit kıymet kaydet",rpc.createFixedAsset,[field("name","Varlık"),choice("category","Kategori",{machinery:"Makine",vehicle:"Taşıt",furniture:"Mobilya",building:"Bina",it_equipment:"BT",other:"Diğer"}),field("acquisition_date","Alış tarihi","date"),money("acquisition_cost","Aktifleştirilen maliyet"),money("vat_rate","KDV %",false),money("useful_life_years","Cetvel seçilmediyse faydalı ömür (yıl)",false),
      reference("schedule_id","VUK cetvel satırı","AssetSchedule",false),
      choice("depreciation_method","Amortisman yöntemi",{monthly_internal:"Aylık iç amortisman",annual_linear:"Yıllık normal",annual_declining:"Yıllık azalan bakiyeler",passenger_prorata:"Binek otomobil kıst (kiralama/işletme istisnası dışı)"},false),
      field("statutory_reference","Yıllık yöntem için VUK cetvel referansı","text",false),...passengerFields(false)]),
    actions:[action("Vergi sınıfını belgele",rpc.classifyPassenger,passengerFields(true),row=>row.depreciation_method==="passenger_prorata"&&!row.passenger_tax_reference),action("Amortisman",rpc.depreciateAsset,[date("upto","Son tarih")],open("active")),action("Elden çıkar",rpc.disposeAsset,[field("disposal_date","Tarih","date"),money("disposal_amount","Tutar")],open("active"))] },
  amortismanCetveli:{title:"Amortisman cetveli",entity:"AssetSchedule",
    columns:[col("schedule_code","Cetvel kodu"),col("description","Kıymet tanımı"),col("valid_from","Başlangıç"),col("valid_to","Bitiş"),
      col("useful_life_years","Ömür (yıl)"),col("normal_rate","Normal oran (%)"),col("source_reference","Kaynak")],
    create:action("Cetvel satırı ekle",rpc.createAssetSchedule,[field("schedule_code","Cetvel kodu"),field("description","Kıymet tanımı"),
      choice("category","Kategori",{machinery:"Makine",furniture:"Mobilya",building:"Bina",it_equipment:"BT",other:"Diğer"}),
      field("valid_from","Geçerlilik başlangıcı","date"),date("valid_to","Geçerlilik bitişi"),
      money("useful_life_years","Faydalı ömür (yıl)"),money("normal_rate","Normal oran (%)"),field("source_reference","Resmî kaynak referansı")])},
  yevmiye: { title:"Yevmiye",entity:"JournalEntry",columns:[doc,col("entry_date","Tarih"),col("description","Açıklama"),col("total_debit","Borç",true),col("total_credit","Alacak",true)],custom:JournalEntryForm },
  hesaplar: { title:"Hesap planı",entity:"Account",columns:[col("code","Kod"),col("name","Hesap"),col("type","Tür"),col("is_active","Etkin")] },
  eayarlar: { title:"e-Dönüşüm ayarları",entity:"ETransformSettings",columns:[col("company_name","Şirket"),col("tax_number","Vergi no"),col("environment","Ortam")],
    create:{ ...action("Yerel e-Belge bilgileri",rpc.saveETransformSettings,[field("company_name","Şirket unvanı"),field("tax_number","Vergi no"),field("tax_office","Vergi dairesi","text",false),field("city","Şehir"),money("invoice_days","Sevkten sonra fatura günü (0–7)",false),choice("integrator","Akış",{manual:"Manuel XML"}),choice("environment","Ortam",{test:"Test"})]),initial:()=>({integrator:"manual",environment:"test"}) } },
};

const writePermissions = {
  stok:"warehouse:write", teklifler:"quotes:write", siparisler:"orders:create", faturalar:"invoices:post",
  iadeler:"invoices:post", tahsilatlar:"collections:write", satinAlma:"purchase:create",
  alisFaturalari:"purchase:pay", kasa:"cash:write", doviz:"cash:write", giderler:"cash:write", cek:"cash:write",
  varlik:"assets:write", amortismanCetveli:"assets:write", yevmiye:"ledger:write", eayarlar:"edoc:write",
};
for (const [screen, permission] of Object.entries(writePermissions)) recordScreens[screen].writePermission = permission;
for (const action of recordScreens.siparisler.actions) {
  action.permission = {
    "Kalanı sevk et":"dispatch:write","Kısmi sevk":"dispatch:write", Faturala:"invoices:post",
  }[action.label] ?? "orders:approve";
}
for (const action of recordScreens.satinAlma.actions) action.permission = "purchase:approve";
for (const action of [recordScreens.irsaliye.actions.at(-1), recordScreens.faturalar.actions.at(-1)]) action.permission = "edoc:write";
recordScreens.tahsilatlar.custom = ManualCollection;
