DROP INDEX payroll_period;
CREATE UNIQUE INDEX payroll_period ON records
 (company_id, json_extract(data,'$.personnel_id'), json_extract(data,'$.month'))
 WHERE entity='PayrollDraft' AND COALESCE(json_extract(data,'$.status'),'draft')<>'rejected';
