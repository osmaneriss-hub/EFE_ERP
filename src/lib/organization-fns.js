import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {adminWrite,permissionRead} from "./auth-middleware.js";
import {orgKinds,orgCommon,orgDistributor} from "./organization-model.js";
import {saveOrganization,organizationTree} from "./organization.server.js";
const ref=z.union([z.uuid(),z.literal("")]).default("");
export const putOrganization=createServerFn({method:"POST"}).middleware([adminWrite]).validator(z.object({
 ...Object.fromEntries([...orgCommon,...orgDistributor].map(k=>[k,z.string().trim().max(300).optional()])),
 id:z.uuid().optional(),revision:z.number().int().positive().optional(),kind:z.enum(Object.keys(orgKinds)),code:z.string().trim().min(1).max(40),name:z.string().trim().min(2).max(200),parent_id:ref,bank_id:ref,is_active:z.boolean(),reason:z.string().trim().min(5).max(240)
})).handler(({data,context:{store,user}})=>saveOrganization(store,user,data));
export const getOrganizationTree=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.object({kind:z.union([z.enum(Object.keys(orgKinds)),z.literal("")]).default(""),parent_id:ref,offset:z.number().int().nonnegative().default(0)})).handler(({data,context:{db,user}})=>organizationTree(db,user,data));
