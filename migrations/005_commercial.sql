CREATE TABLE IF NOT EXISTS dealer_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  company_id TEXT NOT NULL REFERENCES companies(id),
  party_id TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS dealer_product_price ON records
  (company_id, json_extract(data,'$.party_id'), json_extract(data,'$.product_id')) WHERE entity='DealerPrice';
CREATE UNIQUE INDEX IF NOT EXISTS project_code ON records
  (company_id, json_extract(data,'$.code')) WHERE entity='Project';
CREATE UNIQUE INDEX IF NOT EXISTS project_progress_reference ON records
  (company_id, json_extract(data,'$.project_id'), json_extract(data,'$.reference')) WHERE entity='ProjectProgress';
