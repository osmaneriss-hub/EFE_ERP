CREATE UNIQUE INDEX IF NOT EXISTS vehicle_load_manifest_doc_unique
ON records(company_id, lower(trim(json_extract(data,'$.doc_no'))))
WHERE entity='VehicleLoadManifest' AND json_extract(data,'$.doc_no') IS NOT NULL;
