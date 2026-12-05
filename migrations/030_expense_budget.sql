CREATE UNIQUE INDEX expense_budget_policy_version ON records (
  company_id, json_extract(data,'$.version')
) WHERE entity='ExpenseBudgetPolicy';

CREATE UNIQUE INDEX production_cost_expense_active ON records (
  company_id, json_extract(data,'$.expense_id')
) WHERE entity='ProductionCostAllocation' AND json_extract(data,'$.status') IN ('pending','posted');
