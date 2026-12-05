import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { RecordScreen } from "./RecordScreen";
import { addQualitySplit, cancelQualitySplit, listQualitySplits, reviewQualitySplit, addStockDisposal, addStockHold, cancelStockDisposal, clearStockHold, getStockHolds, listStockDisposals, moveHeldStock, reviewStockDisposal } from "@/lib/governance-fns";

const col=(key,label)=>({key,label});
const field=(name,label,options)=>({name,label,type:options?"select":"text",options,required:true});

const numberField=(name,label)=>({name,label,type:"number",required:true});
const place=(name,label,entity,required=true)=>({name,label,type:"select",entity,required});

export default function StockHoldPanel({products}) {
  const {user}=useAuth();
  return <details className="rounded border p-2">
    <summary className="cursor-pointer text-sm font-medium">Stok karantinası ve blokaj geçmişi</summary>
    <div className="mt-2">
      <RecordScreen title="Lot ve seri blokajları" read={getStockHolds} writePermission="production:quality"
        columns={[col("product_name","Ürün"),col("lot_no","Lot / seri lotu"),col("kind","Sınıf"),
          col("placed_on","Başlangıç"),col("status","Durum"),col("reason","Gerekçe"),
          col("released_on","Serbest bırakma"),col("release_reason","Karar gerekçesi")]}
        create={{label:"Lotu bloke et",fields:[
          field("product_id","Ürün",products.map(row=>({value:row.id,label:`${row.code} · ${row.product}`}))),
          field("lot_no","Lot / seri lotu"),field("kind","Stok durumu",[
            {value:"quality_pending",label:"Kalite bekliyor"},{value:"quarantine",label:"Karantina"},{value:"blocked",label:"Bloke"},
          ]),field("reason","Gerekçe"),
        ],run:(_,data)=>addStockHold({data})}}
        actions={[{label:"Karantina transferi",when:row=>row.status==="active",fields:[
          place("from_id","Kaynak depo","Warehouse"),place("to_id","Hedef depo","Warehouse"),
          place("from_location_id","Kaynak raf","WarehouseLocation",false),place("to_location_id","Hedef raf","WarehouseLocation",false),
          {name:"expiry_date",label:"Son kullanma",type:"date"},{name:"qty",label:"Miktar",type:"number",required:true},
          field("reference","Transfer referansı"),field("reason","Gerekçe"),
        ],run:(row,data)=>moveHeldStock({data:{id:row.id,...data}})},
        {label:"Tasfiye talebi aç",when:row=>row.status==="active"&&!(row.kind==="quality_pending"&&row.purchase_order_id),fields:[
          place("warehouse_id","Kaynak depo","Warehouse"),place("location_id","Kaynak raf","WarehouseLocation",false),
          {name:"expiry_date",label:"Son kullanma",type:"date"},numberField("qty","Tasfiye miktarı"),
          field("movement_type","İşlem",[{value:"scrap",label:"Hurda"},{value:"expiry_destroy",label:"Fiziksel imha"}]),
          field("expense_code","Gider hesabı"),field("reason","Tasfiye gerekçesi"),
        ],run:(row,data)=>addStockDisposal({data:{...data,hold_id:row.id}})},
        {label:"Miktar bazlı kalite kararı",when:row=>row.status==="active"&&
          (row.kind==="quality_pending"||row.kind==="quarantine"&&row.quality_split_id),fields:row=>[
            place("warehouse_id","Kaynak depo","Warehouse"),place("location_id","Kaynak raf","WarehouseLocation",false),
            {name:"expiry_date",label:"Son kullanma",type:"date"},
            numberField("accepted","Kabul miktarı"),
            ...(row.kind==="quality_pending"?[numberField("quarantined","Karantina miktarı"),numberField("rejected","Ret miktarı")]:[]),
            field("reason","Karar gerekçesi"),
          ],run:(row,data)=>addQualitySplit({data:{quarantined:0,rejected:0,...data,hold_id:row.id}})},
        {label:"Serbest bırak",when:row=>row.status==="active"&&row.kind!=="quality_pending"&&!row.quality_split_id,fields:[field("reason","Karar gerekçesi")],
          run:(row,data)=>clearStockHold({data:{id:row.id,...data}})}]}/>
      <RecordScreen title="Miktar bazlı kalite kararları" read={listQualitySplits} writePermission="production:quality"
        columns={[col("doc_no","Karar"),col("lot_no","Kaynak lot"),col("product_name","Ürün"),col("accepted","Kabul"),
          col("quarantined","Karantina"),col("rejected","Ret"),col("accepted_lot","Kabul lotu"),
          col("quarantine_lot","Karantina lotu"),col("rejected_lot","Ret lotu"),col("status","Durum"),col("decision_date","Karar tarihi")]}
        actions={[
          ...[{label:"Kalite kararını onayla",decision:"approve"},{label:"Kalite kararını reddet",decision:"reject"}].map(({label,decision})=>({
            label,permission:"production:quality:approve",when:row=>row.status==="pending",
            fields:[field("reason","Karar gerekçesi")],run:(row,data)=>reviewQualitySplit({data:{id:row.id,decision,...data}}),
          })),
          {label:"Kalite talebini iptal et",when:row=>row.status==="pending"&&row.requested_by===user.id,
            fields:[field("reason","İptal gerekçesi")],run:(row,data)=>cancelQualitySplit({data:{id:row.id,...data}})},
        ]}/>
      {permits(user,"production:quality")&&<RecordScreen title="Karantina tasfiye geçmişi" read={listStockDisposals} writePermission="production:quality"
        columns={[col("doc_no","Tasfiye"),col("product_name","Ürün"),col("lot_no","Lot"),col("serial_no","Seri"),
          col("qty","Miktar"),col("total_cost","Maliyet"),col("expense_code","Gider hesabı"),col("status","Durum"),
          col("reason","Talep gerekçesi"),col("decision_date","Karar tarihi"),col("decision_reason","Karar gerekçesi")]}
        actions={[
          ...[{label:"Tasfiyeyi onayla",decision:"approve"},{label:"Tasfiyeyi reddet",decision:"reject"}].map(({label,decision})=>({
            label,permission:"stock:disposal:approve",when:row=>row.status==="pending",
            fields:[field("reason","Karar gerekçesi")],run:(row,data)=>reviewStockDisposal({data:{id:row.id,decision,...data}}),
          })),
          {label:"Tasfiye talebini iptal et",when:row=>row.status==="pending",fields:[field("reason","İptal gerekçesi")],
            run:(row,data)=>cancelStockDisposal({data:{id:row.id,...data}})},
        ]}/>}
    </div>
  </details>;
}
