CREATE UNIQUE INDEX IF NOT EXISTS product_composition_pair ON records(company_id,json_extract(data,'$.product_id'),json_extract(data,'$.component_id'),json_extract(data,'$.kind')) WHERE entity='ProductComposition';
CREATE INDEX IF NOT EXISTS product_composition_reverse ON records(company_id,json_extract(data,'$.component_id')) WHERE entity='ProductComposition';
