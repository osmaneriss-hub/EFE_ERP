import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {adminWrite,permissionRead} from "./auth-middleware.js";
import {attributeTypes,saveAttributeDefinition,saveAttributeValue,productAttributePage} from "./product-attributes.server.js";
export const putAttributeDefinition=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({id:z.uuid().optional(),code:z.string().max(40),name:z.string().max(100),value_type:z.enum(attributeTypes),options_text:z.string().max(3000).default(""),is_active:z.boolean(),reason:z.string().min(5).max(240)})).handler(({data,context})=>saveAttributeDefinition(context.store,context.user,data));
export const putAttributeValue=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({product_id:z.uuid(),definition_id:z.uuid(),is_active:z.boolean(),value:z.union([z.string().max(500),z.number(),z.boolean()]).optional(),reason:z.string().min(5).max(240)})).handler(({data,context})=>saveAttributeValue(context.store,context.user,data));
export const getAttributePage=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({product_id:z.uuid(),search:z.string().max(150).default(""),offset:z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).default(0)})).handler(({data,context})=>productAttributePage(context.db,context.store,context.user,data));
