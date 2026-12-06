import { useEffect, useId, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { listDefinitionOptions,listRecords,listMasterGrid,listSalesGrid } from "@/lib/catalog-fns";
import NativeSelect from "@/components/NativeSelect";
import {useAuth} from "@/lib/AuthContext";

const referencePageSize = 100;

export function ReferenceSelect({ id, field, value, onChange, name }) {
  const {user}=useAuth();
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [search,setSearch]=useState("");
  const master=["Party","Product"].includes(field.entity),organization=field.entity==="OrganizationUnit",paged=master||organization;
  const query = useQuery({
    queryKey:["reference-options",user?.company_id,user?.id,user?.role,field.entity,page,paged?search:""],
    queryFn:()=>organization?listSalesGrid({data:{entity:field.entity,limit:referencePageSize,offset:page*referencePageSize,search}}):master?listMasterGrid({data:{entity:field.entity,limit:referencePageSize,offset:page*referencePageSize,search}}):listRecords({data:{entity:field.entity,limit:referencePageSize+1,offset:page*referencePageSize}}),
  });
  const rows = paged?(query.data?.rows??[]):query.data??[];
  const shownPage=paged?Math.floor((query.data?.offset??page*referencePageSize)/referencePageSize):page;
  const options = rows.slice(0,referencePageSize).filter(r=>(field.includeInactive || r.is_active!==false) && (!field.accept || field.accept(r)))
    .map(r=>({value:r.id,label:[r.code,r.legal_name||r.name||r.doc_no].filter(Boolean).join(" · ")||r.id}));
  if (value && !options.some(option=>option.value===value)) {
    options.unshift(selected?.value===value ? selected : {value,label:value});
  }
  return <>
    {paged&&<Input className="h-8" aria-label={field.label+" ara"} placeholder="Kod veya ad" value={search} maxLength={150} onChange={e=>{setSearch(e.target.value);setPage(0);}}/>}
    <NativeSelect id={id} name={name} value={value} required={field.required} options={options}
      onChange={next=>{
        setSelected(options.find(option=>option.value===next) ?? null);
        onChange(next);
      }} />
    <div className="mt-1 flex items-center gap-2" role="group" aria-label={field.label+" sayfaları"}>
      <Button type="button" variant="outline" size="sm" disabled={shownPage===0} onClick={()=>setPage(shownPage-1)}>Önceki</Button>
      <span className="text-xs" role="status">Sayfa {shownPage+1}{query.isPending && " · Yükleniyor"}</span>
      <Button type="button" variant="outline" size="sm" disabled={paged?(shownPage+1)*referencePageSize>=(query.data?.total??0):rows.length<=referencePageSize}
        onClick={()=>setPage(shownPage+1)}>Sonraki</Button>
    </div>
    {query.error && <p role="alert" className="text-xs text-destructive">{query.error.message}</p>}
  </>;
}

function DefinitionSelect({id,field,parent,value,onChange}){
  const {user}=useAuth();
  const [offset,setOffset]=useState(0),[search,setSearch]=useState("");
  const criteria={kind:field.definitionKind,parent,offset,search,selected:value||undefined};
  const query=useQuery({queryKey:["definition-options",user?.company_id,user?.id,user?.role,criteria],enabled:!field.dependsOn||Boolean(parent),
    queryFn:()=>listDefinitionOptions({data:criteria})});
  const rows=query.data?.rows??[];
  const current=query.data?.current;
  const options=(current&&!rows.some(row=>row.id===current.id)?[current,...rows]:rows).map(row=>({
    value:row.id,label:`${row.code} · ${row.name}${row.active===0?" (pasif)":""}`}));
  if(value&&!options.some(row=>row.value===value))options.unshift({value,label:value});
  return <>
    <Input aria-label={field.label+" ara"} placeholder="Kod veya ad" maxLength={150} value={search}
      disabled={Boolean(field.dependsOn&&!parent)} onChange={event=>{setSearch(event.target.value);setOffset(0);}}/>
    <NativeSelect id={id} value={value} options={options} onChange={onChange}/>
    {query.data&&<div className="flex gap-2">
      <Button type="button" size="sm" variant="outline" disabled={!offset} onClick={()=>setOffset(offset-50)}>Önceki</Button>
      <Button type="button" size="sm" variant="outline" disabled={!query.data.more} onClick={()=>setOffset(offset+50)}>Sonraki</Button>
    </div>}
    {query.error&&<p role="alert">{query.error.message}</p>}
  </>;
}

export default function EntityFormDialog({ open, onOpenChange, title, fields, initial = {}, onSubmit, submitLabel = "Kaydet" }) {
  const formId = useId();
  const [v, setV] = useState({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) { setV({...Object.fromEntries(fields.filter(f=>f.type==="boolean").map(f=>[f.name,f.defaultValue??true])),...initial}); setErr(""); }
  }, [open]);
  const set = (name, value) => setV(current => {
    const next = { ...current, [name]: value };
    const changed = new Set([name]);
    for (const field of fields) {
      if (!changed.has(field.dependsOn)) continue;
      next[field.name] = "";
      changed.add(field.name);
    }
    return next;
  });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const out = {};
      for (const f of fields) {
        let x = v[f.name];
        if (f.type === "number" && x !== "" && x != null) x = Number(x);
        if (x === "" || x == null) { if(f.clearable) out[f.name]=""; continue; }
        out[f.name] = x;
      }
      await onSubmit(out);
      onOpenChange(false);
    } catch (e2) {
      setErr(e2.message || "Bir hata oluştu");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-2 sm:grid-cols-3">
          {fields.map((f,i) => (
            <div key={f.name} className="contents">
            {f.group && f.group!==fields[i-1]?.group && <h3 className="sm:col-span-3 border-b bg-secondary px-2 py-1 text-xs font-semibold">{f.group}</h3>}
            <div className={f.wide ? "sm:col-span-3" : ""}>
              <Label htmlFor={formId + f.name} className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">{f.label}</Label>
              {f.type === "boolean" ? (
                <NativeSelect id={formId+f.name} value={String(v[f.name]??f.defaultValue??true)} onChange={x=>set(f.name,x==="true")} options={f.options} required />
              ) : f.definitionKind ? (
                <DefinitionSelect key={v[f.dependsOn]??""} id={formId+f.name} field={f} parent={v[f.dependsOn]||undefined}
                  value={v[f.name]} onChange={x=>set(f.name,x)}/>
              ) : f.type === "select" && f.entity && !f.loadOptions ? (
                <ReferenceSelect id={formId + f.name} field={f} value={v[f.name]} onChange={x=>set(f.name,x)} />
              ) : f.type === "select" ? (
                <NativeSelect id={formId + f.name} value={v[f.name]} onChange={(x) => set(f.name, x)} options={f.options.filter(o=>(o.active!==false||o.value===v[f.name])&&(!f.dependsOn||o.parentId===v[f.dependsOn]))} required={f.required} />
              ) : f.type==="textarea" ? (
                <textarea id={formId+f.name} rows={4} maxLength={4000} required={f.required}
                  className="w-full rounded border bg-background p-2 text-sm" value={v[f.name]??""} onChange={e=>set(f.name,e.target.value)}/>
              ) : (
                <Input
                  id={formId + f.name}
                  type={f.type || "text"} step={f.type === "number" ? "any" : undefined} required={f.required}
                  value={v[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)}
                />
              )}
            </div></div>
          ))}
          {err && <p className="text-sm text-destructive sm:col-span-3">{err}</p>}
          <div className="flex justify-end gap-2 sm:col-span-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Vazgeç</Button>
            <Button type="submit" disabled={busy}>{busy ? "İşleniyor..." : submitLabel}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}