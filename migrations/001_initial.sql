PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY, name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id),
  email TEXT UNIQUE NOT NULL COLLATE NOCASE, full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('admin', 'employee')),
  mfa_secret TEXT, pending_mfa_secret TEXT, last_mfa_step INTEGER
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS login_attempts (
  email TEXT PRIMARY KEY COLLATE NOCASE, failures INTEGER NOT NULL, until INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS records (
  company_id TEXT NOT NULL REFERENCES companies(id), entity TEXT NOT NULL,
  id TEXT NOT NULL, created_date TEXT NOT NULL, updated_date TEXT NOT NULL,
  data TEXT NOT NULL CHECK (json_valid(data)),
  PRIMARY KEY (company_id, entity, id)
);
CREATE UNIQUE INDEX IF NOT EXISTS entity_document_number ON records
  (company_id, entity, json_extract(data,'$.doc_no'))
  WHERE entity <> 'StockMovement' AND json_extract(data,'$.doc_no') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS entity_master_code ON records
  (company_id, entity, json_extract(data,'$.code'))
  WHERE entity IN ('Account','Warehouse','CashAccount','Product','Party') AND json_extract(data,'$.code') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS invoice_order ON records(company_id,json_extract(data,'$.order_id'))
  WHERE entity='SalesInvoice' AND json_extract(data,'$.order_id') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS delivery_order ON records(company_id,json_extract(data,'$.order_id'))
  WHERE entity='DeliveryNote' AND json_extract(data,'$.order_id') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS purchase_invoice_order ON records(company_id,json_extract(data,'$.order_id'))
  WHERE entity='PurchaseInvoice' AND json_extract(data,'$.order_id') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS journal_source ON records(company_id,json_extract(data,'$.source_id'))
  WHERE entity='JournalEntry' AND json_extract(data,'$.source_id') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS edoc_invoice ON records(company_id,json_extract(data,'$.invoice_id'))
  WHERE entity='EDocument' AND json_extract(data,'$.invoice_id') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS edoc_delivery ON records(company_id,json_extract(data,'$.delivery_note_id'))
  WHERE entity='EDocument' AND json_extract(data,'$.delivery_note_id') IS NOT NULL;
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY, company_id TEXT NOT NULL REFERENCES companies(id),
  actor_id TEXT, entity TEXT NOT NULL, record_id TEXT NOT NULL,
  action TEXT NOT NULL, before_json TEXT, after_json TEXT, created_date TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS idempotency_keys (
  company_id TEXT NOT NULL REFERENCES companies(id), actor_id TEXT NOT NULL,
  key TEXT NOT NULL, fingerprint TEXT NOT NULL, response TEXT NOT NULL,
  PRIMARY KEY(company_id,actor_id,key)
);
