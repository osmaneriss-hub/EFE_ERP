CREATE UNIQUE INDEX IF NOT EXISTS deposit_custody_request ON records(company_id,json_extract(data,'$.request_id')) WHERE entity='DepositCustody';
CREATE INDEX IF NOT EXISTS deposit_custody_party ON records(company_id,json_extract(data,'$.party_id')) WHERE entity='DepositCustody';
