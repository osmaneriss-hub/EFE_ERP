import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStockSerialHistory } from "@/lib/server-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReferenceSelect } from "@/components/EntityFormDialog";

const types = {
  goods_receipt:"Mal kabul", production_receipt:"Mamul girişi", production_issue:"Üretim sarfı",
  sale_issue:"Sevk / satış çıkışı", transfer_out:"Transfer çıkışı", transfer_in:"Transfer girişi",
  customer_return_in:"Müşteri iadesi / iptal", purchase_return_out:"Tedarikçiye iade",
  sales_return_reversal_out:"Müşteri iadesi ters kaydı", count_gain:"Sayım fazlası",
  count_loss:"Sayım eksiği", scrap:"Fire", expiry_destroy:"SKT imha",
};

export default function StockSerialHistory() {
  const [product, setProduct] = useState("");
  const [search, setSearch] = useState(null);
  const history = useQuery({
    queryKey:["serial-history",search], enabled:!!search,
    queryFn:()=>getStockSerialHistory({data:search}), staleTime:0,
  });
  const rows = history.data ?? [];
  return <section className="grid gap-2 rounded border bg-card p-3">
    <h2 className="font-semibold">Seri numarası hareket geçmişi</h2>
    <form className="flex flex-wrap items-end gap-2" onSubmit={event=>{
      event.preventDefault();
      const serial_no = new FormData(event.currentTarget).get("serial").trim();
      if (!serial_no) return;
      const next = {product_id:product,serial_no};
      if (search?.product_id===product && search.serial_no===serial_no) void history.refetch();
      else setSearch(next);
    }}>
      <div className="min-w-56 text-sm"><label htmlFor="serial-product">Ürün</label>
        <ReferenceSelect id="serial-product" field={{entity:"Product",label:"Ürün",required:true,includeInactive:true}}
          value={product} onChange={setProduct}/></div>
      <label className="text-sm">Seri numarası<Input name="serial" required maxLength={55}/></label>
      <Button type="submit" disabled={!product||history.isFetching}>Ara</Button>
    </form>
    {history.error&&<p role="alert">{history.error.message}</p>}
    {history.isSuccess && (rows.length ? <div className="overflow-auto">
      <p className="mb-1 text-sm">{rows[0].product} · {rows[0].serial_no} · {rows[0].qty>0 ? "Stokta" : "Stok dışında"}</p>
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead><tr className="border-b"><th>Tarih</th><th>Hareket</th><th>Belge</th><th>Depo</th><th>Raf</th><th>Kaynak lot</th><th>Miktar</th></tr></thead>
        <tbody>{rows.map(r=><tr key={r.id} className="border-b">
          <td>{r.date}</td><td>{types[r.type]??r.type}</td><td>{r.document}</td><td>{r.warehouse}</td>
          <td>{r.location??"—"}</td><td>{r.source_lot??"—"}</td><td>{r.qty}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p role="status">Bu ürün ve seri için hareket bulunamadı.</p>)}
  </section>;
}
