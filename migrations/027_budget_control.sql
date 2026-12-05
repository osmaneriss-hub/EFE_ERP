CREATE UNIQUE INDEX department_code ON records(company_id,json_extract(data,'$.code'))
  WHERE entity='Department';
CREATE UNIQUE INDEX cost_center_code ON records(company_id,json_extract(data,'$.code'))
  WHERE entity='CostCenter';
CREATE UNIQUE INDEX budget_revision_number ON records(
  company_id,json_extract(data,'$.month'),json_extract(data,'$.center_id'),
  json_extract(data,'$.account_code'),json_extract(data,'$.revision')
) WHERE entity='BudgetRevision';
CREATE UNIQUE INDEX budget_pending_revision ON records(
  company_id,json_extract(data,'$.month'),json_extract(data,'$.center_id'),
  json_extract(data,'$.account_code')
) WHERE entity='BudgetRevision' AND json_extract(data,'$.status')='pending';
CREATE UNIQUE INDEX journal_cost_center_line ON records(
  company_id,json_extract(data,'$.journal_id'),json_extract(data,'$.line_index')
) WHERE entity='JournalCostCenter';
