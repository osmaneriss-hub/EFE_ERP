CREATE UNIQUE INDEX IF NOT EXISTS active_pick_order ON records
 (company_id, json_extract(data,'$.order_id')) WHERE entity='PickBatch' AND json_extract(data,'$.status') IN ('picking','packed');
