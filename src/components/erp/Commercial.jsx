import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RecordScreen } from "./RecordScreen";
import { ResultTable } from "./FinanceReports";
import { ReferenceSelect } from "@/components/EntityFormDialog";
import {useAuth} from "@/lib/AuthContext";
import { formatTRY } from "@/lib/format";
import * as rpc from "@/lib/commercial-fns";
const field=(name,label,type="text")=>({name,label,type,required:true});
const ref=(name,label,entity)=>({...field(name,label,"select"),entity});
const customerReference={...ref("party_id","Müşteri","Party"),accept:row=>row.is_active && row.party_type!=="supplier"};
const productReference={...ref("product_id","Ürün","Product"),accept:row=>row.is_active};
const columns=(...items)=>items.map(([key,label,money])=>({key,label,money}));
const action=(label,fn,fields,when,extra={})=>({label,fields,when,run:(row,data)=>fn({data:{...data,...(row?{id:row.id}:{}),...extra}})});

export function CrmScreen() {
  return <div className="grid gap-6"><RecordScreen title="Satış fırsatları" entity="Opportunity" pageReader={rpc.opportunities} writePermission="crm:write"
    columns={columns(["name","Fırsat"],["party_name","Cari"],["estimated_amount","Tahmin",true],["due_date","Termin"],["status","Durum"],["quote_no","Teklif"],["order_no","Sipariş"])}
    create={action("Fırsat aç",rpc.addOpportunity,[ref("party_id","Müşteri","Party"),field("name","Fırsat"),field("estimated_amount","Tahmin","number"),field("due_date","Termin","date")])}
    actions={[
      {...action("Teklif bağla",rpc.changeOpportunity,[ref("quote_id","Teklif","Quote")],r=>r.status==="qualified",{action:"link"}),permission:"quotes:write"},
      {...action("Kazanıldı",rpc.changeOpportunity,null,r=>r.status==="quoted",{action:"won"}),confirm:true},
      action("Kaybedildi",rpc.changeOpportunity,[field("reason","Neden")],r=>["qualified","quoted"].includes(r.status),{action:"lost"}),
    ]} />
    <RecordScreen title="Müşteri ziyaretleri" read={rpc.customerVisits} writePermission="crm:write"
      columns={columns(["party_name","Müşteri"],["subject","Konu"],["planned_date","Planlanan tarih"],
        ["visited_on","Gerçekleşen tarih"],["status","Durum"],["result","Sonuç"])}
      create={action("Ziyaret planla",rpc.addCustomerVisit,[ref("party_id","Müşteri","Party"),
        field("subject","Konu"),field("planned_date","Ziyaret tarihi","date")])}
      actions={[
        {label:"Takip görevi aç",when:row=>row.status!=="cancelled",fields:[
          field("subject","Görev başlığı"),field("due_date","Son tarih","date"),
          {...field("priority","Öncelik","select"),options:[{value:"normal",label:"Normal"},{value:"high",label:"Yüksek"},{value:"low",label:"Düşük"}]},
          {...field("assignee","Sorumlu","select"),options:[{value:"visit_owner",label:"Ziyaret sorumlusu"},{value:"self",label:"Kendim"}]},
        ],run:(row,data)=>rpc.addCustomerTask({data:{visit_id:row.id,...data}})},
        action("Ziyareti tamamla",rpc.changeCustomerVisit,[field("visited_on","Gerçekleşen tarih","date"),
          field("result","Ziyaret sonucu")],row=>row.status==="visit_planned",{decision:"complete"}),
        action("Ziyareti iptal et",rpc.changeCustomerVisit,[field("result","İptal gerekçesi")],
          row=>row.status==="visit_planned",{decision:"cancel"}),
      ]}/>
    <RecordScreen title="CRM takip görevleri" read={rpc.customerTasks} writePermission="crm:write"
      columns={columns(["party_name","Müşteri"],["visit_subject","Kaynak ziyaret"],["subject","Görev"],
        ["owner_name","Sorumlu"],["priority_label","Öncelik"],["due_date","Son tarih"],["overdue","Gecikti"],["status","Durum"],["result","Sonuç"])}
      actions={[
        action("Görevi tamamla",rpc.changeCustomerTask,[field("result","Sonuç")],row=>row.status==="task_open",{decision:"complete"}),
        action("Görevi iptal et",rpc.changeCustomerTask,[field("result","İptal gerekçesi")],row=>row.status==="task_open",{decision:"cancel"}),
      ]}/>
    </div>;
}

export function ProjectScreen() {
  const projects=useQuery({queryKey:["projects-options"],queryFn:()=>rpc.projects()});
  return <div className="grid gap-10">
    <RecordScreen title="Projeler" read={rpc.projects} writePermission="projects:write"
      columns={columns(["code","Kod"],["name","Proje"],["party_name","Müşteri"],["contract_amount","Sözleşme",true],["certified_amount","Onaylanan",true],["expense_total","Kaydedilen gider",true],["billed_amount","Faturalanan net",true],["collected_amount","Tahsil edilen",true])}
      create={action("Proje oluştur",rpc.addProject,[ref("party_id","Müşteri","Party"),field("name","Proje adı"),field("code","Kod"),field("contract_amount","Sözleşme tutarı","number")])}/>
    <RecordScreen title="Hakedişler" read={rpc.progressRows} writePermission="projects:write"
      columns={columns(["project_name","Proje"],["reference","Referans"],["date","Tarih"],["amount","KDV hariç tutar",true],["status","Durum"],["invoice_no","Fatura"])}
      create={action("Hakediş sun",rpc.addProgress,[{...field("project_id","Proje","select"),options:(projects.data??[]).map(p=>({value:p.id,label:p.name}))},field("reference","Referans"),field("date","Tarih","date"),field("amount","KDV hariç tutar","number"),field("description","Açıklama")])}
      actions={[{...action("Onayla",rpc.approveProgress,null,r=>r.status==="pending"),permission:"projects:approve",confirm:true},
      {...action("Hizmet faturası oluştur",rpc.billProgress,[field("acceptance_date","İşverenin kabul tarihi","date"),
        field("acceptance_reference","Kabul belgesi referansı"),field("vat_rate","KDV oranı","number"),
        {...field("ordinary_vat","KDV uygulaması","select"),options:[{value:"confirmed",label:"Genel KDV usulü teyit edildi"}]}],
        r=>r.status==="certified"),permission:"invoices:post"}]} />
  </div>;
}

export function DealerAdmin() {
  const people=useQuery({queryKey:["dealer-users"],queryFn:()=>rpc.dealerUsers()});
  const [linkedParty,setLinkedParty]=useState("");
  const [pricedParty,setPricedParty]=useState("");
  const [pricedProduct,setPricedProduct]=useState("");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event,fn) {
    event.preventDefault();
    setBusy(true);
    try { const data=Object.fromEntries(new FormData(event.currentTarget));
      if("unit_price" in data) data.unit_price=Number(data.unit_price);
      await fn({data}); setStatus("Kaydedildi."); await people.refetch();
    } catch(error) {setStatus(error.message);}
    finally {setBusy(false);}
  }
  return <section className="grid max-w-xl gap-6">
    <h1 className="text-xl font-semibold">Bayi hesabı ve fiyatlandırma</h1>
    <form className="grid gap-3 rounded border p-4" onSubmit={e=>submit(e,rpc.configureDealer)}>
      <label>Bayi kullanıcısı <select className="block w-full rounded border p-2" name="user_id" required><option value="">Seçin</option>{(people.data??[]).map(p=><option key={p.id} value={p.id}>{p.full_name}</option>)}</select></label>
      <div><label htmlFor="linked-dealer-party">Bayi carisi</label><ReferenceSelect id="linked-dealer-party" field={customerReference} name="party_id" value={linkedParty} onChange={setLinkedParty}/></div>
      <Button disabled={busy}>Hesabı cariye bağla</Button>
    </form>
    <form className="grid gap-3 rounded border p-4" onSubmit={e=>submit(e,rpc.saveDealerPrice)}>
      <div><label htmlFor="priced-dealer-party">Bayi carisi</label><ReferenceSelect id="priced-dealer-party" field={customerReference} name="party_id" value={pricedParty} onChange={setPricedParty}/></div>
      <div><label htmlFor="priced-dealer-product">Ürün</label><ReferenceSelect id="priced-dealer-product" field={productReference} name="product_id" value={pricedProduct} onChange={setPricedProduct}/></div>
      <label>KDV hariç fiyat<Input name="unit_price" type="number" min="0" step="0.01" required /></label>
      <Button disabled={busy}>Bayi fiyatını kaydet</Button>
    </form>
    {(status||people.error)&&<p role="status">{status||people.error.message}</p>}
  </section>;
}

export function CartScreen({pos=false,session,refreshSession}) {
  const {user}=useAuth();
  const [selectedOrder,setSelectedOrder]=useState("");
  const documents=useQuery({queryKey:["dealer-documents",user.company_id,user.id,selectedOrder],enabled:!pos&&Boolean(selectedOrder),
    queryFn:()=>rpc.dealerDocuments({data:{id:selectedOrder}})});
  const [historyPage,setHistoryPage]=useState({search:"",offset:0});
  const history=useQuery({queryKey:["dealer-orders",user.company_id,user.id,historyPage],queryFn:()=>rpc.dealerOrderHistory({data:historyPage}),enabled:!pos});
  const dealer=useQuery({queryKey:["dealer-home",user.company_id,user.id],queryFn:()=>rpc.dealerHome({data:{summary:true}}),enabled:!pos});
  const [party,setParty]=useState("");
  const [query,setQuery]=useState("");
  const [criteria,setCriteria]=useState({search:"",offset:0});
  const products=useQuery({queryKey:["cart-products",user.company_id,user.id,pos,criteria],
    queryFn:()=>(pos?rpc.posProducts:rpc.dealerProducts)({data:criteria})});
  const [cart,setCart]=useState({});
  const [cash,setCash]=useState("0");
  const [card,setCard]=useState("0");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);

  const items=Object.values(cart);
  async function submit() {
    setBusy(true);
    setStatus("");
    try {
      const lines=items.map(p=>({product_id:p.id,qty:p.qty,expected_price:p.unit_price}));
      const result=session?await rpc.postPosCheckout({data:{session_id:session.id,party_id:party,lines,cash:Number(cash),card:Number(card)}})
        :pos?await rpc.submitPosOrder({data:{party_id:party,lines}}):await rpc.submitDealerOrder({data:lines});
      setCart({});
      setStatus((session?"POS satışı kaydedildi · ":"Sipariş kaydedildi · ")+result.doc_no);
      if(session){setCash("0");setCard("0");await refreshSession();}
      if(!pos) {setHistoryPage({search:"",offset:0});await Promise.all([dealer.refetch(),history.refetch()]);}
    } catch(e) {setStatus(e.message);}
    finally {setBusy(false);}
  }
  return <section className="grid gap-5">
    <header><h1 className="text-2xl font-bold">{pos?"Tezgâh sipariş ekranı":"Bayi sipariş portalı"}</h1>
      {!pos&&dealer.data&&<><p>{dealer.data.party}</p>
        <dl className="grid gap-2 sm:grid-cols-4">{[["Cari kredi limiti",dealer.data.credit.limit],["Kalan limit",dealer.data.credit.available],
          ["Açık sipariş",dealer.data.credit.orders],["Açık fatura",dealer.data.credit.invoices]].map(([title,amount])=>
          <div className="rounded border p-2" key={title}><dt>{title}</dt><dd className="font-semibold">{amount===null?"Limit tanımlı değil":formatTRY(amount)}</dd></div>)}</dl></>}
      {pos&&<p>{session?"Nakit ve kart tutarları yerel ödeme kaydı olarak işlenir.":"Kasa kapalıyken iç sipariş oluşturabilirsiniz."}</p>}</header>
    {pos&&<div><label htmlFor="pos-party">Müşteri</label><ReferenceSelect id="pos-party" field={customerReference}
      value={party} onChange={value=>{setParty(value);setCart({});}}/></div>}
    <form className="flex gap-2" onSubmit={event=>{
      event.preventDefault();
      setCriteria({search:query,offset:0});
    }}>
      <Input aria-label="Ürün adı, kodu veya barkodu" placeholder="Ürün adı, kodu veya barkodu" maxLength={160}
        value={query} onChange={event=>setQuery(event.target.value)}/>
      <Button type="submit" variant="outline">Ürün ara</Button>
    </form>
    {products.error&&<p role="alert">{products.error.message}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {(products.data?.rows??[]).map(p=><article className="grid gap-2 rounded border p-4" key={p.id}>
        <div className="font-semibold">{p.name}</div><span>{p.code} · {formatTRY(p.unit_price)} + KDV</span>
        <Button className={pos?"min-h-14":""} disabled={busy} onClick={()=>setCart(c=>({...c,[p.id]:{...p,qty:(c[p.id]?.qty??0)+1}}))}>Sepete ekle</Button>
      </article>)}
    </div>
    <nav aria-label="Ürün sayfaları" className="flex items-center gap-2">
      <Button variant="outline" disabled={!criteria.offset||products.isFetching}
        onClick={()=>setCriteria({...criteria,offset:Math.max(0,criteria.offset-48)})}>Önceki</Button>
      <span role="status">Sayfa {Math.floor(criteria.offset/48)+1}</span>
      <Button variant="outline" disabled={products.data?.next==null||products.isFetching}
        onClick={()=>setCriteria({...criteria,offset:products.data.next})}>Sonraki</Button>
    </nav>
    <div className="grid gap-3 border-t pt-3"><h2 className="font-semibold">Sepet</h2>
      {items.map(p=><div className="flex flex-wrap items-center gap-3" key={p.id}><span>{p.name}</span>
        <Input aria-label={p.name+" miktar"} className="w-24" type="number" min="0.001" step="0.001" value={p.qty} onChange={e=>setCart(c=>({...c,[p.id]:{...p,qty:Number(e.target.value)}}))}/>
        <Button variant="outline" onClick={()=>setCart(c=>Object.fromEntries(Object.entries(c).filter(([key])=>key!==p.id)))}>Çıkar</Button></div>)}
      {session&&<div className="flex flex-wrap gap-2">
        <label>Nakit ödeme<Input value={cash} onChange={event=>setCash(event.target.value)} type="number" min="0" step=".01"/></label>
        <label>Kart ödeme<Input value={card} onChange={event=>setCard(event.target.value)} type="number" min="0" step=".01"/></label>
      </div>}
      <Button className="justify-self-start" onClick={submit} disabled={busy||!items.length||items.some(p=>p.qty<=0)||(pos&&!party)}>{session?"POS satışını kaydet":"Sipariş oluştur"}</Button></div>
    {(status||dealer.error)&&<p role="status">{status||dealer.error.message}</p>}
    {!pos&&<section className="grid gap-2"><h2 className="font-semibold">Sipariş geçmişim</h2>
      <form className="flex gap-2" onSubmit={event=>{event.preventDefault();setHistoryPage({search:new FormData(event.currentTarget).get("number").trim(),offset:0});}}>
        <Input name="number" aria-label="Sipariş numarası" placeholder="Tam sipariş numarası" maxLength={160}/>
        <Button>Ara</Button><Button type="reset" variant="outline" onClick={()=>setHistoryPage({search:"",offset:0})}>Tümü</Button>
      </form>
      {history.data?.rows.length>0&&<label>Sevk ve fatura belgeleri<select aria-label="Belgeleri gösterilecek sipariş" className="block border rounded p-1" value={selectedOrder}
        onChange={event=>setSelectedOrder(event.target.value)}><option value="">Sipariş seçin</option>
        {selectedOrder&&!history.data.rows.some(row=>row.id===selectedOrder)&&<option value={selectedOrder}>{documents.data?.order_no??"Seçili sipariş"}</option>}
        {history.data.rows.map(row=><option key={row.id} value={row.id}>{row.doc_no}</option>)}</select></label>}
      {documents.data&&<div><h3>{documents.data.order_no} · Sevk ve fatura belgeleri</h3>
        <ResultTable columns={[["doc_no","İrsaliye"],["date","Sevk tarihi"],["qty","Miktar"]]} rows={documents.data.deliveries}/>
        <ResultTable columns={[["doc_no","Fatura"],["date","Tarih"],["gross","Brüt",true],["status","Durum"]]} rows={documents.data.invoices}/></div>}
      {documents.error&&<p role="alert">{documents.error.message}</p>}
      {history.error&&<p role="alert">{history.error.message}</p>}
      {history.data&&<><ResultTable columns={[["doc_no","Sipariş"],["order_date","Tarih"],["status","Durum"],["total_gross","Brüt",true]]} rows={history.data.rows}/>
        <nav className="flex items-center gap-2" aria-label="Bayi sipariş sayfaları">
          <Button variant="outline" disabled={!history.data.start} onClick={()=>setHistoryPage({...historyPage,offset:history.data.start-history.data.size})}>Önceki</Button>
          <span>{history.data.total?history.data.start+1:0}–{history.data.start+history.data.rows.length} / {history.data.total}</span>
          <Button variant="outline" disabled={history.data.start+history.data.size>=history.data.total} onClick={()=>setHistoryPage({...historyPage,offset:history.data.start+history.data.size})}>Sonraki</Button>
          <Button variant="outline" disabled={history.data.start+history.data.size>=history.data.total} onClick={()=>setHistoryPage({...historyPage,offset:(Math.ceil(history.data.total/history.data.size)-1)*history.data.size})}>Son</Button>
        </nav></>}
    </section>}
  </section>;
}
