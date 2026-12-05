import { istanbulToday } from "./stock.server.js";

const intersects=(a,b)=>a.start_minute<b.end_minute && b.start_minute<a.end_minute;
const contains=(a,b)=>a.start_minute<=b.start_minute && a.end_minute>=b.end_minute;
const shiftNo=row=>row.shift_no??1;
function validateInterval(row){
  if(!Number.isInteger(row.start_minute)||!Number.isInteger(row.end_minute)||row.start_minute<0||row.end_minute>1440||row.start_minute>=row.end_minute) throw new Error("Geçerli gün içi zaman aralığı gerekli.");
}
export async function addCenter(sr,data) {
  return sr.entities.WorkCenter.create({...data,is_active:true});
}

export async function setCapacityDay(sr,data) {
  const center=await sr.entities.WorkCenter.get(data.center_id);
  if(!center.is_active) throw new Error("İş merkezi etkin değil.");
  validateInterval(data);
  const shift_no=data.shift_no??1;
  if(!Number.isInteger(shift_no)||shift_no<1||shift_no>12) throw new Error("Vardiya numarası 1–12 olmalıdır.");
  const filter={center_id:center.id,date:data.date};
  const [shifts,work,stops]=await Promise.all([sr.entities.CapacityDay.filter(filter),sr.entities.WorkSchedule.filter(filter),sr.entities.CapacityDowntime.filter({...filter,status:"active"})]);
  const prior=shifts.find(row=>shiftNo(row)===shift_no);
  const others=shifts.filter(row=>shiftNo(row)!==shift_no);
  if(others.some(row=>intersects(row,data))) throw new Error("Vardiyalar çakışamaz.");
  if([...work,...stops].some(row=>![...others,data].some(shift=>contains(shift,row)))) throw new Error("Vardiya, planlanmış işleri veya duruşları dışarıda bırakamaz.");
  const values={...data,shift_no,center_name:center.name};
  return prior ? sr.entities.CapacityDay.update(prior.id,values) : sr.entities.CapacityDay.create(values);
}

export async function addDowntime(sr,user,data){
  validateInterval(data);
  const center=await sr.entities.WorkCenter.get(data.center_id);
  if(!center.is_active) throw new Error("İş merkezi etkin değil.");
  if(!data.reason?.trim()) throw new Error("Duruş gerekçesi gerekli.");
  const filter={center_id:center.id,date:data.date};
  const [shifts,work,stops]=await Promise.all([sr.entities.CapacityDay.filter(filter),sr.entities.WorkSchedule.filter(filter),sr.entities.CapacityDowntime.filter({...filter,status:"active"})]);
  if(!shifts.some(row=>contains(row,data))) throw new Error("Duruş tanımlı vardiyaya sığmıyor.");
  if(work.some(row=>intersects(row,data))) throw new Error("Planlı işle çakışan duruş için önce işi yeniden planlayın.");
  if(stops.some(row=>intersects(row,data))) throw new Error("Duruşlar çakışamaz.");
  return sr.entities.CapacityDowntime.create({...data,reason:data.reason.trim(),center_name:center.name,status:"active",planned_by:user.id});
}
export async function cancelDowntime(sr,user,id){
  const row=await sr.entities.CapacityDowntime.get(id);
  if(row.status!=="active") throw new Error("Duruş etkin değil.");
  return sr.entities.CapacityDowntime.update(id,{status:"cancelled",cancelled_by:user.id,cancelled_at:new Date().toISOString()});
}
export async function scheduleWork(sr,user,data) {
  const [order,center]=await Promise.all([sr.entities.WorkOrder.get(data.order_id),sr.entities.WorkCenter.get(data.center_id)]);
  if(!center.is_active||order.status!=="released") throw new Error("Etkin iş merkezi ve başlamamış iş emri gerekli.");
  if(data.date<istanbulToday() || (order.due_date&&data.date>order.due_date)) throw new Error("Plan tarihi bugün ve termin arasında olmalıdır.");
  const end_minute=data.start_minute+data.duration;
  const values={...data,end_minute,operator_id:order.operator_id,order_no:order.doc_no,center_name:center.name,planned_by:user.id};
  validateInterval(values);
  const filter={center_id:center.id,date:data.date};
  const shifts=await sr.entities.CapacityDay.filter(filter);
  if(!shifts.some(shift=>contains(shift,values))) throw new Error("İş, tanımlı vardiyaya sığmıyor.");
  const stops=await sr.entities.CapacityDowntime.filter({...filter,status:"active"});
  if(stops.some(row=>intersects(row,values))) throw new Error("İş, planlı duruş ile çakışıyor.");
  const day=await sr.entities.WorkSchedule.filter({date:data.date});
  if(day.some(row=>row.order_id!==order.id && (row.center_id===center.id || row.operator_id===order.operator_id) && intersects(values,row))) {
    throw new Error("İş merkezi veya operatör aynı aralıkta başka işe atanmış.");
  }
  const [prior]=await sr.entities.WorkSchedule.filter({order_id:order.id},{limit:1});
  return prior ? sr.entities.WorkSchedule.update(prior.id,values) : sr.entities.WorkSchedule.create(values);
}

export async function capacityBoard(sr,date,includeOrders=true) {
  const [centers,shifts,slots,orders,stops]=await Promise.all([
    sr.entities.WorkCenter.filter({is_active:true}),sr.entities.CapacityDay.filter({date}),
    sr.entities.WorkSchedule.filter({date},{sort:"created_date"}),includeOrders?sr.entities.WorkOrder.filter({status:"released"}):[],
    sr.entities.CapacityDowntime.filter({date,status:"active"}),
  ]);
  return {centers,orders,rows:shifts.sort((a,b)=>a.center_name.localeCompare(b.center_name,"tr")||a.start_minute-b.start_minute).map(shift=>{
    const rows=slots.filter(slot=>slot.center_id===shift.center_id&&contains(shift,slot)).sort((a,b)=>a.start_minute-b.start_minute);
    const downtime=stops.filter(row=>row.center_id===shift.center_id&&contains(shift,row)).sort((a,b)=>a.start_minute-b.start_minute);
    const booked=rows.reduce((n,s)=>n+s.duration,0);
    const blocked=downtime.reduce((n,s)=>n+s.end_minute-s.start_minute,0);
    return {...shift,shift_no:shiftNo(shift),slots:rows,downtime,booked,blocked,available:shift.end_minute-shift.start_minute-booked-blocked};
  })};
}
