CREATE UNIQUE INDEX overtime_active_day ON records (
  company_id, json_extract(data, '$.personnel_id'), json_extract(data, '$.date')
) WHERE entity = 'OvertimeRequest' AND json_extract(data, '$.status') IN ('pending','approved');
