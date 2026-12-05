CREATE UNIQUE INDEX IF NOT EXISTS warehouse_location_code ON records
 (company_id,json_extract(data,'$.warehouse_id'),json_extract(data,'$.code')) WHERE entity='WarehouseLocation';
