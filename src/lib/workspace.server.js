import { canOpen,roleProfiles } from "./permissions.js";

const hidden = new Set(["/yonetim","/bayi-ayarlari","/calisma-alani"]);
export function availablePaths(role, paths) {
  return [...new Set(paths)].filter(path=>!hidden.has(path)&&path!=="/"&&path!=="/profil"&&canOpen({role},path));
}
export function workspaceVersions(db,user,{role,offset=0,version}) {
  const params=[user.company_id,role];
  const scope="v.company_id=? AND v.role=?"+(version==null?"":" AND v.version=?");
  if(version!=null) params.push(version);
  const total=db.prepare(`SELECT count(*) AS count FROM workspace_versions v WHERE ${scope}`).get(...params).count;
  const pageSize=50;
  const start=Math.min(Math.floor(offset/pageSize)*pageSize,Math.max(0,Math.ceil(total/pageSize)-1)*pageSize);
  const versions=db.prepare(`SELECT v.version,v.paths,v.created_date,p.version AS active FROM workspace_versions v
    LEFT JOIN workspace_publications p ON p.company_id=v.company_id AND p.role=v.role
    WHERE ${scope} ORDER BY v.version DESC LIMIT ? OFFSET ?`).all(...params,pageSize,start)
    .map(row=>({version:row.version,paths:JSON.parse(row.paths),date:row.created_date,published:row.version===row.active}));
  return {versions,total,offset:start,pageSize};
}
export function saveWorkspace(db,user,{role,paths}) {
  if(!Object.hasOwn(roleProfiles,role) || availablePaths(role,paths).length!==paths.length) throw new Error("Rol veya çalışma alanı bağlantısı geçersiz.");
  const version = db.prepare("SELECT coalesce(max(version),0)+1 AS n FROM workspace_versions WHERE company_id=? AND role=?").get(user.company_id,role).n;
  db.prepare("INSERT INTO workspace_versions VALUES(?,?,?,?,?,?)").run(user.company_id,role,version,JSON.stringify(paths),user.id,new Date().toISOString());
  return {version};
}
export function publishWorkspace(db,user,{role,version}) {
  const row=db.prepare("SELECT paths FROM workspace_versions WHERE company_id=? AND role=? AND version=?").get(user.company_id,role,version);
  if(!row) throw new Error("Çalışma alanı sürümü bulunamadı.");
  const previous = db.prepare("SELECT version FROM workspace_publications WHERE company_id=? AND role=?").get(user.company_id,role);
  db.prepare("INSERT INTO workspace_publications VALUES(?,?,?) ON CONFLICT(company_id,role) DO UPDATE SET version=excluded.version").run(user.company_id,role,version);
  db.prepare("INSERT INTO audit_log(company_id,actor_id,entity,record_id,action,before_json,after_json,created_date) VALUES(?,?,?,?,?,?,?,?)")
    .run(user.company_id,user.id,"Workspace",role,"publish",previous?JSON.stringify(previous):null,JSON.stringify({version}),new Date().toISOString());
  return {version};
}
export function currentWorkspace(db,user) {
  const row=db.prepare("SELECT v.paths FROM workspace_publications p JOIN workspace_versions v USING(company_id,role,version) WHERE p.company_id=? AND p.role=?").get(user.company_id,user.role);
  return row?availablePaths(user.role,JSON.parse(row.paths)):null;
}
