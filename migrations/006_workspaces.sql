CREATE TABLE IF NOT EXISTS workspace_versions (
  company_id TEXT NOT NULL REFERENCES companies(id),
  role TEXT NOT NULL, version INTEGER NOT NULL, paths TEXT NOT NULL CHECK (json_valid(paths)),
  actor_id TEXT NOT NULL REFERENCES users(id), created_date TEXT NOT NULL,
  PRIMARY KEY(company_id,role,version)
);
CREATE TABLE IF NOT EXISTS workspace_publications (
  company_id TEXT NOT NULL, role TEXT NOT NULL, version INTEGER NOT NULL,
  PRIMARY KEY(company_id,role),
  FOREIGN KEY(company_id,role,version) REFERENCES workspace_versions(company_id,role,version)
);
