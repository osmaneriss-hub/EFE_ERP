import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { permissionRead,permissionWrite } from "./auth-middleware.js";
import { roleProfiles } from "./permissions.js";
import { adminAccounts,setAccountAccess } from "./accounts-admin.server.js";

export const getAdminAccounts=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")])
  .handler(({context:{db,user}})=>adminAccounts(db,user));
export const updateAdminAccount=createServerFn({method:"POST"}).middleware([permissionWrite("system:admin")])
  .validator(z.object({id:z.uuid(),locked:z.boolean(),roles:z.array(z.enum(Object.keys(roleProfiles))).min(1).max(15)}))
  .handler(({data,context:{db,user}})=>setAccountAccess(db,user,data));
