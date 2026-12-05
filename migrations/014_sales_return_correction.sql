CREATE UNIQUE INDEX IF NOT EXISTS sales_return_recovery_reference
 ON records(company_id,json_extract(data,'$.account_id'),json_extract(data,'$.external_reference'))
 WHERE entity='CashMovement' AND json_extract(data,'$.source')='sales_return_recovery';
