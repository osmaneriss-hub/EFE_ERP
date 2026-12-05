import { useMutation } from "@tanstack/react-query";
import { getLotRecall } from "@/lib/governance-fns";
import { ResultTable } from "./FinanceReports";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { gridCsv } from "@/lib/grid-tools";

const columns=[["date","Tarih"],["product","Ürün"],["lot","Lot"],["serial","Seri"],
  ["warehouse","Depo"],["qty","Miktar"],["document","Belge"],["document_type","Belge türü"]];

export default function LotRecall({products}) {
  const query=useMutation({mutationFn:data=>getLotRecall({data})});
  const result=query.data;
  const shipping=[...columns,["customer","Müşteri"],["linked_return_qty","Bağlı iade"],["net_qty","Net sevk"],["quantity_status","Miktar mutabakatı"]];
  function download() {
    const uri=URL.createObjectURL(new Blob(["\uFEFF"+gridCsv(shipping.map(([key,label])=>({key,label})),result.shipments)],
      {type:"text/csv;charset=utf-8"}));
    const anchor=document.createElement("a");
    anchor.href=uri;anchor.download="efe-lot-sevk.csv";anchor.click();
    setTimeout(()=>URL.revokeObjectURL(uri),1000);
  }
  return <details className="rounded border p-2">
    <summary className="cursor-pointer font-medium">Lot izleme ve geri çağırma</summary>
    <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={event=>{
      event.preventDefault();
      query.mutate(Object.fromEntries(new FormData(event.currentTarget)));
    }}>
      <label className="grid gap-1 text-xs">Ürün <select className="h-8 rounded border bg-background" name="product_id" required>
        <option value="">Ürün seçin</option>{products.map(row=><option key={row.id} value={row.id}>{row.code} · {row.product}</option>)}
      </select></label>
      <label className="grid gap-1 text-xs">Lot veya seri<Input name="lot" required maxLength={100} className="h-8"/></label>
      <label className="grid gap-1 text-xs">Yön<select name="direction" className="h-8 rounded border bg-background">
        <option value="forward">İleri · olası sevkler</option><option value="backward">Geri · kaynak lotlar</option>
      </select></label>
      <Button size="sm" disabled={query.isPending}>Bağlı hareketleri bul</Button>
      {result?.shipments.length>0&&<Button size="sm" type="button" variant="outline" onClick={download}>Sevkleri CSV aktar</Button>}
    </form>
    {query.error&&<p role="alert" className="text-destructive">{query.error.message}</p>}
    {result&&<div className="mt-2 grid gap-2">
      <p>{result.product} · {result.lot} · {result.found?`${result.movements.length} hareket`:"Hareket bulunamadı"}</p>
      <p className="text-xs text-muted-foreground">İş emrinin bütün mamul lotları olası kapsamda gösterilir. Kaynağı belirsiz iadesi olan sevklerin net miktarı inceleme gerektirir.</p>
      {result.unresolved_jobs.length>0&&<p role="status">Mamul girişi bulunamayan emirler {result.unresolved_jobs.join(", ")}</p>}
      {result.purchase_sources.length>0&&<><h3 className="font-medium">Alış kaynakları</h3><ResultTable columns={[["document","Alış siparişi"],["supplier","Tedarikçi"],["invoice","Son fatura"]]} rows={result.purchase_sources}/></>}
      {result.quantities.length>0&&<><h3 className="font-medium">Olası kapsamın ürün bazında miktarları</h3>
        <ResultTable columns={[["product","Ürün"],["produced","Mamul girişi"],["physical","Fiziki bakiye"],
          ["quarantined","Bloke bakiye"],["shipped","Brüt sevk"],["returned_verified","Doğrulanmış iade"],
          ["net_verified","Doğrulanmış net sevk"],["unresolved_shipped","Neti belirsiz brüt sevk"],["disposed","Tasfiye"]]}
          rows={result.quantities.map(row=>({...row,id:row.product_id}))}/></>}
      <h3 className="font-medium">Olası sevkler</h3><ResultTable columns={shipping} rows={result.shipments}/>
      <h3 className="font-medium">Bağlı stok hareketleri</h3><ResultTable columns={[...columns,["type","Hareket"]]} rows={result.movements}/>
    </div>}
  </details>;
}
