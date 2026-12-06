import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {adminWrite,permissionRead} from "./auth-middleware.js";
import {customerDirectory,saveCustomerDirectory,deliveryOptions} from "./customer-directory.server.js";
const id=z.uuid(),text=z.string().trim().max(200),active=z.boolean().default(true);
const address=z.object({address_type:z.enum(["delivery","billing","other"]).optional(),neighborhood:text.optional(),label:z.string().trim().min(1).max(80),address:z.string().trim().min(1).max(500),country:text.default(""),city:text.default(""),district:text.default(""),postal_code:z.string().trim().max(20).default(""),is_default:z.boolean().default(false),is_active:active});
const contact=z.object({full_name:z.string().trim().min(1).max(160),title:text.default(""),phone:z.string().trim().max(50).default(""),email:z.union([z.email().max(254),z.literal("")]).default(""),is_primary:z.boolean().default(false),is_active:active});
export const getCustomerDirectory=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({party_id:id,kind:z.enum(["address","contact"])})).handler(({data,context})=>customerDirectory(context.store,data.party_id,data.kind));
export const putCustomerDirectory=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.discriminatedUnion("kind",[
  z.object({party_id:id,id:id.optional(),kind:z.literal("address"),data:address}),
  z.object({party_id:id,id:id.optional(),kind:z.literal("contact"),data:contact}),
])).handler(({data,context})=>saveCustomerDirectory(context.store,data));
export const getDeliveryOptions=createServerFn({method:"GET"}).middleware([permissionRead("orders:create")]).validator(z.object({party_id:id})).handler(({data,context})=>deliveryOptions(context.store,data.party_id));
