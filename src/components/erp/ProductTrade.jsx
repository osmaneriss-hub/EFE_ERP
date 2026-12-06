import {useState} from 'react';
import {packageVolumeLitres} from '@/lib/product-physical';
import {useAuth} from '@/lib/AuthContext';
import ProductInventoryPanel from './ProductInventoryPanel';
import ProductLinksPanel from './ProductLinksPanel';
import ProductCompositionPanel from './ProductCompositionPanel';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Button} from '@/components/ui/button';
import EntityFormDialog from '@/components/EntityFormDialog';
import {getProductTrade,putProductTrade,quoteProductPrice} from '@/lib/product-trade-fns';
const labels={unit:'Birim dönüşümleri',barcode:'Alternatif barkodlar',price:'Fiyat / iskonto listeleri',movement:'Stok hareketleri'};
const active={name:'is_active',label:'Durum',type:'boolean',options:[{value:'true',label:'Etkin'},{value:'false',label:'Pasif'}]};
const field=(name,label,type='text',extra={})=>({name,label,type,required:true,...extra});
const select=(name,label,options)=>field(name,label,'select',{options,required:false,clearable:true});
const format=(value)=>Number(value).toLocaleString('tr-TR',{maximumFractionDigits:6});
const physicalColumns=[['width_mm','En (mm)'],['length_mm','Boy (mm)'],['height_mm','Yükseklik (mm)'],['gross_weight_g','Brüt (g)'],['net_weight_g','Net (g)'],['content_ml','İçerik (ml)']];
export default function ProductTrade({row,sections,standalone=false}){
  const [tab,setTab]=useState(sections?.[0]??'unit'),[edit,setEdit]=useState(null),[result,setResult]=useState(null);
  const [offset,setOffset]=useState(0);
  const cache=useQueryClient();
  const {user}=useAuth();
  const scope=['product-trade',user?.company_id,user?.id,user?.role,row.id];
  const query=useQuery({queryKey:[...scope,offset],queryFn:()=>getProductTrade({data:{product_id:row.id,offset}}),enabled:Boolean(user)});
  if(query.isPending)return <p className="p-2 text-xs">Ticari kart yükleniyor…</p>;
  if(query.error)return <p role="alert" className="p-2 text-destructive">{query.error.message}</p>;
  const {product,units,barcodes,prices,parties,movements,movementCount,movementOffset,movementSize,movementBalance}=query.data;
  const unitName=id=>units.find(u=>u.id===id)?.unit??product.unit;
  const unitOptions=units.map(u=>({value:u.id,label:`${u.unit} = ${u.factor} ${product.unit}`,active:u.is_active}));
  const partyOptions=parties.map(p=>({value:p.id,label:p.name}));
  const currencies=['TRY','USD','EUR','GBP'].map(x=>({value:x,label:x}));
  const rows={unit:units.map(u=>({...u,volume_l:packageVolumeLitres(u),contained_name:u.contained_count==null?'—':u.contained_unit_id?(units.find(x=>x.id===u.contained_unit_id)?.unit??'Kayıp birim'):product.unit})),barcode:barcodes,price:prices,movement:movements}[tab];
  const columns={unit:[['unit','Birim'],['factor','Temel birim katsayısı'],['contained_name','İç birim'],['contained_count','İç adet'],...physicalColumns,['volume_l','Dış hacim (L)'],['packaging_type','Ambalaj']],barcode:[['barcode','Barkod'],['unit_id','Birim']],price:[['name','Liste'],['party_name','Müşteri'],['unit_id','Birim'],['currency','Döviz'],['valid_from','Başlangıç'],['valid_to','Bitiş'],['min_qty','Alt miktar'],['unit_price','Birim fiyat'],['discount_rate','İskonto %']],movement:[['movement_date','Tarih'],['warehouse_name','Depo'],['lot_no','Lot'],['movement_type','Tür'],['doc_no','Belge'],['qty','Miktar'],['unit_cost','Birim maliyet']]}[tab];
  const fields={unit:[field('unit','Alternatif birim'),field('factor','1 alternatif birimdeki temel miktar','number'),select('contained_unit_id','İç birim (boş = temel)',unitOptions.filter(u=>u.active&&u.value!==edit?.row?.id)),field('contained_count','İç adet (boş = bağımsız birim)','number',{required:false,clearable:true}),...physicalColumns.map(([key,label])=>field(key,label,'number',{required:false,clearable:true})),field('packaging_type','Ambalaj tipi','text',{required:false,clearable:true}),active],barcode:[field('barcode','Barkod'),select('unit_id','Birim (boş = temel)',unitOptions),active],price:[field('name','Liste adı'),select('party_id','Müşteri (boş = genel)',partyOptions),select('unit_id','Birim (boş = temel)',unitOptions),field('currency','Para birimi','select',{options:currencies}),field('valid_from','Başlangıç','date'),field('valid_to','Bitiş','date'),field('min_qty','Asgari miktar','number'),field('unit_price','KDV hariç birim fiyat','number'),field('discount_rate','İskonto (%)','number'),active],preview:[select('party_id','Müşteri (boş = genel)',partyOptions),select('unit_id','Birim (boş = temel)',unitOptions),field('currency','Para birimi','select',{options:currencies}),field('date','Fiyat tarihi','date'),field('qty','Miktar','number')]};
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
  const defaults={unit:{factor:1,is_active:true},barcode:{unit_id:'',is_active:true},price:{unit_id:'',party_id:'',currency:'TRY',valid_from:today,valid_to:'2099-12-31',min_qty:1,discount_rate:0,is_active:true},preview:{unit_id:'',party_id:'',currency:'TRY',date:today,qty:1}};
  return <div className="rounded border bg-card text-xs">
    <div className="flex flex-wrap items-center gap-2 border-b bg-secondary px-2 py-1.5"><strong>Ticari ürün kartı · {product.code} — {product.name}</strong><span className="ml-auto">Temel: {product.unit} · Ana barkod: {product.barcode||'—'}</span></div>
    <div className="flex flex-wrap items-center gap-1 border-b p-1.5" role="tablist" aria-label="Ticari ürün kartı">{Object.entries(labels).filter(([key])=>!sections||sections.includes(key)).map(([key,label])=><Button key={key} role="tab" aria-selected={tab===key} variant={tab===key?'default':'ghost'} size="sm" onClick={()=>setTab(key)}>{label} ({({unit:units,barcode:barcodes,price:prices,movement:{length:movementCount}})[key].length})</Button>)}
      <span className="ml-auto"/>{tab!=='movement'&&<Button size="sm" variant="outline" disabled={!product.is_active} onClick={()=>setEdit({kind:tab})}>Yeni tanım</Button>}{(!standalone||tab==='price')&&<Button size="sm" variant="outline" disabled={!product.is_active} onClick={()=>setEdit({kind:'preview'})}>Fiyat simülasyonu</Button>}</div>
    <div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-muted"><tr>{columns.map(([key,label])=><th key={key} className="whitespace-nowrap border-b px-2 py-1.5">{label}</th>)}{tab!=='movement'&&<><th className="border-b px-2">Durum</th><th className="border-b px-2">İşlem</th></>}</tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-b odd:bg-secondary/20">{columns.map(([key])=><td key={key} className="whitespace-nowrap px-2 py-1">{key==='unit_id'?unitName(r[key]):typeof r[key]==='number'?format(r[key]):r[key]??'—'}</td>)}{tab!=='movement'&&<><td className="px-2">{r.is_active?'Etkin':'Pasif'}</td><td className="px-2"><Button size="sm" variant="ghost" onClick={()=>setEdit({kind:tab,row:r})}>Düzenle</Button></td></>}</tr>)}</tbody></table>{!rows.length&&<p className="px-2 py-2 text-muted-foreground">Henüz tanım yok.</p>}</div>
    {tab==='movement'&&<nav className="flex flex-wrap items-center gap-2 px-2 py-1" aria-label="Stok hareketi sayfaları">
      <Button size="sm" variant="outline" disabled={!movementOffset||query.isFetching} onClick={()=>setOffset(movementOffset-movementSize)}>Önceki</Button>
      <span>{movementCount?movementOffset+1:0}–{movementOffset+movements.length} / {movementCount} hareket</span>
      <Button size="sm" variant="outline" disabled={movementOffset+movementSize>=movementCount||query.isFetching} onClick={()=>setOffset(movementOffset+movementSize)}>Sonraki</Button>
      <Button size="sm" variant="outline" disabled={movementOffset+movementSize>=movementCount||query.isFetching} onClick={()=>setOffset((Math.ceil(movementCount/movementSize)-1)*movementSize)}>Son</Button>
      <span>Hareket bakiyesi: {format(movementBalance)} {product.unit}</span>
    </nav>}
    {result&&<div className="grid gap-1 border-t bg-secondary/40 p-2"><div className="flex items-center justify-between"><strong>Fiyat simülasyonu sonucu</strong><Button size="sm" variant="ghost" onClick={()=>setResult(null)}>Kapat</Button></div><span>Temel miktar: {format(result.base_qty)} {product.unit}</span>{result.price?<div className="grid gap-1 sm:grid-cols-3"><span>Liste: {result.price.name}</span><span>Fiyat: {format(result.price.unit_price)} {result.price.currency}</span><span>İskonto: %{format(result.price.discount_rate)}</span><span>Matrah: {format(result.price.net)}</span><span>KDV: {format(result.price.vat)}</span><strong>Toplam: {format(result.price.gross)} {result.price.currency}</strong></div>:<span>Uygun etkin fiyat bulunamadı.</span>}</div>}
    {!standalone&&<><div className="border-t px-2 py-1.5"><strong>Fiziksel özellikler · temel birim</strong><dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2 xl:grid-cols-4">{[['En (mm)',row.width_mm],['Boy (mm)',row.length_mm],['Yükseklik (mm)',row.height_mm],['Brüt ağırlık (g)',row.gross_weight_g],['Net ağırlık (g)',row.net_weight_g],['Net içerik (ml)',row.content_ml],['Dış ölçü hacmi (L)',packageVolumeLitres(row)],['Ambalaj',row.packaging_type]].map(([label,value])=><div key={label} className="flex justify-between gap-2 border-b"><dt>{label}</dt><dd>{value==null||value===''?'—':typeof value==='number'?value.toLocaleString('tr-TR',{maximumFractionDigits:6}):value}</dd></div>)}</dl></div>
    <ProductInventoryPanel key={JSON.stringify(scope)} productId={product.id}/>
    <ProductLinksPanel key={JSON.stringify([...scope,"links"])} productId={product.id}/>
    <ProductCompositionPanel key={JSON.stringify([...scope,"composition"])} productId={product.id}/></>}
    <p className="border-t px-2 py-1.5 text-muted-foreground">İç adet tanımlanırsa ambalaj zinciri temel çevrim katsayısıyla tam uyuşmalıdır (ör. paket 6 adet, koli 4 paket, palet 20 koli). İç adet boşsa bağımsız birimdir. Fiziksel ölçüler otomatik türetilmez; mevcut barkod, fiyat ve stok çevrimi korunur.</p>
    <p className="border-t px-2 py-1.5 text-muted-foreground">Fiyat simülasyonu bilgilendirme amaçlıdır. Sipariş, fatura, stok ve muhasebe kayıtlarına otomatik uygulanmaz.</p>
    {edit&&<EntityFormDialog open onOpenChange={v=>{if(!v)setEdit(null);}} title={edit.kind==='preview'?'Fiyat simülasyonu':labels[edit.kind]} fields={fields[edit.kind]} initial={edit.row??defaults[edit.kind]} submitLabel={edit.kind==='preview'?'Hesapla':'Kaydet'} onSubmit={async data=>{
      if(edit.kind==='preview'){setResult(await quoteProductPrice({data:{product_id:product.id,...data}}));return;}
      await putProductTrade({data:{product_id:product.id,id:edit.row?.id,kind:edit.kind,data}});setResult(null);await cache.invalidateQueries({queryKey:scope});await cache.invalidateQueries({predicate:q=>['customer-prices','customer-price-units','sales-unit-options','sales-price','card-audit','purchase-grid'].includes(q.queryKey[0])});
    }}/>}
  </div>;
}
