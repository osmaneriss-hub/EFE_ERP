CREATE UNIQUE INDEX IF NOT EXISTS vehicle_return_check_manifest_unique
ON records(company_id, lower(trim(json_extract(data,'$.manifest_id'))))
WHERE entity='VehicleReturnCheck' AND json_extract(data,'$.manifest_id') IS NOT NULL;
