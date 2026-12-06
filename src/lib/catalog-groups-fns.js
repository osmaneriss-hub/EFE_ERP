import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {adminWrite,permissionRead} from "./auth-middleware.js";
import {saveDynamicGroup,dynamicGroupPage,applyGroupClassification} from "./catalog-groups.server.js";
import {applyListClassification} from "./master-list-bulk.server.js";
const id=z.uuid(),entity=z.enum(["Product","Party"]);
const rule=z.object({field:z.string().max(60),operator:z.enum(["eq","contains","gte","lte"]),value:z.string().trim().min(1).max(150)});
export const listDynamicGroups=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({entity})).handler(({data,context})=>context.store.entities.CatalogDynamicGroup.filter({target_entity:data.entity},{sort:"code"}));
export const putDynamicGroup=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({id:id.optional(),entity,code:z.string().trim().min(1).max(40),name:z.string().trim().min(1).max(120),is_active:z.boolean(),filters:z.array(rule).min(1).max(5)})).handler(({data,context})=>saveDynamicGroup(context.store,data));
export const getDynamicGroupPage=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({id,offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0)})).handler(({data,context})=>dynamicGroupPage(context.db,context.store,context.user,data));
export const bulkGroupClassification=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({group_id:id,ids:z.array(id).min(1).max(100),field:z.string().max(60),definition_id:id,reason:z.string().trim().min(5).max(240)})).handler(async({data,context})=>applyGroupClassification(context.db,context.store,context.user,data,(await import("./master-data.server.js")).saveCatalogMaster));
export const listBulkGroupChanges=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({group_id:id,offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0)})).handler(async({data,context})=>{
 await context.store.entities.CatalogDynamicGroup.get(data.group_id);
 const rows=context.db.prepare("SELECT id,data,created_date FROM records WHERE company_id=? AND entity='CatalogBulkChange' AND json_extract(data,'$.group_id')=? ORDER BY created_date DESC,id LIMIT 51 OFFSET ?").all(context.user.company_id,data.group_id,data.offset);
 return {rows:rows.slice(0,50).map(r=>{const v=JSON.parse(r.data);return {id:r.id,created_date:r.created_date,field:v.field,definition_id:v.definition_id,reason:v.reason,count:v.changes.length,actor_id:v.actor_id};}),more:rows.length>50};
});

const listCriteria=z.object({entity,search:z.string().max(200).default(""),filterKey:z.string().max(40).default(""),filterValue:z.string().max(200).default(""),sortKey:z.string().max(40).default(""),descending:z.boolean().default(false),filters:z.array(rule).max(5).default([])});
export const bulkListClassification=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({
 criteria:listCriteria,selection:z.array(z.object({id,updated_date:z.string().min(1).max(64)})).min(1).max(100),field:z.string().max(60),definition_id:id,reason:z.string().trim().min(5).max(240)
})).handler(async({data,context})=>applyListClassification(context.db,context.store,context.user,data,(await import("./master-data.server.js")).saveCatalogMaster));
