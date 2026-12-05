import { createHash } from "node:crypto";
import { getCookie, getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { companyStore, inSnapshot, inTransaction } from "./database.server.js";
import { enforceRole, requireSameOrigin } from "./auth-http.server.js";
import { permits } from "./permissions.js";
import { requestUser, SESSION_COOKIE } from "./session.server.js";

export function runScopedRequest(permission, writable, { next, ...call }) {
    if (writable) requireSameOrigin();
    const token = getCookie(SESSION_COOKIE);
    const scope = writable ? inTransaction : inSnapshot;
    const key = writable ? getRequest().headers.get("idempotency-key") : null;
    if (key && !/^[a-zA-Z0-9_-]{16,100}$/.test(key)) throw new Error("İşlem anahtarı geçersiz.");
    return scope(async db => {
      const user = requestUser(db, token);
      enforceRole(user, false);
      if (permission && !permits(user, ...[permission].flat())) {
        setResponseStatus(403);
        throw new Error("Bu işleme erişim yetkiniz yok.");
      }
      const store = companyStore(db, user, { writable });
      if (!key || !permission) return next({ context: { user, store, db } });
      const fingerprint = createHash("sha256").update(JSON.stringify([call.serverFnMeta.id, user.role, call.data])).digest("hex");
      const saved = db.prepare("SELECT fingerprint,response FROM idempotency_keys WHERE company_id=? AND actor_id=? AND key=?")
        .get(user.company_id, user.id, key);
      if (saved) {
        if (fingerprint !== saved.fingerprint) throw new Error("İşlem anahtarı farklı bir istekle kullanıldı.");
        return { ...call, result: JSON.parse(saved.response) };
      }
      const result = await next({ context: { user, store, db } });
      db.prepare("INSERT INTO idempotency_keys(company_id,actor_id,key,fingerprint,response) VALUES(?,?,?,?,?)")
        .run(user.company_id,user.id,key,fingerprint,JSON.stringify(result.result ?? null));
      return result;
    });
}
