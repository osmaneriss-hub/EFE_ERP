import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead,permissionWrite } from "./auth-middleware.js";
import { addPersonnel,assignPersonnelCenter,decideAbsence,decideOvertime,preparePayroll,requestOvertime,recordAttendance,requestAbsence,reviewPayrollDraft } from "./workforce.server.js";

const id=z.uuid();
const name=z.string().trim().min(2).max(120);
const write=permissionWrite("hr:write");
export const workforceRows=createServerFn({method:"GET"}).middleware([permissionRead("hr:read")])
  .validator(z.enum(["Personnel","Attendance","Absence","PayrollDraft","OvertimeRequest"]))
  .handler(({data,context:{store}})=>store.entities[data].list("-created_date"));
export const savePersonnel=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({code:z.string().trim().min(1).max(25),name,department:name,start_date:z.iso.date()}))
  .handler(({data,context:{store}})=>addPersonnel(store,data));
export const savePersonnelCenter=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({id,center_id:id.nullable(),previous_center_id:id.nullable(),reason:z.string().trim().min(3).max(400)}))
  .handler(({data,context:{store}})=>assignPersonnelCenter(store,data));
export const saveAttendance=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({personnel_id:id,date:z.iso.date(),minutes:z.number().int().min(1).max(1440)}))
  .handler(({data,context:{store,user}})=>recordAttendance(store,user,data));
const overtimeReason=z.string().trim().min(5).max(400);
export const saveOvertime=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({attendance_id:id,minutes:z.number().int().min(1).max(1440),reason:overtimeReason}))
  .handler(({data,context:{store,user}})=>requestOvertime(store,user,data));
export const reviewOvertime=createServerFn({method:"POST"}).middleware([permissionWrite("hr:approve")])
  .validator(z.object({id,approve:z.boolean(),reason:overtimeReason}))
  .handler(({data,context:{store,user}})=>decideOvertime(store,user,data));
export const saveAbsence=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({personnel_id:id,from:z.iso.date(),to:z.iso.date(),kind:z.enum(["annual","unpaid","other"])}))
  .handler(({data,context:{store,user}})=>requestAbsence(store,user,data));
export const reviewAbsence=createServerFn({method:"POST"}).middleware([permissionWrite("hr:approve")])
  .validator(z.object({id,approve:z.boolean()}))
  .handler(({data,context:{store,user}})=>decideAbsence(store,user,data));
export const savePayroll=createServerFn({method:"POST"}).middleware([permissionWrite("hr:payroll")])
  .validator(z.object({personnel_id:id,month:z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),gross:z.number().min(.01).max(1e9),deductions:z.number().min(0).max(1e9)}))
  .handler(({data,context:{store,user}})=>preparePayroll(store,user,data));

export const getMonthlyWorkforce=createServerFn({method:'GET'}).middleware([permissionRead('hr:read')])
  .validator(z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/))
  .handler(async({data,context})=>(await import('./workforce.server.js')).monthlyWorkforceSummary(context.store,data));

export const reviewPayroll=createServerFn({method:"POST"}).middleware([permissionWrite("hr:approve")])
  .validator(z.object({id,approve:z.boolean(),reason:z.string().trim().min(5).max(400)}))
  .handler(({data,context:{store,user}})=>reviewPayrollDraft(store,user,data));
