CREATE UNIQUE INDEX IF NOT EXISTS distribution_route_stop_sequence_unique
ON records(company_id, json_extract(data,'$.route_id'), CAST(json_extract(data,'$.sequence') AS INTEGER))
WHERE entity='DistributionRouteStop' AND json_extract(data,'$.route_id') IS NOT NULL;
