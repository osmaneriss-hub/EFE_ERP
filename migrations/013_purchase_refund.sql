CREATE UNIQUE INDEX IF NOT EXISTS purchase_return_refund_reference
 ON records(company_id,json_extract(data,'$.account_id'),json_extract(data,'$.external_reference'))
 WHERE entity='CashMovement' AND json_extract(data,'$.source')='purchase_return_refund';
