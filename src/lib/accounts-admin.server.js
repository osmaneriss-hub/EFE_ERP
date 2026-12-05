import { roleProfiles } from "./permissions.js";

function rolesFor(db,row) {
  const assigned=db.prepare("SELECT role FROM user_roles WHERE user_id=? ORDER BY rowid").all(row.id);
  return assigned.length ? assigned.map(r=>r.role) : [row.role];
}
export function adminAccounts(db,actor) {
  return db.prepare("SELECT id,full_name,email,role,locked FROM users WHERE company_id=? ORDER BY full_name").all(actor.company_id)
    .map(row=>({id:row.id,name:row.full_name,email:row.email,locked:Boolean(row.locked),roles:rolesFor(db,row),self:row.id===actor.id}));
}
export function setAccountAccess(db,actor,{id,locked,roles}) {
  if(actor.role!=="admin") throw new Error("Yönetici yetkisi gerekli.");
  const row=db.prepare("SELECT id,role,locked FROM users WHERE id=? AND company_id=?").get(id,actor.company_id);
  if(!row || row.id===actor.id) throw new Error("Kendi hesabınız veya bu şirkete ait olmayan bir hesap değiştirilemez.");
  if(!roles.length||new Set(roles).size!==roles.length||roles.some(role=>!Object.hasOwn(roleProfiles,role))) throw new Error("Geçerli ve benzersiz roller seçilmelidir.");
  const before={locked:Boolean(row.locked),roles:rolesFor(db,row)};
  if(before.locked===locked&&JSON.stringify(before.roles)===JSON.stringify(roles)) return {changed:false};
  db.prepare("UPDATE users SET locked=?,role=? WHERE id=? AND company_id=?").run(Number(locked),roles[0]==="admin"?"admin":"employee",id,actor.company_id);
  db.prepare("DELETE FROM user_roles WHERE user_id=?").run(id);
  const grant=db.prepare("INSERT INTO user_roles(user_id,role) VALUES(?,?)");
  for(const role of roles) grant.run(id,role);
  db.prepare("DELETE FROM sessions WHERE user_id=?").run(id);
  db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,before_json,after_json,created_date) VALUES(?,?,?,?,?,?,?,?)")
    .run(actor.company_id,actor.id,"User",id,"account_access",JSON.stringify(before),JSON.stringify({locked,roles}),new Date().toISOString());
  return {changed:true};
}
