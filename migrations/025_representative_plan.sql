CREATE UNIQUE INDEX IF NOT EXISTS representative_month_plan ON records(company_id,json_extract(data,'$.representative_id'),json_extract(data,'$.month')) WHERE entity='RepresentativePlan';
