DROP INDEX IF EXISTS vat_month_once;
CREATE UNIQUE INDEX IF NOT EXISTS vat_active_month_once ON records(company_id,json_extract(data,'$.month'))
 WHERE entity='VatClose' AND coalesce(json_extract(data,'$.status'),'active')='active';
