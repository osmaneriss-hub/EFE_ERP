import {useState} from "react";
import {Button} from "@/components/ui/button";
export default function CardWorkspace({panels}){
 const [active,setActive]=useState(panels[0]?.id);
 const [visited,setVisited]=useState([panels[0]?.id]);
 const current=panels.some(p=>p.id===active)?active:panels[0]?.id;
 if(!panels.length)return null;
 return <section className="rounded border bg-card text-xs">
 <div role="tablist" aria-label="Kart çalışma sekmeleri" className="flex flex-wrap gap-1 p-1 border-b bg-secondary">{panels.map(p=><Button key={p.id} size="sm" role="tab" aria-selected={p.id===current} variant={p.id===current?"default":"ghost"} onClick={()=>{setActive(p.id);setVisited(v=>v.includes(p.id)?v:[...v,p.id]);}}>{p.label}</Button>)}</div>
 {panels.filter(p=>visited.includes(p.id)||p.id===current).map(p=><div key={p.id} role="tabpanel" hidden={p.id!==current} aria-label={p.label}>{p.content}</div>)}
 </section>;
}
