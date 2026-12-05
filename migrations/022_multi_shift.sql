DROP INDEX IF EXISTS capacity_day;
CREATE UNIQUE INDEX capacity_day_shift ON records
 (company_id,json_extract(data,'$.center_id'),json_extract(data,'$.date'),COALESCE(json_extract(data,'$.shift_no'),1)) WHERE entity='CapacityDay';
