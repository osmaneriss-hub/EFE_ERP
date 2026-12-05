CREATE UNIQUE INDEX IF NOT EXISTS asset_schedule_version ON records(company_id,
 json_extract(data,'$.schedule_code'),json_extract(data,'$.valid_from'))
 WHERE entity='AssetSchedule';
