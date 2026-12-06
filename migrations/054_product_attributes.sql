CREATE UNIQUE INDEX IF NOT EXISTS product_attribute_definition_code
ON records(company_id, json_extract(data,'$.code'))
WHERE entity='ProductAttributeDefinition';
CREATE UNIQUE INDEX IF NOT EXISTS product_attribute_value_pair
ON records(company_id, json_extract(data,'$.product_id'), json_extract(data,'$.definition_id'))
WHERE entity='ProductAttributeValue';
CREATE INDEX IF NOT EXISTS product_attribute_definition_lookup
ON records(company_id, json_extract(data,'$.definition_id'))
WHERE entity='ProductAttributeValue';
