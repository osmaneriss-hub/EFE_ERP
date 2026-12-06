CREATE UNIQUE INDEX IF NOT EXISTS deposit_stock_link_custody ON records(company_id,json_extract(data,'$.custody_id')) WHERE entity='DepositStockLink';
CREATE UNIQUE INDEX IF NOT EXISTS deposit_stock_link_stock ON records(company_id,json_extract(data,'$.stock_id')) WHERE entity='DepositStockLink';
CREATE UNIQUE INDEX IF NOT EXISTS deposit_stock_link_request ON records(company_id,json_extract(data,'$.request_id')) WHERE entity='DepositStockLink';
CREATE TRIGGER IF NOT EXISTS deposit_stock_link_no_update BEFORE UPDATE ON records WHEN OLD.entity='DepositStockLink' BEGIN SELECT RAISE(ABORT,'Stok bağlantısı değiştirilemez'); END;
CREATE TRIGGER IF NOT EXISTS deposit_stock_link_no_delete BEFORE DELETE ON records WHEN OLD.entity='DepositStockLink' BEGIN SELECT RAISE(ABORT,'Stok bağlantısı silinemez'); END;
