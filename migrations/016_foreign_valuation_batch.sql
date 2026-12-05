CREATE UNIQUE INDEX IF NOT EXISTS fx_valuation_batch_day
 ON records(company_id,json_extract(data,'$.currency'),json_extract(data,'$.valuation_date'))
 WHERE entity='ForeignValuationBatch';
