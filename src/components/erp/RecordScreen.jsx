import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import EntityFormDialog from "@/components/EntityFormDialog";
import { formatTRY, METHOD_LABEL } from "@/lib/format";
import DocumentDetails from "@/components/erp/DocumentDetails";
import RelatedRecords from "@/components/erp/RelatedRecords";
import DepositCustodyPanel from "@/components/erp/DepositCustodyPanel";
import SupplierPayables from "@/components/erp/SupplierPayables";
import CustomerReceivables from "@/components/erp/CustomerReceivables";
import CustomerStatement from "@/components/erp/CustomerStatement";
import CustomerDirectory from "@/components/erp/CustomerDirectory";
import CardAuditPanel from "@/components/erp/CardAuditPanel";
import MasterListBulk from "@/components/erp/MasterListBulk";
import GridColumnSettings from "@/components/erp/GridColumnSettings";
import {normalizeColumnLayout,resolveColumnLayout,ACTION_COLUMN_WIDTH} from "@/lib/grid-column-layout";
import MasterFilterPanel from "@/components/erp/MasterFilterPanel";
import CardWorkspace from "@/components/erp/CardWorkspace";
import CustomerPrices from "@/components/erp/CustomerPrices";
import {relatedTargets,relationLabels} from "@/lib/related-records";
import {masterGridFields,masterGridScope} from "@/lib/master-grid";
import { listPurchaseGrid, listSalesGrid, listMasterGrid, listRecords } from "@/lib/catalog-fns";
import { purchaseGridFields } from "@/lib/purchase-grid";
import { salesGridFields, salesGridScope } from "@/lib/sales-grid";
import { permits } from "@/lib/permissions";
import { useAuth } from "@/lib/AuthContext";
import {filterGrid,gridCsv,gridViewKey,normalizeGridView,parseGridViews} from "@/lib/grid-tools";

export function useRecords(entity, offset = 0, limit = 50) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["record-list", entity, offset, limit, user?.company_id, user?.id, user?.role],
    queryFn: () => listRecords({ data: { entity, limit, offset } }),
    enabled: Boolean(entity && user),
  });
}

function Cell({ column, row }) {
  const value = row[column.key];
  const {user} = useAuth();
  if (column.link && permits(user,"ledger:read")) return <Link className="text-primary underline" to={column.link} params={{ partyId: row.id }}>{value}</Link>;
  if (value == null || value === "") return "—";
  if (column.key === "status") return <StatusBadge status={value} />;
  if (column.key === "method") return METHOD_LABEL[value] ?? String(value);
  if (column.money) return formatTRY(value);
  return typeof value === "boolean" ? (value ? "Evet" : "Hayır") : String(value);
}

export function RecordScreen({ title, entity, columns: allColumns, create, actions = [], custom: Custom, read, pageReader, readonly = false, writePermission, organizationKind, definitionKind, productDefinitionId, productTypeScope, reportFrom, reportTo, reportGranularity, reportGroup, reportFilters, excelExport=false, excelGrouped=false, disableBulk=false, detailPanels, detailComponent: DetailComponent }) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [sort,setSort]=useState({key:"",descending:false});
  const [filterKey,setFilterKey]=useState("");
  const [filterValue,setFilterValue]=useState("");
  const [advancedFilters,setAdvancedFilters]=useState([]);
  const [hidden,setHidden]=useState([]);
  const [columnLayout,setColumnLayout]=useState(null);
  const [selected,setSelected]=useState(null);
  const [bulkSelection,setBulkSelection]=useState({scope:null,items:[]});
  const [bulkOpen,setBulkOpen]=useState(null);
  const [bulkMessage,setBulkMessage]=useState(null);
  const [size,setSize]=useState(50);
  const [editor, setEditor] = useState(null);
  const [warning, setWarning] = useState("");
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { user } = useAuth();
  const salesGrid=!read&&Object.hasOwn(salesGridFields,entity);
  const masterGrid=!read&&Object.hasOwn(masterGridFields,entity);
  let columns=allColumns;
  if(salesGrid){
    try{const {fields}=salesGridScope(user,entity);columns=allColumns.filter(c=>Object.hasOwn(fields,c.key));}
    catch{columns=[];}
  }
  if(masterGrid){try{const {fields}=masterGridScope(user,entity);columns=allColumns.filter(c=>Object.hasOwn(fields,c.key));}catch{columns=[];}}
  const purchaseGrid = !read && Object.hasOwn(purchaseGridFields, entity);
  const filterProfile=masterGrid?masterGridFields[entity]:!pageReader&&salesGrid?salesGridFields[entity]:!pageReader&&purchaseGrid?purchaseGridFields[entity]:null;
  const masterFields=filterProfile?Object.fromEntries(columns.filter(c=>Object.hasOwn(filterProfile,c.key)).map(c=>[c.key,filterProfile[c.key]])):undefined;
  const viewKey=gridViewKey(user,`${entity??""}:${title}`);
  const [viewState,setViewState]=useState({key:null,items:[]});
  const [viewName,setViewName]=useState("");
  const [chosenView,setChosenView]=useState("");
  const savedViews=viewState.key===viewKey?viewState.items:[];
  useEffect(()=>{
    let items=[];
    try{if(viewKey)items=parseGridViews(window.localStorage.getItem(viewKey),columns,masterFields,{layout:true,defaultLayout:masterGrid});}catch{/* Storage may be disabled. */}
    setViewState({key:viewKey,items});setChosenView("");setViewName("");
    setSearch("");setFilterKey("");setFilterValue("");setAdvancedFilters([]);setSort({key:"",descending:false});setHidden([]);setColumnLayout(null);setPage(0);setSize(50);setSelected(null);
    // The storage scope changes only with user, role or screen, not column array identity.
  },[viewKey]);
  function storeViews(items){
    if(!viewKey)return;
    try{window.localStorage.setItem(viewKey,JSON.stringify(items));setViewState({key:viewKey,items});setWarning("");}
    catch{setWarning("Tarayıcı görünümü kaydedilemedi.");}
  }
  function saveView(){
    const name=viewName.trim();if(!name||name.length>60)return;
    const previous=savedViews.find(v=>v.name===name);
    if(previous&&!window.confirm(name+" görünümü güncellensin mi?"))return;
    if(!previous&&savedViews.length>=20){setWarning("En fazla 20 görünüm kaydedilebilir.");return;}
    const view=normalizeGridView({search,filterKey,filterValue,sortKey:sort.key,descending:sort.descending,hidden,size,filters:advancedFilters,columnLayout},columns,masterFields,{layout:true,defaultLayout:masterGrid});
    storeViews([...savedViews.filter(v=>v.name!==name),{name,view}]);setChosenView(name);
  }
  function applyView(name){
    setChosenView(name);const entry=savedViews.find(v=>v.name===name);if(!entry)return;
    const v=normalizeGridView(entry.view,columns,masterFields,{layout:true,defaultLayout:masterGrid});setAdvancedFilters(v.filters??[]);setViewName(name);setSearch(v.search);setFilterKey(v.filterKey);setFilterValue(v.filterValue);
    setSort({key:v.sortKey,descending:v.descending});setHidden(v.hidden);setColumnLayout(v.columnLayout??null);setSize(v.size);setPage(0);setSelected(null);
  }
  function deleteView(){if(chosenView&&window.confirm("Kayıtlı görünüm silinsin mi?")){storeViews(savedViews.filter(v=>v.name!==chosenView));setChosenView("");setViewName("");}}
  const canWrite = permits(user, writePermission ?? create?.permission ?? "system:admin");
  const updateActions = actions.filter(action => permits(user, action.permission ?? writePermission ?? "system:admin"));

  const serverGrid = Boolean(pageReader || purchaseGrid || salesGrid || masterGrid);
  const fullExport=purchaseGrid||salesGrid||masterGrid;
  const [delayedText, setDelayedText] = useState({ search: "", filterValue: "" });
  useEffect(() => {
    if (!serverGrid) return;
    const timer = setTimeout(() => setDelayedText({ search, filterValue }), 180);
    return () => clearTimeout(timer);
  }, [serverGrid, search, filterValue]);
  const waitingForText = serverGrid && (search !== delayedText.search || filterValue !== delayedText.filterValue);
  const criteria = { entity, ...(reportFrom?{report_from:reportFrom}:{}),...(reportTo?{report_to:reportTo}:{}), ...(reportGranularity?{report_granularity:reportGranularity}:{}), ...(reportGroup?{report_group:reportGroup}:{}), ...(reportFilters?{report_filters:reportFilters}:{}), ...(organizationKind?{organization_kind:organizationKind}:{}),...(definitionKind?{definition_kind:definitionKind}:{}),...(productDefinitionId?{product_definition_id:productDefinitionId}:{}),...(productTypeScope?{product_type_scope:productTypeScope}:{}), ...delayedText, filterKey, sortKey: sort.key, descending: sort.descending, ...(masterFields?{filters:advancedFilters}:{}) };
  const grid = useQuery({
    queryKey: ["purchase-grid", user?.company_id, user?.id, user?.role, criteria, page, size],
    queryFn: () => (pageReader??(masterGrid?listMasterGrid:salesGrid?listSalesGrid:listPurchaseGrid))({ data: { ...criteria, offset: page * size, limit: size } }),
    enabled: serverGrid && Boolean(user) && !waitingForText,
  });
  const rows = useRecords(read || serverGrid ? null : entity, page * size, size);
  const computed = useQuery({ queryKey: ["record-computed", user?.company_id, user?.id, user?.role, title], queryFn: () => read(), enabled: Boolean(read) });
  const query = serverGrid ? grid : read ? computed : rows;
  const loading = query.isPending || waitingForText;
  const items = (serverGrid ? !waitingForText && grid.data?.rows : query.data) || [];
  const total = serverGrid ? waitingForText ? 0 : grid.data?.total ?? 0 : items.length;
  const currentPage = serverGrid ? Math.floor((grid.data?.offset ?? page * size) / size) : page;
  const lastPage = Math.max(0, Math.ceil(total / size) - 1);
  const layout=(masterGrid||columnLayout)?resolveColumnLayout(columns,columnLayout,hidden):null;
  const visibleColumns=layout?.columns??columns.filter(c=>!hidden.includes(c.key));
  const bulkEnabled=!disableBulk&&masterGrid&&["Product","Party"].includes(entity)&&!readonly&&permits(user,"system:admin");
  const pinned=key=>Boolean(layout&&Object.hasOwn(layout.offsets,key));
  const pinStyle=key=>pinned(key)?{position:"sticky",left:layout.offsets[key]+(bulkEnabled?44:0),zIndex:1}:undefined;
  const visible=serverGrid ? items : filterGrid(items,columns,{search,filterKey,filterValue,sortKey:sort.key,descending:sort.descending});
  const bulkScope=JSON.stringify([viewKey,criteria,currentPage,size,search,filterValue]);
  const selectedItems=bulkSelection.scope===bulkScope?bulkSelection.items:[];
  const selectable=bulkEnabled&&!loading&&!query.isFetching&&!query.error?visible.filter(r=>r.id&&r.updated_date):[];
  const chosen=selectable.filter(r=>selectedItems.some(s=>s.id===r.id&&s.updated_date===r.updated_date));
  const choose=rows=>setBulkSelection({scope:bulkScope,items:rows.map(r=>({id:r.id,updated_date:r.updated_date}))});
  const dialog=bulkOpen?.scope===bulkScope?bulkOpen:null;
  useEffect(()=>{setBulkSelection({scope:null,items:[]});setBulkOpen(null);setBulkMessage(null);},[bulkScope]);
  const detail=visible.find(r=>r.id&&r.id===selected);
  const filterOptions=[...new Set([...items.map(r=>String(r[filterKey]??'')),filterValue].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr',{numeric:true}));
  const reset=()=>{setPage(0);setSearch("");setFilterKey("");setFilterValue("");setAdvancedFilters([]);setSort({key:"",descending:false});setHidden([]);};
  useEffect(()=>{setSelected(null);},[page,title,search,filterKey,filterValue,sort.key,sort.descending,advancedFilters]);
  function exportRows() {
    if (fullExport) {
      const form=document.createElement("form");
      form.method="POST";
      form.action="/api/purchase-export";
      form.hidden=true;
      const input=document.createElement("input");
      input.type="hidden";
      input.name="criteria";
      input.value=JSON.stringify({...criteria,columns:visibleColumns.map(({key,label})=>({key,label}))});
      form.append(input);
      document.body.append(form);
      form.submit();
      form.remove();
      return;
    }
    setExporting(true);
    setWarning("");
    try {
      const exported = visible;
      const url = URL.createObjectURL(new Blob(["\uFEFF" + gridCsv(visibleColumns, exported)], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "efe-" + (entity ?? "rapor") + ".csv";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setWarning(error.message);
    } finally {
      setExporting(false);
    }
  }
  function exportExcel(format) {
    if((format==="xlsx"&&!excelExport)||(format==="xlsx_grouped"&&!excelGrouped))return;
    const form=document.createElement("form");
    form.method="POST";
    form.action="/api/purchase-export";
    form.hidden=true;
    const input=document.createElement("input");
    input.type="hidden";
    input.name="criteria";
    input.value=JSON.stringify({...criteria,format,columns:visibleColumns.map(({key,label})=>({key,label}))});
    form.append(input);
    document.body.append(form);
    form.submit();
    form.remove();
  }
  function exportDetailExcel(){exportExcel("xlsx");}
  function exportGroupedExcel(){exportExcel("xlsx_grouped");}
  const cache = useQueryClient();
  const reload = () => cache.invalidateQueries({ predicate: query => query.queryKey[0] !== "auth" });
  const finishBulk=async result=>{choose([]);setBulkOpen(null);setBulkMessage({scope:bulkScope,text:result.changed+" kart güncellendi. İşlem: "+result.id});await reload();};

  async function invoke(action, row) {
    setWarning("");
    if (action.fields) {
      setEditor({ action, row });
      return;
    }
    if (action.confirm && !window.confirm(action.label + "?")) return;
    setBusy(true);
    try {
      await action.run(row, {});
      await reload();
    } catch (e) { setWarning(e.message); }
    finally { setBusy(false); }
  }

  return <section className="grid gap-2 min-w-0">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
      <div><h1 className="text-lg font-semibold">{title}</h1><span className="text-xs text-muted-foreground">{read?"Rapor kayıtları":"Kayıt yönetimi"} · {visible.length} / {total} gösteriliyor</span></div>
      <div className="flex flex-wrap gap-1">
      {!readonly && (create || Custom) && canWrite && <Button size="sm" onClick={() => setEditor({})}>{create?.label ?? "Yeni kayıt"}</Button>}
      {(entity==="Product"||entity==="Party")&&permits(user,"system:admin")&&<Button asChild variant="outline" size="sm"><Link to="/tanimlar">Ana veri tanımları</Link></Button>}
      <Button size="sm" variant="outline" onClick={()=>{choose([]);reload();}}>Yenile</Button>
      {excelExport&&<Button size="sm" variant="outline" onClick={exportDetailExcel} disabled={exporting||loading||!visible.length}>Excel</Button>}
      {excelGrouped&&<Button size="sm" variant="outline" onClick={exportGroupedExcel} disabled={exporting||loading||!visible.length}>Excel (Gruplu)</Button>}
      <Button size="sm" variant="outline" onClick={exportRows} disabled={exporting||loading||!visible.length}>{fullExport?"Sonuçları CSV aktar":serverGrid?"Sayfayı CSV aktar":"CSV / Excel"}</Button>
      <Button size="sm" variant="outline" onClick={()=>window.print()}>{serverGrid?"Sayfayı yazdır":"Yazdır"}</Button>
      </div>
    </header>
    <div className="flex flex-wrap items-center gap-2 rounded border bg-secondary/30 p-2 text-xs">
      <Input aria-label={serverGrid?"Tüm kayıtlarda ara":"Yüklenen kayıtlarda ara"} placeholder={serverGrid?"Tüm kayıtlarda ara…":"Yüklenen kayıtlarda ara…"} maxLength={serverGrid?200:undefined} value={search} onChange={e=>{setSearch(e.target.value);if(serverGrid)setPage(0);}} className="h-8 max-w-xs"/>
      <select aria-label="Filtre sütunu" className="h-8 rounded border bg-card px-2" value={filterKey} onChange={e=>{setFilterKey(e.target.value);setFilterValue("");if(serverGrid)setPage(0);}}><option value="">Filtre sütunu</option>{columns.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}</select>
      {serverGrid ? <Input aria-label="Filtre değeri" placeholder="Tam değer" maxLength={200} disabled={!filterKey} value={filterValue}
        onChange={e=>{setFilterValue(e.target.value);setPage(0);}} className="h-8 max-w-48"/> : <select aria-label="Filtre değeri" className="h-8 max-w-48 rounded border bg-card px-2" value={filterValue} disabled={!filterKey} onChange={e=>setFilterValue(e.target.value)}><option value="">Tümü</option>{filterOptions.map(x=><option key={x}>{x}</option>)}</select>}
      {columns.length>0&&<GridColumnSettings columns={columns} value={normalizeColumnLayout(columns,columnLayout)} hidden={hidden} setHidden={setHidden} onChange={setColumnLayout}/>}
      <Button size="sm" variant="ghost" onClick={reset}>Temizle</Button>
      <span className="ml-auto text-muted-foreground">{fullExport?"CSV tüm eşleşmeleri içerir":serverGrid?"CSV mevcut sayfayı içerir":read?"Tüm yüklenen sonuç":"Arama, filtre ve sıralama mevcut sayfada"}</span>
    </div>
    {masterFields&&Object.keys(masterFields).length>0&&<MasterFilterPanel key={JSON.stringify([viewKey,advancedFilters])} columns={columns.filter(c=>Object.hasOwn(masterFields,c.key))} fields={masterFields} applied={advancedFilters} onApply={filters=>{setAdvancedFilters(filters);setPage(0);setSelected(null);}}/>}
    {viewKey&&<div className="flex flex-wrap items-center gap-1 rounded border bg-card px-2 py-1 text-xs">
      <span className="font-medium">Kayıtlı görünümler</span>
      <select aria-label="Kayıtlı görünüm" className="h-7 rounded border bg-card px-2" value={chosenView} onChange={e=>applyView(e.target.value)}><option value="">Görünüm seç</option>{savedViews.map(v=><option key={v.name}>{v.name}</option>)}</select>
      <Input aria-label="Görünüm adı" placeholder="Görünüm adı" maxLength={60} className="h-7 max-w-40" value={viewName} onChange={e=>setViewName(e.target.value)}/>
      <Button size="sm" variant="outline" disabled={!viewName.trim()} onClick={saveView}>Kaydet</Button>
      <Button size="sm" variant="ghost" disabled={!chosenView} onClick={deleteView}>Sil</Button>
      <span className="text-muted-foreground ml-auto">Bu tarayıcı · kullanıcı / rol / ekran bazlı</span>
    </div>}
    {bulkEnabled&&<div className="flex flex-wrap items-center gap-2 rounded border bg-card px-2 py-1 text-xs"><strong>{chosen.length} seçili kart</strong><Button size="sm" variant="outline" disabled={!chosen.length||Boolean(dialog)} onClick={()=>choose([])}>Seçimi temizle</Button><Button size="sm" disabled={!chosen.length||Boolean(dialog)} onClick={()=>{setBulkMessage(null);setBulkOpen({scope:bulkScope,criteria,selection:chosen.map(r=>({id:r.id,updated_date:r.updated_date,code:r.code,name:r.name??r.legal_name}))});}}>Toplu sınıflandır</Button><span className="text-muted-foreground">Yalnız bu sayfadan en çok 100 kart; tüm filtre sonuçları otomatik seçilmez.</span>{bulkMessage?.scope===bulkScope&&<span role="status">{bulkMessage.text}</span>}</div>}
    {bulkEnabled&&dialog&&<MasterListBulk key={bulkScope} entity={entity} snapshot={dialog} onClose={()=>setBulkOpen(null)} onDone={finishBulk}/>}
    {loading && <p>Yükleniyor…</p>}
    {(warning || query.error) && <p role="alert" className="text-destructive">{warning || query.error.message}</p>}
    <div className="rounded border min-w-0 overflow-hidden"><Table style={layout?{tableLayout:"fixed",width:layout.totalWidth+(bulkEnabled?44:0)}:undefined}>
      {layout&&<colgroup>{bulkEnabled&&<col style={{width:44}}/>}{visibleColumns.map(c=><col key={c.key} style={{width:layout.widths[c.key]}}/>)}<col style={{width:ACTION_COLUMN_WIDTH}}/></colgroup>}
      <TableHeader><TableRow>{bulkEnabled&&<TableHead className="sticky left-0 z-[2] bg-secondary px-2"><input type="checkbox" aria-label="Görünen sayfayı seç" checked={selectable.length>0&&chosen.length===selectable.length} disabled={!selectable.length||selectable.length>100||Boolean(dialog)} onChange={e=>choose(e.target.checked?selectable:[])}/></TableHead>}{visibleColumns.map(c=><TableHead className={(c.money?"text-right ":"")+(pinned(c.key)?"bg-secondary border-r ":"")+(layout?"overflow-hidden":"")} style={pinStyle(c.key)} key={c.key}><button className={layout?"max-w-full truncate":undefined} title={c.label} type="button" onClick={()=>{setSort(s=>({key:c.key,descending:s.key===c.key?!s.descending:false}));if(serverGrid)setPage(0);}}>{c.label}{sort.key===c.key?(sort.descending?" ↓":" ↑"):" ↕"}</button></TableHead>)}
        <TableHead>İşlemler</TableHead>
      </TableRow></TableHeader>
      <TableBody>{visible.map((row,i)=><TableRow key={row.id??i} data-state={row.id&&row.id===selected?"selected":undefined} className="odd:bg-secondary/20" onDoubleClick={row.id?e=>{if(!e.target.closest("button,a,input,select,textarea,label"))setSelected(row.id);}:undefined}>
        {bulkEnabled&&<TableCell className="sticky left-0 z-[2] bg-card px-2"><input type="checkbox" aria-label={(row.code??row.id)+" seç"} checked={chosen.some(r=>r.id===row.id)} disabled={!selectable.some(r=>r.id===row.id)||Boolean(dialog)||(chosen.length>=100&&!chosen.some(r=>r.id===row.id))} onChange={e=>choose(e.target.checked?[...chosen,row]:chosen.filter(r=>r.id!==row.id))}/></TableCell>}
        {visibleColumns.map(c=><TableCell key={c.key} style={pinStyle(c.key)} className={(c.money?"text-right tabular-nums ":"")+"h-8 py-1 whitespace-nowrap "+(pinned(c.key)?"bg-card border-r ":"")+(layout?"overflow-hidden text-ellipsis":"")} title={layout&&row[c.key]!=null?String(row[c.key]):undefined}><Cell column={c} row={row}/></TableCell>)}
        <TableCell className={layout?"whitespace-normal h-8 py-1 space-x-1":"whitespace-nowrap space-x-1 h-8 py-1"}>{row.id&&<Button variant="ghost" size="sm" onClick={()=>setSelected(s=>s===row.id?null:row.id)}>Detay</Button>}{!readonly&&updateActions.filter(a=>!a.when||a.when(row)).map(a=><Button key={a.label} variant="outline" size="sm" disabled={busy} onClick={()=>invoke(a,row)}>{a.label}</Button>)}</TableCell>
      </TableRow>)}</TableBody>
    </Table></div>
    {!loading&&!query.error&&!visible.length&&<p className="text-sm text-muted-foreground">Kayıt bulunamadı.</p>}
    {detail&&<div className="rounded border"><div className="flex items-center justify-between bg-secondary px-3 py-1"><strong className="text-sm">Seçili kayıt · {detail.code??detail.doc_no??detail.name??"Detay"}</strong><Button size="sm" variant="ghost" onClick={()=>setSelected(null)}>Kapat</Button></div><dl className="grid gap-x-4 gap-y-1 p-3 sm:grid-cols-2 xl:grid-cols-3 text-xs">{columns.map(c=><div key={c.key} className="flex justify-between gap-2 border-b py-1"><dt className="text-muted-foreground">{c.label}</dt><dd><Cell column={c} row={detail}/></dd></div>)}</dl></div>}
    {detail&&["Party","Product"].includes(entity)&&<CardWorkspace key={JSON.stringify([user.company_id,user.id,user.role,entity,detail.id])} panels={[
      ...(detailPanels&&permits(user,"system:admin")?detailPanels(detail):[]),
      ...(DetailComponent&&permits(user,"system:admin")?[{id:"trade",label:"Birim / fiyat / stok / ürün ilişkileri",content:<DetailComponent row={detail}/>}]:[]),
      ...(entity==="Party"&&permits(user,"system:admin")?[{id:"directory",label:"Adresler / kişiler",content:<CustomerDirectory row={detail}/>},{id:"prices",label:"Özel fiyatlar",content:<CustomerPrices row={detail}/>}]:[]),
      ...relatedTargets(user,entity).map(target=>({id:"related-"+target,label:entity==="Product"&&target==="PurchaseInvoice"?"Alış geçmişi":entity==="Product"&&target==="SalesInvoice"?"Satış geçmişi":relationLabels[target],content:<RelatedRecords entity={entity} row={detail} fixedTarget={target}/>})),
      ...(entity==="Party"&&detail.party_type!=="supplier"&&permits(user,"reports:read")?[{id:"risk",label:"Mali bilgiler / risk",content:<CustomerReceivables row={detail}/>}]:[]),
      ...(entity==="Party"&&["supplier","both"].includes(detail.party_type)&&permits(user,"purchase:read")?[{id:"payables",label:"Tedarikçi açık borç / vade",content:<SupplierPayables row={detail}/>}]:[]),
      ...(entity==="Party"&&detail.party_type!=="supplier"&&permits(user,"system:admin")?[{id:"deposit-custody",label:"Depozito / ambalaj takibi",content:<DepositCustodyPanel row={detail}/>}]:[]),
      ...(entity==="Party"&&permits(user,"ledger:read")?[{id:"statement",label:"Cari ekstre",content:<CustomerStatement row={detail}/>}]:[]),
      ...(permits(user,"system:admin")?[{id:"audit",label:"Denetim geçmişi",content:<CardAuditPanel entity={entity} recordId={detail.id}/>}]:[]),
    ]}/>}
    {detail&&!["Party","Product"].includes(entity)&&<><DocumentDetails entity={entity} row={detail}/><RelatedRecords entity={entity} row={detail}/>{DetailComponent&&permits(user,"system:admin")&&<DetailComponent key={detail.id} row={detail}/>}</>}
    {!read&&<div className="flex flex-wrap items-center gap-2 text-xs"><Button size="sm" variant="outline" disabled={loading||currentPage===0} onClick={()=>setPage(currentPage-1)}>Önceki</Button><span>Sayfa {currentPage+1}{serverGrid?` / ${lastPage+1}`:""}</span><Button size="sm" variant="outline" disabled={loading||(serverGrid?currentPage>=lastPage:items.length<size)} onClick={()=>setPage(currentPage+1)}>Sonraki</Button><select aria-label="Sayfa boyutu" className="rounded border bg-card p-1" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(0);}}>{[25,50,100,250,500].map(n=><option key={n} value={n}>{n} / sayfa</option>)}</select></div>}
    {!readonly && Custom && <Custom open={Boolean(editor && !editor.action)} onOpenChange={v => { if (!v) setEditor(null); }} onDone={reload} />}
    {editor && (editor.action || (create && !Custom)) && <Modal edit={editor} create={create} close={() => setEditor(null)} reload={reload} />}
  </section>;
}

function Modal({ edit, create, close, reload }) {
  const {user}=useAuth();
  const operation = edit.action ?? create;
  const definitions=typeof operation.fields==="function"?operation.fields(edit.row):operation.fields;
  const [selections, setSelections] = useState(null);
  const options = useQuery({
    queryKey: ["record-options",user?.company_id,user?.id,user?.role, definitions.filter(f => f.loadOptions).map(f => f.name)],
    queryFn: async () => Object.fromEntries(await Promise.all(definitions.filter(f => f.loadOptions)
      .map(async f => [f.name, await f.loadOptions()]))),
  });
  if (options.error) return <p role="alert">{options.error.message} <Button onClick={close}>Kapat</Button></p>;
  if (!options.data) return <p>Seçenekler yükleniyor…</p>;
  const fields = definitions.map(f => f.loadOptions ? { ...f, options: options.data[f.name] } : f);
  return <EntityFormDialog open onOpenChange={v => { if (!v) close(); }} title={operation.label} fields={fields}
    initial={selections ?? operation.initial?.(edit.row) ?? {}} onSubmit={async data => {
      setSelections(data);
      await operation.run(edit.row, data);
      await reload();
    }} />;
}
