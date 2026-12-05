import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReferenceSelect } from "@/components/EntityFormDialog";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { RecordScreen } from "./RecordScreen";
import { addPurchaseContract, changePurchaseContractStatus, confirmPurchaseContract, createContractPurchaseOrder, purchaseContracts, pausePurchaseContract, getPurchaseBudgetCenters, proposeContractPrices, reviewContractPrices } from "@/lib/server-fns";

const field=(name,label,type="text",entity)=>({name,label,type,entity,required:true});
const number=(name,label)=>field(name,label,"number");
const columns=[["doc_no","Sözleşme"],["rfq_no","Kaynak teklif talebi"],["price_revision","Fiyat revizyonu"],["pending_summary","Fiyat önerisi"],["terms_summary","Kalem ve kalan taahhüt"],["history_summary","Önceki fiyatlar"],["party_name","Tedarikçi"],["product_name","Ürün"],["status","Durum"],
  ["valid_from","Başlangıç"],["valid_to","Bitiş"],["unit_cost","Birim TL",true],["min_qty","Asgari sipariş"],
  ["max_qty","Toplam taahhüt"],["used_qty","Kullanılan"],["remaining_qty","Kalan"],["lead_days","Termin (gün)"],
  ["payment_term_days","Vade (gün)"],["suspended_on","Askı tarihi"],["suspension_reason","Askı gerekçesi"],["last_status_date","Son durum tarihi"],["last_status_reason","Son durum gerekçesi"]].map(([key,label,money])=>({key,label,money}));

export default function PurchaseContracts() {
  const {user}=useAuth();
  return <div className="grid gap-2">
    {permits(user,"purchase:create")&&<MultiContractForm/>}
    <RecordScreen title="Tedarikçi sözleşmeleri" read={async()=>(await purchaseContracts()).map(row=>({...row,
      pending_summary:row.pending_prices?.lines.map(line=>`${line.product_name}: ${line.unit_cost}`).join(" · "),
      terms_summary:row.lines.map(line=>`${line.product_name}: ${line.unit_cost} TL · ${line.remaining_qty}/${line.max_qty}`).join(" | "),
      history_summary:row.price_history?.map(entry=>`R${entry.revision}: ${entry.lines.map(line=>`${line.product_name} ${line.unit_cost} TL`).join(", ")}`).join(" | "),
    }))} columns={columns} writePermission="purchase:create"
    create={{label:"Sözleşme aç",fields:[
      field("party_id","Tedarikçi","select","Party"),field("product_id","Ürün","select","Product"),
      field("valid_from","Geçerlilik başlangıcı","date"),field("valid_to","Geçerlilik bitişi","date"),
      number("unit_cost","Birim fiyat TL"),number("min_qty","Asgari sipariş miktarı"),
      number("max_qty","Toplam sözleşme miktarı"),number("lead_days","Termin günü"),number("payment_term_days","Vade günü"),
    ],run:(_,data)=>addPurchaseContract({data})}}
    actions={[
      {label:"Sözleşmeyi onayla",permission:"purchase:approve",when:row=>row.status==="draft",
        fields:[field("reason","Karar gerekçesi")],run:(row,data)=>confirmPurchaseContract({data:{id:row.id,...data}})},
      {label:"Sözleşmeyi askıya al",permission:"purchase:approve",when:row=>row.status==="approved",
        fields:[field("reason","Askı gerekçesi")],run:(row,data)=>pausePurchaseContract({data:{id:row.id,...data}})},
      ...[{label:"Sözleşmeyi yeniden etkinleştir",action:"resume",states:["suspended"]},
        {label:"Sözleşmeyi sona erdir",action:"terminate",states:["approved","suspended"]}].map(({label,action,states})=>({
        label,permission:"purchase:approve",when:row=>states.includes(row.status),fields:[field("reason","Karar gerekçesi")],
        run:(row,data)=>changePurchaseContractStatus({data:{id:row.id,action,...data}}),
      })),
      {label:"Sözleşmeden sipariş oluştur",when:row=>row.status==="approved"&&row.can_order,
        fields:row=>row.rfq_id?[field("confirmation","Kaynak teklif sipariş onayı","select")].map(item=>({
          ...item,entity:undefined,options:[{value:"confirmed",label:"Teklif tutarı ve miktarıyla oluştur"}],
        })):[
          ...row.lines.map((line,index)=>({...number(`qty_${index}`,`${line.product_name} (kalan ${line.remaining_qty})`),required:false})),
          {...field("budget_center_id","Bütçe masraf merkezi","select"),required:false,
            loadOptions:async()=>(await getPurchaseBudgetCenters()).map(row=>({value:row.id,label:`${row.code} · ${row.name}`}))}],
        run:(row,data)=>createContractPurchaseOrder({data:{id:row.id,budget_center_id:data.budget_center_id,
          lines:row.rfq_id?undefined:row.lines.flatMap((line,index)=>data[`qty_${index}`]?[{
            product_id:line.product_id,qty:data[`qty_${index}`],
          }]:[])}})},
      {label:"Fiyat revizyonu öner",when:row=>row.status==="approved"&&!row.pending_prices&&!row.rfq_id,
        fields:row=>[...row.lines.map((line,index)=>({...number(`price_${index}`,`${line.product_name} (mevcut ${line.unit_cost} TL)`),required:false})),
          field("reason","Revizyon gerekçesi")],
        run:(row,data)=>proposeContractPrices({data:{id:row.id,revision:row.price_revision??1,reason:data.reason,
          prices:row.lines.flatMap((line,index)=>data[`price_${index}`]?[{product_id:line.product_id,unit_cost:data[`price_${index}`]}]:[])}})},
      ...[{decision:"approve",label:"Fiyat revizyonunu onayla"},{decision:"reject",label:"Fiyat revizyonunu reddet"}].map(({decision,label})=>({
        label,permission:"purchase:approve",when:row=>row.status==="approved"&&Boolean(row.pending_prices),
        fields:[field("reason","Karar gerekçesi")],run:(row,data)=>reviewContractPrices({data:{
          id:row.id,revision:row.pending_prices.revision,decision,reason:data.reason,
        }}),
      })),
    ]}/></div>;
}

function MultiContractForm() {
  const cache=useQueryClient();
  const [vendor,setVendor]=useState("");
  const [lines,setLines]=useState([{id:0,product_id:""}]);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [saved,setSaved]=useState("");
  async function submit(event) {
    event.preventDefault();setError("");setBusy(true);setSaved("");
    const data=new FormData(event.currentTarget);
    try {
      const contract=await addPurchaseContract({data:{party_id:vendor,valid_from:data.get("valid_from"),valid_to:data.get("valid_to"),
        lead_days:Number(data.get("lead")),payment_term_days:Number(data.get("term")),
        lines:lines.map(line=>({product_id:line.product_id,unit_cost:Number(data.get(`price_${line.id}`)),
          min_qty:Number(data.get(`min_${line.id}`)),max_qty:Number(data.get(`max_${line.id}`))}))}});
      setSaved(contract.doc_no);
      await cache.invalidateQueries();
    } catch(failure){setError(failure.message);}
    finally{setBusy(false);}
  }
  return <details className="rounded border p-2 text-sm"><summary className="cursor-pointer font-medium">Çok kalemli sözleşme</summary>
    <form className="mt-2 grid gap-2" onSubmit={submit}>
      <div className="flex flex-wrap items-start gap-2">
        <div><label htmlFor="multi-contract-party">Tedarikçi</label><ReferenceSelect id="multi-contract-party"
          field={{entity:"Party",label:"Tedarikçi",required:true,accept:row=>row.is_active&&row.party_type!=="customer"}}
          value={vendor} onChange={setVendor}/></div>
        <label>Başlangıç<Input type="date" name="valid_from" required/></label>
        <label>Bitiş<Input type="date" name="valid_to" required/></label>
        <label>Termin günü<Input type="number" name="lead" min="0" max="365" required/></label>
        <label>Vade günü<Input type="number" name="term" min="0" max="365" required/></label>
      </div>
      {lines.map(line=><div key={line.id} className="flex flex-wrap items-start gap-2">
        <div><label htmlFor={`multi-contract-product-${line.id}`}>Ürün</label><ReferenceSelect id={`multi-contract-product-${line.id}`}
          field={{entity:"Product",label:"Ürün",required:true}} value={line.product_id}
          onChange={value=>setLines(rows=>rows.map(item=>item.id===line.id?{...item,product_id:value}:item))}/></div>
        <label>Birim TL<Input name={`price_${line.id}`} type="number" min=".01" step=".01" required/></label>
        <label>Asgari miktar<Input name={`min_${line.id}`} type="number" min=".001" step=".001" required/></label>
        <label>Taahhüt<Input name={`max_${line.id}`} type="number" min=".001" step=".001" required/></label>
        <Button type="button" size="sm" variant="outline" disabled={lines.length===1}
          onClick={()=>setLines(rows=>rows.filter(item=>item.id!==line.id))}>Çıkar</Button>
      </div>)}
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" disabled={lines.length>=100}
          onClick={()=>setLines(rows=>[...rows,{id:Math.max(...rows.map(row=>row.id))+1,product_id:""}])}>Kalem ekle</Button>
        <Button size="sm" disabled={busy}>Çok kalemli sözleşmeyi kaydet</Button>
      </div>
      {error&&<p role="alert">{error}</p>}{saved&&<p role="status">{saved} kaydedildi.</p>}
    </form>
  </details>;
}
