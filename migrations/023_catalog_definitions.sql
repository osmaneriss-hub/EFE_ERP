CREATE UNIQUE INDEX IF NOT EXISTS catalog_definition_code ON records(company_id,json_extract(data,'$.kind'),json_extract(data,'$.code') COLLATE NOCASE) WHERE entity='CatalogDefinition';
