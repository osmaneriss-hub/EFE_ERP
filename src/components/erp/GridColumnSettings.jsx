import {useRef} from "react";
import {Button} from "@/components/ui/button";
import {normalizeColumnLayout,moveGridColumn,MIN_COLUMN_WIDTH,MAX_COLUMN_WIDTH,MAX_PINNED_WIDTH} from "@/lib/grid-column-layout";

export default function GridColumnSettings({columns,value,hidden,setHidden,onChange}){
 const drag=useRef(null);
 const byKey=new Map(columns.map(c=>[c.key,c]));
 const visible=columns.filter(c=>!hidden.includes(c.key)).length;
 const update=patch=>onChange(normalizeColumnLayout(columns,{...value,...patch}));
 const move=(from,to)=>onChange(moveGridColumn(columns,value,from,to));
 const pinWidth=value.pins.reduce((n,k)=>n+value.widths[k],0);
 return <details className="relative">
  <summary className="cursor-pointer rounded border bg-card px-2 py-1.5">Sütunlar ({visible})</summary>
  <div className="absolute right-0 z-30 grid max-h-96 w-[min(32rem,85vw)] gap-1 overflow-auto rounded border bg-card p-2 shadow-lg">
   <p className="text-muted-foreground">Sırala, genişlet, gizle veya sola sabitle. En fazla 2 sabit sütun / 480 px.</p>
   <div className="grid grid-cols-[minmax(0,1fr)_5rem_3rem_4rem] gap-1 font-medium"><span>Sütun</span><span>Genişlik</span><span>Sabit</span><span>Sıra</span></div>
   {value.order.map((key,i)=><div key={key} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag.current)move(drag.current,key);drag.current=null;}} className="grid grid-cols-[minmax(0,1fr)_5rem_3rem_4rem] items-center gap-1 border-t py-1">
    <label className="flex min-w-0 items-center gap-1" title={byKey.get(key).label}><span draggable onDragStart={e=>{drag.current=key;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",key);}} onDragEnd={()=>{drag.current=null;}} className="cursor-grab select-none" aria-hidden="true">⠿</span><input type="checkbox" checked={!hidden.includes(key)} disabled={visible===1&&!hidden.includes(key)} onChange={e=>setHidden(h=>e.target.checked?h.filter(k=>k!==key):[...h,key])}/><span className="truncate">{byKey.get(key).label}</span></label>
    <input type="number" aria-label={byKey.get(key).label+" genişliği"} min={MIN_COLUMN_WIDTH} max={MAX_COLUMN_WIDTH} step={8} value={value.widths[key]} onChange={e=>{if(e.target.value!=="")update({widths:{...value.widths,[key]:Number(e.target.value)}});}} className="h-7 w-full rounded border bg-card px-1"/>
    <input type="checkbox" aria-label={byKey.get(key).label+" sabitle"} checked={value.pins.includes(key)} disabled={!value.pins.includes(key)&&(value.pins.length>=2||pinWidth+value.widths[key]>MAX_PINNED_WIDTH)} onChange={e=>update({pins:e.target.checked?[...value.pins,key]:value.pins.filter(k=>k!==key)})}/>
    <div className="flex gap-1"><button type="button" className="rounded border px-1 disabled:opacity-30" aria-label={byKey.get(key).label+" yukarı"} disabled={i===0} onClick={()=>move(key,value.order[i-1])}>↑</button><button type="button" className="rounded border px-1 disabled:opacity-30" aria-label={byKey.get(key).label+" aşağı"} disabled={i===value.order.length-1} onClick={()=>move(key,value.order[i+1])}>↓</button></div>
   </div>)}
   <Button size="sm" variant="outline" type="button" onClick={()=>{setHidden([]);onChange(null);}}>Varsayılan sütun düzeni</Button>
   <p className="text-muted-foreground">Kayıtlı görünümle düzeni saklayın. Gizli sütunlar CSV'ye dahil edilmez.</p>
  </div>
 </details>;
}
