CREATE UNIQUE INDEX IF NOT EXISTS foreign_difference_reference
 ON records(company_id,
  json_extract(data,'$.difference_issuer'),
  CASE WHEN json_extract(data,'$.difference_issuer')='counterparty' THEN json_extract(data,'$.difference_party_id') ELSE '' END,
  json_extract(data,'$.difference_reference'))
 WHERE entity='ForeignMovement' AND json_extract(data,'$.difference_reference') IS NOT NULL;
