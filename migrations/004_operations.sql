CREATE UNIQUE INDEX IF NOT EXISTS production_revision ON records
  (company_id,json_extract(data,'$.product_id'),json_extract(data,'$.revision')) WHERE entity='BillOfMaterials';
CREATE UNIQUE INDEX IF NOT EXISTS warehouse_operation ON records
  (company_id,entity,json_extract(data,'$.reference')) WHERE entity='WarehouseTransfer';
