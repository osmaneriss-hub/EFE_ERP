import { createHash, createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { companyStore, inSnapshot, inTransaction } from "./database.server.js";

import { roleProfiles } from "./permissions.js";
import { ensureChart } from "./accounting.server.js";
import { ensureCashAccounts } from "./cash.server.js";

export const SESSION_COOKIE = "efe_session";
const ttl = 8 * 60 * 60;
const nowSeconds = () => Math.floor(Date.now() / 1000);
const digest = (token) => createHash("sha256").update(token).digest("hex");
const publicUser = (row) => row && ({
  id: row.id, company_id: row.company_id, email: row.email, full_name: row.full_name,
  role: row.active_role ?? row.role, roles: row.roles ?? [row.role], density: row.density ?? "comfortable", mfa_enabled: Boolean(row.mfa_secret),
});

function passwordHash(password, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}
function same(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
function verifyPassword(password, hash) {
  return same(passwordHash(password, hash.split(":")[0]), hash);
}

export async function addUser({ email, password, companyId, companyName, fullName, role }, path) {
  email = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error("Geçerli e-posta gerekli.");
  if (password.length < 12 || password.length > 256) throw new Error("Parola 12–256 karakter olmalıdır.");
  const roles = [...new Set(role.split(",").map(item => item.trim()))];
  if (!roles.every(item => Object.hasOwn(roleProfiles, item)) || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(companyId) || !companyName || !fullName) {
    throw new Error("Şirket, ad veya rol geçersiz.");
  }
  return inTransaction(async db => {
    db.prepare("INSERT OR IGNORE INTO companies(id,name) VALUES(?,?)").run(companyId, companyName);
    const id = randomUUID();
    db.prepare("INSERT INTO users(id,company_id,email,full_name,password_hash,role) VALUES(?,?,?,?,?,?)")
      .run(id, companyId, email, fullName, passwordHash(password), roles[0] === "admin" ? "admin" : "employee");
    for (const granted of roles) db.prepare("INSERT INTO user_roles(user_id,role) VALUES(?,?)").run(id, granted);
    const store = companyStore(db, { id, company_id: companyId }, { writable: true });
    await ensureChart(store);
    await ensureCashAccounts(store);
    if (!(await store.entities.Warehouse.list("code", 1)).length) {
      await store.entities.Warehouse.bulkCreate([
        { code: "ANA", name: "Ana Depo", kind: "main", is_active: true },
        { code: "IADE", name: "İade Deposu", kind: "returns", is_active: true },
      ]);
    }
    return id;
  }, path);
}

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32(buffer) {
  let bits = "";
  for (const byte of buffer) bits += byte.toString(2).padStart(8, "0");
  return (bits.match(/.{1,5}/g) ?? []).map(group => alphabet[parseInt(group.padEnd(5, "0"), 2)]).join("");
}
function decode32(secret) {
  const bits = [...secret].map(c => alphabet.indexOf(c).toString(2).padStart(5, "0")).join("");
  return Buffer.from((bits.match(/.{8}/g) ?? []).map(group => parseInt(group, 2)));
}

export function totp(secret, step = Math.floor(Date.now() / 30000)) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = createHmac("sha1", decode32(secret)).update(counter).digest();
  const offset = mac.at(-1) & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, "0");
}

function acceptedStep(secret, code, last = 0) {
  if (!/^\d{6}$/.test(code ?? "")) return null;
  const step = Math.floor(Date.now() / 30000);
  return [step, step - 1, step + 1].find(value => value > (last ?? 0) && same(totp(secret, value), code)) ?? null;
}

function grants(db, user) {
  const list = db.prepare("SELECT role FROM user_roles WHERE user_id=? ORDER BY rowid").all(user.id).map(row => row.role);
  return list.length ? list : [user.role];
}

export function switchRole(db, user, token, role) {
  if (!user.roles.includes(role)) throw new Error("Bu çalışma alanına atanmadınız.");
  db.prepare("INSERT OR REPLACE INTO session_roles(token_hash,role) VALUES(?,?)").run(digest(token),role);
  db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,before_json,after_json,created_date) VALUES(?,?,?,?,?,?,?,?)")
    .run(user.company_id,user.id,"User",user.id,"switch_role",JSON.stringify({role:user.role}),JSON.stringify({role}),new Date().toISOString());
  return { role };
}

export function requestUser(db, token) {
  if (!token || !/^[a-f\d]{64}$/.test(token)) return null;
  const row = db.prepare(
    "SELECT u.*, sr.role AS active_role, p.density FROM sessions s JOIN users u ON u.id=s.user_id LEFT JOIN session_roles sr ON s.token_hash=sr.token_hash LEFT JOIN user_preferences p ON p.user_id=u.id WHERE s.token_hash=? AND s.expires>?",
  ).get(digest(token), nowSeconds());
  if (!row || row.locked) return null;
  row.roles = grants(db, row);
  if (!row.roles.includes(row.active_role ?? row.role)) return null;
  return publicUser(row);
}

export const readSession = (token) => inSnapshot(db => requestUser(db, token));

function replaceRecoveryCodes(db,userId) {
  db.prepare("DELETE FROM mfa_recovery_codes WHERE user_id=?").run(userId);
  const insert=db.prepare("INSERT INTO mfa_recovery_codes(user_id,code_hash) VALUES (?,?)");
  return Array.from({length:8},()=>{
    const raw=randomBytes(12).toString("hex").toUpperCase();
    insert.run(userId,digest(raw));
    return raw.match(/.{6}/g).join("-");
  });
}

function consumeRecoveryCode(db,user,code) {
  if (!/^(?:[a-f0-9]{6}-){3}[a-f0-9]{6}$/i.test(code??"")) return false;
  const hash=digest(code.replaceAll("-","").toUpperCase());
  const result=db.prepare("DELETE FROM mfa_recovery_codes WHERE user_id=? AND code_hash=?").run(user.id,hash);
  if (result.changes!==1) return false;
  db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,created_date) VALUES(?,?,?,?,?,?)")
    .run(user.company_id,user.id,"User",user.id,"mfa_recovery_used",new Date().toISOString());
  return true;
}

export function authenticate({ email, password, code },path) {
  email = email.trim().toLowerCase();
  return inTransaction(db => {
    const time = nowSeconds();
    const attempt = db.prepare("SELECT * FROM login_attempts WHERE email=?").get(email);
    if (attempt?.until > time && attempt.failures >= 8) return null;
    const row = db.prepare("SELECT * FROM users WHERE email=?").get(email);
    const fallback = "0".repeat(32) + ":" + "0".repeat(128);
    const passwordOK = verifyPassword(password, row?.password_hash ?? fallback);
    const step = row?.mfa_secret && passwordOK ? acceptedStep(row.mfa_secret, code, row.last_mfa_step) : null;
    const recovered=row?.mfa_secret && !row.locked && passwordOK && step==null && consumeRecoveryCode(db,row,code);
    if (!row || row.locked || !passwordOK || (row.mfa_secret && step == null && !recovered)) {
      const failures = attempt?.until > time ? attempt.failures + 1 : 1;
      db.prepare("INSERT OR REPLACE INTO login_attempts(email,failures,until) VALUES(?,?,?)")
        .run(email, failures, time + 900);
      return null;
    }
    db.prepare("DELETE FROM login_attempts WHERE email=? OR until<?").run(email, time);
    if (step != null) db.prepare("UPDATE users SET last_mfa_step=? WHERE id=?").run(step, row.id);
    const token = randomBytes(32).toString("hex");
    db.prepare("DELETE FROM sessions WHERE expires<=?").run(time);
    db.prepare("INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)")
      .run(digest(token), row.id, time + ttl);
    row.roles = grants(db, row);
    row.active_role = row.roles[0];
    db.prepare("INSERT INTO session_roles(token_hash,role) VALUES(?,?)").run(digest(token),row.active_role);
    return { token, user: publicUser(row), ttl };
  },path);
}

export function invalidateSession(token) {
  return inTransaction(db => db.prepare("DELETE FROM sessions WHERE token_hash=?").run(digest(token ?? "")));
}

export function changeMfa(db, user, { action, password, code }) {
  const row = db.prepare("SELECT * FROM users WHERE id=? AND company_id=?").get(user.id, user.company_id);
  if (!row || !verifyPassword(password, row.password_hash)) throw new Error("Parola doğrulanamadı.");
  if (action === "begin") {
    if (row.mfa_secret) throw new Error("MFA zaten etkin.");
    const secret = base32(randomBytes(20));
    db.prepare("UPDATE users SET pending_mfa_secret=? WHERE id=?").run(secret, user.id);
    return { secret };
  }
  const secret = action === "enable" ? row.pending_mfa_secret : row.mfa_secret;
  const step = secret && acceptedStep(secret, code, row.last_mfa_step);
  if (!step) throw new Error("MFA kodu doğrulanamadı.");
  db.prepare("UPDATE users SET mfa_secret=?,pending_mfa_secret=NULL,last_mfa_step=? WHERE id=?")
    .run(action === "disable" ? null : secret, step, user.id);
  let recovery_codes;
  if (action==="disable") db.prepare("DELETE FROM mfa_recovery_codes WHERE user_id=?").run(user.id);
  else recovery_codes=replaceRecoveryCodes(db,user.id);
  db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
  return { changed: true,recovery_codes };
}
