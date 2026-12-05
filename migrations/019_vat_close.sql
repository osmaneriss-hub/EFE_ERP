CREATE UNIQUE INDEX IF NOT EXISTS vat_month_once ON records(company_id,json_extract(data,'$.month'))
 WHERE entity='VatClose';
