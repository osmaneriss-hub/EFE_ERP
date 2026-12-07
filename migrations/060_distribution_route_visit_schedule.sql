CREATE INDEX IF NOT EXISTS distribution_route_stop_visit_due
ON records(company_id, json_extract(data,'$.route_id'), json_extract(data,'$.last_visit_date'), json_extract(data,'$.visit_anchor_date'))
WHERE entity='DistributionRouteStop' AND json_extract(data,'$.is_active')=1;
CREATE INDEX IF NOT EXISTS distribution_route_day_active
ON records(company_id, json_extract(data,'$.is_active'), json_extract(data,'$.valid_from'), json_extract(data,'$.valid_to'))
WHERE entity='DistributionRoute';
