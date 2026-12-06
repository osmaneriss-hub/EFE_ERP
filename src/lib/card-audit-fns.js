import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {permissionRead} from "./auth-middleware.js";
import {cardAuditPage} from "./card-audit.server.js";
export const getCardAuditPage=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")])
 .validator(z.object({entity:z.enum(["Product","Party","OrganizationUnit","CatalogDefinition","ProductAttributeDefinition"]),record_id:z.uuid(),before:z.string().regex(/^\d{1,19}$/).optional(),action:z.enum(["all","create","update","delete"]).default("all")}))
 .handler(async({data,context})=>{
   await context.store.entities[data.entity].get(data.record_id);
   return cardAuditPage(context.db,context.user.company_id,data);
 });
