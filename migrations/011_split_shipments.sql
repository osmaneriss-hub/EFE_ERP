DROP INDEX IF EXISTS delivery_order;
CREATE INDEX IF NOT EXISTS delivery_order_lookup ON records(company_id,json_extract(data,'$.order_id'))
 WHERE entity='DeliveryNote';
CREATE UNIQUE INDEX IF NOT EXISTS delivery_order_sequence ON records
 (company_id,json_extract(data,'$.order_id'),json_extract(data,'$.shipment_sequence'))
 WHERE entity='DeliveryNote' AND json_extract(data,'$.shipment_sequence') IS NOT NULL;
