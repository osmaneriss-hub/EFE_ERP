ALTER TABLE users ADD COLUMN locked INTEGER NOT NULL DEFAULT 0 CHECK (locked IN (0,1));
CREATE UNIQUE INDEX IF NOT EXISTS work_center_code ON records
 (company_id,json_extract(data,'$.code')) WHERE entity='WorkCenter';
CREATE UNIQUE INDEX IF NOT EXISTS capacity_day ON records
 (company_id,json_extract(data,'$.center_id'),json_extract(data,'$.date')) WHERE entity='CapacityDay';
CREATE UNIQUE INDEX IF NOT EXISTS scheduled_work_order ON records
 (company_id,json_extract(data,'$.order_id')) WHERE entity='WorkSchedule';
