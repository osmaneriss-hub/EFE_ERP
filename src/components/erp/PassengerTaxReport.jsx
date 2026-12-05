import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {getPassengerTaxReport} from "@/lib/server-fns";
import {formatTRY} from "@/lib/format";
import {Input} from "@/components/ui/input";
import {Table,TableBody,TableCell,TableHead,TableHeader,TableRow} from "@/components/ui/table";

export default function PassengerTaxReport() {
  const [year,setYear]=useState(String(new Date().getFullYear()-1));
  const valid=/^\d{4}$/.test(year)&&Number(year)>=1900&&Number(year)<=2100;
  const query=useQuery({queryKey:["passenger-tax-report",year],enabled:valid,queryFn:()=>getPassengerTaxReport({data:{year:Number(year)}})});
  const money=value=>value==null?"—":formatTRY(value);
  return <section className="grid gap-3 border-t pt-4">
    <h2 className="text-lg font-semibold">Binek amortismanı · Vergi matrahı ayrımı</h2>
    <p className="text-sm text-muted-foreground">Kesinleşmiş yıllık fişler gösterilir. Vergisel indirim ve KKEG bilgilendirme amaçlıdır; yeni yevmiye veya beyan oluşturulmaz. Eksik sınıfı kıymet kartından belgeleyin. 2020–2026 edinimleri, 5 yıllık normal kıst yöntem desteklenir. Karma vergi maliyetinde sınıfı boş bırakıp inceleme isteyin.</p>
    <label className="flex items-center gap-2">Rapor yılı <Input className="max-w-32" type="number" min="1900" max="2100" value={year} onChange={e=>setYear(e.target.value)}/></label>
    {!valid&&<p>Geçerli bir yıl girin.</p>}
    {valid&&query.isPending&&<p>Yükleniyor…</p>}
    {query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
    {valid&&query.data&&<div className="overflow-x-auto"><Table><TableHeader><TableRow>{["Kıymet","Edinim","Edinim tavanı","Muhasebe gideri","Vergisel indirim","KKEG","Kontrol"].map(label=><TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader><TableBody>{query.data.map(row=><TableRow key={row.id}><TableCell>{row.code} · {row.name}</TableCell><TableCell>{row.acquisition_date} · {row.acquisition_type==="new"?"İlk edinim":row.acquisition_type==="used"?"İkinci el":"Belgesiz"}</TableCell><TableCell>{money(row.tax_limit)}</TableCell><TableCell>{money(row.accounting_expense)}</TableCell><TableCell>{money(row.deductible)}</TableCell><TableCell>{money(row.kke_g)}</TableCell><TableCell>{row.review}</TableCell></TableRow>)}</TableBody></Table>{!query.data.length&&<p>Bu yıl için kesinleşmiş binek amortisman fişi bulunamadı.</p>}</div>}
  </section>;
}
