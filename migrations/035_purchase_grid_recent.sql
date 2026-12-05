CREATE INDEX purchase_grid_recent ON records (company_id, entity, created_date DESC, id ASC)
WHERE entity IN ('PurchaseOrder','PurchaseInvoice','PurchaseReturn');
