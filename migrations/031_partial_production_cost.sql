DROP INDEX production_cost_expense_active;
CREATE UNIQUE INDEX production_cost_expense_order_active ON records (
  company_id, json_extract(data,'$.expense_id'), COALESCE(json_extract(data,'$.order_id'),'')
) WHERE entity='ProductionCostAllocation' AND json_extract(data,'$.status') IN ('pending','posted');
CREATE INDEX production_cost_expense_lookup ON records (
  company_id, json_extract(data,'$.expense_id')
) WHERE entity='ProductionCostAllocation';
