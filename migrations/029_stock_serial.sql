CREATE INDEX stock_movement_serial_lot ON records (
  company_id, json_extract(data,'$.product_id'), json_extract(data,'$.lot_no')
) WHERE entity='StockMovement';
