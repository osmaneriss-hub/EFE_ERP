import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecordScreen } from "./RecordScreen";
import TradePicker from "@/components/TradePicker";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import { marketplaceHistory,marketplaceImport,marketplaceCustomerPicker } from "@/lib/marketplace-fns";

export function Marketplace(){
  const {user}=useAuth();
  const cache=useQueryClient();
  const [party,setParty]=useState(null);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const file=data.get("file");
    if(!file?.size||file.size>100000){setMessage("100 KB veya daha küçük JSON dosyası seçin.");return;}
    setBusy(true);
    try {
      const lines=JSON.parse(await file.text());
      if(!Array.isArray(lines)) throw new Error("Dosyada ürün satırı dizisi gerekli.");
      const result=await marketplaceImport({data:{channel:data.get("channel"),external_ref:data.get("external_ref"),party_id:party?.id,lines}});
      setMessage(result.doc_no+(result.replay?" · Önceden alınmış":" · Sipariş oluşturuldu"));
      await cache.invalidateQueries({queryKey:["purchase-grid"]});
    }catch(error){setMessage(error.message);}
    finally{setBusy(false);}
  }
  return <section className="grid gap-5">
    <h1 className="text-xl font-semibold">Pazaryeri siparişi içe aktar</h1>
    <p>Harici platformdan alınan sipariş satırlarını iç siparişe aktarır. Ödeme durumu veya kanal senkronizasyonu yapmaz.</p>
    {permits(user,"marketplace:import")&&<form className="grid max-w-xl gap-3 rounded border p-4" onSubmit={submit}>
      <label>Kanal<Input name="channel" maxLength={40} required /></label>
      <label>Harici sipariş referansı<Input name="external_ref" maxLength={80} required /></label>
      <TradePicker entity="Party" reader={marketplaceCustomerPicker} value={party?.id??""}
        selectedLabel={party?.label} onChange={setParty}/>
      <label>JSON dosyası <Input name="file" type="file" accept=".json,application/json" required /></label>
      <small>Her satırda product_code, qty ve KDV hariç unit_price alanı gerekir.</small>
      <Button className="justify-self-start" disabled={busy}>İç sipariş oluştur</Button>
    </form>}
    {message&&<p role="status">{message}</p>}
    <RecordScreen title="Pazaryeri aktarım geçmişi" entity="MarketplaceOrder" pageReader={marketplaceHistory} readonly
      columns={[["channel","Kanal"],["external_ref","Harici referans"],["order_no","İç sipariş"],["status","Aktarımda sipariş durumu"]]
        .map(([key,label])=>({key,label}))}/>
  </section>;
}
