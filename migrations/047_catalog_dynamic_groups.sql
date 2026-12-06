CREATE UNIQUE INDEX IF NOT EXISTS catalog_dynamic_group_code ON records(company_id,json_extract(data,'$.target_entity'),json_extract(data,'$.code')) WHERE entity='CatalogDynamicGroup';
CREATE INDEX IF NOT EXISTS catalog_bulk_change_group ON records(company_id,json_extract(data,'$.group_id'),created_date,id) WHERE entity='CatalogBulkChange';
