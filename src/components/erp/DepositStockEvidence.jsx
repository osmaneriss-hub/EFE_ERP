import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/lib/AuthContext";
import {getDepositStockEvidence,putDepositStockLink} from "@/lib/deposit-custody-fns";
export default function DepositStockEvidence({partyId,movement,onClose}){
 const {user}=useAuth();
 const q=useQuery({queryKey:["deposit-stock-evidence",user.company_id,user.id,user.role,partyId,movement.id,movement.reversed_by],queryFn:()=>getDepositStockEvidence({data:{party_id:partyId,movement_id:movement.id}})});
 const [form,setForm]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function save(e){e.preventDefault();if(!form||busy)return;setBusy(true);setError("");try{await putDepositStockLink({data:{party_id:partyId,movement_id:movement.id,...form}});await q.refetch();setForm(null);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="border rounded p-2 grid gap-2 text-xs" aria-label="Ambalaj stok kanıtı"><header className="flex justify-between"><strong>{movement.invoice_no} · {movement.name} · {movement.qty} {movement.unit}</strong><Button size="sm" variant="outline" disabled={busy} onClick={onClose}>Kapat</Button></header>
 <p>Yalnız aynı kesin faturadaki ayrı ambalaj satırının tam, kullanılmamış doğrudan stok çıkışı eşleştirilir. Stok veya mali kayıt oluşturulmaz; eşleştirme fiziksel teslimin bağımsız kanıtı değildir.</p>
 {q.isPending&&<p>Yükleniyor…</p>}{q.error&&<p role="alert">{q.error.message}</p>}
 {q.data?.link&&<div className="border p-2"><strong>{q.data.reversed?"Tarihsel bağ · emanet ters kaydedildi":"Kaydedilmiş stok bağlantısı"}</strong><p>{q.data.link.doc_no} · Satır {q.data.link.invoice_line_index+1} · {q.data.link.warehouse_name} / {q.data.link.location_code} · Lot {q.data.link.lot_no} · {q.data.link.qty} {q.data.link.unit}</p><p>Stok kimliği: {q.data.link.stock_id} · {q.data.link.reason}</p><p>Kaynak belgenin sonraki iptali/muhasebe mutabakatı ayrıca incelenmelidir.</p></div>}
 {q.data&&!q.data.link&&!q.data.candidates.length&&<p>{q.data.reversed?"Düzeltilen emanet hareketine yeni bağlantı eklenmez.":"Bu kapsamda doğrulanabilir doğrudan stok çıkışı bulunamadı."}</p>}
 {!!q.data?.candidates.length&&<div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-muted"><tr>{["Tarih","Fatura satırı","Depo","Raf","Lot","Miktar","Stok kimliği","İşlem"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{q.data.candidates.map(s=><tr className="border-b" key={s.stock_id}><td>{s.movement_date}</td><td>{s.invoice_line_index+1}</td><td>{s.warehouse_name}</td><td>{s.location_code}</td><td>{s.lot_no}</td><td>{s.qty}</td><td>{s.stock_id}</td><td><Button size="sm" disabled={busy||!!form} onClick={()=>{setError("");setForm({stock_id:s.stock_id,reason:"",request_id:crypto.randomUUID()});}}>Bağla</Button></td></tr>)}</tbody></table></div>}
 {form&&<form onSubmit={save} className="flex flex-wrap items-end gap-2"><label>Seçili stok kimliği {form.stock_id} · Gerekçe <input className="border bg-card p-1" required minLength={5} maxLength={240} disabled={busy} value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/></label><Button type="submit" size="sm" disabled={busy}>Bağlantıyı kaydet</Button><Button type="button" size="sm" variant="outline" disabled={busy} onClick={()=>setForm(null)}>Vazgeç</Button></form>}{error&&<p role="alert">{error}</p>}</section>;
}
