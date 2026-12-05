import { useState } from "react";
import { ResultTable } from "./FinanceReports";
import { useQuery } from "@tanstack/react-query";
import { RecordScreen } from "./RecordScreen";
import { getWorkforceDimensions } from "@/lib/budget-fns";
import * as rpc from "@/lib/workforce-fns";

const cols=(...list)=>list.map(([key,label,money])=>({key,label,money}));
const field=(name,label,type="text")=>({name,label,type,required:true});
const create=(label,fn,fields,permission)=>({label,fields,permission,run:(_,data)=>fn({data})});
const read=entity=>()=>rpc.workforceRows({data:entity});
const pending=row=>row.status==="pending";

function MonthlySummary(){
  const [month,setMonth]=useState(()=>new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"}).slice(0,7));
  const result=useQuery({queryKey:["workforce-month",month],queryFn:()=>rpc.getMonthlyWorkforce({data:month}),enabled:/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)});
  return <section className="grid gap-3 border rounded-md p-4"><h2 className="text-lg font-semibold">Aylık personel özeti</h2>
    <label>Dönem <input type="month" className="border rounded p-1" value={month} onChange={e=>setMonth(e.target.value)}/></label>
    <p className="text-sm text-muted-foreground">Onaylı izinlerin takvim günü sayısıdır; yasal izin hakkı ve resmi bordro hesabı değildir.</p>
    {result.isPending&&<p>Yükleniyor…</p>}{result.error&&<p role="alert">{result.error.message}</p>}
    <ResultTable columns={[["code","Sicil"],["name","Personel"],["department","Bölüm"],["department_code","Departman"],["cost_center_code","Güncel masraf merkezi"],["work_days","Puantaj günü"],["minutes","Çalışma dakikası"],["overtime_minutes","Onaylı fazla mesai dk."],["leave_calendar_days","Onaylı izin takvim günü"]]} rows={result.data??[]}/>
  </section>;
}
export function Workforce(){
  const workers=useQuery({queryKey:["personnel-options"],queryFn:read("Personnel")});
  const employee={...field("personnel_id","Personel","select"),options:(workers.data??[]).filter(row=>row.is_active).map(row=>({value:row.id,label:row.name}))};
  return <div className="grid gap-10"><MonthlySummary/>
    <RecordScreen title="Personel kartları" read={read("Personnel")} writePermission="hr:write"
      columns={cols(["code","Sicil"],["name","Ad soyad"],["department","Bölüm"],["department_code","Departman"],["cost_center_code","Masraf merkezi"],["start_date","Başlama tarihi"])}
      create={create("Personel ekle",rpc.savePersonnel,[field("code","Sicil"),field("name","Ad soyad"),field("department","Bölüm"),field("start_date","Başlama tarihi","date")])}
      actions={[{
        label:"Masraf merkezi ata",permission:"hr:write",when:row=>row.is_active,
        fields:[{...field("center_id","Masraf merkezi","select"),required:false,loadOptions:async()=>{
          const {centers}=await getWorkforceDimensions();
          return centers.map(row=>({value:row.id,label:`${row.code} · ${row.name}`}));
        }},field("reason","Atama gerekçesi")],
        initial:row=>({center_id:row.cost_center_id??""}),
        run:(row,data)=>rpc.savePersonnelCenter({data:{id:row.id,center_id:data.center_id||null,
          previous_center_id:row.cost_center_id??null,reason:data.reason}}),
      }]}/>
    <RecordScreen title="Puantaj" read={read("Attendance")} writePermission="hr:write"
      columns={cols(["personnel_name","Personel"],["date","Tarih"],["minutes","Çalışılan dakika"])}
      create={create("Puantaj gir",rpc.saveAttendance,[employee,field("date","Tarih","date"),field("minutes","Çalışılan dakika","number")])}
      actions={[{label:"Fazla mesai talebi aç",fields:[field("minutes","Fazla mesai dakikası","number"),field("reason","Gerekçe")],
        run:(row,data)=>rpc.saveOvertime({data:{attendance_id:row.id,...data}})}]}/>
    <RecordScreen title="Fazla mesai değerlendirme" read={read("OvertimeRequest")} writePermission="hr:write"
      columns={cols(["personnel_name","Personel"],["date","Çalışma günü"],["minutes","Dakika"],["status","Durum"],["reason","Gerekçe"],["review_reason","Karar gerekçesi"])}
      actions={[{label:"Fazla mesaiyi onayla",approve:true},{label:"Fazla mesaiyi reddet",approve:false}].map(({label,approve})=>({
        label,permission:"hr:approve",when:pending,fields:[field("reason","Karar gerekçesi")],
        run:(row,data)=>rpc.reviewOvertime({data:{id:row.id,approve,...data}}),
      }))}/>
    <RecordScreen title="İzin talepleri" read={read("Absence")} writePermission="hr:write"
      columns={cols(["personnel_name","Personel"],["kind","Tür"],["from","Başlangıç"],["to","Bitiş"],["status","Durum"])}
      create={create("İzin talebi gir",rpc.saveAbsence,[employee,field("from","Başlangıç","date"),field("to","Bitiş","date"),{...field("kind","Tür","select"),options:[{value:"annual",label:"Yıllık"},{value:"unpaid",label:"Ücretsiz"},{value:"other",label:"Diğer"}]}])}
      actions={[{label:"Onayla",approve:true},{label:"Reddet",approve:false}].map(({label,approve})=>({
        label,permission:"hr:approve",when:pending,confirm:true,run:row=>rpc.reviewAbsence({data:{id:row.id,approve}}),
      }))}/>
    <RecordScreen title="Bordro hazırlık kayıtları" read={read("PayrollDraft")} writePermission="hr:payroll"
      columns={cols(["personnel_name","Personel"],["month","Dönem"],["department_code","Departman"],["cost_center_code","Kayıt anındaki masraf merkezi"],["minutes","Puantaj dakikası"],["gross","Brüt",true],["deductions","Girilen kesinti",true],["net","Taslak net",true],["status","Durum"],["review_date","İnceleme tarihi"],["review_reason","Karar gerekçesi"])}
      create={create("Bordro taslağı oluştur",rpc.savePayroll,[employee,field("month","Dönem","month"),field("gross","Brüt tutar","number"),field("deductions","Dışarıda doğrulanmış kesinti","number")])}
      actions={[{label:"İç incelemeyi onayla",approve:true},{label:"Taslağı reddet",approve:false}].map(({label,approve})=>({
        label,permission:"hr:approve",when:row=>row.status==="draft",fields:[field("reason","Karar gerekçesi")],
        run:(row,data)=>rpc.reviewPayroll({data:{id:row.id,approve,...data}}),
      }))}/>
  </div>;
}
