CREATE UNIQUE INDEX IF NOT EXISTS personnel_code ON records
 (company_id, json_extract(data,'$.code')) WHERE entity='Personnel';
CREATE UNIQUE INDEX IF NOT EXISTS personnel_daily_time ON records
 (company_id, json_extract(data,'$.personnel_id'), json_extract(data,'$.date')) WHERE entity='Attendance';
CREATE UNIQUE INDEX IF NOT EXISTS payroll_period ON records
 (company_id, json_extract(data,'$.personnel_id'), json_extract(data,'$.month')) WHERE entity='PayrollDraft';
CREATE UNIQUE INDEX IF NOT EXISTS marketplace_reference ON records
 (company_id, json_extract(data,'$.channel'), json_extract(data,'$.external_ref')) WHERE entity='MarketplaceOrder';
