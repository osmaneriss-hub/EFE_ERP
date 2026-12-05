import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
import {permissionRead,permissionWrite,requireUser} from "./auth-middleware.js";
import {availablePaths,currentWorkspace,publishWorkspace,saveWorkspace,workspaceVersions} from "./workspace.server.js";
import {roleProfiles,routePermissions} from "./permissions.js";

const role=z.enum(Object.keys(roleProfiles));
export const getWorkspace=createServerFn({method:"GET"}).middleware([requireUser])
  .handler(({context:{db,user}})=>currentWorkspace(db,user));
export const getWorkspaceVersions=createServerFn({method:"GET"}).middleware([permissionRead("system:admin")]).validator(z.union([
    role.transform(role=>({role,offset:0})),z.object({role,offset:z.number().int().nonnegative(),version:z.number().int().positive().optional()}),
  ]))
  .handler(({data,context:{db,user}})=>({...workspaceVersions(db,user,data),allowed:availablePaths(data.role,Object.keys(routePermissions))}));
export const addWorkspaceVersion=createServerFn({method:"POST"}).middleware([permissionWrite("system:admin")])
  .validator(z.object({role,paths:z.array(z.string().max(100)).max(30)}))
  .handler(({data,context:{db,user}})=>saveWorkspace(db,user,data));
export const activateWorkspace=createServerFn({method:"POST"}).middleware([permissionWrite("system:admin")])
  .validator(z.object({role,version:z.number().int().positive()}))
  .handler(({data,context:{db,user}})=>publishWorkspace(db,user,data));
