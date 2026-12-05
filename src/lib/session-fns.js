import { createServerFn } from "@tanstack/react-start";
import { deleteCookie, getCookie, getRequest, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { userWrite } from "./auth-middleware.js";
import { requireSameOrigin } from "./auth-http.server.js";
import { authenticate, changeMfa, invalidateSession, readSession, SESSION_COOKIE, switchRole } from "./session.server.js";

export const getSession = createServerFn({ method: "GET" }).handler(() => readSession(getCookie(SESSION_COOKIE)));
const password = z.string().min(1).max(256);
const code = z.string().regex(/^\d{6}$/).optional();
const loginCode=z.string().trim().regex(/^(?:\d{6}|(?:[a-f0-9]{6}-){3}[a-f0-9]{6})$/i).optional();

export const signIn = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.email().max(254), password, code:loginCode }))
  .handler(async ({ data }) => {
    requireSameOrigin();
    const result = await authenticate(data);
    if (!result) throw new Error("Oturum açılamadı. Bilgilerinizi ve etkinse MFA kodunuzu kontrol edin.");
    const secure = new URL(process.env.EFE_ORIGIN ?? getRequest().url).protocol === "https:";
    setCookie(SESSION_COOKIE, result.token, { httpOnly: true, sameSite: "strict", secure, path: "/", maxAge: result.ttl });
    return result.user;
  });

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  requireSameOrigin();
  await invalidateSession(getCookie(SESSION_COOKIE));
  deleteCookie(SESSION_COOKIE, { path: "/" });
  return { signedOut: true };
});

export const editMfa = createServerFn({ method: "POST" })
  .middleware([userWrite])
  .validator(z.object({ action: z.enum(["begin","enable","disable","rotate"]), password, code }))
  .handler(({ data, context }) => {
    setResponseHeader("Cache-Control","no-store");
    return changeMfa(context.db, context.user, data);
  });

export const selectRole = createServerFn({ method: "POST" }).middleware([userWrite])
  .validator(z.object({ role: z.string().min(1).max(25) }))
  .handler(({ data, context }) => switchRole(context.db, context.user, getCookie(SESSION_COOKIE), data.role));

export const saveDensity = createServerFn({ method: "POST" }).middleware([userWrite])
  .validator(z.enum(["compact","comfortable"]))
  .handler(({ data, context }) => {
    context.db.prepare("INSERT OR REPLACE INTO user_preferences(user_id,density) VALUES(?,?)").run(context.user.id,data);
    return { saved: true };
  });
