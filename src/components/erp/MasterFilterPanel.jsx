import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {validateGroupFilters} from "@/lib/catalog-groups";

const labels={eq:"Eşittir",contains:"İçerir",gte:"En az",lte:"En çok"};
const operators=type=>type==="text"?["eq","contains"]:type==="number"?["eq","gte","lte"]:["eq"];
export default function MasterFilterPanel({columns,fields,applied,onApply}){
  const [draft,setDraft]=useState(applied);
  const [error,setError]=useState("");
  const change=(index,patch)=>{setError("");setDraft(rows=>rows.map((r,i)=>i===index?{...r,...patch}:r));};
  function apply(){
    try{const filters=validateGroupFilters("",draft,fields,{allowEmpty:true});setError("");onApply(filters);}
    catch(e){setError(e.message);}
  }
  return <details className="rounded border bg-card px-2 py-1 text-xs">
    <summary className="cursor-pointer font-medium py-1">Gelişmiş filtre · {applied.length} etkin koşul (VE)</summary>
    <div className="grid gap-1 py-1">
      {draft.map((r,i)=><div key={i} className="flex flex-wrap items-center gap-1">
        <select aria-label={"Koşul "+(i+1)+" sütunu"} className="h-8 rounded border bg-card px-2" value={r.field} onChange={e=>change(i,{field:e.target.value,operator:"eq",value:""})}>{columns.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}</select>
        <select aria-label={"Koşul "+(i+1)+" işleci"} className="h-8 rounded border bg-card px-2" value={r.operator} onChange={e=>change(i,{operator:e.target.value})}>{operators(fields[r.field]).map(op=><option key={op} value={op}>{labels[op]}</option>)}</select>
        {fields[r.field]==="boolean"?<select aria-label={"Koşul "+(i+1)+" değeri"} className="h-8 rounded border bg-card px-2" value={r.value} onChange={e=>change(i,{value:e.target.value})}><option value="">Seçin</option><option value="Evet">Evet</option><option value="Hayır">Hayır</option></select>:<Input aria-label={"Koşul "+(i+1)+" değeri"} className="h-8 max-w-48" maxLength={150} value={r.value} onChange={e=>change(i,{value:e.target.value})}/>}
        <Button type="button" size="sm" variant="ghost" onClick={()=>{setDraft(rows=>rows.filter((_,j)=>j!==i));setError("");}}>Kaldır</Button>
      </div>)}
      <div className="flex flex-wrap items-center gap-1">
        <Button type="button" size="sm" variant="outline" disabled={draft.length>=5||!columns.length} onClick={()=>setDraft(rows=>[...rows,{field:columns[0].key,operator:"eq",value:""}])}>Koşul ekle</Button>
        <Button type="button" size="sm" onClick={apply}>Uygula</Button>
        <Button type="button" size="sm" variant="ghost" onClick={()=>{setDraft([]);setError("");onApply([]);}}>Koşulları temizle</Button>
        <span className="text-muted-foreground">En fazla 5 koşul · arama ve normal filtreyle birlikte · CSV aynı kapsam</span>
      </div>
      {error&&<p role="alert" className="text-destructive">{error}</p>}
    </div>
  </details>;
}
