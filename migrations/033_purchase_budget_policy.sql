CREATE UNIQUE INDEX purchase_budget_policy_version ON records (
  company_id, json_extract(data, '$.version')
) WHERE entity = 'PurchaseBudgetPolicy';
