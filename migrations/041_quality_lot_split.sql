DROP TRIGGER stock_hold_prevent_outgoing;

CREATE TRIGGER stock_hold_prevent_outgoing
BEFORE INSERT ON records
WHEN NEW.entity='StockMovement' AND json_extract(NEW.data,'$.qty')<0
  AND EXISTS (
    SELECT 1 FROM records h
    WHERE h.company_id=NEW.company_id AND h.entity='StockHold' AND json_extract(h.data,'$.status')='active'
      AND json_extract(h.data,'$.product_id')=json_extract(NEW.data,'$.product_id')
      AND json_extract(h.data,'$.lot_no')=json_extract(NEW.data,'$.lot_no')
      AND NOT (
        (        coalesce(json_extract(NEW.data,'$.doc_type'),'')='warehouse_transfer'
        AND coalesce(json_extract(NEW.data,'$.movement_type'),'')='transfer_out'
        AND EXISTS (
          SELECT 1 FROM records t
          WHERE t.company_id=NEW.company_id AND t.entity='WarehouseTransfer'
            AND json_extract(t.data,'$.doc_no')=json_extract(NEW.data,'$.doc_no')
            AND json_extract(t.data,'$.hold_id')=h.id
            AND json_extract(t.data,'$.product_id')=json_extract(NEW.data,'$.product_id')
            AND json_extract(t.data,'$.lot_no')=json_extract(NEW.data,'$.lot_no')
            AND json_extract(t.data,'$.from_id')=json_extract(NEW.data,'$.warehouse_id')
            AND coalesce(json_extract(t.data,'$.from_location_id'),'')=coalesce(json_extract(NEW.data,'$.location_id'),'')
            AND coalesce(json_extract(t.data,'$.expiry_date'),'')=coalesce(json_extract(NEW.data,'$.expiry_date'),'')
            AND json_extract(t.data,'$.qty')=-json_extract(NEW.data,'$.qty')
            AND json_extract(t.data,'$.date')=json_extract(NEW.data,'$.movement_date')
        )
        AND NOT EXISTS (
          SELECT 1 FROM records m
          WHERE m.company_id=NEW.company_id AND m.entity='StockMovement'
            AND json_extract(m.data,'$.doc_type')='warehouse_transfer'
            AND json_extract(m.data,'$.movement_type')='transfer_out'
            AND json_extract(m.data,'$.doc_no')=json_extract(NEW.data,'$.doc_no')
        )
        )
        OR (
          json_extract(NEW.data,'$.doc_type')='quality_lot_split'
          AND json_extract(NEW.data,'$.movement_type')='quality_split_out'
          AND EXISTS (
            SELECT 1 FROM records s
            WHERE s.company_id=NEW.company_id AND s.entity='QualityLotSplit'
              AND s.id=json_extract(NEW.data,'$.quality_split_id')
              AND json_extract(s.data,'$.status')='approved'
              AND json_extract(s.data,'$.hold_id')=h.id
              AND json_extract(s.data,'$.doc_no')=json_extract(NEW.data,'$.doc_no')
              AND json_extract(s.data,'$.product_id')=json_extract(NEW.data,'$.product_id')
              AND json_extract(s.data,'$.lot_no')=json_extract(NEW.data,'$.lot_no')
              AND json_extract(s.data,'$.warehouse_id')=json_extract(NEW.data,'$.warehouse_id')
              AND coalesce(json_extract(s.data,'$.location_id'),'')=coalesce(json_extract(NEW.data,'$.location_id'),'')
              AND coalesce(json_extract(s.data,'$.expiry_date'),'')=coalesce(json_extract(NEW.data,'$.expiry_date'),'')
              AND json_extract(s.data,'$.qty')=-json_extract(NEW.data,'$.qty')
              AND json_extract(s.data,'$.total_cost')=-json_extract(NEW.data,'$.total_cost')
              AND json_extract(s.data,'$.decision_date')=json_extract(NEW.data,'$.movement_date')
              AND json_extract(s.data,'$.reviewer_id')<>json_extract(s.data,'$.requested_by')
          )
          AND NOT EXISTS (
            SELECT 1 FROM records m WHERE m.company_id=NEW.company_id AND m.entity='StockMovement'
              AND json_extract(m.data,'$.doc_type')='quality_lot_split'
              AND json_extract(m.data,'$.movement_type')='quality_split_out'
              AND json_extract(m.data,'$.quality_split_id')=json_extract(NEW.data,'$.quality_split_id')
          )
        )
        OR (
          json_extract(h.data,'$.kind')='quality_rejected'
          AND json_extract(NEW.data,'$.doc_type')='purchase_return'
          AND json_extract(NEW.data,'$.movement_type')='purchase_return_out'
          AND EXISTS (
            SELECT 1 FROM records r WHERE r.company_id=NEW.company_id AND r.entity='PurchaseReturn'
              AND r.id=json_extract(NEW.data,'$.quality_purchase_return_id')
              AND json_extract(r.data,'$.status')='posted'
              AND json_extract(r.data,'$.quality_hold_id')=h.id
              AND json_extract(r.data,'$.doc_no')=json_extract(NEW.data,'$.doc_no')
              AND json_extract(r.data,'$.quality_product_id')=json_extract(NEW.data,'$.product_id')
              AND json_extract(r.data,'$.quality_lot_no')=json_extract(NEW.data,'$.lot_no')
              AND json_extract(r.data,'$.quality_warehouse_id')=json_extract(NEW.data,'$.warehouse_id')
              AND coalesce(json_extract(r.data,'$.quality_location_id'),'')=coalesce(json_extract(NEW.data,'$.location_id'),'')
              AND coalesce(json_extract(r.data,'$.quality_expiry_date'),'')=coalesce(json_extract(NEW.data,'$.expiry_date'),'')
              AND json_extract(r.data,'$.qty')=-json_extract(NEW.data,'$.qty')
              AND json_extract(r.data,'$.stock_cost')=-json_extract(NEW.data,'$.total_cost')
              AND json_extract(r.data,'$.return_date')=json_extract(NEW.data,'$.movement_date')
          )
          AND NOT EXISTS (
            SELECT 1 FROM records m WHERE m.company_id=NEW.company_id AND m.entity='StockMovement'
              AND json_extract(m.data,'$.quality_purchase_return_id')=json_extract(NEW.data,'$.quality_purchase_return_id')
          )
        )
        OR (
          coalesce(json_extract(NEW.data,'$.doc_type'),'')='stock_disposal'
          AND json_extract(NEW.data,'$.movement_type') IN ('scrap','expiry_destroy')
          AND EXISTS (
            SELECT 1 FROM records d
            WHERE d.company_id=NEW.company_id AND d.entity='StockDisposal'
              AND json_extract(d.data,'$.status')='approved'
              AND json_extract(d.data,'$.doc_no')=json_extract(NEW.data,'$.doc_no')
              AND json_extract(d.data,'$.hold_id')=h.id
              AND json_extract(d.data,'$.product_id')=json_extract(NEW.data,'$.product_id')
              AND json_extract(d.data,'$.lot_no')=json_extract(NEW.data,'$.lot_no')
              AND json_extract(d.data,'$.warehouse_id')=json_extract(NEW.data,'$.warehouse_id')
              AND coalesce(json_extract(d.data,'$.location_id'),'')=coalesce(json_extract(NEW.data,'$.location_id'),'')
              AND coalesce(json_extract(d.data,'$.expiry_date'),'')=coalesce(json_extract(NEW.data,'$.expiry_date'),'')
              AND json_extract(d.data,'$.qty')=-json_extract(NEW.data,'$.qty')
              AND json_extract(d.data,'$.movement_type')=json_extract(NEW.data,'$.movement_type')
              AND json_extract(d.data,'$.decision_date')=json_extract(NEW.data,'$.movement_date')
              AND json_extract(d.data,'$.total_cost')=-json_extract(NEW.data,'$.total_cost')
              AND json_extract(d.data,'$.reviewer_id')<>json_extract(d.data,'$.requested_by')
          )
          AND NOT EXISTS (
            SELECT 1 FROM records m
            WHERE m.company_id=NEW.company_id AND m.entity='StockMovement'
              AND json_extract(m.data,'$.doc_type')='stock_disposal'
              AND json_extract(m.data,'$.doc_no')=json_extract(NEW.data,'$.doc_no')
          )
        )
      )
  )
BEGIN
  SELECT RAISE(ABORT,'Karantina veya bloke lot stok çıkışında kullanılamaz.');
END;

CREATE UNIQUE INDEX quality_lot_split_pending_position ON records(company_id,
  json_extract(data,'$.hold_id'),json_extract(data,'$.warehouse_id'),
  coalesce(json_extract(data,'$.location_id'),''),coalesce(json_extract(data,'$.expiry_date'),''))
WHERE entity='QualityLotSplit' AND json_extract(data,'$.status')='pending';
