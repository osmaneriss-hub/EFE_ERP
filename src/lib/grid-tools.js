export function filterGrid(rows,columns,{search='',filterKey='',filterValue='',sortKey='',descending=false}={}){
  const q=search.trim().toLocaleLowerCase('tr-TR');
  const matched=rows.filter(r=>(!q||columns.some(c=>String(r[c.key]??'').toLocaleLowerCase('tr-TR').includes(q)))&&(!filterKey||!filterValue||String(r[filterKey]??'')===filterValue));
  if(!sortKey)return matched;
  return matched.sort((a,b)=>{const x=a[sortKey],y=b[sortKey];const cmp=typeof x==='number'&&typeof y==='number'?x-y:String(x??'').localeCompare(String(y??''),'tr',{numeric:true});return descending?-cmp:cmp;});
}
export function csvCell(value){
  if(typeof value==='number')return String(value);
  // Leading control characters may conceal a spreadsheet formula.
  // eslint-disable-next-line no-control-regex
  const text=String(value??'');return '"'+(/^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(text)?"'":"")+text.replaceAll('"','""')+'"';
}
export function gridCsv(columns,rows){return [columns.map(c=>csvCell(c.label)).join(';'),...rows.map(r=>columns.map(c=>csvCell(r[c.key])).join(';'))].join('\r\n');}

// Preferences are deliberately browser-local; never store records or permissions.
export function gridViewKey(user,screen){
  if(!user?.id||!user.company_id||!user.role||!screen)return null;
  return 'efe:grid:1:'+JSON.stringify([user.company_id,user.id,user.role,screen]);
}
import {validateGroupFilters} from "./catalog-groups.js";
import {normalizeColumnLayout} from "./grid-column-layout.js";

export function normalizeGridView(value,columns,masterFields,{layout=false,defaultLayout=Boolean(masterFields)}={}){
  const keys=new Set(columns.map(c=>c.key));
  const v=value&&typeof value==='object'?value:{};
  const filterKey=keys.has(v.filterKey)?v.filterKey:'';
  const hidden=[...new Set(Array.isArray(v.hidden)?v.hidden.filter(k=>keys.has(k)):[])];
  let filters;
  if(masterFields){
    const allowed=Object.fromEntries(Object.entries(masterFields).filter(([key])=>keys.has(key)));
    try{filters=validateGroupFilters("",v.filters??[],allowed,{allowEmpty:true});}
    catch{filters=[];}
  }
  return {...(masterFields?{filters}:{}),...(masterFields||layout?{columnLayout:v.columnLayout||defaultLayout?normalizeColumnLayout(columns,v.columnLayout):null}:{}),search:typeof v.search==='string'?v.search.slice(0,200):'',filterKey,
    filterValue:filterKey&&typeof v.filterValue==='string'?v.filterValue.slice(0,200):'',
    sortKey:keys.has(v.sortKey)?v.sortKey:'',descending:v.descending===true,
    hidden:hidden.length===keys.size?[]:hidden,size:[25,50,100,250,500].includes(v.size)?v.size:50};
}
export function parseGridViews(raw,columns,masterFields,options){
  try{
    const items=JSON.parse(raw??'[]');
    if(!Array.isArray(items))return [];
    return items.filter(v=>v&&typeof v.name==='string'&&v.name.trim()&&v.name.length<=60)
      .slice(0,20).map(v=>({name:v.name,view:normalizeGridView(v.view,columns,masterFields,options)}));
  }catch{return [];}
}
