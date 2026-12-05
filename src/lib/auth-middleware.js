import { createMiddleware } from "@tanstack/react-start";
import { runScopedRequest } from "./scoped-request.server.js";

function scoped(permission, writable) {
  return createMiddleware({ type: "function" }).client(ctx => {
    if (!writable) return ctx.next();
    const headers = new Headers(ctx.headers);
    if (!headers.has("idempotency-key")) headers.set("idempotency-key", crypto.randomUUID());
    return ctx.next({ headers });
  }).server(ctx => runScopedRequest(permission, writable, ctx));
}
export const requireUser = scoped(null, false);
export const userWrite = scoped(null, true);
export const adminWrite = scoped("system:admin", true);
export const permissionRead = permission => scoped(permission, false);
export const permissionWrite = permission => scoped(permission, true);
