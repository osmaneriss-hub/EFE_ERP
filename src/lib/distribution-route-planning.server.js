const validDate=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value+"T00:00:00.000Z").toISOString().slice(0,10)===value;
const isoWeekday=date=>{const day=new Date(date+"T00:00:00.000Z").getUTCDay();return day===0?7:day;};
const addDays=(date,days)=>{const d=new Date(date+"T00:00:00.000Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);};
const dayDifference=(from,to)=>Math.round((Date.parse(to+"T00:00:00.000Z")-Date.parse(from+"T00:00:00.000Z"))/86400000);

export async function distributionRouteDayPlan(sr,{date,route_id,distributor_id}={}){
 if(!validDate(date))throw new Error("Dağıtım planı için geçerli YYYY-AA-GG tarihi gereklidir.");
 const weekday=isoWeekday(date);
 const [allRoutes,allStops,orders]=await Promise.all([
  sr.entities.DistributionRoute.filter({is_active:true}),sr.entities.DistributionRouteStop.filter(),
  sr.entities.SalesOrder.filter({status:{$in:["approved","partially_delivered"]}}),
 ]);
 const stopsByRoute=new Map();for(const stop of allStops){const list=stopsByRoute.get(stop.route_id)??[];list.push(stop);stopsByRoute.set(stop.route_id,list);}
 const ordersByParty=new Map();
 for(const order of orders){
  const remaining=(order.lines??[]).map(line=>({...line,remaining_qty:Number(((Number(line.qty)||0)-(Number(line.delivered_qty)||0)).toFixed(3))})).filter(line=>line.remaining_qty>0);
  if(!remaining.length)continue;
  const list=ordersByParty.get(order.party_id)??[];
  list.push({id:order.id,doc_no:order.doc_no,delivery_address_id:order.delivery_address_id??order.delivery_address_snapshot?.id??null,order_date:order.order_date??null,promised_date:order.promised_date??null,status:order.status,
   remaining_qty:Number(remaining.reduce((sum,line)=>sum+line.remaining_qty,0).toFixed(3)),line_count:remaining.length,lines:remaining});ordersByParty.set(order.party_id,list);
 }
 const result=[];
 for(const route of allRoutes){
  if(route_id&&route.id!==route_id)continue;if(distributor_id&&route.distributor_id!==distributor_id)continue;
  if(route.valid_from&&date<route.valid_from)continue;if(route.valid_to&&date>route.valid_to)continue;
  const weekdays=Array.isArray(route.weekdays)?route.weekdays:[];if(weekdays.length&&!weekdays.includes(weekday))continue;
  const relational=stopsByRoute.get(route.id)??[];const source=relational.length?relational.filter(stop=>stop.is_active===true):(route.stops??[]).filter(stop=>stop.is_active!==false);
  const due=[];let skipped=0;
  for(const stop of source.slice().sort((a,b)=>(a.sequence??0)-(b.sequence??0))){
   const frequency=stop.visit_frequency_days;let nextVisitDate=null;
   if(frequency!=null){
    if(!Number.isInteger(frequency)||frequency<1||frequency>365)throw new Error("Rota durağında geçersiz ziyaret sıklığı bulundu: "+route.code);
    nextVisitDate=stop.last_visit_date?addDays(stop.last_visit_date,frequency):stop.visit_anchor_date;
    if(!validDate(nextVisitDate))throw new Error("Ziyaret sıklığı tanımlı durağın ilk ziyaret tarihi eksik/geçersiz: "+route.code+"/"+stop.sequence);
    if(date<nextVisitDate){skipped++;continue;}
   }
   const partyOrders=ordersByParty.get(stop.party_id)??[];
   const partyStops=source.filter(candidate=>candidate.party_id===stop.party_id);
   const openOrders=partyOrders.filter(order=>{
    if(!order.delivery_address_id)return partyStops.length===1;
    const exact=partyStops.filter(candidate=>candidate.address_id===order.delivery_address_id);
    return exact.length===1?exact[0]===stop:exact.length===0&&partyStops.length===1&&!stop.address_id;
   });
   due.push({id:stop.id??null,route_id:route.id,sequence:stop.sequence,party_id:stop.party_id,party_name:stop.party_name??null,
    address_id:stop.address_id??null,address_snapshot:stop.address_snapshot??null,planned_arrival:stop.planned_arrival??null,
    service_minutes:stop.service_minutes??0,visit_frequency_days:frequency??null,last_visit_date:stop.last_visit_date??null,
    next_visit_date:nextVisitDate,overdue_days:nextVisitDate?Math.max(0,dayDifference(nextVisitDate,date)):0,
    open_order_count:openOrders.length,open_orders:openOrders});
  }
  if(!due.length)continue;
  result.push({id:route.id,code:route.code,name:route.name,distributor_id:route.distributor_id??null,region_id:route.region_id??null,
   default_vehicle_id:route.default_vehicle_id??null,default_driver_id:route.default_driver_id??null,planned_distance_km:route.planned_distance_km??0,
   planned_duration_minutes:route.planned_duration_minutes??0,stop_count:due.length,skipped_frequency_stop_count:skipped,
   service_minutes_total:due.reduce((sum,stop)=>sum+stop.service_minutes,0),stops:due});
 }
 result.sort((a,b)=>a.code.localeCompare(b.code,"tr",{numeric:true}));
 return {date,weekday,route_count:result.length,stop_count:result.reduce((sum,route)=>sum+route.stop_count,0),
  open_order_count:result.reduce((sum,route)=>sum+route.stops.reduce((n,stop)=>n+stop.open_order_count,0),0),routes:result};
}
