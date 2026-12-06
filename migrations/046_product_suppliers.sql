CREATE UNIQUE INDEX IF NOT EXISTS product_supplier_pair ON records(company_id,json_extract(data,'$.product_id'),json_extract(data,'$.party_id')) WHERE entity='ProductSupplier';
CREATE UNIQUE INDEX IF NOT EXISTS product_supplier_code ON records(company_id,json_extract(data,'$.party_id'),json_extract(data,'$.supplier_code')) WHERE entity='ProductSupplier';
