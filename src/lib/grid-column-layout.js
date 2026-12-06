export const MIN_COLUMN_WIDTH=88;
export const MAX_COLUMN_WIDTH=360;
export const MAX_PINNED_WIDTH=480;
export const ACTION_COLUMN_WIDTH=240;

export function normalizeColumnLayout(columns,value){
 const keys=[...new Set(columns.map(c=>c.key))];
 const allowed=new Set(keys);
 const v=value&&typeof value==="object"?value:{};
 const order=[...new Set(Array.isArray(v.order)?v.order.filter(k=>allowed.has(k)):[])];
 for(const key of keys)if(!order.includes(key))order.push(key);
 const widths=Object.fromEntries(keys.map(key=>{
  const width=Object.hasOwn(v.widths??{},key)?v.widths[key]:undefined;
  const fallback=/^(name|legal_name)$/.test(key)?240:144;
  return [key,typeof width==="number"&&Number.isFinite(width)?Math.max(MIN_COLUMN_WIDTH,Math.min(MAX_COLUMN_WIDTH,Math.round(width))):fallback];
 }));
 const pins=[];
 let occupied=0;
 const requested=new Set(Array.isArray(v.pins)?v.pins.filter(k=>allowed.has(k)):[]);
 for(const key of order){
  if(requested.has(key)&&pins.length<2&&occupied+widths[key]<=MAX_PINNED_WIDTH){
   pins.push(key);occupied+=widths[key];
  }
 }
 return {order,widths,pins};
}

export function moveGridColumn(columns,value,from,to){
 const layout=normalizeColumnLayout(columns,value);
 const a=layout.order.indexOf(from),b=layout.order.indexOf(to);
 if(a<0||b<0||a===b)return layout;
 const order=[...layout.order];
 order.splice(a,1);
 order.splice(b,0,from);
 return normalizeColumnLayout(columns,{...layout,order});
}

export function resolveColumnLayout(columns,value,hidden=[]){
 const layout=normalizeColumnLayout(columns,value);
 const byKey=new Map(columns.map(c=>[c.key,c]));
 const visible=layout.order.filter(k=>!hidden.includes(k));
 const pins=visible.filter(k=>layout.pins.includes(k));
 const order=[...pins,...visible.filter(k=>!pins.includes(k))];
 let left=0;
 const offsets={};
 for(const key of pins){offsets[key]=left;left+=layout.widths[key];}
 return {columns:order.map(k=>byKey.get(k)),widths:layout.widths,offsets,totalWidth:ACTION_COLUMN_WIDTH+order.reduce((n,k)=>n+layout.widths[k],0)};
}
