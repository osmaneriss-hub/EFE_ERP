import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead,permissionWrite } from "./auth-middleware.js";
import { addCenter,capacityBoard,scheduleWork,setCapacityDay,addDowntime,cancelDowntime } from "./capacity.server.js";

const id=z.uuid();
const date=z.iso.date();
const minute=z.number().int().min(0).max(1440);
const write=permissionWrite("production:plan");
export const getCapacity=createServerFn({method:"GET"}).middleware([permissionRead("production:plan")]).validator(z.union([date,z.object({date})]))
  .handler(({data,context:{store}})=>typeof data==="string"?capacityBoard(store,data):capacityBoard(store,data.date,false));
export const capacityOrderPicker=createServerFn({method:"GET"}).middleware([permissionRead("production:plan")])
  .validator(z.object({entity:z.literal("WorkOrder"),search:z.string().max(150),offset:z.number().int().nonnegative(),exactCode:z.boolean()}))
  .handler(async({data,context:{db,user}})=>(await import("./trade-picker.server.js")).tradePickerPage(db,user.company_id,false,data));
export const createCenter=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({code:z.string().trim().min(1).max(40),name:z.string().trim().min(2).max(120)}))
  .handler(({data,context:{store}})=>addCenter(store,data));
export const saveShift=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({center_id:id,date,start_minute:minute,end_minute:minute,shift_no:z.number().int().min(1).max(12).default(1)}))
  .handler(({data,context:{store}})=>setCapacityDay(store,data));
export const assignWorkSlot=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({center_id:id,date,order_id:id,start_minute:minute,duration:z.number().int().min(1).max(1440)}))
  .handler(({data,context:{store,user}})=>scheduleWork(store,user,data));

export const createDowntime=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({center_id:id,date,start_minute:minute,end_minute:minute,reason:z.string().trim().min(2).max(200)}))
  .handler(({data,context:{store,user}})=>addDowntime(store,user,data));
export const voidDowntime=createServerFn({method:"POST"}).middleware([write]).validator(id)
  .handler(({data,context:{store,user}})=>cancelDowntime(store,user,data));
