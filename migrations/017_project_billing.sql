CREATE UNIQUE INDEX IF NOT EXISTS active_project_progress_invoice
 ON records(company_id,json_extract(data,'$.project_progress_id'))
 WHERE entity='SalesInvoice' AND json_extract(data,'$.project_progress_id') IS NOT NULL
 AND json_extract(data,'$.status')='posted';
