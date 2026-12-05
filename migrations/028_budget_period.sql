CREATE UNIQUE INDEX budget_period_event_version ON records(
  company_id,json_extract(data,'$.month'),json_extract(data,'$.version')
) WHERE entity='BudgetPeriodEvent';
