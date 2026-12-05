import { fmt, scaled } from "./money.server.js";
import { istanbulToday } from "./stock.server.js";

async function employee(sr,id) {
  const worker=await sr.entities.Personnel.get(id);
  if(!worker.is_active) throw new Error("Etkin personel seçin.");
  return worker;
}
export async function addPersonnel(sr,data) {
  return sr.entities.Personnel.create({...data,is_active:true});
}
export async function assignPersonnelCenter(sr, { id, center_id, previous_center_id, reason }) {
  const worker = await employee(sr, id);
  if ((worker.cost_center_id ?? null) !== previous_center_id) {
    throw new Error("Personel ataması değişti. Listeyi yenileyin.");
  }
  if (center_id === previous_center_id) return worker;
  let center = null;
  let department = null;
  if (center_id) {
    center = await sr.entities.CostCenter.get(center_id);
    department = await sr.entities.Department.get(center.department_id);
  }
  return sr.entities.Personnel.update(id, {
    cost_center_id: center_id, cost_center_code: center?.code ?? null, department_code: department?.code ?? null,
    cost_center_reason: reason,
  });
}
export async function recordAttendance(sr,user,data) {
  const worker=await employee(sr,data.personnel_id);
  if(data.date<worker.start_date || data.date>istanbulToday()) throw new Error("Puantaj tarihi çalışma aralığı dışında.");
  const leaves=await sr.entities.Absence.filter({personnel_id:worker.id,status:"approved"});
  if(leaves.some(leave=>data.date>=leave.from && data.date<=leave.to)) throw new Error("Onaylı izin gününde çalışma kaydı açılamaz.");
  return sr.entities.Attendance.create({...data,personnel_name:worker.name,author_id:user.id});
}
export async function requestOvertime(store, user, { attendance_id, minutes, reason }) {
  const attendance = await store.entities.Attendance.get(attendance_id);
  const worker = await employee(store, attendance.personnel_id);
  if (!Number.isInteger(minutes) || minutes <= 0 || !Number.isInteger(attendance.minutes) ||
      minutes > attendance.minutes || attendance.date < worker.start_date || attendance.date > istanbulToday()) {
    throw new Error("Fazla mesai süresi geçerli puantaj süresini aşamaz.");
  }
  const scope = { personnel_id: worker.id, date: attendance.date };
  const active = await store.entities.OvertimeRequest.filter({ ...scope, status: { $in: ["pending", "approved"] } });
  if (active.length) throw new Error("Bu personel ve günde açık veya onaylı fazla mesai kaydı var.");
  return store.entities.OvertimeRequest.create({
    ...scope, attendance_id, personnel_name:worker.name, minutes, reason,
    author_id:user.id, status:"pending",
  });
}

export async function decideOvertime(store, user, { id, approve, reason }) {
  const row = await store.entities.OvertimeRequest.get(id);
  if (row.status !== "pending" || row.author_id === user.id) {
    throw new Error("Yalnız başka bir kullanıcının bekleyen fazla mesai talebi değerlendirilebilir.");
  }
  if (approve) {
    const attendance = await store.entities.Attendance.get(row.attendance_id);
    if (attendance.personnel_id !== row.personnel_id || attendance.date !== row.date || row.minutes > attendance.minutes) {
      throw new Error("Kaynak puantaj mutabakat gerektiriyor.");
    }
  }
  return store.entities.OvertimeRequest.update(id, {
    status:approve?"approved":"rejected", reviewer_id:user.id, review_reason:reason, reviewed_on:istanbulToday(),
  });
}

export async function requestAbsence(sr,user,data) {
  const worker=await employee(sr,data.personnel_id);
  if(data.from>data.to || data.from<worker.start_date) throw new Error("İzin aralığı geçersiz.");
  const existing=await sr.entities.Absence.filter({personnel_id:worker.id,status:{$in:["pending","approved"]}});
  if(existing.some(leave=>leave.from<=data.to && leave.to>=data.from)) throw new Error("İzin aralığı mevcut bir izinle çakışıyor.");
  return sr.entities.Absence.create({...data,personnel_name:worker.name,author_id:user.id,status:"pending"});
}
export async function decideAbsence(sr,user,{id,approve}) {
  const leave=await sr.entities.Absence.get(id);
  if(leave.status!=="pending" || leave.author_id===user.id) throw new Error("Yalnız başka bir kullanıcının bekleyen talebi değerlendirilebilir.");
  if(approve) {
    const work=await sr.entities.Attendance.filter({personnel_id:leave.personnel_id});
    if(work.some(entry=>entry.date>=leave.from && entry.date<=leave.to)) throw new Error("İzin aralığında puantaj kaydı bulunuyor.");
  }
  return sr.entities.Absence.update(id,{status:approve?"approved":"rejected",reviewer_id:user.id});
}
async function payrollMinutes(sr,personnel_id,month) {
  const attendance=await sr.entities.Attendance.filter({personnel_id});
  return attendance.filter(row=>row.date.startsWith(month+"-")).reduce((total,row)=>total+row.minutes,0);
}

export async function preparePayroll(sr,user,data) {
  const worker=await employee(sr,data.personnel_id);
  if(data.month<worker.start_date.slice(0,7) || data.month>istanbulToday().slice(0,7)) throw new Error("Bordro hazırlık dönemi geçersiz.");
  const gross=scaled(data.gross,2);
  const deductions=scaled(data.deductions,2);
  if(gross<=0n || deductions<0n || deductions>gross) throw new Error("Brüt tutar ve kesintileri kontrol edin.");
  const existing=await sr.entities.PayrollDraft.filter({personnel_id:worker.id,month:data.month,status:{$in:["draft","reviewed"]}});
  if (existing.length) throw new Error("Personel ve dönem için etkin bordro taslağı var.");
  const minutes=await payrollMinutes(sr,worker.id,data.month);
  return sr.entities.PayrollDraft.create({
    personnel_id:worker.id,personnel_name:worker.name,month:data.month,gross:fmt(gross),
    deductions:fmt(deductions),net:fmt(gross-deductions),minutes,author_id:user.id,status:"draft",
    cost_center_id:worker.cost_center_id ?? null,cost_center_code:worker.cost_center_code ?? null,
    department_code:worker.department_code ?? null,
  });
}

export async function reviewPayrollDraft(sr,user,{id,approve,reason}) {
  const draft=await sr.entities.PayrollDraft.get(id);
  if (draft.status!=="draft" || draft.author_id===user.id) {
    throw new Error("Yalnız başka bir kullanıcının bekleyen taslağı değerlendirilebilir.");
  }
  if (approve) {
    const worker=await employee(sr,draft.personnel_id);
    const reviewed=await sr.entities.PayrollDraft.filter({personnel_id:worker.id,month:draft.month,status:"reviewed"});
    if (reviewed.length) throw new Error("Personel ve dönem için incelenmiş taslak var.");
    if ((worker.cost_center_id??null)!==(draft.cost_center_id??null) ||
        await payrollMinutes(sr,worker.id,draft.month)!==draft.minutes) {
      throw new Error("Puantaj veya masraf merkezi değişti. Taslağı reddedip yeniden hazırlayın.");
    }
  }
  return sr.entities.PayrollDraft.update(id,{
    status:approve?"reviewed":"rejected",reviewer_id:user.id,review_date:istanbulToday(),review_reason:reason,
  });
}

// Calendar-day leave overlap, not legal annual-leave entitlement or payroll calculation.
export async function monthlyWorkforceSummary(sr,month){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Geçersiz dönem.');
  const start=month+'-01', [year,m]=month.split('-').map(Number);
  const end=new Date(Date.UTC(year,m,0)).toISOString().slice(0,10);
  const [workers,attendance,leaves,overtime]=await Promise.all([sr.entities.Personnel.filter(),sr.entities.Attendance.filter(),sr.entities.Absence.filter({status:'approved'}),sr.entities.OvertimeRequest.filter({status:'approved',date:{$regex:'^'+month+'-'}})]);
  const overtimeByWorker=new Map();
  for(const row of overtime)overtimeByWorker.set(row.personnel_id,(overtimeByWorker.get(row.personnel_id)??0)+row.minutes);
  return workers.filter(w=>w.start_date<=end).map(w=>{
    const work=attendance.filter(a=>a.personnel_id===w.id&&a.date>=start&&a.date<=end);
    const leaveDays=new Set();
    for(const leave of leaves.filter(l=>l.personnel_id===w.id&&l.from<=end&&l.to>=start)){
      const from=leave.from>start?leave.from:start, to=leave.to<end?leave.to:end;
      for(let d=new Date(from+'T00:00:00Z');d.toISOString().slice(0,10)<=to;d.setUTCDate(d.getUTCDate()+1)) leaveDays.add(d.toISOString().slice(0,10));
    }
    return {id:w.id,code:w.code,name:w.name,department:w.department,cost_center_code:w.cost_center_code,department_code:w.department_code,active:w.is_active,work_days:new Set(work.map(a=>a.date)).size,minutes:work.reduce((sum,a)=>sum+a.minutes,0),leave_calendar_days:leaveDays.size,overtime_minutes:overtimeByWorker.get(w.id)??0};
  }).sort((a,b)=>a.code.localeCompare(b.code,'tr'));
}
