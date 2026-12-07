CREATE UNIQUE INDEX IF NOT EXISTS vehicle_code_company_unique
ON records(company_id, lower(trim(json_extract(data,'$.code'))))
WHERE entity='Vehicle';
CREATE UNIQUE INDEX IF NOT EXISTS vehicle_plate_company_unique
ON records(company_id, upper(replace(replace(trim(json_extract(data,'$.plate')),' ',''),'-','')))
WHERE entity='Vehicle';
CREATE UNIQUE INDEX IF NOT EXISTS driver_code_company_unique
ON records(company_id, lower(trim(json_extract(data,'$.code'))))
WHERE entity='Driver';
CREATE UNIQUE INDEX IF NOT EXISTS distribution_route_code_company_unique
ON records(company_id, lower(trim(json_extract(data,'$.code'))))
WHERE entity='DistributionRoute';
