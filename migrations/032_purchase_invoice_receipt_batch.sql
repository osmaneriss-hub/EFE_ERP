DROP INDEX purchase_invoice_order;

CREATE UNIQUE INDEX purchase_invoice_order ON records (
  company_id,
  json_extract(data, '$.order_id'),
  coalesce(json_extract(data, '$.receipt_batch'), 0)
) WHERE entity = 'PurchaseInvoice' AND json_extract(data, '$.order_id') IS NOT NULL;
