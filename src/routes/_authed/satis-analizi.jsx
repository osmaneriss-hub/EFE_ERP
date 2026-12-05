import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResultTable } from "@/components/erp/FinanceReports";
import { getSalesAnalysis } from "@/lib/governance-fns";

export const Route=createFileRoute("/_authed/satis-analizi")({component:Analysis});

function safeCell(text){
  const value=String(text??"");
  const safe=/^\s*[=+\-@]/.test(value) ? "'"+value : value;
  return '"'+safe.replaceAll('"','""')+'"';
}
function Analysis(){
  const today=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});
  const [range,setRange]=useState({from:today.slice(0,8)+"01",to:today,dimension:"product"});
  const result=useQuery({queryKey:["sales-analysis",range],queryFn:()=>getSalesAnalysis({data:range}),enabled:Boolean(range.from&&range.to&&range.from<=range.to)});
  function exportRows(){
    const csv=["Grup;Net;KDV;Maliyet;Brüt kâr",...result.data.map(r=>[safeCell(r.name),r.net,r.vat,r.cost,r.margin].join(";"))].join("\r\n");
    const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="efe-satis-analizi.csv";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="grid gap-4">
    <h1 className="text-xl font-semibold">Satış analizi</h1>
    <p>Halen geçerli satış ve işlenmiş iade belgeleri üzerinden hesaplanır. Yeni kırılımlar güncel ana veri sınıflandırmasına göredir (belge tarihindeki atama değildir).</p>
    <div className="flex flex-wrap items-end gap-3">
      <label>Başlangıç <Input type="date" value={range.from} onChange={e=>setRange(r=>({...r,from:e.target.value}))}/></label>
      <label>Bitiş <Input type="date" value={range.to} onChange={e=>setRange(r=>({...r,to:e.target.value}))}/></label>
      <label>Grupla <select className="block rounded border p-2" value={range.dimension} onChange={e=>setRange(r=>({...r,dimension:e.target.value}))}>
        <option value="product">Ürün</option><option value="customer">Cari</option><option value="month">Ay</option><option value="day">Gün</option><option value="category">Kategori</option><option value="brand">Marka</option><option value="representative">Temsilci</option><option value="region">Bölge</option><option value="party_group">Cari grubu</option>
      </select></label>
      <Button onClick={exportRows} disabled={!result.data?.length}>CSV indir</Button>
    </div>
    {result.error&&<p role="alert">{result.error.message}</p>}
    <ResultTable columns={[["name","Grup"],["net","Net",true],["vat","KDV",true],["cost","Maliyet",true],["margin","Brüt kâr",true]]} rows={result.data??[]}/>
  </section>;
}
