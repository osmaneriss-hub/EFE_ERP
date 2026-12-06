import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {adminWrite,permissionRead} from "./auth-middleware.js";
import {depositCustodyReport,recordDepositCustody,reverseDepositCustody} from "./deposit-custody.server.js";
import {istanbulToday} from "./stock.server.js";
const id=z.string().min(1).max(64);
export const getDepositCustody=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({party_id:id})).handler(({data,context})=>depositCustodyReport(context.store,context.user,data.party_id));
export const putDepositCustody=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({party_id:id,invoice_id:id,line_index:z.number().int().nonnegative(),component_id:id,kind:z.enum(["issue","return"]),qty:z.number().int().min(1).max(10000000),reason:z.string().trim().min(5).max(240),request_id:z.uuid()})).handler(({data,context})=>recordDepositCustody(context.store,context.user,data,istanbulToday()));
