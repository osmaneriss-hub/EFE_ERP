CREATE UNIQUE INDEX stock_hold_active ON records (
  company_id,json_extract(data,'$.product_id'),json_extract(data,'$.lot_no')
) WHERE entity='StockHold' AND json_extract(data,'$.status')='active';

CREATE TRIGGER stock_hold_prevent_outgoing
BEFORE INSERT ON records
WHEN NEW.entity='StockMovement' AND json_extract(NEW.data,'$.qty')<0
  AND EXISTS (
    SELECT 1 FROM records
    WHERE company_id=NEW.company_id AND entity='StockHold' AND json_extract(data,'$.status')='active'
      AND json_extract(data,'$.product_id')=json_extract(NEW.data,'$.product_id')
      AND json_extract(data,'$.lot_no')=json_extract(NEW.data,'$.lot_no')
  )
BEGIN
  SELECT RAISE(ABORT,'Karantina veya bloke lot stok çıkışında kullanılamaz.');
END;
