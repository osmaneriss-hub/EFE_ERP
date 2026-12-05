CREATE UNIQUE INDEX IF NOT EXISTS product_unit_code ON records(company_id,json_extract(data,'$.product_id'),json_extract(data,'$.unit')) WHERE entity='ProductUnit';
CREATE UNIQUE INDEX IF NOT EXISTS product_alt_barcode ON records(company_id,json_extract(data,'$.barcode')) WHERE entity='ProductBarcode';
CREATE INDEX IF NOT EXISTS product_trade_lookup ON records(company_id,entity,json_extract(data,'$.product_id')) WHERE entity IN ('ProductUnit','ProductBarcode','ProductPrice');
