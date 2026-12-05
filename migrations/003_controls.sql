CREATE TABLE IF NOT EXISTS closed_periods (
  company_id TEXT NOT NULL REFERENCES companies(id),
  from_date TEXT NOT NULL, to_date TEXT NOT NULL, actor_id TEXT NOT NULL REFERENCES users(id),
  created_date TEXT NOT NULL, CHECK (from_date <= to_date),
  PRIMARY KEY (company_id,from_date,to_date)
);
CREATE UNIQUE INDEX IF NOT EXISTS bank_statement_line ON records(company_id,json_extract(data,'$.account_id'),json_extract(data,'$.external_key'))
  WHERE entity='BankStatementLine';
CREATE UNIQUE INDEX IF NOT EXISTS bank_matched_once ON records(company_id,json_extract(data,'$.movement_id'))
  WHERE entity='BankStatementLine' AND json_extract(data,'$.movement_id') IS NOT NULL;
CREATE TRIGGER IF NOT EXISTS audit_immutable_update BEFORE UPDATE ON audit_log
  BEGIN SELECT RAISE(ABORT,'Denetim kaydı değiştirilemez.'); END;
CREATE TRIGGER IF NOT EXISTS audit_immutable_delete BEFORE DELETE ON audit_log
  BEGIN SELECT RAISE(ABORT,'Denetim kaydı silinemez.'); END;
