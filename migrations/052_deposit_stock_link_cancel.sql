DROP INDEX IF EXISTS deposit_stock_link_custody;
DROP INDEX IF EXISTS deposit_stock_link_stock;
CREATE INDEX IF NOT EXISTS deposit_stock_link_custody_history ON records(company_id,json_extract(data,'$.custody_id')) WHERE entity='DepositStockLink';
CREATE INDEX IF NOT EXISTS deposit_stock_link_stock_history ON records(company_id,json_extract(data,'$.stock_id')) WHERE entity='DepositStockLink';
CREATE UNIQUE INDEX IF NOT EXISTS deposit_stock_cancel_link ON records(company_id,json_extract(data,'$.link_id')) WHERE entity='DepositStockLinkCancellation';
CREATE UNIQUE INDEX IF NOT EXISTS deposit_stock_cancel_request ON records(company_id,json_extract(data,'$.request_id')) WHERE entity='DepositStockLinkCancellation';
CREATE TRIGGER IF NOT EXISTS deposit_stock_link_active_unique BEFORE INSERT ON records WHEN NEW.entity='DepositStockLink' AND EXISTS(
 SELECT 1 FROM records l WHERE l.company_id=NEW.company_id AND l.entity='DepositStockLink'
 AND (json_extract(l.data,'$.custody_id')=json_extract(NEW.data,'$.custody_id') OR json_extract(l.data,'$.stock_id')=json_extract(NEW.data,'$.stock_id'))
 AND NOT EXISTS(SELECT 1 FROM records c WHERE c.company_id=l.company_id AND c.entity='DepositStockLinkCancellation' AND json_extract(c.data,'$.link_id')=l.id)
) BEGIN SELECT RAISE(ABORT,'Etkin stok bağlantısı zaten var'); END;
CREATE TRIGGER IF NOT EXISTS deposit_stock_cancel_valid BEFORE INSERT ON records WHEN NEW.entity='DepositStockLinkCancellation' AND (
 NOT EXISTS(SELECT 1 FROM records l WHERE l.company_id=NEW.company_id AND l.entity='DepositStockLink' AND l.id=json_extract(NEW.data,'$.link_id') AND json_extract(l.data,'$.party_id')=json_extract(NEW.data,'$.party_id'))
 OR EXISTS(SELECT 1 FROM records l WHERE l.company_id=NEW.company_id AND l.entity='DepositStockLink' AND json_extract(l.data,'$.source_issue_link_id')=json_extract(NEW.data,'$.link_id') AND NOT EXISTS(SELECT 1 FROM records c WHERE c.company_id=l.company_id AND c.entity='DepositStockLinkCancellation' AND json_extract(c.data,'$.link_id')=l.id))
) BEGIN SELECT RAISE(ABORT,'Bağlantı kapsamı veya bağımlılığı geçersiz'); END;
CREATE TRIGGER IF NOT EXISTS deposit_stock_cancel_no_update BEFORE UPDATE ON records WHEN OLD.entity='DepositStockLinkCancellation' BEGIN SELECT RAISE(ABORT,'Bağlantı iptali değiştirilemez'); END;
CREATE TRIGGER IF NOT EXISTS deposit_stock_cancel_no_delete BEFORE DELETE ON records WHEN OLD.entity='DepositStockLinkCancellation' BEGIN SELECT RAISE(ABORT,'Bağlantı iptali silinemez'); END;
