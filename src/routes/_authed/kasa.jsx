import {useState,useRef} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useMutation,useQuery,useQueryClient} from "@tanstack/react-query";
import {getCash,listCashMovements,transferCashAccounts,reverseCashAccountsTransfer} from "@/lib/server-fns";
import {RecordScreen} from "@/components/erp/RecordScreen";
import {recordScreens} from "@/components/erp/record-screens";
import {useAuth} from "@/lib/AuthContext";
import {permits} from "@/lib/permissions";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

export const Route=createFileRoute("/_authed/kasa")({component:Screen});
const day=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Istanbul"}).format(new Date());
function Screen(){
  const {user}=useAuth();
  return <section className="grid min-w-0 gap-2">
    {permits(user,"cash:write")&&<CashTransfer key={user.id} user={user}/>}
    {permits(user,"cash:write")&&<CashTransferReversal key={user.id+"-reverse"}/>}
    <RecordScreen {...recordScreens.kasa} pageReader={listCashMovements}/>
  </section>;
}

function CashTransfer({user}){
  const cache=useQueryClient();
  const form=useRef(null);
  const [from,setFrom]=useState("");
  const [to,setTo]=useState("");
  const q=useQuery({queryKey:["cash-transfer-accounts",user.company_id,user.id,user.role],
    queryFn:()=>getCash()});
  const mutation=useMutation({mutationFn:data=>transferCashAccounts({data}),
    onSuccess:()=>{
      form.current?.reset();
      setFrom("");setTo("");
      cache.invalidateQueries({predicate:q=>q.queryKey[0]!=="auth"});
    }});
  const accounts=(q.data?.accounts??[]).filter(a=>a.is_active===true&&
    ["cash","bank"].includes(a.kind)&&a.currency==="TRY");
  const source=accounts.find(a=>a.id===from);
  function submit(event){
    event.preventDefault();
    if(mutation.isPending||!from||!to)return;
    const fields=new FormData(event.currentTarget);
    mutation.mutate({from_id:from,to_id:to,movement_date:String(fields.get("date")),
      amount:Number(String(fields.get("amount")).replace(",",".")),
      reference:String(fields.get("reference")),description:String(fields.get("description"))});
  }
  const select="h-8 min-w-40 rounded border bg-background px-2 text-xs";
  const label=a=>a.code+" · "+a.name+" ("+a.gl_code+")";
  return <details className="rounded border p-2 text-sm">
    <summary className="font-medium cursor-pointer">Kasa / banka virmanı</summary>
    <p className="text-xs text-muted-foreground mt-1">Farklı muhasebe kodlu etkin TL hesaplar arasında iki hareket ve tek dengeli yevmiye fişi oluşturur. Döviz, aynı muhasebe kodu ve geçmiş hareketle çakışan tarih kapsam dışıdır.</p>
    {q.isError&&<p role="alert">{q.error.message}</p>}
    <form ref={form} onSubmit={submit} className="flex flex-wrap gap-2 items-end mt-2">
      <label className="grid gap-1 text-xs">Kaynak hesap
        <select required className={select} value={from} onChange={e=>{setFrom(e.target.value);setTo("");}} disabled={mutation.isPending}>
          <option value="">Seçin</option>{accounts.map(a=><option key={a.id} value={a.id}>{label(a)}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-xs">Hedef hesap
        <select required className={select} value={to} onChange={e=>setTo(e.target.value)} disabled={!source||mutation.isPending}>
          <option value="">Seçin</option>{accounts.filter(a=>a.id!==from&&a.gl_code!==source?.gl_code).map(a=><option key={a.id} value={a.id}>{label(a)}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-xs">Tutar TL
        <Input name="amount" className="h-8 w-28" inputMode="decimal" pattern="[0-9]{1,10}([.,][0-9]{1,2})?" required/>
      </label>
      <label className="grid gap-1 text-xs">Tarih
        <Input name="date" type="date" className="h-8" defaultValue={day()} max={day()} required/>
      </label>
      <label className="grid gap-1 text-xs">Tekil referans
        <Input name="reference" className="h-8 w-36" minLength={2} maxLength={80} required/>
      </label>
      <label className="grid gap-1 text-xs">Açıklama
        <Input name="description" className="h-8 w-48" minLength={3} maxLength={240} required/>
      </label>
      <Button size="sm" disabled={!from||!to||mutation.isPending}>{mutation.isPending?"Kaydediliyor…":"Virmanı kaydet"}</Button>
    </form>
    {source&&<p className="text-xs mt-1">Kayıtlı kaynak bakiye: {source.balance.toLocaleString("tr-TR",{minimumFractionDigits:2})} TL. Sunucuda yeniden kontrol edilir.</p>}
    {mutation.isError&&<p role="alert" className="text-destructive mt-1">{mutation.error.message}</p>}
    {mutation.data&&<p role="status" className="mt-1">Virman kaydedildi: {mutation.data.outgoing_no} / {mutation.data.incoming_no} · Fiş {mutation.data.journal_no}</p>}
  </details>;
}

function CashTransferReversal(){
  const cache=useQueryClient();
  const form=useRef(null);
  const mutation=useMutation({mutationFn:data=>reverseCashAccountsTransfer({data}),
    onSuccess:()=>{form.current?.reset();cache.invalidateQueries({predicate:q=>q.queryKey[0]!=="auth"});}});
  function submit(event){
    event.preventDefault();
    if(mutation.isPending)return;
    const data=Object.fromEntries(new FormData(event.currentTarget));
    if(!window.confirm("Gerçekleşmiş geri transferi yeni hareket ve ters fiş ile kaydedilsin mi?"))return;
    mutation.mutate(data);
  }
  return <details className="rounded border p-2 text-sm">
    <summary className="font-medium cursor-pointer">Virman geri dönüş kaydı</summary>
    <p className="text-xs text-muted-foreground">Yalnız gerçekten geri dönen tutar için. Asıl virman korunur; aynı tutarda ters yönlü iki hareket ve yeni fiş oluşturulur. Bankaya talimat gönderilmez.</p>
    <form ref={form} onSubmit={submit} className="flex flex-wrap gap-2 items-end mt-2">
      <label className="grid gap-1 text-xs">Asıl virman referansı<Input name="original_reference" required minLength={2} maxLength={80} className="h-8 w-40"/></label>
      <label className="grid gap-1 text-xs">Geri dönüş referansı<Input name="reference" required minLength={2} maxLength={80} className="h-8 w-40"/></label>
      <label className="grid gap-1 text-xs">Gerçekleşme tarihi<Input name="movement_date" type="date" defaultValue={day()} max={day()} required className="h-8"/></label>
      <label className="grid gap-1 text-xs">Gerekçe<Input name="description" required minLength={5} maxLength={240} className="h-8 w-56"/></label>
      <Button size="sm" disabled={mutation.isPending}>{mutation.isPending?"Kaydediliyor…":"Ters kayıt oluştur"}</Button>
    </form>
    {mutation.error&&<p role="alert" className="text-destructive">{mutation.error.message}</p>}
    {mutation.data&&<p role="status">Ters fiş: {mutation.data.journal_no} · {mutation.data.outgoing_no} / {mutation.data.incoming_no}</p>}
  </details>;
}
