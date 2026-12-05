import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead,permissionWrite } from "./auth-middleware.js";
import { beginPicking,completePicking,confirmPick,pickingPage } from "./picking.server.js";

const id=z.uuid();
const write=permissionWrite("dispatch:write");
export const pickingData=createServerFn({method:"GET"}).middleware([permissionRead("dispatch:read")])
  .validator(z.object({kind:z.enum(["orders","batches"]),offset:z.number().int().nonnegative(),number:z.string().trim().max(100)}).optional())
  .handler(({data,context:{db,user}})=>{
    if(data)return pickingPage(db,user.company_id,data.kind,data);
    const first={offset:0,number:""};
    return {orders:pickingPage(db,user.company_id,"orders",first).rows,batches:pickingPage(db,user.company_id,"batches",first).rows};
  });
export const startPick=createServerFn({method:"POST"}).middleware([write]).validator(id)
  .handler(({data,context:{store,user}})=>beginPicking(store,user,data));
export const scanPick=createServerFn({method:"POST"}).middleware([write]).validator(z.object({
  id,line_index:z.number().int().min(0).max(10000),product_code:z.string().trim().min(1).max(40),
  lot_no:z.string().trim().min(1).max(100),location_code:z.string().trim().max(32).optional(),qty:z.number().min(.001).max(1e7),
})).handler(({data,context:{store}})=>confirmPick(store,data));
export const closePick=createServerFn({method:"POST"}).middleware([write])
  .validator(z.object({id,action:z.enum(["pack","dispatch","cancel"])}))
  .handler(({data,context:{store}})=>completePicking(store,data));
