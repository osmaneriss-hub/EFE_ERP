import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { explainStockWithAi } from "@/lib/governance-fns";

const labels={products:"Etkin ürün",needed_now:"Güncel ihtiyaçlı ürün",
  needed_after_open_orders:"Açık alış sonrası ihtiyaçlı ürün",products_with_holds:"Blokajlı ürün",
  data_warnings:"Veri uyarısı",positions:"Lot konumu",idle_positions:"Hareketsiz konum",
  unknown_positions:"Belirsiz konum",idle_threshold_days:"Satışsız gün eşiği"};

export default function StockAiPanel() {
  const query=useMutation({mutationFn:data=>explainStockWithAi({data})});
  const result=query.data;
  return <details className="rounded border p-2 text-sm">
    <summary className="cursor-pointer font-medium">Yerel model ile stok analizi</summary>
    <div className="my-2 flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={query.isPending} onClick={()=>query.mutate("critical")}>Kritik stok açıklaması</Button>
      <Button size="sm" variant="outline" disabled={query.isPending} onClick={()=>query.mutate("idle")}>Hareketsiz stok açıklaması</Button>
    </div>
    {query.isPending&&<p role="status">Stok raporu ve yerel yorum hazırlanıyor…</p>}
    {query.error&&<p role="alert">{query.error.message}</p>}
    {result&&<>
      <h3 className="font-medium">ERP verileri · {result.date}</h3>
      <dl className="grid gap-x-3 gap-y-1 sm:grid-cols-2">
        {Object.entries(result.facts).map(([key,value])=><div key={key} className="flex justify-between border-b py-1">
          <dt>{labels[key]}</dt><dd className="tabular-nums">{value}</dd>
        </div>)}
      </dl>
      <h3 className="mt-2 font-medium">Yerel model yorumu</h3>
      <p>{result.comment?.result??result.status}</p>
      {result.comment&&<p className="text-xs text-muted-foreground">{result.comment.model} · {result.comment.elapsed_ms} ms · Çıktı belirteci {result.comment.output_tokens??"—"}</p>}
    </>}
  </details>;
}
