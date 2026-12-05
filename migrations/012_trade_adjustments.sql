DROP INDEX IF EXISTS invoice_order;
CREATE UNIQUE INDEX IF NOT EXISTS invoice_consolidated_order ON records(company_id,json_extract(data,'$.order_id'))
 WHERE entity='SalesInvoice' AND json_extract(data,'$.order_id') IS NOT NULL AND coalesce(json_extract(data,'$.invoice_mode'),'consolidated')='consolidated';
CREATE UNIQUE INDEX IF NOT EXISTS invoice_per_dispatch ON records(company_id,json_extract(data,'$.delivery_note_id'))
 WHERE entity='SalesInvoice' AND json_extract(data,'$.invoice_mode')='per_dispatch';
CREATE UNIQUE INDEX IF NOT EXISTS purchase_return_reference ON records(company_id,json_extract(data,'$.invoice_id'),json_extract(data,'$.reference'))
 WHERE entity='PurchaseReturn';
CREATE UNIQUE INDEX IF NOT EXISTS foreign_cash_reference ON records(company_id,json_extract(data,'$.account_id'),json_extract(data,'$.currency'),json_extract(data,'$.reference'))
 WHERE entity='ForeignMovement';
CREATE UNIQUE INDEX IF NOT EXISTS sales_return_refund_reference ON records(company_id,json_extract(data,'$.refund_account_id'),json_extract(data,'$.refund_reference'))
 WHERE entity='SalesReturn' AND json_extract(data,'$.refund_account_id') IS NOT NULL;
