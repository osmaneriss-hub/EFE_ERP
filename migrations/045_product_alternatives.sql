CREATE UNIQUE INDEX IF NOT EXISTS product_alternative_pair ON records(company_id,json_extract(data,'$.product_id'),json_extract(data,'$.alternative_id')) WHERE entity='ProductAlternative';
